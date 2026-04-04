/**
 * apiClient.ts — Unified API client for Just4U
 *
 * Single entry point for all backend communication.
 * Swap the underlying transport (Supabase → REST → GraphQL) here without
 * touching any screen or hook.
 */

import { supabase, SUPABASE_URL, SUPABASE_ANON_KEY } from '~/utils/supabase';

// ── Core client ────────────────────────────────────────────────────────────
export { supabase, SUPABASE_URL, SUPABASE_ANON_KEY };

// ── Base URL helpers ───────────────────────────────────────────────────────
export const BASE_URL = SUPABASE_URL;

/**
 * Build standard request headers for REST calls to Supabase PostgREST / Edge
 * Functions. Automatically injects the anon key and, if a session is active,
 * the Bearer token.
 */
export async function getHeaders(extraHeaders?: Record<string, string>): Promise<Record<string, string>> {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  return {
    'Content-Type': 'application/json',
    apikey: SUPABASE_ANON_KEY,
    ...(session?.access_token
      ? { Authorization: `Bearer ${session.access_token}` }
      : {}),
    ...extraHeaders,
  };
}

/**
 * Thin fetch wrapper that attaches auth headers and converts non-2xx
 * responses into thrown Errors (mirrors Axios-style DX).
 */
export async function apiFetch<T = unknown>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const headers = await getHeaders(options?.headers as Record<string, string>);
  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });

  if (!res.ok) {
    const body = await res.text().catch(() => res.statusText);
    throw new Error(`[API ${res.status}] ${path} — ${body}`);
  }

  return res.json() as Promise<T>;
}

// ── Domain API modules — all re-exported from one place ───────────────────
export * as authApi       from './auth';
export * as usersApi      from './users';
export * as productsApi   from './products';
export * as ordersApi     from './orders';
export * as reviewsApi    from './reviews';
export * as vendorsApi    from './vendors';
export * as influencersApi from './influencers';
