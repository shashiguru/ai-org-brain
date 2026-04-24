# AI Workflow Manager · Org Brain

Hackathon MVP for **Sembcorp × Temasek** — an agentic AI operating layer for
enterprise workflows.

> An agentic AI system that understands how work actually happens, predicts
> delays, simulates decisions, and triggers actions.

## What it does

Large companies run critical work through a mess of Teams chats, emails, Excel
trackers, and verbal follow-ups. Managers only discover problems after damage
is done.

This MVP ingests messy workflow data (messages + tasks), then:

1. **Analyzes** — extracts the real workflow graph and detects bottlenecks
2. **Diagnoses** — explains the root cause and quantifies dollar risk
3. **Remembers** — retrieves similar past issues and their fixes
4. **Simulates** — runs what-if on a recommended intervention
5. **Acts** — dispatches concrete Genspark-style actions (notify, reassign,
   escalate, sync) to unblock the workflow

The demo scenario is a blocked wind turbine maintenance approval at a Sembcorp
wind farm — a $36K revenue risk that drops to $12K after the AI fix.

## Agentic architecture

```
Supervisor Agent
 └─ Planner Agent  → produces a 6-step plan
 ├─ Analyzer Agent  → extractWorkflow + detectBottlenecks
 ├─ Diagnosis Agent → analyzeRootCause + calculateBusinessImpact (+ memory)
 ├─ Simulation Agent → simulateFix
 └─ Action Agent    → triggerAction (Genspark orchestration)
```

**Sponsor alignment**

- **Claude** — reasoning layer: skills, planner, subagents, supervisor, memory.
  Every skill and agent has a `TODO(claude)` marker at the exact integration
  point.
- **Genspark** — action orchestration. `actionAgent` + `triggerAction` model
  the Genspark dispatch to Teams, email, SAP, etc.

## Tech stack

- **Frontend** — React 18, TypeScript, Vite, Tailwind CSS, `lucide-react`
- **Backend** — Node.js, Express, TypeScript, `@anthropic-ai/sdk`, `tsx`
- **Reasoning** — Claude (`claude-3-5-sonnet-latest` by default)
- **Action layer** — Genspark-style orchestration (mocked, dynamic from Claude output)

The frontend talks to the backend via `/api/*`. The Vite dev server proxies
those calls to the Express server on port `3001`. If the backend is offline or
`ANTHROPIC_API_KEY` is missing, the UI gracefully falls back to deterministic
demo data — the app never breaks.

## Run locally

1. Install dependencies.

   ```bash
   npm install
   ```

2. (Optional but recommended) Create your `.env` from the template and paste
   your Anthropic key. Without a key the backend still boots and serves
   fallback data — useful for offline demos.

   ```bash
   cp .env.example .env
   # edit .env and set ANTHROPIC_API_KEY
   ```

3. Run the backend + frontend together:

   ```bash
   npm run dev:all
   ```

   or in two terminals:

   ```bash
   npm run server   # Express backend on http://localhost:3001
   npm run dev      # Vite frontend on http://localhost:5173
   ```

4. Open the URL printed by Vite. The top bar shows a live badge:
   **Claude live** / **Claude partial** / **Demo fallback**.

## Backend API

All endpoints live under `/api` and are CORS-enabled.

| Method | Path                        | Purpose                                                 |
| ------ | --------------------------- | ------------------------------------------------------- |
| GET    | `/api/health`               | Check if Claude is configured and which model is used.  |
| POST   | `/api/supervisor/run`       | Full agentic swarm: plan → analyze → diagnose → simulate. |
| POST   | `/api/workflow/analyze`     | Analyzer + Diagnosis agents only.                        |
| POST   | `/api/workflow/simulate`    | Simulation agent over a given analysis.                  |
| POST   | `/api/chat`                 | Grounded Claude answer over workflow + current analysis.|
| POST   | `/api/escalation/brief`    | Drafts a professional escalation email.                  |
| POST   | `/api/genspark/apply-action`| Genspark-style orchestrated actions + workflow diff.    |

## File structure

```
server/
  index.ts                     — Express server & routes
  claudeClient.ts              — Anthropic SDK wrapper + strict-JSON helper
  agents/
    supervisorAgent.ts          — orchestrates the swarm
    analyzerAgent.ts            — workflow + bottlenecks
    diagnosisAgent.ts           — root cause + impact
    simulationAgent.ts          — before/after prediction
    chatAgent.ts                — grounded Q&A
    escalationAgent.ts          — escalation email draft
    gensparkActionAgent.ts      — Genspark-style orchestration (mocked)
  utils/
    safeJsonParse.ts            — robust JSON extractor for LLM output
    workflowContext.ts          — shared Claude context builder
    fallbackData.ts             — deterministic fallbacks per agent

src/
  App.tsx                      — wires live supervisor + fallback
  api/
    orgBrainApi.ts              — typed fetch client for /api
    orgBrainMapper.ts           — backend DTO → UI types
  data/mockWorkflow.ts         — scenario messages + tasks (fallback)
  types/workflow.ts            — shared TS types
  memory/workflowMemory.ts     — long-term memory of past fixes
  agents/, skills/             — local fallback agents (used before/after backend replies)
  components/layout, views/    — app shell and view components
```

## Demo flow (3 minutes)

1. App loads → Supervisor runs → dashboard populates with workflow graph,
   alerts, agent trace, AI insight, and memory recall.
2. Click **Simulate Fix** → side-by-side before/after prediction (3d → 1d,
   $24K saving, health 62% → 87%).
3. Click **Apply Fix via Genspark** → action log streams in, workflow graph
   visibly updates (Finance Review → Escalated, Site Manager Approval →
   In Progress), KPIs improve.
4. Ask the AI chat "Why is this delayed?" or "How did agents decide this?"
   for grounded, workflow-aware answers.
