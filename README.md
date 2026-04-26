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

## Render Deployment (Single Full-Stack Service)

This repository includes `render.yaml` to deploy one Node web service that:

- Builds the Vite frontend (`dist/`)
- Runs the Express API
- Serves the frontend from the same backend service

### 1. Push to GitHub

Push this project (including `render.yaml`) to GitHub.

### 2. Create Blueprint in Render

1. In Render, select **New** → **Blueprint**.
2. Connect your GitHub repo.
3. Render will detect `render.yaml` and create one web service (`connector-catalog`).

### 3. Add Environment Variables

Set these on `connector-catalog`:

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `ADMIN_USERNAME`
- `ADMIN_PASSWORD`

After setting env vars, redeploy the service.

### 4. Verify

- App: `https://your-service-name.onrender.com`
- API health: `https://your-service-name.onrender.com/api/health`

## Netlify Option (Frontend only)

If you still want Netlify for frontend only, `netlify.toml` is included.
