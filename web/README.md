# tEx Web

React + TypeScript + Vite exchange UI for tEx.

```bash
cd web
npm install
npm run dev        # http://127.0.0.1:5173
```

Vite proxies `/api/v1/*` and `/ws/account` to the backend services, so the
browser sees one origin. Market data comes directly from the collector
WebSocket (`VITE_WS_URL`, default `ws://127.0.0.1:8090/ws`).

```bash
npm run build      # typecheck + production build in dist/
npm run preview
```
