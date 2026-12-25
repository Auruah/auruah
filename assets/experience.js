(() => {
  const player=document.querySelector('#gold-audio');
  const button=document.querySelector('#sound-toggle');
  const label=document.querySelector('#sound-label');
  const status=document.querySelector('#audio-status');
  if(!player||!button)return;
  let requested=true,busy=false,waitingForGesture=false,suspended=false,scenePaused=false,hasPlayed=false,attempt=0;
  player.volume=.7;
  button.hidden=false;
  const update=()=>{
    const playing=!player.paused;
    button.setAttribute('aria-pressed',String(playing));
    button.dataset.waiting=String(waitingForGesture);
    if(busy)button.setAttribute('aria-busy','true');
    else button.removeAttribute('aria-busy');
    label.textContent=playing?'사운드 끄기':busy?'사운드 준비 중':waitingForGesture?'터치로 재생':'사운드 켜기';
  };
  const pause=()=>{
    attempt++;busy=false;player.pause();update();
  };
  const start=async()=>{
    if(!requested||busy||document.hidden||suspended||scenePaused)return;
    const current=++attempt;
    busy=true;waitingForGesture=false;update();
    try{
      document.dispatchEvent(new CustomEvent('auruah:audio-sync',{detail:{first:!hasPlayed}}));
      await player.play();
      if(current!==attempt)return;
      hasPlayed=true;
      status.textContent='AURUAH 공개 티저 사운드를 재생합니다.';
    }catch(error){
      if(current!==attempt)return;
      if(error.name==='NotAllowedError'){
        waitingForGesture=true;
        status.textContent='화면을 한 번 터치하거나 사운드 버튼을 누르면 배경 사운드가 시작됩니다.';
      }else if(error.name!=='AbortError'){
        requested=false;
        status.textContent='사운드를 재생하지 못했습니다. 버튼을 눌러 다시 시도해 주세요.';
      }
    }finally{
      if(current===attempt){busy=false;update();}
    }
  };
  button.addEventListener('click',()=>{
    if(!player.paused||busy){requested=false;waitingForGesture=false;pause();return;}
    requested=true;start();
  });
  const startOnInteraction=event=>{
    if(!event.isTrusted||button.contains(event.target))return;
    if(event.type==='keydown'&&(event.repeat||event.metaKey||event.ctrlKey||event.altKey||['Shift','Control','Alt','Meta','Escape'].includes(event.key)))return;
    if(requested&&waitingForGesture)start();
  };
  document.addEventListener('click',startOnInteraction);
  document.addEventListener('touchend',startOnInteraction,{passive:true});
  document.addEventListener('keydown',startOnInteraction);
  player.addEventListener('play',()=>{
    if(!requested||document.hidden||suspended||scenePaused){pause();return;}
    update();
  });
  player.addEventListener('pause',()=>{update();status.textContent='배경 사운드를 일시정지했습니다.';});
  player.addEventListener('error',()=>{requested=false;waitingForGesture=false;pause();status.textContent='사운드를 불러오지 못했습니다. 잠시 후 다시 켜 주세요.';});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)pause();
    else start();
  });
  window.addEventListener('pagehide',()=>{suspended=true;pause();});
  window.addEventListener('pageshow',()=>{suspended=false;start();});
  document.addEventListener('auruah:pause',event=>{scenePaused=event.detail.paused;if(scenePaused)pause();else start();});
  document.addEventListener('auruah:replay',()=>{pause();player.currentTime=0;scenePaused=false;start();});
  start();
})();
