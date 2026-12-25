(() => {
  const player=document.querySelector('#gold-audio');
  const button=document.querySelector('#sound-toggle');
  const label=document.querySelector('#sound-label');
  const status=document.querySelector('#audio-status');
  if(!player||!button)return;
  let requested=false,busy=false;
  player.volume=.35;
  button.hidden=false;
  const update=()=>{const playing=!player.paused;button.setAttribute('aria-pressed',String(playing));label.textContent=playing?'사운드 끄기':'사운드 켜기';};
  button.addEventListener('click',async()=>{
    if(busy)return;
    if(!player.paused){requested=false;player.pause();return;}
    busy=true;requested=true;button.setAttribute('aria-busy','true');label.textContent='사운드 준비 중';
    try{await player.play();status.textContent='금의 숨결 배경 사운드를 재생합니다.';}
    catch(error){requested=false;status.textContent='사운드를 재생하지 못했습니다. 버튼을 눌러 다시 시도해 주세요.';}
    finally{busy=false;button.removeAttribute('aria-busy');update();}
  });
  player.addEventListener('play',update);player.addEventListener('pause',()=>{update();status.textContent='배경 사운드를 일시정지했습니다.';});
  player.addEventListener('error',()=>{requested=false;busy=false;button.removeAttribute('aria-busy');update();status.textContent='사운드를 불러오지 못했습니다. 잠시 후 다시 켜 주세요.';});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){player.pause();}
    else if(requested){player.play().catch(()=>{requested=false;update();});}
  });
  window.addEventListener('pagehide',()=>{requested=false;player.pause();});
})();
