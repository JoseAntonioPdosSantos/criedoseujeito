// After the order: the customer says whether it arrived and, if it did, reviews the shop and each product.
// The server decides what can be said; this only asks. Text written by people is only ever set as text.
import {el} from './dom';
import type {SentOrder} from './order';

interface Item { index: number; productId: string; name: string; options: string[]; }
interface Feedback {
  answerable: boolean; channels: string[]; items: Item[]; reviewed: number[];
  complaint: {status: string; resolution: string} | null;
  delivery: {declaredAt: string | null; answer: '' | 'RECEIVED' | 'PROBLEM' | 'NOT_RECEIVED'; evidence: string};
}

const ANSWERS = {RECEIVED: 'Sim, recebi minha encomenda', PROBLEM: 'Recebi, mas tive um problema', NOT_RECEIVED: 'Ainda não recebi'} as const;
const SAID = {RECEIVED: 'Você confirmou que recebeu.', PROBLEM: 'Você informou que recebeu, mas teve um problema.', NOT_RECEIVED: 'Você informou que ainda não recebeu.'};

async function api(protocol: string, method: string, path: string, body?: unknown): Promise<any> {
  let res: Response;
  try {
    res = await fetch(`/api/v1/public/orders/${encodeURIComponent(protocol)}${path}`, {method,
      headers: body ? {'Content-Type': 'application/json'} : {}, body: body ? JSON.stringify(body) : undefined});
  } catch { throw new Error('Sem conexão. Tente de novo.'); }
  const data = res.status === 204 ? null : await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.errors?.[0]?.message || data?.title || 'Não foi possível concluir. Tente de novo.');
  return data;
}

// The list of orders is drawn again on every change of the page: the block of each order is kept.
const blocks = new Map<string, HTMLElement>();

export function feedbackBlock(order: SentOrder): HTMLElement[] {
  if (order.status !== 'CONFIRMADO' || order.simulated) return [];
  let box = blocks.get(order.protocol);
  if (!box) {
    box = el('div', {className: 'feedback'});
    const open = el('button', {type: 'button', className: 'feedback-open', textContent: 'Recebimento e avaliação',
      ariaLabel: `Recebimento e avaliação do pedido ${order.protocol}`, onclick: () => void load(order.protocol, box!)});
    box.append(open);
    blocks.set(order.protocol, box);
  }
  return [box];
}

async function load(protocol: string, box: HTMLElement, note = '') {
  const message = el('p', {className: 'hint', role: 'status', textContent: note});
  try {
    const f: Feedback = await api(protocol, 'GET', '/feedback');
    box.replaceChildren(message, ...delivery(protocol, box, f, message), ...reviews(protocol, box, f), ...complaint(protocol, box, f));
  } catch (e) {
    message.textContent = (e as Error).message;
    box.replaceChildren(message, el('button', {type: 'button', textContent: 'Tentar de novo', onclick: () => void load(protocol, box)}));
  }
}

function delivery(protocol: string, box: HTMLElement, f: Feedback, message: HTMLElement): Node[] {
  const d = f.delivery, out: Node[] = [];
  if (d.answer) out.push(el('p', {textContent: SAID[d.answer]}));
  if (!f.answerable) return [...out, el('p', {className: 'hint', textContent: 'Você poderá confirmar o recebimento quando a loja marcar como entregue ou depois da data combinada.'})];
  // What arrived is final; what has not arrived yet can change; an answer by the link can be confirmed by a contact.
  const settled = d.answer === 'RECEIVED' || d.answer === 'PROBLEM';
  if (settled && (d.evidence !== 'LINK' || !f.channels.length)) return out;

  const comment = el('textarea', {maxLength: 500, rows: 2});
  const contact = el('input', {maxLength: 254, autocomplete: 'email'});
  const code = el('input', {maxLength: 6, inputMode: 'numeric', autocomplete: 'one-time-code'});
  const label = f.channels.length > 1 ? 'Seu e-mail ou celular' : f.channels[0] === 'phone' ? 'Seu celular com DDD' : 'Seu e-mail';
  const act = async (fn: () => Promise<unknown>) => {
    message.textContent = '';
    try { await fn(); } catch (e) { message.textContent = (e as Error).message; }
  };
  const confirm = f.channels.length ? el('details', {},
    el('summary', {textContent: settled ? 'Confirmar com o meu contato' : 'Confirmar com meu contato (avaliação como encomenda confirmada)'}),
    el('label', {className: 'field'}, label, contact),
    el('button', {type: 'button', textContent: 'Enviar código', onclick: () => void act(async () => {
      await api(protocol, 'POST', '/delivery/code', {contact: contact.value});
      message.textContent = 'Enviamos um código. Digite abaixo e toque na sua resposta.';
    })}),
    el('label', {className: 'field'}, 'Código recebido', code)) : '';
  const answers = (settled ? [d.answer as keyof typeof ANSWERS] : Object.keys(ANSWERS) as (keyof typeof ANSWERS)[]).map(answer =>
    el('button', {type: 'button', textContent: ANSWERS[answer], onclick: () => void act(async () => {
      await api(protocol, 'POST', '/delivery', {answer, comment: comment.value, ...(code.value ? {contact: contact.value, code: code.value} : {})});
      await load(protocol, box, 'Resposta registrada. Obrigado!');
    })}));
  return [...out, ...(settled ? [] : [el('p', {textContent: 'Sua encomenda chegou?'})]), ...(confirm ? [confirm] : []),
    ...(settled ? [] : [el('label', {className: 'field'}, 'Quer contar algo? (opcional, só a loja e a plataforma veem)', comment)]),
    el('div', {className: 'feedback-answers'}, ...answers)];
}

function reviews(protocol: string, box: HTMLElement, f: Feedback): Node[] {
  if (f.delivery.answer !== 'RECEIVED' && f.delivery.answer !== 'PROBLEM') return [];
  const targets = [{item: -1, name: 'a loja'}, ...f.items.map(i => ({item: i.index, name: i.name}))];
  return targets.map(t => {
    if (f.reviewed.includes(t.item)) return el('p', {className: 'hint', textContent: `✓ Você já avaliou ${t.name}.`});
    const rating = el('select', {}, el('option', {value: '', textContent: 'Escolha'}),
      ...[5, 4, 3, 2, 1].map(n => el('option', {value: String(n), textContent: `${n} ★`})));
    const comment = el('textarea', {maxLength: 1000, rows: 3});
    const name = el('input', {maxLength: 40, autocomplete: 'given-name'});
    const message = el('p', {className: 'hint', role: 'alert'});
    return el('details', {},
      el('summary', {textContent: `Avaliar ${t.name}`}),
      el('label', {className: 'field'}, 'Sua nota', rating),
      el('label', {className: 'field'}, 'Comentário público (opcional)', comment),
      el('label', {className: 'field'}, 'Como quer aparecer (nome que todos veem)', name),
      message,
      el('button', {type: 'button', textContent: 'Publicar avaliação', onclick: async () => {
        if (!rating.value) { message.textContent = 'Escolha a sua nota.'; return; }
        if (!name.value.trim()) { message.textContent = 'Diga como quer aparecer.'; return; }
        try {
          const out = await api(protocol, 'POST', '/reviews', {...(t.item < 0 ? {} : {item: t.item}), rating: Number(rating.value), comment: comment.value, name: name.value});
          await load(protocol, box, out.status === 'PENDING' ? 'Recebemos a avaliação. Ela aparece depois de uma conferência.' : 'Avaliação publicada. Obrigado!');
        } catch (e) { message.textContent = (e as Error).message; }
      }}));
  });
}

const REASONS = {NAO_ENTREGOU: 'Não entregou', PRODUTO_DIFERENTE: 'Entregou diferente do combinado', COBRANCA: 'Problema com cobrança',
  SEGURANCA_ALIMENTAR: 'Problema de segurança alimentar', DADOS_PESSOAIS: 'Uso indevido dos meus dados', LOJA_FALSA: 'A loja parece falsa', OUTRO: 'Outro motivo'};
const STATES: Record<string, string> = {OPEN: 'recebida, aguardando análise', IN_REVIEW: 'em análise', RESOLVED: 'resolvida', DISMISSED: 'encerrada sem medidas', CONTESTED: 'em nova análise'};

// Help: a complaint to the platform, not to the shop.
function complaint(protocol: string, box: HTMLElement, f: Feedback): Node[] {
  const last = f.complaint;
  const reason = el('select', {}, ...Object.entries(REASONS).map(([value, textContent]) => el('option', {value, textContent})));
  const detail = el('textarea', {maxLength: 1000, rows: 3});
  const message = el('p', {className: 'hint', role: 'alert'});
  return [
    ...(last ? [el('p', {className: 'hint', textContent: `Sua reclamação está ${STATES[last.status] || last.status}.${last.resolution ? ` ${last.resolution}` : ''}`})] : []),
    el('details', {},
      el('summary', {textContent: 'Preciso de ajuda ou quero reclamar'}),
      el('p', {className: 'hint', textContent: 'A reclamação vai para a plataforma e é analisada por uma pessoa.'}),
      el('label', {className: 'field'}, 'Motivo', reason),
      el('label', {className: 'field'}, 'O que aconteceu?', detail),
      message,
      el('button', {type: 'button', textContent: 'Enviar reclamação', onclick: async () => {
        try {
          await api(protocol, 'POST', '/complaint', {reason: reason.value, detail: detail.value});
          await load(protocol, box, 'Reclamação enviada.');
        } catch (e) { message.textContent = (e as Error).message; }
      }})),
  ];
}
