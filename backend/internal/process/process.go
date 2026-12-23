// Package process is what the programs of the system share to start: settings from the environment and
// the way of logging.
package process

import (
	"fmt"
	"log/slog"
	"os"
	"path/filepath"
)

// Env reads a setting that must be there.
func Env(name string) (string, error) {
	v := os.Getenv(name)
	if v == "" {
		return "", fmt.Errorf("set %s", name)
	}
	return v, nil
}

func envOr(name, fallback string) string {
	if v := os.Getenv(name); v != "" {
		return v
	}
	return fallback
}

// UploadDir is the private folder of customers' pictures, outside the web root. The API writes it and the
// worker cleans it, so both must be given the same one.
func UploadDir() string { return envOr("MC_UPLOAD_DIR", "data/uploads") }

// RunDir is the folder of the local sockets through which the proxy reaches each area.
func RunDir() string { return envOr("MC_RUN_DIR", "data/run") }

// AreaSocket is where an area's program listens.
func AreaSocket(area string) string { return filepath.Join(RunDir(), area+".sock") }

// Addr is where the proxy, the only program open to the network, listens.
func Addr() string { return envOr("MC_ADDR", "127.0.0.1:8090") }

// ClientIPHeader is the header in which whatever stands in front of the proxy (a tunnel, a web server) says who
// is calling, such as CF-Connecting-IP or X-Forwarded-For. Empty: nothing stands in front.
func ClientIPHeader() string { return envOr("MC_CLIENT_IP_HEADER", "") }

// WorkerSocket is where the worker listens to the API.
func WorkerSocket() string { return envOr("MC_WORKER_SOCKET", "data/worker.sock") }

// Logger writes JSON lines with the time in UTC, the one zone of everything that is stored (decision 0039).
func Logger() *slog.Logger {
	return slog.New(slog.NewJSONHandler(os.Stdout, &slog.HandlerOptions{ReplaceAttr: utcTime}))
}

func utcTime(groups []string, a slog.Attr) slog.Attr {
	if len(groups) == 0 && a.Key == slog.TimeKey {
		a.Value = slog.TimeValue(a.Value.Time().UTC())
	}
	return a
}
