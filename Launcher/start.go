package main

import (
	"encoding/json"
	"fmt"
	"log"
	"mime"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strings"
	"time"
)

func openBrowser(url string) error {
	switch runtime.GOOS {
	case "windows":
		return exec.Command("rundll32", "url.dll,FileProtocolHandler", url).Run()
	case "darwin":
		return exec.Command("open", url).Run()
	default:
		return exec.Command("xdg-open", url).Run()
	}
}
func serve() error {
	exe, err := os.Executable()
	if err != nil {
		return err
	}
	root := filepath.Join(filepath.Dir(exe), "site")
	raw, err := os.ReadFile(filepath.Join(root, "assets.json"))
	if err != nil {
		return err
	}
	var files map[string][]string
	if err = json.Unmarshal(raw, &files); err != nil {
		return err
	}
	const scope = "/why1980/"
	const addr = "127.0.0.1:18890"
	const url = "http://" + addr + scope
	allowed := map[string]bool{"sw.js": true}
	for _, group := range files {
		for _, p := range group {
			allowed[p] = true
		}
	}
	for ext, typ := range map[string]string{".js": "text/javascript", ".wasm": "application/wasm", ".css": "text/css", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2", ".epub": "application/epub+zip", ".pdf": "application/pdf", ".json": "application/json", ".gguf": "application/octet-stream", ".onnx": "application/octet-stream"} {
		if err := mime.AddExtensionType(ext, typ); err != nil {
			return err
		}
	}
	listener, err := net.Listen("tcp4", addr)
	if err != nil {
		return err
	}
	mux := http.NewServeMux()
	mux.HandleFunc(scope, func(w http.ResponseWriter, r *http.Request) {
		if r.Host != addr || (r.Method != "GET" && r.Method != "HEAD") {
			http.NotFound(w, r)
			return
		}
		p := strings.TrimPrefix(r.URL.Path, scope)
		if p == "" {
			p = "index.html"
		}
		if !allowed[p] || !filepath.IsLocal(p) {
			http.NotFound(w, r)
			return
		}
		w.Header().Set("Cache-Control", "no-cache")
		w.Header().Set("X-Content-Type-Options", "nosniff")
		http.ServeFile(w, r, filepath.Join(root, p))
	})
	fmt.Println("十万个为什么 1980 · V9")
	fmt.Println("Open in your browser:", url)
	fmt.Println("Keep this window open while reading. Press Ctrl+C to stop.")
	go func() {
		if err := openBrowser(url); err != nil {
			log.Println(err)
		}
	}()
	server := http.Server{Handler: mux, ReadHeaderTimeout: 10 * time.Second}
	return server.Serve(listener)
}
func main() {
	if err := serve(); err != nil {
		fmt.Println(err)
		fmt.Println("Extract the whole ZIP first. If already started, open http://127.0.0.1:18890/why1980/")
		fmt.Println("Press Enter to exit.")
		fmt.Scanln()
		os.Exit(1)
	}
}
