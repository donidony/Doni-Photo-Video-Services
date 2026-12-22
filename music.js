(()=>{
 const button=document.getElementById('sound'), icon=document.getElementById('soundIcon');
 const panel=document.getElementById('song'),close=panel.querySelector('button');
 const track='0q6LuUqGLUiCPP1cbdwFs3',key='doni.musicPaused';
 let controller,ready=false,playing=false,film=false,requested=false;
 function remember(paused){try{sessionStorage.setItem(key,paused?'1':'0')}catch{}}
 function optedOut(){try{return sessionStorage.getItem(key)==='1'}catch{return false}}
 let entering=true;
 try{entering=sessionStorage.getItem('doni.entered')!=='1'}catch{}
 if(entering && typeof HTMLDialogElement!=='undefined' && HTMLDialogElement.prototype.showModal){
   const welcome=document.createElement('dialog');
   welcome.id='welcome';
   welcome.setAttribute('aria-labelledby','welcomeName');
   welcome.innerHTML=`
    <div class="arrival">
     <div class="signature">
      <div class="discipline">Photography &amp; Film</div>
      <div id="welcomeName">Romadhony<br><i>Effendi</i></div>
      <div class="choices">
       <button type="button" autofocus><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M2 9v2m4-6v10M10 2v16m4-12v8m4-6v4"/></svg>Enter with music</button>
       <button type="button">Enter without music</button>
      </div>
      <div class="credit">On Melancholy Hill <span>·</span> Gorillaz</div>
     </div>
    </div>`;
   document.body.append(welcome);
   function enter(withMusic){
     entering=false;
     try{sessionStorage.setItem('doni.entered','1')}catch{}
     remember(!withMusic);
     welcome.close();
     welcome.remove();
     if(withMusic){
       requested=true;
       setTimeout(()=>{if(requested&&!film&&!playing)show(true)},3500);
       if(ready)controller.play();
     }
   }
   const [sound,silent]=welcome.querySelectorAll('button');
   sound.onclick=()=>enter(true);
   silent.onclick=()=>enter(false);
   welcome.onkeydown=e=>e.stopPropagation();
   welcome.oncancel=e=>{e.preventDefault();enter(false)};
   welcome.showModal();
 }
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
       if(!film&&(requested||(!entering&&!optedOut()&&!document.hidden)))player.play();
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
