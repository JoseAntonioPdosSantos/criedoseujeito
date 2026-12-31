'use strict';
// A tela de acesso da administração: o botão que mostra a senha. A marca é de painel-marca.js.
(function(){
  const pw=document.getElementById('password'),toggle=document.getElementById('toggle'),slash=document.getElementById('slash');
  toggle.addEventListener('click',()=>{
    const show=pw.type==='password';
    pw.type=show?'text':'password';toggle.setAttribute('aria-label',show?'Ocultar senha':'Mostrar senha');toggle.title=toggle.getAttribute('aria-label');slash.style.display=show?'inline':'none';pw.focus();
  });
})();
