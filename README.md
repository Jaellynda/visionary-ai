# Visionary AI: text-to-image with prompt transparency

![tests](https://github.com/Jaellynda/visionary-ai/actions/workflows/ci.yml/badge.svg)

A text-to-image web app built around one question: **how do we get image models to depict people of colour accurately and with dignity, and how do we make that intervention visible instead of hidden?**

Image generators are known to reproduce narrow beauty standards, light darker skin poorly, and fall back on stereotypes. This app adds optional **representation guidance** to prompts, and every image shows the **exact prompt sent to the model**, so the user can see, turn off, and judge what the app added.

## Features

- **Prompt transparency:** each image has an "Exact prompt sent to the model" panel. Nothing is added silently.
- **Representation guidance (toggle):** asks for accurate skin tones, hair textures, and features, plus good lighting on darker skin. It's on by default and can be turned off per generation.
- **Style presets:** cinematic, portrait, editorial, vibrant, natural light, painterly.
- **Private history:** generations are stored only in the browser (IndexedDB). There are no accounts and no remote database, and you can delete images one at a time or all at once.
- **Pluggable models:** any Hugging Face text-to-image model (default `FLUX.1-schnell`), or a **demo mode** that needs no API key.
- **Server-side key handling:** the API token stays on the server, with input validation and per-IP rate limiting.

## Architecture

```
React (Vite + Tailwind)                     Node server (no framework)
┌──────────────────────────┐  POST /api/generate  ┌───────────────────────────┐
│ PromptInput  ─ style,    │ ───────────────────► │ prompt.js  builds final   │
│   representation toggle  │                      │   prompt (single source)  │
│ MediaGallery ─ shows     │ ◄─────────────────── │ providers.js → Hugging    │
│   image + final prompt   │  {image, finalPrompt,│   Face Inference / mock   │
│ history.js  ─ IndexedDB  │   model}             │ rate limit, size limits   │
└──────────────────────────┘                      └───────────────────────────┘
```

The whole backend is about 150 lines using only Node built-ins (`http`, `fetch`), and the prompt logic lives in one file that can be audited.

## Run it

Requires Node 22+.

```bash
npm install
cp .env.example .env        # add HF_TOKEN for real images, or leave empty for demo mode
npm run dev                 # web on http://localhost:5173, API on :8787
```

Production: `npm run build && npm start` serves the built app and API from one process.

```bash
npm test      # prompt-builder + API tests (node:test)
npm run lint
```

## Why this matters

Most text-to-image tools rewrite prompts behind the scenes. That can quietly change results and leaves users unable to tell what the model actually received. Showing the final prompt treats prompt engineering as a design decision people can see and question, which also makes it something that can be studied.

## Limitations and next steps

- Prompt guidance only nudges a model. It can't fix biases in the training data, and results vary by model.
- **Evaluation:** the next step is a small study that generates the same prompts with guidance on and off, then has people rate representation quality. That would show whether the guidance helps and whether it introduces new stereotypes.
- Add model cards and safety filtering for deployment beyond a personal demo.

## Tech stack

React 18 · Vite · Tailwind CSS · Radix UI · Framer Motion · Node.js · Hugging Face Inference API
