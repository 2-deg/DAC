# Data Analytics Universe — Multi-Platform Deployment Guide

This repository is pre-configured for **zero-backend static hosting** on **Netlify**, **Vercel**, and **Render** from the exact same GitHub repository (`2-deg/DAC`, branch `main`).

All 60 lessons, 6 interactive studios (including browser-side **SQLite-Wasm**), 7 CSV datasets, Excel workbook downloads, and SVG diagrams run 100% in the browser — **no paid services or backend servers required**.

---

## Quick Settings Comparison Table

| Setting | Netlify | Vercel | Render (Static Site) |
| :--- | :--- | :--- | :--- |
| **Service Type** | Static Site | Static / Vite Project | Static Site (`runtime: static`) |
| **Config File** | `netlify.toml` (auto-detected) | `vercel.json` (auto-detected) | `render.yaml` (Blueprint) or Manual |
| **Branch** | `main` | `main` | `main` |
| **Root / Base Directory** | `web` *(set in `netlify.toml`)* | `.` *(repo root)* | `.` *(repo root, leave blank)* |
| **Install Command** | `npm ci` *(inside `web`)* | `npm --prefix web ci` | *(included in Build Command)* |
| **Build Command** | `npm ci && npm run build` | `npm --prefix web run build` | `npm --prefix web ci && npm --prefix web run build` |
| **Publish / Output Directory** | `dist` *(inside `web`)* | `web/dist` | `web/dist` |
| **Node.js Version** | `22` | `22` (`.nvmrc`) | `22` (`NODE_VERSION=22`) |
| **SPA Rewrite Rule** | `/*` → `/index.html` (`200`) | `/(.*)` → `/index.html` | `/*` → `/index.html` (Rewrite) |

---

## 1. Deploy on Render (Static Site)

### Option A — One-Click Blueprint (Recommended on Android)
1. Open [dashboard.render.com](https://dashboard.render.com) in your browser.
2. Tap **New +** → **Blueprint**.
3. Select your GitHub repository (`2-deg/DAC`) and branch `main`.
4. Render automatically reads `render.yaml`, installs dependencies inside `web/`, builds `web/dist`, sets `NODE_VERSION=22`, and configures the SPA rewrite rule (`/*` → `/index.html`).
5. Tap **Apply** and wait ~1–2 minutes for the live URL.

### Option B — Manual Static Site Setup
1. Tap **New +** → **Static Site** and connect `2-deg/DAC`.
2. Enter these exact values:
   - **Branch:** `main`
   - **Root Directory:** *(leave blank)*
   - **Build Command:** `npm --prefix web ci && npm --prefix web run build`
   - **Publish Directory:** `web/dist`
3. Under **Environment Variables**, add `NODE_VERSION` = `22`.
4. Under **Redirects/Rewrites**, add:
   - **Source:** `/*`
   - **Destination:** `/index.html`
   - **Action:** `Rewrite`
5. Tap **Create Static Site**.

---

## 2. Deploy on Vercel

1. Open [vercel.com/new](https://vercel.com/new) and import `2-deg/DAC`.
2. Leave **Root Directory** as `.` (repo root) — Vercel automatically detects `vercel.json`.
3. Tap **Deploy**. Deep links (`/lesson/M01-C01-L01`), `/sql-wasm.wasm`, and `/assets/*` work automatically.

---

## 3. Deploy on Netlify

1. Open [app.netlify.com](https://app.netlify.com) → **Add new site** → **Import an existing project** → **GitHub** → `2-deg/DAC`.
2. Netlify automatically reads `netlify.toml` (`base = "web"`, `command = "npm ci && npm run build"`, `publish = "dist"`, `NODE_VERSION = "22"`).
3. Tap **Deploy site**.

---

## Troubleshooting

- **`Publish directory dist does not exist!`**
  - Cause: Publish directory was set to `dist` while Root Directory was the repo root.
  - Fix: Set **Publish Directory** to `web/dist` and **Build Command** to `npm --prefix web ci && npm --prefix web run build`.
- **404 on refreshing `/lesson/M01-C01-L01`**
  - Cause: Missing SPA rewrite rule.
  - Fix: Ensure `/*` → `/index.html` (`Rewrite` / status `200`) is enabled (already included in `render.yaml`, `netlify.toml`, `vercel.json`, and `web/public/_redirects`).
- **SQLite-Wasm fails to load**
  - Verify `web/dist/sql-wasm.wasm` is present and served with `Content-Type: application/wasm` (configured in all three platform config files).
