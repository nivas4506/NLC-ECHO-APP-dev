# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

Project overview
- Status: This repo currently contains a high-level plan (see README.md) but no initialized code or tooling yet.
- Intended structure (from README):
  - apps/web: User-facing web client (streaming, lessons, composer UI)
  - apps/api: Backend APIs (auth, media, sessions, scoring, content)
  - packages/simulations: Reusable simulation engines (ear training, rhythm, ensemble balance)
  - packages/tune-composer: Composition editor components and MIDI tooling
  - docs: Product specs, architecture, and onboarding

Commands (build, lint, test)
- Current status: No build, lint, or test commands are defined yet in the repo.
- How to discover commands once tooling is initialized (PowerShell):
  - Find potential JavaScript/TypeScript workspaces or packages:
    ```powershell path=null start=null
    Get-ChildItem -Recurse -Filter package.json | Select-Object -ExpandProperty FullName
    ```
  - If package.json files are present, inspect scripts:
    ```powershell path=null start=null
    Get-Content .\package.json
    ```
    or for a package at a path:
    ```powershell path=null start=null
    Get-Content .\apps\web\package.json
    ```
  - Detect Python projects:
    ```powershell path=null start=null
    Get-ChildItem -Recurse -Filter pyproject.toml, requirements.txt | Select-Object -ExpandProperty FullName
    ```
  - Detect other common build/test configs:
    ```powershell path=null start=null
    Get-ChildItem -Recurse -Include tsconfig.json, vite.config.*, jest.config.*, vitest.config.*, pytest.ini, tox.ini, Makefile, Dockerfile -File
    ```
- Once tooling exists, prefer running scripts from the workspace root (if using a monorepo tool) or within each package. Check the discovered config to determine the correct command runner (e.g., npm, pnpm, yarn, pytest, make). Do not assume a tool until its config exists in the repo.

High-level architecture (planned)
- Web client (apps/web)
  - UX for on-demand and live streaming, lesson playback, and interactive learning flows.
  - Composer UI: piano roll, notation/staff view, MIDI import/export, editing tools.
- Backend APIs (apps/api)
  - Auth, content models (tracks, lessons, sessions), media ingest/encode/stream pipeline.
  - Live sessions: signaling and low-latency transport (per README, WebRTC is expected).
  - Scoring/assessment for learning modules.
- Simulation engines (packages/simulations)
  - Core logic for ear training, rhythm/tempo coaching, ensemble balance, chord progression drills.
  - Designed to be reusable across web client flows and potentially other apps.
- Tune composer package (packages/tune-composer)
  - UI components and utilities for composition and arrangement workflows.
  - MIDI tooling shared with apps/web.
- Docs (docs)
  - Product specs, architecture decisions, onboarding materials for contributors and agents.

Important sources
- README.md is currently the authoritative plan. No other rule or configuration files (e.g., CLAUDE.md, .cursor/rules, GitHub Copilot instructions) are present at this time.

Notes for future setup
- When initializing the monorepo, consider placing workspace-level scripts at the root (for build, lint, test, typecheck, format) and package-specific scripts in each app/package. Add CI configuration after commands are stable so agents can run checks consistently.
