(()=>{
 const button=document.getElementById('sound'), icon=document.getElementById('soundIcon');
 const panel=document.getElementById('song'),close=panel.querySelector('button');
 const track='0q6LuUqGLUiCPP1cbdwFs3',key='doni.musicPaused';
 let controller,ready=false,playing=false,film=false,requested=false;
 function remember(paused){try{sessionStorage.setItem(key,paused?'1':'0')}catch{}}
 function optedOut(){try{return sessionStorage.getItem(key)==='1'}catch{return false}}
 function show(open){
   panel.hidden=!open;
   button.setAttribute('aria-expanded',String(open));
 }
 function state(on){
   playing=on;
   icon.textContent=on?'Ⅱ':'▶';
   button.classList.toggle('playing',on);
   button.setAttribute('aria-label',(on?'Pause':'Play')+' On Melancholy Hill by Gorillaz');
 }
 function pause(){
   requested=false;
   if(ready)controller.pause();
   state(false);
 }
 button.onclick=()=>{
   if(playing){remember(true);pause();show(false);return}
   remember(false);film=false;requested=true;show(true);
   if(ready)controller.play();
 };
 close.onclick=()=>{show(false);button.focus()};
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){show(false);button.focus()}});
 document.addEventListener('click',e=>{if(!panel.contains(e.target)&&!button.contains(e.target))show(false)});
 window.addEventListener('filmstart',()=>{film=true;pause();show(false)});
 window.addEventListener('pagehide',()=>{pause();show(false)});
 window.onSpotifyIframeApiReady=api=>{
   api.createController(document.getElementById('embed'),{uri:'spotify:track:'+track,width:'100%',height:80},player=>{
     controller=player;
     player.addListener('ready',()=>{
       ready=true;
       if(!film&&!optedOut()&&(requested||!document.hidden))player.play();
     });
     player.addListener('playback_update',event=>{
       const on=!event.data.isPaused;
       if(on&&document.querySelector('dialog[open]')){pause();return}
       if(on){remember(false);requested=false}
       else if(playing&&!film)remember(true);
       state(on);
     });
   });
 };
 const api=document.createElement('script');
 api.src='https://open.spotify.com/embed/iframe-api/v1';
 api.async=true;
 document.head.append(api);
})();
