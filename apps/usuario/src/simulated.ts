// What the shop sees after "sending" from its own preview: the customer's
// confirmation, marked as a simulation, and the message that would follow.
import {el} from './dom';
import type {SentOrder} from './order';

export function simulationNote(order: SentOrder): HTMLElement[] {
  if (!order.simulated) return [];
  return [el('p', {className: 'preview-note simulated', textContent: 'Simulação: é isto que o cliente vê. Nada foi enviado nem reservado.'})];
}

// Below the confirmation, as it arrives after it.
export function simulatedMessage(order: SentOrder): HTMLElement[] {
  if (!order.simulated) return [];
  // WhatsApp's *bold* is shown as bold.
  const parts = (order.message ?? '').trim().split(/\*([^*\n]+)\*/).map((text, i) => (i % 2 ? el('strong', {textContent: text}) : text));
  return [el('figure', {className: 'simulated-message'},
    el('figcaption', {textContent: 'Mensagem que o cliente receberia no WhatsApp'}),
    el('blockquote', {}, ...parts))];
}
