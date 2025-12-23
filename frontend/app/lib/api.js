const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL

export async function api(path, { method = 'GET', token, body, idempotencyKey, extraHeaders } = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}),
      ...(extraHeaders || {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })

  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(json?.error || 'Request failed')
  return json
}

export function randomKey() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}
