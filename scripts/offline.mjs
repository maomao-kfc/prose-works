// Turn the built home and article pages into one portable preview. Never publish this file.
import fs from 'node:fs';
import path from 'node:path';
const root='dist';
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const book={};
for (const file of fs.readdirSync(root,{recursive:true})) {
  if (!file.endsWith('index.html'))continue;
  const doc=read(file);
  const key='/'+file.replaceAll('\\','/').slice(0,-10);
  book[key]={title:doc.match(/<title>(.*?)<\/title>/s)[1],content:doc.match(/<main>.*?<\/footer>/s)[0]};
}
function route(){
 const views = new Map([...document.querySelectorAll('template')].map(t=>[t.dataset.path,t]));
 const change=()=>{
   const key=location.hash.slice(1).split('~')[0]||'/';
   const view=views.get(key)||views.get('/');
   document.title=view.dataset.title;
   document.body.classList.toggle('home',key==='/');
   for (const tag of ['main','footer']) {
     document.querySelector(tag).replaceWith(view.content.querySelector(tag).cloneNode(true));
   }
   for(const link of document.querySelectorAll('.head nav a')) {
    if(link.getAttribute('href')==='#'+key)link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
   }
   document.querySelector('dialog').close();
   window.scrollTo({top:0,behavior:'instant'});
   document.dispatchEvent(new Event('viewchange'));
 };
 document.addEventListener('click',e=>{
   const link=e.target.closest('a');
   const href=link?.getAttribute('href');
   if(!href?.startsWith('#'))return;
   if(href.startsWith('#/')){
     if(location.hash===href){e.preventDefault();change()}
     return;
   }
   e.preventDefault();
   if(href!=='#top')document.getElementById(decodeURIComponent(href.slice(1)))?.scrollIntoView();
 });
 window.addEventListener('hashchange',change);
 change();
}
const index=read('search.json').replaceAll('<','\\u003c');
const client='<script type="application/json" id="offline-index">'+index+'</script>'+
 '<script>'+read('read.js')+'\n('+route.toString()+')();</script>';
const contents=Object.entries(book).map(([key,v])=>'<template data-path="'+key+'" data-title="'+v.title.replaceAll('"','&quot;')+'">'+v.content+'</template>').join('');
let page=read('index.html').replace(/<main>.*?<\/footer>/s,()=>'<main></main><footer></footer>'+contents)
 .replace(/href="\/(.*?)"/g,(t,p)=>p==='mountain.svg'?t:'href="#/'+p+'"')
 .replace('<script src="/read.js" defer></script>',()=>client);
const files=fs.readdirSync(root,{recursive:true}).map(f=>f.replaceAll('\\','/'));
for(const item of files.filter(f=>/\.(webp|svg|woff|png|jpg|jpeg|gif)$/.test(f)&&page.includes('/'+f))){
 const mime=item.endsWith('woff')?'font/woff':item.endsWith('svg')?'image/svg+xml':'image/'+item.split('.').pop().replace(/^jpg$/,'jpeg');
 const data='data:'+mime+';base64,'+fs.readFileSync(path.join(root,item)).toString('base64');
 page=page.replaceAll('/'+item,data);
}
page=page.replace('</body>','<!-- '+read('MaShanZheng-OFL.txt').replaceAll('--','—')+' --></body>');
fs.writeFileSync('preview.html',page);
