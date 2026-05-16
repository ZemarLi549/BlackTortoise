package main

import (
	"bufio"
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"regexp"
	"strings"
	"time"
)

func main() {
	urls, err := readLines("urls.txt")
	if err != nil {
		fmt.Printf("read urls failed: %v\n", err)
		return
	}
	if err := os.MkdirAll("output", 0o755); err != nil {
		fmt.Printf("mkdir output failed: %v\n", err)
		return
	}

	client := &http.Client{Timeout: 20 * time.Second}
	for i, u := range urls {
		if strings.TrimSpace(u) == "" {
			continue
		}
		body, err := fetch(client, u)
		if err != nil {
			fmt.Printf("[%d] fetch failed %s: %v\n", i+1, u, err)
			continue
		}
		title := extractTitle(body)
		text := stripTags(body)

		name := fmt.Sprintf("%02d_%s.txt", i+1, sanitizeFileName(title))
		if title == "" {
			name = fmt.Sprintf("%02d_page.txt", i+1)
		}
		path := filepath.Join("output", name)
		content := fmt.Sprintf("URL: %s\nTITLE: %s\n\n%s\n", u, title, text)
		if err := os.WriteFile(path, []byte(content), 0o644); err != nil {
			fmt.Printf("[%d] write failed %s: %v\n", i+1, path, err)
			continue
		}
		fmt.Printf("[%d] saved: %s\n", i+1, path)
		time.Sleep(1200 * time.Millisecond)
	}
}

func readLines(path string) ([]string, error) {
	file, err := os.Open(path)
	if err != nil {
		return nil, err
	}
	defer file.Close()
	var lines []string
	sc := bufio.NewScanner(file)
	for sc.Scan() {
		line := strings.TrimSpace(sc.Text())
		if line == "" || strings.HasPrefix(line, "#") {
			continue
		}
		lines = append(lines, line)
	}
	return lines, sc.Err()
}

func fetch(client *http.Client, url string) (string, error) {
	req, err := http.NewRequest(http.MethodGet, url, nil)
	if err != nil {
		return "", err
	}
	req.Header.Set("User-Agent", "XuanWuPan-ResearchCrawler/1.0")
	resp, err := client.Do(req)
	if err != nil {
		return "", err
	}
	defer resp.Body.Close()
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return "", fmt.Errorf("http status %d", resp.StatusCode)
	}
	data, err := io.ReadAll(resp.Body)
	if err != nil {
		return "", err
	}
	return string(data), nil
}

func extractTitle(html string) string {
	re := regexp.MustCompile(`(?is)<title>(.*?)</title>`)
	m := re.FindStringSubmatch(html)
	if len(m) < 2 {
		return ""
	}
	return strings.TrimSpace(stripTags(m[1]))
}

func stripTags(raw string) string {
	reScript := regexp.MustCompile(`(?is)<script.*?>.*?</script>`)
	reStyle := regexp.MustCompile(`(?is)<style.*?>.*?</style>`)
	reTags := regexp.MustCompile(`(?is)<[^>]+>`)
	s := reScript.ReplaceAllString(raw, " ")
	s = reStyle.ReplaceAllString(s, " ")
	s = reTags.ReplaceAllString(s, " ")
	s = strings.ReplaceAll(s, "&nbsp;", " ")
	s = strings.ReplaceAll(s, "&amp;", "&")
	s = strings.ReplaceAll(s, "&lt;", "<")
	s = strings.ReplaceAll(s, "&gt;", ">")
	s = regexp.MustCompile(`\s+`).ReplaceAllString(s, " ")
	return strings.TrimSpace(s)
}

func sanitizeFileName(s string) string {
	if s == "" {
		return "page"
	}
	s = strings.ReplaceAll(s, "/", "_")
	s = strings.ReplaceAll(s, "\\", "_")
	s = strings.ReplaceAll(s, ":", "_")
	s = strings.ReplaceAll(s, "*", "_")
	s = strings.ReplaceAll(s, "?", "_")
	s = strings.ReplaceAll(s, "\"", "_")
	s = strings.ReplaceAll(s, "<", "_")
	s = strings.ReplaceAll(s, ">", "_")
	s = strings.ReplaceAll(s, "|", "_")
	s = strings.TrimSpace(s)
	if len(s) > 60 {
		return s[:60]
	}
	return s
}
