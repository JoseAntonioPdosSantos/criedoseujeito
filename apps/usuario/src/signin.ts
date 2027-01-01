// "Já tenho conta", inside a shop: the way to the sign-in that already exists, and back to where the person was.
// The cart stays in this device, per shop and per person; only the place is noted here.
import {el} from './dom';

let slug = '';
let offer: Promise<boolean> = Promise.resolve(false);

// A preview has no account, and who already entered with a password is not asked again.
export function setupSignIn(shop: string, preview: boolean) {
  slug = shop;
  offer = preview ? Promise.resolve(false) : fetch('/api/v1/account/me')
    .then(async res => !res.ok || (await res.json()).via !== 'PASSWORD')
    .catch(() => true);
}

const key = () => `volta:${slug}`;

// back is a product being built, or "cart".
export function haveAccount(back: string): HTMLElement {
  const link = el('a', {href: `/conta?loja=${encodeURIComponent(slug)}&entrar=1`, textContent: 'Já tenho conta: entrar com e-mail e senha',
    onclick: () => { try { sessionStorage.setItem(key(), back); } catch { /* private mode: starts from the menu */ } }});
  const line = el('p', {className: 'have-account', hidden: true}, link);
  void offer.then(show => { line.hidden = !show; });
  return line;
}

// Where the person was when they went to sign in; asked once.
export function cameBack(): string {
  try {
    const back = sessionStorage.getItem(key()) || '';
    sessionStorage.removeItem(key());
    return back;
  } catch { return ''; }
}
