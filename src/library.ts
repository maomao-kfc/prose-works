import {getCollection} from 'astro:content';
export const siteTitle = '此间岁月';

export async function writings(){
 const posts = await getCollection('works', ({data})=>!data.draft);
 return posts.sort((a,b)=> b.data.date.localeCompare(a.data.date)).map(post=>{
   const body = (post.body||'').replace(/<!--[\s\S]*?-->/g,'');
   const words = body.match(/[\p{Script=Han}]|[\p{Script=Latin}0-9]+/gu)?.length||0;
   return {...post,body,words,minutes:Math.max(1,Math.ceil(words/400)),url:'/works/'+post.id+'/'}
 });
}
