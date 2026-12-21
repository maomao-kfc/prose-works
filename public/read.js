(() => {
 let controller;
 let index;
 const embedded = document.getElementById('offline-index');
 const loadIndex = () => embedded
   ? Promise.resolve(JSON.parse(embedded.textContent))
   : fetch('/search.json').then(r => r.json());

 function init() {
 controller?.abort();
 controller = new AbortController();
 const {signal} = controller;
 const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
 const doc=document.documentElement;
 const save=(key,val)=>{try{localStorage.setItem(key,val)}catch{}};
 const load=key=>{try{return localStorage.getItem(key)}catch{return null}};
 $('#theme').onclick=()=>{
  doc.dataset.mode=doc.dataset.mode==='night'?'day':'night';
  save('ink',doc.dataset.mode);
 };
 const dialog=$('#search'), input=$('#search input');
 $('#find').onclick=async()=>{
  dialog.showModal();input.focus();input.select();
  if(!index){
   try{index=await loadIndex();input.oninput()}catch{/* Title search still works. */}
  }
 };
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
 input.oninput=()=>{
  const q=input.value.trim().toLowerCase();
  const hits=all('.matches a');
  for(const el of hits)el.hidden=!(el.textContent+(index?.[el.dataset.post]||'')).toLowerCase().includes(q);
  $('#search p').hidden=hits.some(el=>!el.hidden);
 };
 all('[data-filter]').forEach(btn=>btn.onclick=()=>{
  all('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
  for(const el of all('.entry'))el.hidden=!!btn.dataset.filter&&btn.dataset.filter!==el.dataset.cat;
 });
 const article=$('article');
 if(!article)return;
 const resize=delta=>{
  const size=Math.max(16,Math.min(28,(parseFloat(article.style.fontSize)||Number(load('size'))||19)+delta));
  article.style.fontSize=size+'px';save('size',size);
 };
 resize(0);
 $('#smaller').onclick=()=>resize(-1);
 $('#larger').onclick=()=>resize(1);
 const progress=()=>{
  $('#progress').style.width=Math.min(100,Math.max(0,100*scrollY/Math.max(1,doc.scrollHeight-innerHeight)))+'%';
 };
 addEventListener('scroll',progress,{passive:true,signal});
 addEventListener('resize',progress,{signal});progress();
 const toc=$('details');
 if(toc) {
  document.addEventListener('click',e=>{if(!toc.contains(e.target)||e.target.closest('a'))toc.open=false},{signal});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')toc.open=false},{signal});
 }
 }
 if(embedded)document.addEventListener('viewchange',init);
 else init();
})();
