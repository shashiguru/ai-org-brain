import Anthropic from '@anthropic-ai/sdk';
import { safeJsonParse } from './utils/safeJsonParse.js';

// Claude client — single source of truth for Anthropic API calls in the server.
// `callClaudeJson` forces Claude to return strict JSON. If ANTHROPIC_API_KEY is
// missing, or the API throws, the caller gets the provided fallback instead of
// a crash. This is what makes the whole app resilient to API outages.

const DEFAULT_MODEL = 'claude-sonnet-4-5';

let client: Anthropic | null = null;

export function getClaudeClient(): Anthropic | null {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null;
  if (!client) {
    client = new Anthropic({ apiKey });
  }
  return client;
}

export function getClaudeModel(): string {
  return process.env.CLAUDE_MODEL || DEFAULT_MODEL;
}

export function isClaudeConfigured(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

export interface ClaudeJsonOptions<T> {
  systemPrompt: string;
  userPrompt: string;
  fallback: T;
  maxTokens?: number;
  temperature?: number;
}

export interface ClaudeJsonResult<T> {
  data: T;
  source: 'claude' | 'fallback';
  error?: string;
}

export async function callClaudeJson<T>({
  systemPrompt,
  userPrompt,
  fallback,
  maxTokens = 2048,
  temperature = 0.3,
}: ClaudeJsonOptions<T>): Promise<ClaudeJsonResult<T>> {
  const claude = getClaudeClient();
  if (!claude) {
    return {
      data: fallback,
      source: 'fallback',
      error: 'ANTHROPIC_API_KEY is not configured.',
    };
  }

  const jsonSystem =
    systemPrompt.trim() +
    '\n\nOUTPUT FORMAT: Return ONLY valid JSON. No markdown, no code fences, no prose.';

  try {
    const response = await claude.messages.create({
      model: getClaudeModel(),
      max_tokens: maxTokens,
      temperature,
      system: jsonSystem,
      messages: [{ role: 'user', content: userPrompt }],
    });

    const textBlock = response.content.find((b) => b.type === 'text');
    const text =
      textBlock && 'text' in textBlock ? String(textBlock.text || '') : '';

    if (!text) {
      return {
        data: fallback,
        source: 'fallback',
        error: 'Empty response from Claude.',
      };
    }

    const parsed = safeJsonParse<T>(text, fallback);
    return { data: parsed, source: 'claude' };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { data: fallback, source: 'fallback', error: message };
  }
}
