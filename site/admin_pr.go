package main

// 审核后台的 PR 管理接口：查看待合并 PR 的 CI 检查状态、直接合并、合并后删分支。

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"
)

// handlePRList 列出所有已创建发布 PR 的插件条目及其 CI 检查状态。
//
// 前端「待合并」tab 用它渲染列表：每条显示 PR 号、检查状态（成功/失败/进行中）、
// 以及「合并」「查看」按钮。检查状态实时向 GitHub 查询。
func (s *Store) handlePRList(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		writeErr(w, http.StatusMethodNotAllowed, "仅支持 GET")
		return
	}
	entries := s.listEntries()

	type prItem struct {
		ID       string           `json:"id"`
		Name     string           `json:"name"`
		Version  string           `json:"version"`
		Uploader string           `json:"uploader"`
		Status   PluginStatus     `json:"status"`
		PR       *pullRequestInfo `json:"pr,omitempty"`
		Error    string           `json:"error,omitempty"`
	}

	items := make([]prItem, 0)
	for _, e := range entries {
		if e.PRNumber == 0 {
			continue
		}
		item := prItem{
			ID:       e.ID,
			Name:     e.Name,
			Version:  e.Version,
			Uploader: e.Uploader,
			Status:   e.Status,
		}
		if s.publisher != nil && s.ghEnabled {
			info, err := s.publisher.getPullRequest(r.Context(), e.PRNumber)
			if err != nil {
				item.Error = sanitizeGHErr(err)
			} else {
				item.PR = info
			}
		}
		items = append(items, item)
	}
	writeJSON(w, http.StatusOK, map[string]any{"ok": true, "items": items})
}

// handlePRMerge 合并指定插件的发布 PR，并在合并成功后删除该 PR 的分支。
func (s *Store) handlePRMerge(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeErr(w, http.StatusMethodNotAllowed, "仅支持 POST")
		return
	}
	var req struct {
		ID string `json:"id"`
	}
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1<<20)).Decode(&req); err != nil || !safeFilename(req.ID) {
		writeErr(w, http.StatusBadRequest, "参数 id 非法")
		return
	}
	if !s.ghEnabled || s.publisher == nil {
		writeErr(w, http.StatusServiceUnavailable, "GitHub 未配置，无法合并")
		return
	}
	entry, err := s.getEntry(req.ID)
	if err != nil {
		writeErr(w, http.StatusNotFound, "找不到该插件记录")
		return
	}
	if entry.PRNumber == 0 {
		writeErr(w, http.StatusConflict, "该插件没有关联的 PR")
		return
	}

	// 合并前先确认 CI 通过，避免把不合格的包合进 main
	info, err := s.publisher.getPullRequest(r.Context(), entry.PRNumber)
	if err != nil {
		writeErr(w, http.StatusBadGateway, "查询 PR 状态失败: "+sanitizeGHErr(err))
		return
	}
	if info.Checks == "failure" {
		writeErr(w, http.StatusConflict, "CI 检查未通过，不能合并")
		return
	}
	if info.Checks == "pending" {
		writeErr(w, http.StatusConflict, "CI 检查仍在进行，请稍后再试")
		return
	}

	if err := s.publisher.mergePullRequest(r.Context(), entry.PRNumber); err != nil {
		log.Printf("[错误] 合并 PR #%d 失败: %v", entry.PRNumber, err)
		writeErr(w, http.StatusBadGateway, "合并失败: "+sanitizeGHErr(err))
		return
	}

	// 合并成功：标记 approved、清理暂存包
	user := userFrom(r.Context())
	if err := s.Approve(req.ID, user); err != nil {
		log.Printf("[警告] 标记 approved 失败: %v", err)
	}
	s.CleanupPackage(req.ID)
	s.writeAudit(auditEvent{
		Event:  "pr_merge",
		User:   userFrom(r.Context()),
		IP:     clientIP(r),
		Target: req.ID,
		Result: "ok",
		Detail: fmt.Sprintf("合并 PR #%d 并删除分支", entry.PRNumber),
	})

	writeJSON(w, http.StatusOK, map[string]any{
		"ok":      true,
		"message": fmt.Sprintf("已合并 PR #%d 并删除分支", entry.PRNumber),
	})
}
