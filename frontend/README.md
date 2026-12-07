# FlowBooks Online — frontend

React 19 + Vite 7 + Tailwind website for FlowBooks Online. Setup, environment
variables and deployment are documented in the [main README](../README.md).

```bash
cp .env.example .env   # VITE_BASE_URL=http://localhost:8080/api/v1
npm install
npm run dev            # http://localhost:5173
npm run lint
npm run build          # add -- --base=/some/path/ to host under a sub-path
```
