// Helps another system use Crie do Seu Jeito: checking its notices and searching shops. The shapes are those of the
// OpenAPI description at /desenvolvedores/openapi.json. No dependency: Web Crypto and fetch.

export type OrderEvent = {
  id: string;
  type: 'order.created' | 'order.confirmed' | 'order.refused' | 'order.cancelled' | 'order.expired';
  version: 1;
  occurredAt: string;
  data: { protocol: string; status: 'ENVIADO' | 'CONFIRMADO' | 'RECUSADO' | 'EXPIRADO' | 'CANCELADO'; day: string };
};

export type SearchPage = { criterios: string; resultados: unknown[]; total: number; proximo_cursor?: string; parcial?: boolean };

const toleranceSeconds = 300;

// event checks the X-CDSJ-Signature header over the body exactly as received. Remember the id and ignore a repeat.
export async function event(header: string, body: string, secret: string, now = new Date()): Promise<OrderEvent> {
  const parts = header.split(',').map((p) => p.trim().split('='));
  const at = parts.find(([k]) => k === 't')?.[1] ?? '';
  if (!/^\d+$/.test(at) || Math.abs(now.getTime() / 1000 - Number(at)) > toleranceSeconds) throw new Error('signature');
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
  for (const [k, v] of parts) {
    if (k !== 'v1' || !/^[0-9a-f]{64}$/.test(v)) continue;
    const signature = new Uint8Array(v.match(/../g)!.map((h) => parseInt(h, 16)));
    if (await crypto.subtle.verify('HMAC', key, signature, encoder.encode(`${at}.${body}`))) return JSON.parse(body);
  }
  throw new Error('signature');
}

// search asks the public search of an instance; cidade is required.
export async function search(base: string, query: Record<string, string>, get: typeof fetch = fetch): Promise<SearchPage> {
  const res = await get(`${base.replace(/\/$/, '')}/api/v1/public/discover?${new URLSearchParams(query)}`);
  if (!res.ok) throw new Error(`search answered ${res.status}`);
  return res.json() as Promise<SearchPage>;
}
