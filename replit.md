# IDAMS — Interstellar Datacenter Management System

A real-time management dashboard and simulation system built for the Stanford x DeepMind Hackathon (July 2026). Models and automates the operation of off-grid, off-planet, and deep-sea data centers.

## Stack

- **Frontend**: Vanilla JS + CSS (no framework)
- **Bundler**: Vite 8
- **AI**: Google Gemini 3.5 Flash (optional — has offline mock fallback)

## Running the app

```bash
npm run dev
```

The dev server runs on port 5173. The workflow `Dev Server` is configured to start it automatically.

## AI Operator (Gemini)

Two modes:
1. **Mock mode (default)** — works offline, no key needed. All animations and simulations run immediately.
2. **Live Gemini mode** — click "Configure AI Operator" in the header, paste a Google AI Studio API key. Stored in `localStorage`.

## Project structure

```
index.html          # Semantic HTML5 layout (3-column HUD dashboard)
vite.config.js      # Vite config (host/port for Replit)
src/
  main.js           # Core app loop, render ticks, animations, event hooks
  style.css         # Neon HUD styles, animations, layouts
  telemetry.js      # Physics simulation engine
  gemini.js         # Gemini API client with mock fallback
system_prompt.txt   # Prompt templates & JSON schemas for Google AI Studio
```

## User preferences

- Keep the existing project structure and stack — do not restructure or migrate.
