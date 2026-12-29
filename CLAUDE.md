# Quality Engineering Standards for AI Agents

## Playwright Rules
- ALWAYS use user-facing locators (`getByRole`, `getByLabel`, `getByTestId`). NEVER use brittle XPath or CSS class chains.
- Follow the Page Object Model pattern under `tests/pages/`.
- Every test must be atomic, independent, and avoid hard `waitForTimeout()` calls.
- When using Playwright MCP, verify every generated selector against the live browser session before saving the file.
