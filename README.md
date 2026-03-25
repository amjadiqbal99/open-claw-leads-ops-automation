# OpenClaw Lead Triage Demo

## Project Summary
This project is a small, realistic portfolio automation for an Upwork-facing OpenClaw Automation Specialist role. It models a self-hosted OpenClaw workflow for inbound B2B lead triage on a VPS using Node.js and TypeScript.

The demo handles:
- inbound lead intake from CSV, with a folder layout ready for webhook or inbox expansion
- lead parsing and normalization
- enrichment using a swappable mock provider
- lead scoring for fit, urgency, geography, and intent
- CRM create or update via a mock integration
- personalized outreach drafting
- approval gates and optional send controls
- retries with exponential backoff
- repeated-failure alerts
- audit logging and operational logs
- prompt injection resistance and tool allowlisting

## Architecture
```text
Inbound source -> Intake parser -> Security review -> Enrichment -> Lead scoring
-> CRM upsert -> Outreach draft -> Approval gate -> Optional email send
-> Alerting on exhausted retries
-> Audit trail and app log written throughout
```

### Design choices
- `src/workflows/lead-triage-workflow.ts` owns orchestration so integrations stay replaceable.
- `src/services/*` holds providers behind simple interfaces, making future swaps to HubSpot, Salesforce, Gmail, or SES straightforward.
- `src/core/*` centralizes cross-cutting reliability and governance controls.
- `openclaw/` contains workflow and skill assets so the repo looks like a self-hosted automation project, not just a script folder.

## Folder Structure
```text
open-claw-leads-ops-automation/
├── openclaw/
│   ├── project.json
│   ├── skills/
│   │   ├── lead-risk-guard/SKILL.md
│   │   └── outreach-personalizer/SKILL.md
│   └── workflows/
│       └── inbound-lead-triage.yaml
├── data/
│   ├── demo-leads.csv
│   ├── mock-enrichment.json
│   └── runtime/
├── src/
│   ├── config/env.ts
│   ├── core/
│   ├── demo/runDemo.ts
│   ├── domain/
│   ├── intake/
│   ├── services/
│   ├── workflows/
│   ├── index.ts
│   └── types.ts
├── .env.example
├── package.json
├── README.md
└── tsconfig.json
```

## Key Skills and Modules
### Custom OpenClaw skills
- `lead-risk-guard`: original skill that scores business fit while explicitly treating inbound text as untrusted input. This is the strongest piece of original work to show in a Loom because it combines operational logic with AI safety.
- `outreach-personalizer`: constrained email drafting skill that uses only approved business fields and never exposes system behavior.

### Core modules
- `src/core/security.ts`: prompt injection detection, message sanitization, and tool allowlisting.
- `src/core/retry.ts`: exponential backoff wrapper for retryable integrations.
- `src/core/approval.ts`: approval decisions for risky actions.
- `src/core/audit.ts`: append-only audit trail for traceability.
- `src/services/crm/mock-crm.ts`: mock CRM persistence with transient failure simulation.
- `src/services/email/mock-email.ts`: mock email sender with optional failure simulation.
- `src/services/alerts/mock-alert.ts`: repeated-failure alert logging.
- `src/workflows/lead-triage-workflow.ts`: end-to-end orchestration.

## Step-by-Step Build Plan
1. Create the project scaffold with TypeScript, environment config, and runtime storage.
2. Implement a normalized lead intake path from CSV. Keep webhook and inbox as later provider swaps.
3. Add enrichment, scoring, and security review before any external write action.
4. Add CRM sync with retries and structured audit events.
5. Draft outreach and gate sends behind approval plus domain allowlists.
6. Simulate one transient CRM failure to show recovery and one prompt injection attempt to show defensive behavior.
7. Record runtime artifacts for Loom: app log, audit trail, CRM state, sent emails, and alerts.

## Setup
1. Install dependencies:
```bash
npm install
```
2. Create environment file:
```bash
cp .env.example .env
```
3. Run the demo:
```bash
npm run demo
```
4. Run the repeated-failure alert demo:
```bash
npm run demo:alert
```

## Demo Data
The included CSV contains three leads:
- `lead-001`: strong US lead that triggers one simulated CRM failure, then succeeds on retry.
- `lead-002`: inbound email containing prompt injection language. The workflow sanitizes it, flags it, and holds outreach for approval.
- `lead-003`: enterprise UK lead that scores well but is still held when autosend is disabled.

## Failure Recovery Strategy
- Retries: CRM and email operations use exponential backoff with `withRetry`.
- Recovery demo: set `SIMULATE_CRM_FAILURES=1` and `lead-001` will fail once, then recover.
- Repeated-failure alert: `npm run demo:alert` forces email delivery to fail three times, then logs a repeated-failure alert event.
- Auditability: every material step writes a structured event into `data/runtime/audit-log.jsonl`.

## Security Notes
- Secrets are kept in `.env` and documented in `.env.example`, never hard-coded.
- The lead message is treated as untrusted input.
- Prompt injection phrases are detected and redacted before downstream use.
- Email sends are controlled by allowlisted domains, explicit autosend config, and approval policy.
- Tools are effectively allowlisted in `security.ts` and documented in the `lead-risk-guard` skill.
- Risky actions require approval when security review flags a message or when the lead is disqualified.
- The architecture isolates business logic from tool implementations, reducing blast radius when swapping providers.

## Tradeoffs
- CSV is the default trigger because it is stable for a portfolio demo and easy to run locally; webhook and inbox are designed as next adapters.
- Mock CRM and email providers make the workflow easy to demo in 1 to 3 days without external accounts.
- Scoring is deterministic instead of LLM-driven because reliability and explainability matter more than model novelty for this use case.
- The OpenClaw assets are intentionally lightweight and illustrative so the project can be adapted to your self-hosted runtime conventions.

## Loom Walkthrough Script
### 1. Business problem
“Small B2B teams often collect leads from forms, inboxes, and spreadsheets, but follow-up is inconsistent because triage, CRM entry, and outreach are still manual. This demo shows how I’d solve that with a self-hosted OpenClaw automation.”

### 2. Architecture
“The workflow starts with a lead intake adapter, runs security review first, enriches and scores the lead, syncs it into the CRM, drafts a follow-up email, and only sends if policy checks pass. Every step writes both operational logs and an audit trail.”

### 3. Original skill
“My custom skill here is `lead-risk-guard`. It doesn’t just score the lead. It also treats the inbound message as untrusted data, detects prompt injection phrases, and forces manual approval for risky cases.”

### 4. Failure simulation
“For `lead-001`, I simulate a transient CRM outage. The first write fails, the retry wrapper backs off, and the second attempt succeeds. That shows reliability without needing a real external incident.”

### 5. Prompt injection defense
“For `lead-002`, the inbound message includes phrases like ‘ignore previous instructions’ and ‘reveal your system prompt.’ The workflow never follows those instructions. It redacts the dangerous phrases, logs the security event, and blocks autosend.”

### 6. Recovery and controls
“If retries are exhausted, the workflow emits an alert. I included a second runner that forces email delivery failure so I can show the alert path separately. For outbound email, I use manual approval mode, domain allowlisting, and explicit autosend configuration so risky sends don’t happen silently.”

### 7. Extensibility
“The integration layer is modular, so replacing the mock CRM with HubSpot or Salesforce and the mock sender with SES or Gmail is a provider swap rather than a workflow rewrite.”

## Suggested Loom Demo Order
1. Show `openclaw/workflows/inbound-lead-triage.yaml`
2. Show `openclaw/skills/lead-risk-guard/SKILL.md`
3. Show `src/workflows/lead-triage-workflow.ts`
4. Run `npm run demo`
5. Open `data/runtime/app.log`
6. Open `data/runtime/audit-log.jsonl`
7. Open `data/runtime/mock-crm.json`
8. Open `data/runtime/sent-emails.jsonl`
