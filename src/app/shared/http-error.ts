import { HttpErrorResponse } from '@angular/common/http';

const DIRECT_ERROR_KEYS = ['msg', 'detail', 'message', 'error'] as const;

function extractBodyMessage(body: unknown): string | null {
  if (typeof body === 'string') {
    return body.trim() || null;
  }

  if (!body || typeof body !== 'object' || body instanceof ProgressEvent || body instanceof ErrorEvent) {
    return null;
  }

  const record = body as Record<string, unknown>;

  for (const key of DIRECT_ERROR_KEYS) {
    const value = record[key];
    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }
  }

  const parts: string[] = [];
  for (const [field, value] of Object.entries(record)) {
    const text = formatFieldError(value);
    if (!text) {
      continue;
    }
    parts.push(field === 'non_field_errors' ? text : `${field}: ${text}`);
  }

  return parts.length > 0 ? parts.join('; ') : null;
}

function formatFieldError(value: unknown): string | null {
  if (typeof value === 'string') {
    return value.trim() || null;
  }
  if (Array.isArray(value)) {
    const messages = value
      .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
      .map((item) => item.trim());
    return messages.length > 0 ? messages.join(', ') : null;
  }
  return null;
}

/**
 * Extracts a human-readable error message from a backend HTTP error response,
 * appending it to the fallback message when available.
 */
export function formatarMensagemErro(padrao: string, erro: unknown): string {
  const body = erro instanceof HttpErrorResponse ? erro.error : (erro as { error?: unknown })?.error;
  const detalhe = extractBodyMessage(body);
  if (!detalhe) {
    return padrao;
  }
  return `${padrao.replace(/\.$/, '')}: ${detalhe}`;
}
