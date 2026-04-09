# Health Hub CRM

Mobile-first CRM frontend built with React + Vite.

## Environment Variables

Create a local `.env` file from `.env.example`:

```bash
cp .env.example .env
```

Set backend base URL:

```env
VITE_API_BASE_URL=https://medicalcrm-api.onrender.com
```

The app uses this variable for leads APIs such as:
- `/api/leads`
- `/api/leads/:id`

## Local Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Deploy on Render

This repo includes `render.yaml` for static hosting.

### Option 1: Blueprint Deploy (recommended)

1. Push repository to GitHub.
2. In Render, click **New +** -> **Blueprint**.
3. Select this repository.
4. Render auto-detects `render.yaml` and creates the static service.
5. Add environment variable in Render service settings:
   - `VITE_API_BASE_URL=https://medicalcrm-api.onrender.com`
6. Deploy.

### Option 2: Manual Static Site

Use these settings:
- **Build Command:** `npm ci && npm run build`
- **Publish Directory:** `dist`

Add SPA rewrite so routes work on refresh:
- `/*` -> `/index.html`
