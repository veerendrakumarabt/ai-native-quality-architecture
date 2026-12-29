# AI-Native Quality Engineering Architecture

An enterprise-grade **Quality Engineering & SDET Reference Architecture** demonstrating how to combine deterministic UI and **Kafka/Avro event-driven automation** with **Agentic Test Generation (Playwright MCP)**, **GDPR-Compliant AI Failure Triage**, and **LLM Evaluation Gates (Promptfoo)** in CI/CD.

---

## Architecture Overview

```mermaid
flowchart TD
    A[Pull Request / Code Push] --> B[GitHub Actions CI/CD]
    B --> C[Playwright UI + Kafka Avro Suite]
    C -->|Pass| D[Promptfoo AI Quality & Security Gate]
    C -->|Fail| E[GDPR & PII Sanitization Middleware]
    E -->|Redacts IBANs, Tokens, Emails| F[Gemini Structured RCA Engine]
    F -->|JSON Classification| G[Automated PR Triage Comment]
    D -->|Anti-Hallucination & Prompt Injection Checks| H[Merge Gate Ready]
```

---

## Core Engineering Pillars

### 1. Autonomous Test Authoring (`Playwright MCP` + `CLAUDE.md`)
- **Model Context Protocol (`.mcp.json`):** Connects AI coding agents (Claude Code CLI / Cursor) directly to live browser accessibility trees rather than relying on static HTML copy-pasting.
- **Architectural Guardrails (`CLAUDE.md`):** Enforces strict user-facing locator strategies (`getByRole`, `getByLabel`, `getByTestId`), atomic test isolation, and zero hardcoded waits.

### 2. Event-Driven Kafka & Avro Contract Testing (`schemas/` + `tests/api/`)
- **Schema Registry Contract Validation (`avsc`):** Validates SEPA Instant payment producer payloads against Apache Avro schemas (`sepa-payment-event.avsc`), verifying binary wire-format roundtrip serialization and catching breaking enum/field changes before consumer failures occur.

### 3. GDPR-Safe Automated Failure Triage (`scripts/ai-triage.ts`)
- **Recursive Report Ingestion:** Parses nested Playwright JSON reports (`test-results/report.json`) including full execution call logs.
- **PII & Secret Redaction Middleware:** Strips European IBANs, Bearer tokens, card/account numbers, and email addresses via regex sanitization before external LLM inference.
- **Deterministic Root Cause Classification:** Categorizes failures into strict JSON schemas (`UI_LOCATOR_DRIFT`, `BACKEND_API_ERROR`, `KAFKA_SCHEMA_MISMATCH`, `ENV_TIMEOUT`) with multi-model fallback resilience and posts actionable fixes directly onto Pull Requests.

### 4. Non-Deterministic AI Quality & Security Gate (`evals/promptfooconfig.yaml`)
- **Hallucination & Grounding Assertions:** Uses **Promptfoo** in CI/CD to verify that FinTech AI assistants stay strictly grounded in retrieved context without fabricating fees or limits.
- **Adversarial & Prompt Injection Testing:** Validates resistance against system-prompt override attempts and API key extraction.

---

## Project Structure

```text
ai-native-quality-architecture/
├── .github/workflows/quality-gate.yml       # GitHub Actions CI/CD + PR Triage + LLM Eval Gate
├── .mcp.json                                # Playwright MCP server configuration
├── CLAUDE.md                                # Architectural guardrails for AI coding agents
├── schemas/
│   └── sepa-payment-event.avsc              # Apache Avro contract schema for SEPA events
├── tests/
│   ├── ui/
│   │   └── todo.spec.ts                     # Playwright UI E2E checkout validation
│   └── api/
│       └── kafka-avro-contract.spec.ts      # Kafka Avro serialization & breaking-change suite
├── scripts/
│   └── ai-triage.ts                         # GDPR-sanitized failure triage & RCA engine
├── evals/
│   └── promptfooconfig.yaml                 # Promptfoo hallucination & security test suite
├── playwright.config.ts                     # JSON reporter & trace retention configuration
├── tsconfig.json                            # Strict TypeScript 6.0 configuration
└── README.md                                # Architecture overview & setup guide
```

---

## Quick Start

```bash
# 1. Install dependencies & Playwright browser
npm install
npx playwright install chromium

# 2. Configure your Gemini API key
echo "GEMINI_API_KEY=your_api_key_here" > .env

# 3. Run Playwright UI & Kafka Avro contract tests
npx playwright test

# 4. Run GDPR-Safe AI Failure Triage (analyzes failed test-results/report.json)
npx tsx scripts/ai-triage.ts

# 5. Run Promptfoo LLM Quality & Security Evaluations
npx promptfoo eval -c evals/promptfooconfig.yaml --env-file .env --no-cache -j 1
```