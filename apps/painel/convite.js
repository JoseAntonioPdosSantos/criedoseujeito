'use strict';
(() => {
  const {$, el, say, api, guard, fail, field, input, select, ROLE} = Org;
  // O código vem depois do "#", que o navegador não manda ao servidor; fica só na memória desta página e nesta aba.
  const KEY = 'cs.convite';
  let token = location.hash.slice(1);
  if (token) { try { sessionStorage.setItem(KEY, token); } catch { /* sem armazenamento */ } history.replaceState(null, '', location.pathname); }
  else { try { token = sessionStorage.getItem(KEY) || ''; } catch { token = ''; } }
  const forget = () => { try { sessionStorage.removeItem(KEY); } catch { /* sem armazenamento */ } };

  const show = (...nodes) => $('invite').replaceChildren(...nodes.filter(Boolean));
  const end = (title, text) => { forget(); show(el('h2', {textContent: title}), el('p', {textContent: text}), el('a', {className: 'button primary', href: '/painel', textContent: 'Ir para o painel'})); };

  function what(v) {
    return {
      SHOP: `para a equipe da loja ${v.target} (${(ROLE[v.role] || '').toLowerCase()})`,
      COMPANY: `para acompanhar a empresa ${v.target}`,
      NETWORK: `para colocar uma loja sua na rede ${v.target}`,
      TRANSFER: `para receber a loja ${v.target} e passar a ser responsável por ela`,
    }[v.kind];
  }

  async function start() {
    if (!token) return end('Convite não encontrado', 'Abra o endereço completo que você recebeu.');
    let v;
    try { v = await api('POST', '/invitations/look', {token}); } catch (e) {
      if (e.code === 'INVITATION_INVALID') return end('Este convite não vale mais', 'Ele venceu, já foi usado ou foi revogado. Peça um novo a quem convidou você.');
      throw e;
    }
    const head = [el('h2', {textContent: 'Você recebeu um convite'}), el('p', {textContent: `${v.inviter || 'Uma pessoa'} convidou ${v.email} ${what(v)}.`})];
    if (v.signedAs && !v.yours) {
      const out = el('button', {type: 'button', className: 'primary', textContent: 'Sair e entrar com o e-mail convidado', onclick: guard(async () => {
        await api('POST', '/auth/logout');
        await start();
      })});
      return show(...head, el('p', {textContent: `Você está com a conta ${v.signedAs}. O convite é para ${v.email}.`}), out);
    }
    if (v.yours) return answer(v, head);
    return v.canRegister ? register(v, head) : signIn(v, head);
  }

  function signIn(v, head) {
    const password = input('password', {type: 'password', required: true, autocomplete: 'current-password'});
    const form = el('form', {}, el('p', {textContent: `Entre com a conta ${v.email} para responder.${v.hasAccount ? '' : ' Este endereço só funciona para uma conta que já existe: se você não tem, peça o convite por e-mail.'}`}),
      field('E-mail', input('email', {type: 'email', value: v.email, readOnly: true, autocomplete: 'username'})), field('Senha', password),
      el('button', {className: 'primary', textContent: 'Entrar'}), el('a', {className: 'button', href: '/painel/recuperar', textContent: 'Esqueci minha senha'}));
    form.onsubmit = guard(async () => {
      await api('POST', '/auth/login', {email: v.email, password: password.value});
      await start();
    });
    show(...head, form);
  }

  function register(v, head) {
    const name = input('name', {required: true, maxLength: 80, autocomplete: 'name'});
    const password = input('password', {type: 'password', required: true, autocomplete: 'new-password', minLength: 6});
    const terms = input('acceptTerms', {type: 'checkbox'});
    const form = el('form', {}, field('Seu nome completo', name), field('Crie uma senha', password, 'Misture letras, números e um caractere especial. Evite sequências.'),
      el('label', {}, terms, ' Li e aceito os Termos de Uso e a Política de Privacidade'),
      el('p', {className: 'hint'}, el('a', {href: '/termos', target: '_blank', rel: 'noopener', textContent: 'Termos de Uso'}), ' · ',
        el('a', {href: '/privacidade', target: '_blank', rel: 'noopener', textContent: 'Privacidade'})),
      el('button', {className: 'primary', textContent: 'Criar conta e aceitar'}));
    Campos.password.meter(password);
    form.onsubmit = guard(async () => {
      const out = await api('POST', '/invitations/register', {token, name: name.value, password: password.value, acceptTerms: terms.checked});
      done(out);
    });
    show(...head, form);
  }

  async function answer(v, head) {
    const data = await Contexto.reload();
    const nodes = [...head];
    let pick = null, password = null;
    if (v.kind === 'NETWORK') {
      const own = data.shops.filter(s => s.role === 'OWNER' && s.open);
      if (!own.length) return show(...head, el('p', {textContent: 'Para entrar na rede você precisa ser responsável por uma loja.'}),
        el('a', {className: 'button primary', href: '/painel/empresas/nova-loja', textContent: 'Criar uma loja'}));
      pick = select('shopId', own.map(s => [s.id, [s.name, s.unit].filter(Boolean).join(' · ')]));
      nodes.push(field('Qual loja sua entra na rede?', pick),
        el('p', {textContent: 'A rede passa a ver o nome, a unidade, a cidade, a empresa e a página pública desta loja. Não vê pedidos, clientes, preços, custos nem equipe. Você pode sair quando quiser.'}));
    }
    if (v.kind === 'TRANSFER') {
      const own = data.companies.filter(c => c.role === 'OWNER');
      pick = select('companyId', [...own.map(c => [c.id, c.name]), ['', 'Outra empresa (criar com o meu nome)']]);
      password = input('password', {type: 'password', required: true, autocomplete: 'current-password'});
      nodes.push(field('Empresa que passa a operar a loja', pick), field('Confirme a sua senha', password),
        el('p', {textContent: 'Você passa a ser responsável pela loja, com os pedidos, o catálogo e a assinatura que ela tem. Quem tinha acesso deixa de ter.'}));
    }
    const form = el('form', {}, ...nodes.slice(head.length), el('button', {className: 'primary', textContent: 'Aceitar convite'}),
      el('button', {type: 'button', textContent: 'Recusar', onclick: guard(async () => {
        await api('POST', '/invitations/decline', {token});
        end('Convite recusado', 'Nada mudou.');
      })}));
    form.onsubmit = guard(async () => {
      done(await api('POST', '/invitations/accept', {token, password: password?.value || '',
        shopId: v.kind === 'NETWORK' ? pick.value : '', companyId: v.kind === 'TRANSFER' ? pick.value : ''}));
    });
    show(...head, form);
  }

  function done(out) {
    forget();
    say('');
    const button = el('button', {type: 'button', className: 'primary'});
    if (out.kind === 'COMPANY') { button.textContent = 'Ver a empresa'; button.onclick = () => location.assign('/painel/empresas'); }
    else if (out.kind === 'NETWORK') { button.textContent = 'Ver a rede'; button.onclick = () => location.assign('/painel/rede'); }
    else { button.textContent = 'Abrir a loja'; button.onclick = guard(() => Contexto.go(out.shopId)); }
    show(el('h2', {textContent: 'Convite aceito'}), out.checkWhatsApp ? el('p', {textContent: 'Não conseguimos desligar o WhatsApp que estava conectado. Abra a loja e desconecte em “Canais e atendimento”.'}) : null, button);
    button.focus();
  }

  start().catch(fail);
})();
