package main

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"sort"
	"strings"
	"sync"
	"testing"
)

// mockRepo 用一个内存 map 模拟仓库 contents/ 路径下的文件集合，
// 支持 GET 列目录、GET 读文件、DELETE 删文件，用于验证递归删除逻辑。
type mockRepo struct {
	mu    sync.Mutex
	files map[string]bool // key 为仓库内相对路径
}

func newMockRepo(paths ...string) *mockRepo {
	m := &mockRepo{files: map[string]bool{}}
	for _, p := range paths {
		m.files[p] = true
	}
	return m
}

func (m *mockRepo) handler(t *testing.T) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		prefix := "/repos/o/r/contents/"
		if !strings.HasPrefix(r.URL.Path, prefix) {
			http.NotFound(w, r)
			return
		}
		rel := strings.TrimPrefix(r.URL.Path, prefix)

		m.mu.Lock()
		defer m.mu.Unlock()

		switch r.Method {
		case http.MethodGet:
			// 精确文件
			if m.files[rel] {
				resp := map[string]any{"type": "file", "path": rel, "sha": "s", "encoding": "base64", "content": ""}
				json.NewEncoder(w).Encode(resp)
				return
			}
			// 列目录：所有以 rel+"/" 开头的直接子项
			dirPrefix := rel + "/"
			set := map[string]dirEntry{}
			for f := range m.files {
				if !strings.HasPrefix(f, dirPrefix) {
					continue
				}
				rest := strings.TrimPrefix(f, dirPrefix)
				parts := strings.SplitN(rest, "/", 2)
				name := parts[0]
				childPath := dirPrefix + name
				typ := "file"
				if len(parts) > 1 {
					typ = "dir"
				}
				set[name] = dirEntry{Name: name, Path: childPath, Type: typ, SHA: "s"}
			}
			if len(set) == 0 {
				http.NotFound(w, r)
				return
			}
			var entries []dirEntry
			for _, e := range set {
				entries = append(entries, e)
			}
			sort.Slice(entries, func(i, j int) bool { return entries[i].Path < entries[j].Path })
			json.NewEncoder(w).Encode(entries)

		case http.MethodDelete:
			if !m.files[rel] {
				http.NotFound(w, r)
				return
			}
			delete(m.files, rel)
			w.WriteHeader(http.StatusOK)

		default:
			http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		}
	})
}

func (m *mockRepo) remaining() []string {
	m.mu.Lock()
	defer m.mu.Unlock()
	var out []string
	for f := range m.files {
		out = append(out, f)
	}
	sort.Strings(out)
	return out
}

func newTestPublisher(base string) *publisher {
	return &publisher{
		cfg:     Config{GHOwner: "o", GHRepo: "r", GHBranch: "main", GHToken: "t"},
		client:  &http.Client{},
		apiBase: base,
	}
}

func TestDeleteSourceDirRecursive(t *testing.T) {
	paths := []string{
		"sources/demo.plugin/plugin.json",
		"sources/demo.plugin/dist/main.js",
		"sources/demo.plugin/pages/a.html",
		"sources/demo.plugin/pages/nested/b.css",
		"packages/demo.plugin_1.0.0.zip", // 不在源码目录，应保留
	}
	repo := newMockRepo(paths...)
	srv := httptest.NewServer(repo.handler(t))
	defer srv.Close()

	p := newTestPublisher(srv.URL)
	if err := p.deleteSourceDir(context.Background(), "demo.plugin"); err != nil {
		t.Fatalf("deleteSourceDir 失败: %v", err)
	}

	remaining := repo.remaining()
	if len(remaining) != 1 || remaining[0] != "packages/demo.plugin_1.0.0.zip" {
		t.Fatalf("源码目录未删干净，剩余: %v", remaining)
	}
}

func TestDeleteSourceDirNotExist(t *testing.T) {
	repo := newMockRepo("packages/keep.zip")
	srv := httptest.NewServer(repo.handler(t))
	defer srv.Close()

	p := newTestPublisher(srv.URL)
	if err := p.deleteSourceDir(context.Background(), "no.such.plugin"); err != nil {
		t.Fatalf("目录不存在应幂等成功，实际: %v", err)
	}
	if got := repo.remaining(); len(got) != 1 || got[0] != "packages/keep.zip" {
		t.Fatalf("不应删掉无关文件，剩余: %v", got)
	}
}

func TestDeleteSourceDirRejectsBadID(t *testing.T) {
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		t.Fatalf("非法 id 不应发起任何请求: %s", r.URL.Path)
	}))
	defer srv.Close()

	p := newTestPublisher(srv.URL)
	for _, bad := range []string{"../evil", "a/b", "..", "a\\b"} {
		if err := p.deleteSourceDir(context.Background(), bad); err == nil {
			t.Fatalf("非法 id %q 应被拒绝", bad)
		}
	}
}

func TestGhDoUsesFullReposPath(t *testing.T) {
	var gotPath string
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		gotPath = r.URL.Path
		w.Write([]byte(`{}`))
	}))
	defer srv.Close()

	p := newTestPublisher(srv.URL)
	if _, err := p.ghDo(context.Background(), http.MethodGet, "/repos/o/r/git/ref/heads/main", nil); err != nil {
		t.Fatalf("ghDo 失败: %v", err)
	}
	if gotPath != "/repos/o/r/git/ref/heads/main" {
		t.Fatalf("URL 路径拼接错误: got %q, want %q", gotPath, "/repos/o/r/git/ref/heads/main")
	}
}

func TestListDirContentsParsesArray(t *testing.T) {
	repo := newMockRepo("sources/x/a.js", "sources/x/sub/b.js")
	srv := httptest.NewServer(repo.handler(t))
	defer srv.Close()

	p := newTestPublisher(srv.URL)
	entries, err := p.listDirContents(context.Background(), "sources/x")
	if err != nil {
		t.Fatalf("列目录失败: %v", err)
	}
	if len(entries) != 2 {
		t.Fatalf("期望 2 个子项，实际 %d: %v", len(entries), entries)
	}
	types := map[string]string{}
	for _, e := range entries {
		types[e.Name] = e.Type
	}
	if types["a.js"] != "file" || types["sub"] != "dir" {
		t.Fatalf("子项类型解析错误: %v", types)
	}
}
