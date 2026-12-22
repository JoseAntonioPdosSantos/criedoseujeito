// Sending the order and reading the ones already sent.
export interface Contact { name: string; address: string; cakeMessage: string; notes: string; accepted: boolean; }
export interface SentOrder {
  protocol: string; status: string; day: string; window: string; startsAt?: string | null; endsAt?: string | null; totalCents: number; partial: boolean; note: string;
  // What was ordered and the answers behind it, so the same can be ordered again.
  items?: OrderedItem[]; lines?: unknown[]; ready?: {id: string; name: string; quantity: number}[]; zoneId?: string; address?: string; cakeMessage?: string; notes?: string;
  simulated?: boolean; // sent from the shop's own preview: nothing was kept
  message?: string; // on a simulation, what the customer would get on WhatsApp
}

export interface OrderedItem { title: string; details: {label: string; value: string}[]; totalCents: number; }

export const STATUS: Record<string, string> = {
  ENVIADO: 'aguardando a confeitaria', CONFIRMADO: 'confirmado', RECUSADO: 'não aceito',
  EXPIRADO: 'sem resposta no prazo', CANCELADO: 'cancelado',
};

export type Outcome = { ok: true; order: SentOrder } | { ok: false; code: string; message: string };

let last = '', key = '';

// The same order keeps the same key, so a second tap or a retry after a lost
// answer never makes a second order.
export async function send(order: object): Promise<Outcome> {
  const body = JSON.stringify(order);
  if (body !== last) {
    last = body;
    key = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
  }
  try {
    const res = await fetch('/api/v1/public/orders', {method: 'POST',
      headers: {'Content-Type': 'application/json', 'Idempotency-Key': key}, body});
    const data = await res.json();
    if (res.ok) { last = ''; return {ok: true, order: data}; }
    return {ok: false, code: data.code, message: data.errors?.[0]?.message || data.title};
  } catch {
    return {ok: false, code: 'NETWORK', message: 'Sem conexão. Toque em enviar de novo: o pedido não será duplicado.'};
  }
}

export async function myOrders(): Promise<SentOrder[]> {
  try {
    const res = await fetch('/api/v1/public/orders');
    return res.ok ? (await res.json()).orders : [];
  } catch { return []; }
}
