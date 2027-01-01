{
'use strict';
// ---- উৎস: নতুন ডক যোগ করতে এখানে এবং .github/workflows/update.yml ফাইলে একটি করে লাইন বাড়ান ----
const DOCS=[{key:'public',id:'1VBy0f6ivfo9SvDb_sIVBLjf-ZS36G6n_T66o6XLzHG4'}];
// ট্যাবের প্রথম বড় শিরোনাম দেখে গ্রুপ ঠিক হয়: "ব্লগ: ..." ও "অধ্যায় ...", বাকি সব গাইড
const GROUPS=['ব্লগ','তিনতলা বাড়ি গাইড','নির্মাণের ৬ অধ্যায়'].map(x=>x.normalize('NFC'));
const groupOf=c=>/^ব্লগ/.test(c)?GROUPS[0]:c.startsWith('অধ্যায়'.normalize('NFC'))?GROUPS[2]:GROUPS[1];
const $=i=>document.getElementById(i),bn=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
const h=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`),nfc=s=>String(s).normalize('NFC');
const norm=s=>nfc(s).toLowerCase().replace(/[0-9]/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
const hash=s=>{let a=5381,b=52711;for(let i=0;i<s.length;i++){a=(a*33)^s.charCodeAt(i);b=(b*31)^s.charCodeAt(i);a|=0;b|=0}return (a>>>0).toString(36)+(b>>>0).toString(36)};
// ---- ডকের Markdown ----
const ESC=/\\([\\`*_{}\[\]()#+\-.!|<>~=$&^:"'])/g,LINKRE=/\[((?:[^\[\]\\]|\\.)*)\]\((https?:\/\/(?:[^()\s]|\([^()\s]*\))+)\)/g;
const clean=s=>s.replace(/\*\*/g,'').replace(ESC,'$1').trim();
const fmt=s=>h(s.replace(ESC,(_,c)=>`\u0001${c.charCodeAt(0)}\u0002`)).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\*{2,}/g,'').replace(/\u0001(\d+)\u0002/g,'&#$1;');
const inline=s=>{s=s.replace(/\\\[((?:[^\[\]\\]|\\.)*?)\\\](?=\()/g,'[$1]');let o='',p=0;for(const m of s.matchAll(LINKRE)){const u=m[2].replace(/\\/g,'');o+=fmt(s.slice(p,m.index))+(u.startsWith('https://')?`<a href="${h(u)}" target="_blank" rel="noopener noreferrer">${fmt(m[1])}</a>`:fmt(m[1]));p=m.index+m[0].length}return o+fmt(s.slice(p))};
const auto=x=>x.replace(/\( (https:\/\/[^\s<]+) \)/g,(_,u)=>`(<a href="${u}" target="_blank" rel="noopener noreferrer">লিংক</a>)`);
const LI=/^\s*([-*+]|\d+[.)])\s+(.*)$/;
function body(L){const o=[];let i=0,m;
 while(i<L.length){const l=L[i].trim();
  if(!l||/^\**$/.test(l)||/^!\[|^\[image/.test(l)||/^-{3,}$/.test(l)){i++;continue}
  if(m=l.match(/^#{3,6}\s+(.*)$/)){if(clean(m[1]))o.push(`<h3>${h(clean(m[1]))}</h3>`);i++;continue}
  if(l[0]==='|'){const R=[];for(;i<L.length&&L[i].trim()[0]==='|';i++){const c=L[i].trim().replace(/^\||\|$/g,'').replace(/\\\|/g,'\u0003').split('|').map(x=>x.replace(/\u0003/g,'|').replace(/\\\*\\\*/g,'**').trim());if(c.some(x=>x&&x!=='\\-')&&!c.every(x=>/^:?-+:?$/.test(x)))R.push(c)}
   if(R.length)o.push('<div class="scroll"><table><tr>'+R[0].map(x=>`<th>${inline(x)}</th>`).join('')+'</tr>'+R.slice(1).map(r=>'<tr>'+r.map(x=>`<td>${inline(x)}</td>`).join('')+'</tr>').join('')+'</table></div>');continue}
  if(m=L[i].match(LI)){const num=/\d/.test(m[1]),it=[];
   while(i<L.length){if((m=L[i].match(LI))&&/\d/.test(m[1])===num){it.push(m[2]);i++}else if(!L[i].trim()&&i+1<L.length&&(m=L[i+1].match(LI))&&/\d/.test(m[1])===num)i++;else break}
   const t=num?'ol':'ul';o.push(`<${t}>${it.map(x=>`<li>${inline(x)}</li>`).join('')}</${t}>`);continue}
  o.push(`<p>${auto(inline(l))}</p>`);i++}
 return o}
function parseDoc(text,D){
 let cat='',art=null;const arts=[];
 for(const l of nfc(text).split(/\r?\n/)){let m;
  if(m=l.match(/^#\s+(.*)$/)){const t=clean(m[1]);if(!t)continue;cat=t;arts.push(art={cat,t,L:[]})}
  else if(m=l.match(/^##\s+(.*)$/)){const t=clean(m[1]);if(t)arts.push(art={cat:cat||GROUPS[1],t,L:[]})}
  else if(art)art.L.push(l)}
 const seen={};
 return arts.map(a=>{const M={},K=[];let st=false;
  for(const l of a.L){const m=!st&&clean(l).match(/^(তারিখ|বিভাগ|ধরন)\s*[:ঃ]\s*(.+)$/);if(m&&!M[m[1]])M[m[1]]=m[2];else{if(l.trim())st=true;K.push(l)}}
  const B=body(K);if(!B.length)return null;
  let id='a-'+hash([D.key,a.cat,a.t].join('|'));if(seen[id])id+='-'+(++seen[id]);else seen[id]=1;
  const lead=(B.find(x=>x.startsWith('<p>'))||B.find(x=>!x.startsWith('<h3'))||'').replace(/<\/(td|th|li)>/g,' ').replace(/<[^>]+>/g,'');
  return {id,t:a.t,g:groupOf(a.cat),c:nfc(M['বিভাগ']||a.cat),sub:'',d:M['তারিখ']||'',f:/কাল্পনিক/.test(M['ধরন']||''),l:lead.length>170?lead.slice(0,170).replace(/&[^;]*$/,'').replace(/\s\S*$/,'')+' …':lead,b:B.join('')}}).filter(Boolean)}
// ---- অবস্থা ----
let A=[],by={},G=[];const got={},when={};
function build(){
 A=DOCS.flatMap(d=>got[d.key]||[]);A=GROUPS.flatMap(n=>A.filter(a=>a.g===n));by={};
 A.forEach(a=>{by[a.id]=a;a.x=norm([a.t,a.c,a.g,a.sub,a.d,a.b.replace(/<[^>]+>/g,' ').replace(/&#(\d+);/g,(_,n)=>String.fromCharCode(n))].join(' '))});
 G=GROUPS.map(n=>{const I=A.filter(a=>a.g===n),C=[...new Set(I.map(a=>a.c))];return {n,I,C,id:'g-'+hash(n)}}).filter(g=>g.I.length)}
const cid=(g,c)=>'c-'+hash(g+'|'+c);
const card=(a,p=true)=>`<div class="card"><a href="#${a.id}"><span class="k">${h(a.sub||a.c)}</span><h3>${a.f?'<span class="tag">কাল্পনিক</span>':''}${h(a.t)}</h3>${p&&a.l?`<p>${a.l}</p>`:''}</a></div>`;
const row=a=>`<div class="row card"><a href="#${a.id}"><span class="k">${h(a.g)}: ${h(a.sub||a.c)}</span><h3>${a.f?'<span class="tag">কাল্পনিক</span>':''}${h(a.t)}</h3><p>${a.l}</p></a></div>`;
function home(){let o='';const b=A[0];
 if(b)o=`<section class="hero"><div class="w one"><div><h1><a href="#${b.id}">${h(b.t)}</a></h1><p>${b.f?'<span class="tag inv">কাল্পনিক</span>':''}${b.l}</p><p><a href="#${b.id}">পুরোটা পড়ুন</a></p></div></div></section>`;
 o+='<div class="w">';
 G.forEach((g,i)=>{const I=i?g.I.filter((a,j,L)=>L.findIndex(x=>x.c===a.c)===j).slice(0,8):g.I.slice(1,9);
  if(I.length)o+=`<section class="sec"><h2><a href="#${g.id}">${h(g.n)}</a></h2><div class="four">${I.map(a=>card(a)).join('')}</div><p><a href="#${g.id}">সব দেখুন (${bn(g.I.length)})</a></p></section>`});
 return o+'</div>'}
let query='';
function route(){const H=location.hash.slice(1);let o='',t='',cur='';
 const a=by[H],g=G.find(x=>x.id===H),cg=H.startsWith('c-')&&G.find(x=>x.C.some(c=>cid(x.n,c)===H));
 if(a){cur=a.g;t=a.t;const L=A.filter(x=>x.g===a.g),i=L.indexOf(a),p=L[i-1],n=L[i+1];
  o=`<article class="w"><div class="art${a.wide?' wide':''}"><a href="#${cid(a.g,a.c)}">${h(a.g)}: ${h(a.c)}</a><h1>${h(a.t)}</h1>${a.sub||a.d?`<p class="meta">${h([a.sub,a.d].filter(Boolean).join(', '))}</p>`:''}${a.f?'<p class="msg">এটি কাল্পনিক লেখা। চরিত্র, জায়গা ও ঘটনা বানানো।</p>':''}${a.b}<div class="pn">${p?`<a href="#${p.id}">আগের: ${h(p.t)}</a>`:'<span></span>'}${n?`<a href="#${n.id}">পরের: ${h(n.t)}</a>`:''}</div></div></article>`}
 else if(H==='search'){t='খোঁজার ফল';const w=norm(query).split(/\s+/).filter(Boolean),R=w.length?A.filter(x=>w.every(y=>x.x.includes(y))):[];o=`<div class="w list"><h1>“${h(query)}”</h1><p>${R.length?bn(R.length)+'টি পাওয়া গেছে':'কিছু মেলেনি। অন্য শব্দ দিয়ে খুঁজুন।'}</p>${R.map(row).join('')}</div>`}
 else if(g||cg){const x=g||cg,c=cg?cg.C.find(c=>cid(cg.n,c)===H):'';cur=x.n;t=c||x.n;const I=x.I.filter(b=>!c||b.c===c);o=`<div class="w list">${c?`<a href="#${x.id}">${h(x.n)}</a>`:''}<h1>${h(t)}</h1><p>${bn(I.length)}টি লেখা</p>${I.map(row).join('')}</div>`}
 else if(A.length)o=home();
 else return;
 $('main').innerHTML=o;document.title=(t?t+' | ':'')+'আমার সাইট';
 $('bar').firstElementChild.innerHTML=`<a href="#home"${!t?' aria-current="page"':''}>প্রচ্ছদ</a>`+G.map(x=>`<a href="#${x.id}"${x.n===cur?' aria-current="page"':''}>${h(x.n)}</a>`).join('')}
let timer;function redraw(){clearTimeout(timer);timer=setTimeout(()=>{const y=scrollY;build();route();scrollTo(0,y)},60)}
addEventListener('hashchange',()=>{route();scrollTo(0,0);$('main').focus({preventScroll:true})});
$('find').onsubmit=e=>{e.preventDefault();query=$('q').value;if(location.hash==='#search')route();else location.hash='search'};
$('menu').onclick=()=>{$('tree').innerHTML='<details open><summary>শুরু</summary><a href="#home">প্রচ্ছদ</a></details>'+G.map(g=>`<details><summary>${h(g.n)}</summary>${g.C.map(c=>`<a href="#${cid(g.n,c)}">${h(c)} <span>${bn(g.I.filter(a=>a.c===c).length)}</span></a>`).join('')}<a href="#${g.id}">এই গ্রুপের সব <span>${bn(g.I.length)}</span></a></details>`).join('');$('drawer').showModal()};
$('shut').onclick=()=>$('drawer').close();$('drawer').onclick=e=>{if(e.target===$('drawer')||e.target.closest('a'))$('drawer').close()};
$('today').textContent=new Date().toLocaleDateString('bn-BD',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Dhaka'});
// ---- সরাসরি তথ্য: আগে সংরক্ষিত কপি, তারপর Google Docs ----
const sig={};
function take(d,t){if(!/^# /m.test(t))return false;const v=parseDoc(t,d);if(!v.length)return false;const g=JSON.stringify(v.map(a=>[a.t,a.b,a.c,a.d]));if(sig[d.key]!==g){sig[d.key]=g;got[d.key]=v;redraw()}return true}
async function text(u){const r=await fetch(u,{cache:'no-store'});if(!r.ok)throw 0;return r.text()}
let busy=false;
async function pull(){if(busy)return;busy=true;$('re').disabled=true;$('live').textContent='হালনাগাদ হচ্ছে';
 const R=await Promise.all(DOCS.map(async d=>{try{return take(d,await text(`https://docs.google.com/document/d/${d.id}/export?format=md`))}catch{return false}}));
 const n=R.filter(Boolean).length;busy=false;$('re').disabled=false;
 $('live').textContent=n===DOCS.length?'হালনাগাদ: '+new Date().toLocaleTimeString('bn-BD',{hour:'numeric',minute:'2-digit',timeZone:'Asia/Dhaka'}):'ইন্টারনেট বা Google Docs থেকে নতুন তথ্য আনা যায়নি, আগের কপি দেখানো হচ্ছে'}
$('re').onclick=pull;
(async()=>{await Promise.all(DOCS.map(async d=>{try{const t=await text(d.key+'.txt');if(!got[d.key])take(d,t)}catch{}}));await pull();
 if(!A.length)$('main').innerHTML='<div class="w list"><h1>লেখা আনা যায়নি</h1><p>ইন্টারনেট সংযোগ দেখে নিচের বোতাম চাপুন।</p></div>';
 setInterval(()=>{if(!document.hidden)pull()},120000)})();
}
