// Package httpx provides the HTTP client shared by every venue adapter.
// It owns timeouts, the optional proxy and HTTP status to error mapping.
package httpx

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strings"
	"time"
)

// maxBody caps a response body to protect memory.
const maxBody = 16 << 20

// ProxyOff disables the proxy even when HTTPS_PROXY is set.
const ProxyOff = "direct"

// StatusError reports a non 2xx upstream response.
type StatusError struct {
	URL    string
	Status int
	Body   string
}

func (e *StatusError) Error() string {
	return fmt.Sprintf("upstream %s returned HTTP %d: %s", e.URL, e.Status, e.Body)
}

// Client is a small JSON GET client with a fixed timeout.
type Client struct {
	http *http.Client
}

// New builds a client. proxy accepts an http, https or socks5 URL, or "direct".
func New(timeout time.Duration, proxy string) (*Client, error) {
	t := http.DefaultTransport.(*http.Transport).Clone()
	t.MaxIdleConnsPerHost = 16
	if proxy != "" && proxy != ProxyOff {
		u, err := url.Parse(proxy)
		if err != nil || u.Host == "" {
			return nil, fmt.Errorf("invalid proxy %q", proxy)
		}
		switch u.Scheme {
		case "http", "https", "socks5":
		default:
			return nil, fmt.Errorf("proxy %q must use http, https or socks5", proxy)
		}
		t.Proxy = http.ProxyURL(u)
	}
	if timeout <= 0 {
		return nil, fmt.Errorf("http timeout must be positive")
	}
	return &Client{http: &http.Client{Transport: t, Timeout: timeout}}, nil
}

// GetBytes performs one GET request and returns the body.
func (c *Client) GetBytes(ctx context.Context, target string) ([]byte, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, target, nil)
	if err != nil {
		return nil, err
	}
	req.Header.Set("Accept", "application/json")
	req.Header.Set("User-Agent", "market-collector/1.0")
	resp, err := c.http.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()
	body, err := io.ReadAll(io.LimitReader(resp.Body, maxBody))
	if err != nil {
		return nil, err
	}
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return nil, &StatusError{URL: target, Status: resp.StatusCode, Body: strings.TrimSpace(string(body))}
	}
	return body, nil
}

// Get performs one GET request and decodes the JSON body into out.
func (c *Client) Get(ctx context.Context, target string, out any) error {
	body, err := c.GetBytes(ctx, target)
	if err != nil {
		return err
	}
	if err := json.Unmarshal(body, out); err != nil {
		return fmt.Errorf("decode %s: %w", target, err)
	}
	return nil
}
