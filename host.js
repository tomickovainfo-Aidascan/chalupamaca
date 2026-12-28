// Stránka hosta. Údaje žijí jen v otevřené stránce, nic se neukládá ani neposílá na server.
(()=>{
let L;try{L=unpack(b64.dec(location.hash.slice(1).split('&')[0]))}catch{}
if(!L||!L.i||!L.k||!isDate(L.f||'')||!isDate(L.o||'')){$('bad').hidden=false;$('bad').innerHTML=Object.values(T).map(t=>`<p>${t.badl}</p>`).join('');return}
$('host').hidden=false;$('test').hidden=!L.t;
const CVIK=!!L.t&&location.hash.includes('&cvik'); // cvičné fotky a údaje jen pro majitele
const CAP=Math.min(30,Math.max(1,+L.c||12)),mk=()=>({j:'',p:'',d:'',z:'',s:'',m:'',q:'',r:'',t:'op',c:'',u:'10',uo:'',v:'',n:false,ok:false});
const S={l:T[L.l]?L.l:'cs',na:Math.min(CAP,Math.max(1,L.a??2)),nc:0,a:Array.from({length:CAP},mk),c:Array.from({length:CAP},mk),open:'a0',e:false};
S.nc=Math.min(CAP-S.na,Math.max(0,L.d|0));let R=null,run=0,seal=0,dirty=false,CL={},kod='',sent='',chyba=false;const PRIMO=!!(L.b&&UL.url);
const list=()=>[...S.a.slice(0,S.na).map((p,i)=>({p,k:'a'+i,ch:false,i:i+1})),...S.c.slice(0,S.nc).map((p,i)=>({p,k:'c'+i,ch:true,i:i+1}))],get=k=>S[k[0]][+k.slice(1)],num=s=>s.replace(/\s/g,'').toUpperCase();
const countries=l=>CL[l]??=Object.keys(A3).map(k=>[k,land(k,l)]).sort((a,b)=>a[1].localeCompare(b[1],l));
const FIRST=['CZE','DEU','POL','SVK','NLD'];
const chybi=(p,ch)=>['j','p','d','z','s','m','q','r',...(ch&&p.n?[]:['c']),...(p.z&&p.z!=='CZE'&&p.u==='x'?['uo']:[])].filter(f=>!p[f].trim());
const check=(p,ch)=>{const t=T[S.l],need=chybi(p,ch);
 if(need.length)return t.miss+need.map(f=>f==='uo'?t.u:t[f]).join(', ')+'.';
 if(p.d>L.f||p.d>today())return t.fut;const y=(+L.f.slice(0,4)-18)+L.f.slice(4);if((p.d<=y)===ch)return ch?t.isA:t.isC;
 if(!(ch&&p.n)){if(num(p.c).length<6)return t.short;if(list().some(x=>x.p!==p&&x.p.ok&&!(x.ch&&x.p.n)&&num(x.p.c)===num(p.c)))return t.dup}return''};
const FN=['dobra','rozmazana','tmava','odlesk','predni'],drop=()=>{if(R?.u?.startsWith('blob:'))URL.revokeObjectURL(R.u);R=null;run++};
const shot=k=>{const t=T[S.l],m=R?.k===k?R:null;return`<div class="shot"><label class="pick" for="ph-${k}">${t.snap}<input type="file" id="ph-${k}" accept="image/*" capture="environment" data-ph></label><label class="pickb" for="pg-${k}" style="margin-top:10px">${t.gal}<input type="file" id="pg-${k}" accept="image/*" data-ph></label><p class="soft">${esc(t.ph2)}</p><div aria-live="polite">${m?`<div class="res"><img src="${m.u}" alt=""><div>${m.w?`<b>${t[m.w]}</b>`:m.ok?`<b class="good">${t.good}</b>${m.adr?t.good3:t.good2}${m.jm?'':`<b class="bad">${t.jmeno}</b>`}${m.nat?'':`<b class="bad">${t.nat}</b>`}${m.exp?`<b class="bad">${t.exp}</b>`:''}`:`<b class="bad">${t.bad}</b>${esc(t[m.why])}`}</div></div>`:''}</div>${CVIK?`<details${S.tr?' open':''}><summary>${t.tr}</summary><div class="try">${FN.map((f,i)=>`<button data-try="${f}"><img src="img/vzor-${f}.jpg" alt="">${esc(t.sm[i])}</button>`).join('')}</div></details>`:''}</div>`};
// mezikrok: všechny údaje pohromadě, než se osoba uloží
const souhrn=({p,ch})=>{const t=T[S.l],a=p.z!=='CZE',R=[[t.d,D(p.d).toLocaleDateString(t.lo,{day:'numeric',month:'long',year:'numeric'})],[t.z,land(p.z,S.l)],[t.home,`${p.s}, ${p.q} ${p.m}, ${land(p.r,S.l)}`],[t[p.t],ch&&p.n?t.n:num(p.c)],...(a?[[t.u,p.u==='x'?p.uo:t.tur]]:[]),...(a&&p.v?[[t.v,num(p.v)]]:[])];
 return`<div class="in rev"><h3>${t.rh}</h3><p>${t.rp}</p><p class="jm">${esc(p.j)} <span>${esc(p.p)}</span></p><dl>${R.map(([l,v])=>`<dt>${esc(l)}</dt><dd>${esc(v)}</dd>`).join('')}</dl><div class="act"><button class="main" data-ano>${t.ry}</button><button data-ne>${t.rn}</button></div></div>`};
const card=x=>{const{p,k,ch}=x,o=S.open===k,t=T[S.l];
 const NE=p.kon||S.e?chybi(p,ch):[],nd=n=>` data-need="${t.req}"${NE.includes(n)?' class="need"':''}`,iv=n=>NE.includes(n)?' aria-invalid="true"':'';
 const f=(n,a='')=>`<label for="${k}-${n}"${nd(n)}>${t[n]}<input id="${k}-${n}" data-f="${n}" value="${esc(p[n])}" autocomplete="off" maxlength="60"${iv(n)} ${a}></label>`;
 const sel=(n,O)=>`<label for="${k}-${n}"${nd(n)}>${t[n]}<select id="${k}-${n}" data-f="${n}"${iv(n)}>${O.map(([v,w])=>`<option value="${v}"${v===p[n]?' selected':''}>${esc(w)}</option>`).join('')}</select></label>`;
 const C=[['',t.sel],...FIRST.map(c=>[c,land(c,S.l)]),...countries(S.l).filter(c=>!FIRST.includes(c[0]))],alien=p.z&&p.z!=='CZE';
 return`<section class="card" data-k="${k}"><button class="head" data-o aria-expanded="${o}"><span>${esc(p.ok?p.j+' '+p.p:t[ch?'ch':'ad']+' '+x.i)}</span><small class="${p.ok?'ok':''}">${p.ok?t.ok:t.no}</small></button>${o&&S.rev===k?souhrn(x):o?`<div class="in">${shot(k)}${CVIK?`<button data-s>${t.ph}</button>`:''}
<div class="two">${f('j')}${f('p')}${f('d','type="date"')}${sel('z',C)}</div><h3 style="margin-top:22px">${t.home}</h3>${f('s')}<div class="two">${f('m')}${f('q')}</div>${sel('r',C)}
${ch?`<label class="chk"><input type="checkbox" id="${k}-n" data-f="n"${p.n?' checked':''}>${t.n}</label>`:''}${ch&&p.n?'':`<div class="two">${sel('t',[['op',t.op],['pas',t.pas]])}${f('c','autocapitalize="characters"')}</div>`}
${alien?sel('u',[['10',t.tur],['x',t.oth]])+(p.u==='x'?f('uo'):'')+f('v'):''}<p class="err" role="alert">${S.e?esc(check(p,ch)):''}</p><div class="act"><button class="main" data-ok>${t.save}</button></div></div>`:''}</section>`};
const url=()=>new URL('./',location.href).href.split('#')[0];
const sendbox=async()=>{const t=T[S.l],A=list(),ok=A.filter(x=>x.p.ok),me=++seal;$('send').hidden=!ok.length;if(!ok.length)return;
 $('left').textContent=ok.length===A.length?t.all:t.left(ok.length,A.length);$('ci').textContent='';$('wa').removeAttribute('href');kod='';$('prim').hidden=!PRIMO;$('zal').hidden=PRIMO&&!chyba;$('od').disabled=true;const otisk=JSON.stringify([S.na,S.nc,ok.map(x=>x.p)]);$('ok').hidden=sent!==otisk;$('od').hidden=sent===otisk;$('know').hidden=sent!==otisk||!L.w;$('know').href='https://wa.me/'+(L.w||'')+'?text='+encodeURIComponent(t.knowt(L.n,D(L.f).toLocaleDateString(t.lo)));$('cp').disabled=true;
 const P=ok.map(({p,ch})=>[p.j.trim(),p.p.trim(),p.d,p.z,p.s.trim(),p.m.trim(),p.q.trim(),p.r,p.t,ch&&p.n?'':num(p.c),p.z==='CZE'?'':p.u==='x'?p.uo.trim():'10',p.z==='CZE'?'':num(p.v),ch?1:0,ch&&p.n?1:0]);
 const c=await Sifra.lock(L.k,{i:L.i,na:S.na,nc:S.nc,P});if(me!==seal)return;kod=c;$('od').dataset.o=otisk;$('od').disabled=false;
 const fd=d=>D(d).toLocaleDateString(t.lo),m=t.mt(L.n,fd(L.f),fd(L.o))+'\n'+url()+'#d='+c+'&ok';$('txt').value=m;$('cp').disabled=false;$('wa').href='https://wa.me/'+(L.w||'')+'?text='+encodeURIComponent(m)};
const draw=()=>{const t=T[S.l],N=S.na+S.nc,nn=nights(L);document.documentElement.lang=S.l;document.title=L.n;
 document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t[e.dataset.t]);$('gl').value=S.l;$('nm').textContent=L.n;$('na').textContent=S.na;$('nc').textContent=S.nc;
 const fd=d=>D(d).toLocaleDateString(t.lo,{weekday:'long',day:'numeric',month:'long',year:'numeric'});if(L.t)document.querySelector('.verze').textContent=document.querySelector('.verze').textContent.split(',')[0]+', kód pobytu '+L.i.slice(0,4)+(L.b?', schránka '+L.b.slice(0,4):', bez úložiště');$('hs').textContent=`${fd(L.f)} – ${fd(L.o)}, ${pl(nn,...t.ni)}`;
 document.querySelectorAll('[data-n]').forEach(b=>{const up=+b.dataset.d>0,a=b.dataset.n==='na';b.disabled=up?N>=CAP:S[b.dataset.n]<=(a?1:0);b.setAttribute('aria-label',(up?t.more:t.less)+': '+(a?t.ads:t.chs))});
 $('max').textContent=N>=CAP?t.max:'';$('cards').innerHTML=list().map(card).join('');$('och').href='ochrana.html'+location.hash.split('&')[0]+'&j='+S.l;$('priv').textContent=t.priv(L.p||L.n,L.e||'').replace(t.nost,PRIMO?t.store:t.nost);sendbox()};
const scan=async(k,u)=>{drop();const n=run;R={k,u,w:'w1'};draw();
 try{const q=await Cteni.read(u,today(),w=>{if(n===run){R.w=w==='read'?'w2':'w1';draw()}});if(n!==run)return;R.w='';R.ok=q.ok;R.why=q.why;
  if(q.ok){const z=q.nat==='D'?'DEU':A3[q.nat]?q.nat:'';Object.assign(get(k),{j:q.j,p:q.p,d:q.d,c:q.c,t:q.kind,z,n:false,ok:false,kon:true});const p=get(k),A=q.adr;if(A){p.s=A.s;p.m=A.m;if(A.q)p.q=A.q;p.r=z}else if(!p.r)p.r=z;R.adr=!!A;R.jm=q.jiste;R.nat=!!z;R.exp=q.exp<L.f;S.e=false;dirty=true}}
 catch(e){console.error(e);if(n!==run)return;R.w='';R.ok=false;R.why='err'}draw()};
const SA=[['Jana','Vzorová','1988-04-12','CZE','Ukázková 12','Hradec Králové','500 00','CZE','op'],['Lena','Beispiel','1990-09-03','DEU','Musterweg 5','Dresden','01067','DEU','pas'],['Petr','Zkušební','1985-01-22','CZE','Příkladná 8','Praha','110 00','CZE','op']],SC=[['Eliška','Vzorová','2017-06-30','CZE','Ukázková 12','Hradec Králové','500 00','CZE','op'],['Max','Beispiel','2015-02-18','DEU','Musterweg 5','Dresden','01067','DEU','pas']];
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const k=b.closest('.card')?.dataset.k,t=T[S.l];
 if(b.id==='od'){const c=kod,o=b.dataset.o;if(!c)return;b.disabled=true;$('oi').textContent=t.snding;let ok=false;try{ok=await rpc('posli',{p_schranka:L.b,p_pobyt:L.i,p_data:c})===true}catch(e){console.warn(e)}$('oi').textContent=ok?'':T[S.l].fail;chyba=!ok;if(ok){sent=o;dirty=false}await sendbox();return}
 if(b.id==='cp'){$('ci').textContent=await copy($('txt').value,t.cpd,t.cpe);return}
 if(b.dataset.try)return scan(k,'img/vzor-'+b.dataset.try+'.jpg');
 if(b.dataset.n)S[b.dataset.n]+=+b.dataset.d;else if('o'in b.dataset){S.open=S.open===k?'':k;S.e=false;S.rev=''}
 else if('s'in b.dataset){drop();const i=+k.slice(1),Q=k[0]==='a'?SA:SC,q=Q[i%Q.length],p=mk();['j','p','d','z','s','m','q','r','t'].forEach((f,n)=>p[f]=q[n]);p.c='TEST'+k[0].toUpperCase()+String(i+1).padStart(4,'0');S[k[0]][i]=p;S.e=false}
 else if('ok'in b.dataset){const p=get(k);S.e=!!check(p,k[0]==='c');if(!S.e){S.rev=k;dirty=true}}
 else if('ano'in b.dataset){const p=get(k);S.rev='';if(!check(p,k[0]==='c')){drop();p.ok=true;S.open=list().find(x=>!x.p.ok)?.k||''}}
 else if('ne'in b.dataset)S.rev='';else return;
 draw();if('ne'in b.dataset||('ok'in b.dataset&&!S.e))document.querySelector(`[data-k=${k}]`).scrollIntoView({block:'start'});else if('ok'in b.dataset||'ano'in b.dataset)(S.e?document.querySelector(`[data-k=${k}] .err`):S.open?document.querySelector(`[data-k=${S.open}]`):$('send')).scrollIntoView({block:S.e?'center':'start'})});
document.addEventListener('input',e=>{const x=e.target,n=x.dataset.f;if(!n)return;const c=x.closest('.card'),p=get(c.dataset.k),was=p.ok;p[n]=n==='n'?x.checked:x.value;p.ok=false;dirty=true;
 if(['n','z','r','u'].includes(n)){if(n==='z'&&!p.r)p.r=p.z;const i=x.id;draw();$(i)?.focus()}else{const s=c.querySelector('small');s.className='';s.textContent=T[S.l].no;if(p.kon||S.e){const m=chybi(p,c.dataset.k[0]==='c').includes(n);x.closest('label').classList.toggle('need',m);x.setAttribute('aria-invalid',m)}if(was)sendbox()}});
document.addEventListener('change',e=>{const x=e.target;if('ph'in x.dataset&&x.files[0])scan(x.closest('.card').dataset.k,URL.createObjectURL(x.files[0]))});
document.addEventListener('toggle',e=>{if(e.target.matches?.('.shot details'))S.tr=e.target.open},true);
$('gl').addEventListener('change',e=>{S.l=e.target.value;draw()});
addEventListener('beforeunload',e=>{if(dirty)e.preventDefault()});addEventListener('hashchange',()=>location.reload());
draw()})();
