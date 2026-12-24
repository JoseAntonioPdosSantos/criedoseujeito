'use strict';
/* O que as telas de empresas, nova loja, rede e convite têm em comum. */
const Org = (() => {
  const $ = id => document.getElementById(id);
  function el(tag, props = {}, ...children) {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children.filter(c => c !== null && c !== undefined && c !== false));
    return node;
  }
  function say(text, error) {
    const box = $('message');
    box.textContent = text;
    box.classList.toggle('error', !!error);
    if (text) box.scrollIntoView({block: 'nearest'});
  }
  async function api(method, path, body, headers = {}) {
    const res = await fetch('/api/v1/shop' + path, {method, credentials: 'same-origin',
      headers: {...(body ? {'Content-Type': 'application/json'} : {}), ...headers}, body: body && JSON.stringify(body)});
    const data = res.status === 204 || res.headers.get('Content-Length') === '0' ? null : await res.json().catch(() => null);
    if (!res.ok) {
      const e = new Error(data?.errors?.[0]?.message || data?.title || 'Não foi possível concluir. Tente de novo.');
      e.status = res.status; e.code = data?.code; e.field = data?.errors?.[0]?.field;
      throw e;
    }
    return data;
  }
  // signIn leva a quem não tem sessão para a entrada do painel.
  const signIn = e => { if (e.status === 401) { location.assign('/painel'); return true; } return false; };
  const fail = e => { if (!signIn(e)) say(e.message, true); };
  // guard impede o envio repetido e mostra o que deu errado.
  const guard = fn => async event => {
    event?.preventDefault();
    const button = event?.submitter || (event?.currentTarget?.tagName === 'BUTTON' ? event.currentTarget : null);
    if (button?.disabled) return;
    if (button) button.disabled = true;
    say('');
    try { await fn(event); } catch (e) { fail(e); } finally { if (button) button.disabled = false; }
  };
  function field(label, input, hint) {
    const box = el('label', {}, label, input);
    return hint ? el('div', {}, box, el('p', {className: 'hint', textContent: hint})) : box;
  }
  const input = (name, props = {}) => el('input', {name, ...props});
  const select = (name, options, value) => {
    const node = el('select', {name}, ...options.map(([v, t]) => el('option', {value: v, textContent: t})));
    if (value !== undefined) node.value = value;
    return node;
  };
  const money = cents => (cents / 100).toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'});
  const day = iso => iso.split('-').reverse().join('/');
  const when = iso => window.Fuso ? Fuso.dateTime(iso) : new Date(iso).toLocaleString('pt-BR');
  const ROLE = {OWNER: 'Responsável', ATTENDANT: 'Atendimento', PRODUCTION: 'Produção', MANAGER: 'Gestão da empresa'};
  const SHOP_STATE = s => s.blocked ? 'Suspensa' : s.status === 'PENDENTE' ? 'Aguardando aprovação' : s.published ? 'Publicada' : 'Ainda não publicada';
  const badge = (text, off) => el('span', {className: off ? 'badge off' : 'badge', textContent: text});

  // invited mostra o resultado de um convite: enviado por e-mail, ou o endereço para entregar.
  function invited(box, out) {
    box.hidden = false;
    if (out.mailed) {
      box.replaceChildren(el('p', {className: 'link-title', textContent: `Convite enviado para ${out.email}.`}));
      return;
    }
    const note = el('p', {className: 'hint', role: 'status'});
    box.replaceChildren(
      el('p', {className: 'link-title', textContent: `Entregue este endereço a ${out.email}`}),
      el('p', {className: 'link-url', textContent: out.link}),
      el('div', {className: 'link-actions'}, el('button', {type: 'button', textContent: 'Copiar endereço', onclick: async () => {
        try { await navigator.clipboard.writeText(out.link); note.textContent = 'Copiado.'; } catch { note.textContent = 'Selecione o endereço e copie.'; }
      }})),
      note,
      el('p', {className: 'hint', textContent: 'O envio por e-mail não está configurado: o convite só funciona para quem já tem conta com esse e-mail.'}));
  }

  // confirmed troca o botão por uma pergunta antes de fazer algo que tira um acesso.
  function confirmed(label, question, action) {
    const box = el('span', {className: 'confirmar'});
    const start = el('button', {type: 'button', textContent: label});
    start.onclick = () => {
      const no = el('button', {type: 'button', textContent: 'Cancelar', onclick: () => { box.replaceChildren(start); start.focus(); }});
      box.replaceChildren(el('span', {textContent: question}), el('button', {type: 'button', className: 'primary', textContent: 'Confirmar', onclick: guard(action)}), no);
      no.focus();
    };
    box.append(start);
    return box;
  }

  function invitationList(list, after) {
    const items = list.map(p => el('li', {},
      el('span', {textContent: `${p.email} · ${p.kind === 'TRANSFER' ? 'transferência da loja' : ROLE[p.role] || 'convite'} · vale até ${when(p.expiresAt)}`}),
      confirmed('Revogar convite', `Revogar o convite de ${p.email}?`, async () => {
        await api('DELETE', `/invitations/${p.id}`);
        say('Convite revogado.');
        await after();
      })));
    return items.length ? el('ul', {className: 'pessoas'}, ...items) : null;
  }

  return {$, el, say, api, guard, fail, signIn, field, input, select, money, day, when, ROLE, SHOP_STATE, badge, invited, confirmed, invitationList};
})();
