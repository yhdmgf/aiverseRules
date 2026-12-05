package main

// PR 发布流程：审核通过后不直接写 main，而是创建分支 + 开 PR，
// 由 CI 校验插件包，管理员在审核后台查看检查结果并合并，合并后删分支。
//
// 用 Git Data API（tree / commit / ref）一次性提交所有文件，比逐个 Contents API
// PUT 快一个数量级，也避免几十次提交把 history 刷满。

import (
	"bytes"
	"context"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"strings"
	"time"
)

// prFile 是待提交到 PR 分支的一个文件。
type prFile struct {
	Path    string // 仓库内相对路径，如 packages/demo.x_1.0.0.zip
	Content []byte
}

// pullRequestInfo 是前端展示 PR 状态所需的字段。
type pullRequestInfo struct {
	Number    int    `json:"number"`
	URL       string `json:"url"`
	State     string `json:"state"`
	Mergeable bool   `json:"mergeable"`
	Branch    string `json:"branch"`
	// Checks 是 CI 检查汇总：success / failure / pending / none
	Checks string `json:"checks"`
	// ChecksDetail 是逐项检查的名称与结论，供后台展示。
	ChecksDetail []checkRun `json:"checks_detail,omitempty"`
}

type checkRun struct {
	Name       string `json:"name"`
	Status     string `json:"status"`
	Conclusion string `json:"conclusion"`
	URL        string `json:"url,omitempty"`
}

// ghDo 发起一次 GitHub API 请求，返回响应体。非 2xx 视为错误。
func (p *publisher) ghDo(ctx context.Context, method, path string, payload any) ([]byte, error) {
	var body io.Reader
	if payload != nil {
		b, err := json.Marshal(payload)
		if err != nil {
			return nil, err
		}
		body = bytes.NewReader(b)
	}
	req, err := http.NewRequestWithContext(ctx, method, p.apiURL(path), body)
	if err != nil {
		return nil, err
	}
	req.Header.Set("Authorization", "Bearer "+p.cfg.GHToken)
	req.Header.Set("Accept", "application/vnd.github+json")
	req.Header.Set("X-GitHub-Api-Version", "2022-11-28")
	if payload != nil {
		req.Header.Set("Content-Type", "application/json")
	}
	resp, err := p.client.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()
	data, _ := io.ReadAll(io.LimitReader(resp.Body, 4<<20))
	if resp.StatusCode >= 300 {
		return nil, fmt.Errorf("GitHub %s %s 返回 %d: %s",
			method, path, resp.StatusCode, sanitizeGHErr(fmt.Errorf("%s", string(data))))
	}
	return data, nil
}

// createPullRequest 把 files 提交到新分支并开 PR，返回 PR 信息。
//
// 流程：取 main 最新 commit → 建 blob → 建 tree（基于 main 的 tree，带 base_tree）
// → 建 commit → 建分支 ref → 开 PR。
func (p *publisher) createPullRequest(
	ctx context.Context, branch, title, body string, files []prFile,
) (*pullRequestInfo, error) {
	base := p.cfg.GHBranch

	// 1) main 最新 commit 与它的 tree
	raw, err := p.ghDo(ctx, http.MethodGet, "/repos/"+p.cfg.GHOwner+"/"+p.cfg.GHRepo+"/git/ref/heads/"+base, nil)
	if err != nil {
		return nil, fmt.Errorf("读取 %s 分支失败: %w", base, err)
	}
	var ref struct {
		Object struct {
			SHA string `json:"sha"`
		} `json:"object"`
	}
	if err := json.Unmarshal(raw, &ref); err != nil || ref.Object.SHA == "" {
		return nil, fmt.Errorf("解析 %s 分支引用失败", base)
	}
	baseSHA := ref.Object.SHA

	raw, err = p.ghDo(ctx, http.MethodGet, "/repos/"+p.cfg.GHOwner+"/"+p.cfg.GHRepo+"/git/commits/"+baseSHA, nil)
	if err != nil {
		return nil, fmt.Errorf("读取基础 commit 失败: %w", err)
	}
	var baseCommit struct {
		Tree struct {
			SHA string `json:"sha"`
		} `json:"tree"`
	}
	if err := json.Unmarshal(raw, &baseCommit); err != nil || baseCommit.Tree.SHA == "" {
		return nil, fmt.Errorf("解析基础 tree 失败")
	}

	// 2) 为每个文件建 blob
	type treeEntry struct {
		Path string `json:"path"`
		Mode string `json:"mode"`
		Type string `json:"type"`
		SHA  string `json:"sha"`
	}
	entries := make([]treeEntry, 0, len(files))
	for _, f := range files {
		content := base64.StdEncoding.EncodeToString(f.Content)
		blobPayload := map[string]any{"content": content, "encoding": "base64"}
		rawBlob, err := p.ghDo(ctx, http.MethodPost,
			"/repos/"+p.cfg.GHOwner+"/"+p.cfg.GHRepo+"/git/blobs", blobPayload)
		if err != nil {
			return nil, fmt.Errorf("创建 blob %s 失败: %w", f.Path, err)
		}
		var blob struct {
			SHA string `json:"sha"`
		}
		if err := json.Unmarshal(rawBlob, &blob); err != nil || blob.SHA == "" {
			return nil, fmt.Errorf("解析 blob %s 失败", f.Path)
		}
		entries = append(entries, treeEntry{Path: f.Path, Mode: "100644", Type: "blob", SHA: blob.SHA})
	}

	// 3) 建 tree（base_tree 保留 main 上其它文件）
	rawTree, err := p.ghDo(ctx, http.MethodPost,
		"/repos/"+p.cfg.GHOwner+"/"+p.cfg.GHRepo+"/git/trees",
		map[string]any{"base_tree": baseCommit.Tree.SHA, "tree": entries})
	if err != nil {
		return nil, fmt.Errorf("创建 tree 失败: %w", err)
	}
	var tree struct {
		SHA string `json:"sha"`
	}
	if err := json.Unmarshal(rawTree, &tree); err != nil || tree.SHA == "" {
		return nil, fmt.Errorf("解析 tree 失败")
	}

	// 4) 建 commit
	rawCommit, err := p.ghDo(ctx, http.MethodPost,
		"/repos/"+p.cfg.GHOwner+"/"+p.cfg.GHRepo+"/git/commits",
		map[string]any{"message": title, "tree": tree.SHA, "parents": []string{baseSHA}})
	if err != nil {
		return nil, fmt.Errorf("创建 commit 失败: %w", err)
	}
	var commit struct {
		SHA string `json:"sha"`
	}
	if err := json.Unmarshal(rawCommit, &commit); err != nil || commit.SHA == "" {
		return nil, fmt.Errorf("解析 commit 失败")
	}

	// 5) 建分支
	if _, err := p.ghDo(ctx, http.MethodPost,
		"/repos/"+p.cfg.GHOwner+"/"+p.cfg.GHRepo+"/git/refs",
		map[string]any{"ref": "refs/heads/" + branch, "sha": commit.SHA}); err != nil {
		return nil, fmt.Errorf("创建分支 %s 失败: %w", branch, err)
	}

	// 6) 开 PR
	rawPR, err := p.ghDo(ctx, http.MethodPost,
		"/repos/"+p.cfg.GHOwner+"/"+p.cfg.GHRepo+"/pulls",
		map[string]any{"title": title, "head": branch, "base": base, "body": body})
	if err != nil {
		return nil, fmt.Errorf("创建 PR 失败: %w", err)
	}
	var pr struct {
		Number  int    `json:"number"`
		HTMLURL string `json:"html_url"`
		State   string `json:"state"`
	}
	if err := json.Unmarshal(rawPR, &pr); err != nil || pr.Number == 0 {
		return nil, fmt.Errorf("解析 PR 响应失败")
	}
	return &pullRequestInfo{
		Number: pr.Number,
		URL:    pr.HTMLURL,
		State:  pr.State,
		Branch: branch,
		Checks: "pending",
	}, nil
}

// getPullRequest 查询 PR 的合并状态与 CI 检查结果。
func (p *publisher) getPullRequest(ctx context.Context, number int) (*pullRequestInfo, error) {
	repoPath := "/repos/" + p.cfg.GHOwner + "/" + p.cfg.GHRepo
	raw, err := p.ghDo(ctx, http.MethodGet, fmt.Sprintf("%s/pulls/%d", repoPath, number), nil)
	if err != nil {
		return nil, err
	}
	var pr struct {
		Number    int    `json:"number"`
		HTMLURL   string `json:"html_url"`
		State     string `json:"state"`
		Merged    bool   `json:"merged"`
		Mergeable *bool  `json:"mergeable"`
		Head      struct {
			Ref string `json:"ref"`
			SHA string `json:"sha"`
		} `json:"head"`
	}
	if err := json.Unmarshal(raw, &pr); err != nil {
		return nil, fmt.Errorf("解析 PR 失败: %w", err)
	}
	info := &pullRequestInfo{
		Number: pr.Number,
		URL:    pr.HTMLURL,
		State:  pr.State,
		Branch: pr.Head.Ref,
		Checks: "none",
	}
	if pr.Mergeable != nil {
		info.Mergeable = *pr.Mergeable
	}
	if pr.Merged {
		info.State = "merged"
	}

	// 查该 commit 的检查结果
	rawChecks, err := p.ghDo(ctx, http.MethodGet,
		fmt.Sprintf("%s/commits/%s/check-runs", repoPath, pr.Head.SHA), nil)
	if err != nil {
		// 没权限或未配置 checks 时不算失败，前端显示「未知」
		return info, nil
	}
	var checks struct {
		CheckRuns []struct {
			Name       string `json:"name"`
			Status     string `json:"status"`
			Conclusion string `json:"conclusion"`
			HTMLURL    string `json:"html_url"`
		} `json:"check_runs"`
	}
	if err := json.Unmarshal(rawChecks, &checks); err != nil {
		return info, nil
	}
	failure, pending := 0, 0
	for _, c := range checks.CheckRuns {
		info.ChecksDetail = append(info.ChecksDetail, checkRun{
			Name:       c.Name,
			Status:     c.Status,
			Conclusion: c.Conclusion,
			URL:        c.HTMLURL,
		})
		switch {
		case c.Status != "completed":
			pending++
		case c.Conclusion == "success" || c.Conclusion == "neutral" || c.Conclusion == "skipped":
			// 通过，无需计数
		default:
			failure++
		}
	}
	switch {
	case len(checks.CheckRuns) == 0:
		info.Checks = "none"
	case failure > 0:
		info.Checks = "failure"
	case pending > 0:
		info.Checks = "pending"
	default:
		info.Checks = "success"
	}
	return info, nil
}

// mergePullRequest 合并 PR（squash），随后删除其分支。
func (p *publisher) mergePullRequest(ctx context.Context, number int) error {
	repoPath := "/repos/" + p.cfg.GHOwner + "/" + p.cfg.GHRepo

	// 先取 head 分支名，合并后要删它
	info, err := p.getPullRequest(ctx, number)
	if err != nil {
		return err
	}
	if info.State == "merged" {
		return fmt.Errorf("该 PR 已合并")
	}
	if info.State != "open" {
		return fmt.Errorf("该 PR 状态为 %s，无法合并", info.State)
	}

	if _, err := p.ghDo(ctx, http.MethodPut,
		fmt.Sprintf("%s/pulls/%d/merge", repoPath, number),
		map[string]any{"merge_method": "squash"}); err != nil {
		return fmt.Errorf("合并 PR 失败: %w", err)
	}

	// 合并后删分支；失败只记日志，不影响合并结果
	if info.Branch != "" && info.Branch != p.cfg.GHBranch {
		if err := p.deleteBranch(ctx, info.Branch); err != nil {
			log.Printf("[pr] 合并后删除分支 %s 失败: %v", info.Branch, err)
		}
	}
	return nil
}

// deleteBranch 删除远程分支。
func (p *publisher) deleteBranch(ctx context.Context, branch string) error {
	_, err := p.ghDo(ctx, http.MethodDelete,
		"/repos/"+p.cfg.GHOwner+"/"+p.cfg.GHRepo+"/git/refs/heads/"+branch, nil)
	if err != nil && strings.Contains(err.Error(), "422") {
		// 422 通常是分支已不存在，视为成功
		return nil
	}
	return err
}

// prBranchName 生成插件 PR 的分支名。
func prBranchName(id, version string) string {
	// 分支名里不能有空格等字符；插件 id 已限定为字母数字中文 _- 和点，可直接用
	safe := strings.ReplaceAll(id, ".", "-")
	return fmt.Sprintf("plugin/%s/%s-%d", safe, version, time.Now().Unix())
}
