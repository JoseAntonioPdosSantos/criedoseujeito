'use strict';
// A tela de acesso da administração: a animação, seus controles e o botão que mostra a senha.
(function(){
  const stage=document.getElementById('stage'), artwork=document.querySelector('.artwork');
  function resize(){
    const r=artwork.getBoundingClientRect();
    let mobile=matchMedia('(max-width:720px)').matches;
    // Crop only the sculptural edges, while keeping the main composition visible.
    const scale=mobile?Math.max(r.width/820,r.height/770)*.87:Math.max(r.width/720,r.height/860);
    stage.style.setProperty('--scale',scale.toFixed(4));
  }
  resize();
  if('ResizeObserver' in window)new ResizeObserver(resize).observe(artwork);
  else window.addEventListener('resize',resize);
  const pause=document.getElementById('pause');
  function setPaused(value){stage.classList.toggle('paused',value);pause.textContent=value?'▶':'Ⅱ';pause.setAttribute('aria-label',value?'Continuar animação':'Pausar animação');pause.title=pause.getAttribute('aria-label');}
  pause.addEventListener('click',()=>setPaused(!stage.classList.contains('paused')));
  document.getElementById('replay').addEventListener('click',()=>{
    setPaused(false);
    stage.classList.add('reset');
    void stage.offsetWidth;
    stage.classList.remove('reset');
  });
  const pw=document.getElementById('password'),toggle=document.getElementById('toggle'),slash=document.getElementById('slash');
  toggle.addEventListener('click',()=>{
    const show=pw.type==='password';
    pw.type=show?'text':'password';toggle.setAttribute('aria-label',show?'Ocultar senha':'Mostrar senha');toggle.title=toggle.getAttribute('aria-label');slash.style.display=show?'inline':'none';pw.focus();
  });
})();
