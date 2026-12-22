'use strict';
// "Sair" in the side menu of every page of the panel: ends the session and goes back to the sign-in.
document.getElementById('nav-logout')?.addEventListener('click', async event => {
  event.currentTarget.disabled = true;
  try { await fetch('/api/v1/shop/auth/logout', {method: 'POST'}); } finally { location.assign('/painel'); }
});
