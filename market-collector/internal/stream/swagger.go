package stream

import (
	"net/http"
)

const openAPISpec = `{
  "openapi": "3.0.3",
  "info": {
    "title": "tEx Market Collector API",
    "version": "v1",
    "description": "External market data collector. Exposes cached market data and the market WebSocket."
  },
  "paths": {
    "/healthz": {
      "get": {
        "summary": "Collector and live feed health",
        "responses": { "200": { "description": "Health snapshot" } }
      }
    },
    "/api/markets": {
      "get": {
        "summary": "Cached external ticker snapshot",
        "responses": { "200": { "description": "Provider, tickers and update time" } }
      }
    },
    "/ws": {
      "get": {
        "summary": "Market data WebSocket",
        "description": "JSON frames for tickers, candles, trades and order books. See market-collector/USAGE.md for the message format.",
        "responses": { "101": { "description": "Switching protocols" } }
      }
    }
  }
}`

const swaggerHTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>tEx Market Collector API</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
  <script>
    window.onload = function () {
      window.ui = SwaggerUIBundle({ url: "/openapi.json", dom_id: "#swagger-ui" });
    };
  </script>
</body>
</html>`

func registerSwagger(mux *http.ServeMux) {
	mux.HandleFunc("GET /openapi.json", func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		_, _ = w.Write([]byte(openAPISpec))
	})
	mux.HandleFunc("GET /swagger", func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		_, _ = w.Write([]byte(swaggerHTML))
	})
	mux.HandleFunc("GET /swagger/", func(w http.ResponseWriter, r *http.Request) {
		http.Redirect(w, r, "/swagger", http.StatusMovedPermanently)
	})
}
