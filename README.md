# AI-Native Quality Engineering Architecture

An enterprise-grade **Quality Engineering & SDET Reference Architecture** demonstrating how to combine deterministic end-to-end test automation with **Agentic Test Generation (Playwright MCP)**, **GDPR-Compliant AI Failure Triage**, and **LLM Evaluation Gates (Promptfoo)** in CI/CD.

---

## Architecture Overview

```mermaid
flowchart TD
    A[Pull Request / Code Push] --> B[GitHub Actions CI/CD]
    B --> C[Playwright TypeScript Suite]
    C -->|Pass| D[Promptfoo AI Quality & Security Gate]
    C -->|Fail| E[GDPR & PII Sanitization Middleware]
    E -->|Redacts IBANs, Tokens, Emails| F[Gemini Structured RCA Engine]
    F -->|JSON Classification| G[Automated PR Triage Comment]
    D -->|Anti-Hallucination & Prompt Injection Checks| H[Merge Gate Ready]
```

---

## Project Structure

```text
ai-native-quality-architecture/
├── .github/workflows/quality-gate.yml   # GitHub Actions CI/CD + PR Triage + LLM Eval Gate
├── .mcp.json                            # Playwright MCP server configuration
├── CLAUDE.md                            # Architectural guardrails for AI coding agents
├── evals/promptfooconfig.yaml           # Promptfoo hallucination & security test suite
├── scripts/ai-triage.ts                 # GDPR-sanitized failure triage & RCA engine
├── tests/ui/todo.spec.ts                # Playwright UI E2E validation suite
├── playwright.config.ts                 # JSON reporter & trace retention configuration
├── tsconfig.json                        # Strict TypeScript 6.0 configuration
└── README.md                            # Architecture overview & setup guide
```

---

## Quick Start

```bash
# 1. Install dependencies & Playwright browser
npm install
npx playwright install chromium

# 2. Configure your Gemini API key
echo "GEMINI_API_KEY=your_api_key_here" > .env

# 3. Run Playwright E2E suite
npx playwright test

# 4. Run GDPR-Safe AI Failure Triage (analyzes failed test-results/report.json)
npx tsx scripts/ai-triage.ts

# 5. Run Promptfoo LLM Quality & Security Evaluations
npx promptfoo eval -c evals/promptfooconfig.yaml --env-file .env --no-cache -j 1
```