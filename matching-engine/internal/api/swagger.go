package api

import (
	"net/http"
)

const openAPISpec = `{
  "openapi": "3.0.3",
  "info": {
    "title": "tEx Matching Engine API",
    "version": "v1",
    "description": "Internal price-time matching engine. Every /internal call requires the X-Internal-Token header."
  },
  "components": {
    "securitySchemes": {
      "internalToken": { "type": "apiKey", "in": "header", "name": "X-Internal-Token" }
    }
  },
  "paths": {
    "/healthz": {
      "get": {
        "summary": "Engine health",
        "responses": { "200": { "description": "OK" } }
      }
    },
    "/internal/orders": {
      "post": {
        "summary": "Submit an order command",
        "security": [{ "internalToken": [] }],
        "requestBody": {
          "required": true,
          "content": { "application/json": { "schema": { "type": "object" } } }
        },
        "responses": {
          "200": { "description": "Command result" },
          "400": { "description": "Invalid JSON" },
          "403": { "description": "Missing or wrong internal token" },
          "422": { "description": "Invalid order" }
        }
      }
    },
    "/internal/orders/{id}/cancel": {
      "post": {
        "summary": "Cancel an order",
        "security": [{ "internalToken": [] }],
        "parameters": [{ "name": "id", "in": "path", "required": true, "schema": { "type": "string" } }],
        "responses": {
          "200": { "description": "Order cancelled" },
          "404": { "description": "Order not found" }
        }
      }
    },
    "/internal/orders/{id}": {
      "get": {
        "summary": "Get an order",
        "security": [{ "internalToken": [] }],
        "parameters": [{ "name": "id", "in": "path", "required": true, "schema": { "type": "string" } }],
        "responses": {
          "200": { "description": "Order state" },
          "404": { "description": "Order not found" }
        }
      }
    },
    "/internal/orderbook/{symbol}": {
      "get": {
        "summary": "Get the order book for a symbol",
        "security": [{ "internalToken": [] }],
        "parameters": [
          { "name": "symbol", "in": "path", "required": true, "schema": { "type": "string" } },
          { "name": "depth", "in": "query", "schema": { "type": "integer", "default": 20, "minimum": 1, "maximum": 200 } }
        ],
        "responses": { "200": { "description": "Order book snapshot" } }
      }
    }
  }
}`

const swaggerHTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>tEx Matching Engine API</title>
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
