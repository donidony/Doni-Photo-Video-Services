(()=>{
 const key='mayang_privacy_v1';
 const previous=document.cookie.split('; ').find(x=>x.startsWith(key+'='))?.split('=')[1];
 let choice=/^[01]{2}$/.test(previous||'')?previous:'00';
 const settings=document.getElementById('preferences');
 const banner=document.getElementById('notice');
 const host=document.getElementById('stats');
 const template=document.getElementById('counterTemplate');
 const stats=settings.querySelector('#statistics');
 const media=settings.querySelector('#media');
 function apply(){
   if(choice[0]==='1'&&!host.firstChild)host.append(template.content.cloneNode(true));
   if(choice[0]!=='1')host.replaceChildren();
 }
 function save(value){
   choice=value;
   const path=new URL('.',location.href).pathname;
   document.cookie=key+'='+choice+'; Path='+path+'; Max-Age=15552000; SameSite=Lax; Secure';
   apply();
   settings.close();
   banner.hidden=true;
 }
 window.mayangMediaEnabled=()=>choice[1]==='1';
 document.querySelectorAll('[data-privacy]').forEach(button=>button.onclick=()=>{
   const action=button.dataset.privacy;
   if(action==='open'){
     stats.checked=choice[0]==='1';
     media.checked=choice[1]==='1';
     settings.showModal();
   }else if(action==='save')save(Number(stats.checked)+String(Number(media.checked)));
   else save(action);
 });
 settings.onkeydown=e=>e.stopPropagation();
 apply();
 banner.hidden=previous===choice;
})();
