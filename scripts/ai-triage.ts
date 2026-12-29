import fs from 'fs';
import 'dotenv/config';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// GDPR & Secret Masking Middleware (Strips IBANs, Emails, Tokens before AI processing)
function sanitizeLogs(rawText: string): string {
  return rawText
    .replace(/\u001b\[[0-9;]*m/g, '') // Strip ANSI terminal color codes
    .replace(/Bearer\s+[A-Za-z0-9\-._~+/]+=*/g, 'Bearer [REDACTED_TOKEN]')
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[REDACTED_EMAIL]')
    .replace(/\b[A-Z]{2}\d{2}[A-Z0-9]{11,30}\b/g, '[REDACTED_IBAN]')
    .replace(/\b\d{12,19}\b/g, '[REDACTED_CARD_OR_ID]');
}

// Recursively extract failures across nested test.describe() blocks
function collectFailures(suites: any[], failures: string[] = []): string[] {
  for (const suite of suites || []) {
    for (const spec of suite.specs || []) {
      for (const test of spec.tests || []) {
        if (test.status === 'unexpected') {
          const result = test.results?.[0];
          const allErrors = (result?.errors || [])
            .map((e: any) => e.stack || e.message)
            .join('\n');
          const fullError = allErrors || result?.error?.stack || result?.error?.message || 'Unknown error';
          failures.push(`Test: ${spec.title}\nError & Call Log:\n${fullError}`);
        }
      }
    }
    if (suite.suites) {
      collectFailures(suite.suites, failures);
    }
  }
  return failures;
}



async function runTriage() {
  const reportPath = 'test-results/report.json';
  if (!fs.existsSync(reportPath)) {
    console.log('No test report found at test-results/report.json');
    return;
  }

  const report = JSON.parse(fs.readFileSync(reportPath, 'utf-8'));
  const failures = collectFailures(report.suites);

  if (failures.length === 0) {
    console.log('✅ All tests passed! No AI failure triage needed.');
    return;
  }

  const sanitizedFailures = sanitizeLogs(failures.join('\n---\n')).slice(0, 4000);
  console.log('🔍 Sending GDPR-sanitized failure log to Gemini...\n');

  const modelsToTry = ['gemini-helium', 'gemini-3.5-flash-lite'];
  let summary = '';

  for (const modelName of modelsToTry) {
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: sanitizedFailures,
        config: {
                    systemInstruction: `You are a Principal SDET triage bot for a European FinTech platform. Analyze the sanitized Playwright failure and respond ONLY in valid JSON with keys:
- "category": strictly apply these rules:
  * "UI_LOCATOR_DRIFT": if the error log shows Playwright timed out waiting for a UI locator (e.g., "waiting for getByRole", "waiting for getByLabel", "waiting for locator") because the element or button text changed or is missing.
  * "ENV_TIMEOUT": ONLY if page.goto() timed out or a network/API request hung (e.g., "page.goto: Timeout", "ERR_CONNECTION_REFUSED", "504 Gateway Timeout").
  * "BACKEND_API_ERROR": if an API assertion or HTTP response returned 4xx/5xx.
  * "KAFKA_SCHEMA_MISMATCH": if Avro/JSON schema validation or topic consumer assertion failed.
- "rootCause": concise 1-sentence technical explanation naming the exact missing locator or endpoint
- "suggestedFix": actionable Playwright locator or code fix`,

          responseMimeType: 'application/json',
        },
      });
      summary = response.text || '{}';
      break;
       } catch (err: any) {
      if ([404, 429, 503].includes(err?.status)) {
        console.warn(`⚠️ Model ${modelName} unavailable (${err.status}), trying fallback...`);
        continue;
      }
      throw err;
    }

  }

  if (!summary) {
    throw new Error('All configured Gemini models returned 404. Check available models in Google AI Studio.');
  }

  fs.writeFileSync('test-results/triage-summary.json', summary);
  console.log('🤖 AI Triage Summary:\n', summary);
}

runTriage();
