# RoomRevive AI

An interactive interior design studio web application built with **React**, **Vite**, **JavaScript**, and **CSS** in a warm ivory, charcoal, and sage green aesthetic.

> **Demo Mode Notice:** By default, RoomRevive AI runs entirely in the browser with **no backend server and no live AI model connected**. Room photo uploads, pixel dimensions, and brightness/tone sampling are computed locally in your browser, while room analysis notes and concept previews are clearly labeled **simulated examples**.

---

## Features

- **Home & Interior Showcase:** Editorial hero section (*"Your Space, Reimagined."*), 4-step workflow overview (*How it Works*), and a filterable *Gallery* with interactive before/after card toggles.
- **Room Upload:** Drag-and-drop or file picker supporting **JPG**, **PNG**, and **WEBP** (up to 15 MB), live preview, file validation errors, image replacement/removal, and optional built-in sample rooms.
- **Room Preferences:** Interactive selectors for room type (`Living Room`, `Bedroom`, `Kitchen`, `Office`), style (`Modern`, `Minimalist`, `Luxury`, `Scandinavian`, `Bohemian`), colour palettes with swatches, furniture preferences, budget tiers, and optional room dimensions.
- **Room Analysis:** Displays exact image pixel dimensions, orientation, and canvas-sampled photo tones alongside clearly labeled simulated insights (never claiming exact physical measurements from a 2D photo).
- **Design Results & Comparison:** Interactive Before/After slider and Side-by-Side comparison view, preference summary, tailored furniture/lighting guidance, **Regenerate Concept**, and **Start Again**.
- **Deployment-Ready Static Build:** Uses relative asset paths (`base: './'` in `vite.config.js`), zero hardcoded `localhost` API URLs, and an isolated AI service layer in `src/services/designService.js`.

---

## Tech Stack

- [React 19](https://react.dev/)
- [Vite 8](https://vite.dev/)
- Vanilla CSS with responsive breakpoints
- [Oxlint](https://oxc.rs/) for fast linting

---

## Local Development

### Prerequisites
- **Node.js** (LTS recommended) and **npm**

### Setup & Run

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev
```

*(On Windows PowerShell, if script execution policy blocks `npm`, run `npm.cmd install` and `npm.cmd run dev` instead.)*

### Useful Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start Vite local development server |
| `npm run build` | Build production static files into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run `oxlint` across source files |

---

## Environment Variables & Live Hugging Face AI Setup

By default, RoomRevive AI runs in **Demo Mode** if no AI backend is configured.

To enable **Live AI Redesign Generation** on Vercel using your custom LoRA model (`Vaneeza090706/roomrevive-interior-lora`):

1. **Create a Hugging Face Space** (Gradio SDK) using the files in the sibling `../huggingface/` folder (`app.py`, `requirements.txt`, `README.md`). Select **ZeroGPU** or GPU hardware so Stable Diffusion 1.5 + LoRA runs fast.
2. **Add Environment Variables in Vercel** (*Project Settings → Environment Variables*):
   - `HF_SPACE_URL` = Your Space's direct URL (e.g., `https://vaneeza090706-roomrevive-ai.hf.space`)
   - `HF_TOKEN` *(optional)* = Your Hugging Face access token if your Space is Private
3. **Redeploy on Vercel:** The `/api/health`, `/api/rooms/analyze`, and `/api/rooms/generate-concept` serverless functions will automatically switch the app from Demo Mode to **Live AI Connected**.

- **Security reminder:** Keep `HF_SPACE_URL` and `HF_TOKEN` as server-side Vercel environment variables (not `VITE_*`), and never commit `.env` files to GitHub.

---

## Deploying to GitHub & Vercel

### 1. Push to GitHub
This repository includes a `.gitignore` that excludes `node_modules/`, `dist/`, `.env*`, private upload folders, temporary files, and `.vercel/`.

```bash
git init
git add .
git commit -m "Initial RoomRevive AI frontend"
git branch -M main
git remote add origin https://github.com/<your-username>/roomrevive-ai.git
git push -u origin main
```

### 2. Deploy on Vercel
1. Go to [vercel.com](https://vercel.com) and click **Add New Project**.
2. Import your GitHub repository (`roomrevive-ai`).
3. Confirm the build settings (Vercel detects Vite automatically):
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Leave Environment Variables empty to deploy in **Demo Mode** (no backend required).
5. Click **Deploy**.
