// Robust JSON parser for LLM outputs.
// Claude occasionally wraps JSON in markdown code fences or prefixes it with
// commentary. This utility strips that noise and tries to extract the largest
// valid JSON object/array from the text. If parsing still fails, it returns
// the provided fallback so the API layer never crashes.

export function safeJsonParse<T = unknown>(raw: string, fallback: T): T {
  if (!raw || typeof raw !== 'string') return fallback;

  const cleaned = stripCodeFences(raw).trim();

  const direct = tryParse<T>(cleaned);
  if (direct !== undefined) return direct;

  const extracted = extractJsonBlock(cleaned);
  if (extracted) {
    const parsed = tryParse<T>(extracted);
    if (parsed !== undefined) return parsed;
  }

  return fallback;
}

function stripCodeFences(text: string): string {
  return text
    .replace(/^```(?:json|JSON)?\s*/gm, '')
    .replace(/```\s*$/gm, '')
    .trim();
}

function tryParse<T>(text: string): T | undefined {
  try {
    return JSON.parse(text) as T;
  } catch {
    return undefined;
  }
}

function extractJsonBlock(text: string): string | null {
  const firstBrace = text.indexOf('{');
  const firstBracket = text.indexOf('[');

  let start = -1;
  let openChar = '';
  let closeChar = '';

  if (firstBrace === -1 && firstBracket === -1) return null;
  if (firstBrace === -1 || (firstBracket !== -1 && firstBracket < firstBrace)) {
    start = firstBracket;
    openChar = '[';
    closeChar = ']';
  } else {
    start = firstBrace;
    openChar = '{';
    closeChar = '}';
  }

  let depth = 0;
  let inString = false;
  let escape = false;

  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (inString) {
      if (escape) {
        escape = false;
      } else if (ch === '\\') {
        escape = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
      continue;
    }
    if (ch === openChar) depth++;
    else if (ch === closeChar) {
      depth--;
      if (depth === 0) {
        return text.slice(start, i + 1);
      }
    }
  }
  return null;
}
