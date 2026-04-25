# Connector Catalog

Connector Catalog is a React + Vite frontend with an Express backend and Supabase persistence.

## Local Setup

### Frontend

```bash
npm install
npm run dev
```

### Backend

```bash
cd backend
npm install
npm run dev
```

## Render Deployment (Frontend + Backend)

This repository now includes `render.yaml` to deploy both services from one repo:

- `connector-catalog-api` (Node web service in `backend/`)
- `connector-catalog-web` (Vite static site from root)

### 1. Push to GitHub

Push this project (including `render.yaml`) to GitHub.

### 2. Create Blueprint in Render

1. In Render, select **New** → **Blueprint**.
2. Connect your GitHub repo.
3. Render will detect `render.yaml` and create both services.

### 3. Add Environment Variables

Set these on `connector-catalog-api`:

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `ADMIN_USERNAME`
- `ADMIN_PASSWORD`
- `CLIENT_ORIGIN` = your Render frontend URL (for example `https://connector-catalog-web.onrender.com`)

Set this on `connector-catalog-web`:

- `VITE_API_BASE_URL` = your API URL + `/api` (for example `https://connector-catalog-api.onrender.com/api`)

After setting env vars, redeploy both services.

### 4. Verify

- API health: `https://your-api-domain.onrender.com/api/health`
- Frontend loads connectors from the API.

## Netlify Option (Frontend only)

If you still want Netlify for frontend only, `netlify.toml` is included.
