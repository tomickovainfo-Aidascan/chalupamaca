// Čtení strojového pásu (řádky se znaky <<<) z občanky nebo pasu.
const MRZ={
 val:c=>c==='<'?0:/\d/.test(c)?+c:c.charCodeAt(0)-55,
 sum(s){return[...s].reduce((a,c,i)=>a+this.val(c)*[7,3,1][i%3],0)%10},
 num:s=>s.replace(/[OQD]/g,'0').replace(/[IL]/g,'1').replace(/Z/g,'2').replace(/S/g,'5').replace(/B/g,'8').replace(/G/g,'6'),
 abc:s=>s.replace(/0/g,'O').replace(/1/g,'I').replace(/2/g,'Z').replace(/5/g,'S').replace(/8/g,'B'),
 ok(s,c){return/^\d$/.test(c)&&this.sum(s)===+c},
 // zkusí obvyklé záměny písmen a číslic, dokud nesedí kontrolní číslice
 docno(raw,c){c=this.num(c);const T=[raw,this.num(raw),this.abc(raw.slice(0,2))+this.num(raw.slice(2)),this.abc(raw.slice(0,3))+this.num(raw.slice(3))];const r=T.find(x=>this.ok(x,c));return r?r.replace(/</g,''):''},
 date(s,limit,past){s=this.num(s);if(!/^\d{6}$/.test(s))return'';const m=+s.slice(2,4),d=+s.slice(4);if(m<1||m>12||d<1||d>31)return'';let y=2000+ +s.slice(0,2);const f=()=>y+'-'+s.slice(2,4)+'-'+s.slice(4);if(past&&f()>limit)y-=100;return f()},
 names(l){l=l.replace(/(?<![<\d])\d(?![<\d]|$)/g,(d,i)=>i?{0:'O',1:'I',2:'Z',4:'A',5:'S',6:'G',8:'B'}[d]||'<':'<').replace(/[^A-Z<]/g,'<').replace(/([A-Z])\1{2,}.*$/,'<<');const i=l.indexOf('<<');if(i<1)return null;const a=l.slice(0,i).replace(/</g,' ').trim(),b=l.slice(i).replace(/^<+/,'').split('<<')[0].replace(/</g,' ').trim();return a&&b?[a,b]:null},
 title:s=>s.toLowerCase().replace(/(^|[ -])\p{L}/gu,c=>c.toUpperCase()),
 parse(text,today){
  const L=text.toUpperCase().split('\n').map(l=>l.replace(/[«‹]/g,'<').replace(/[^A-Z0-9<]/g,'')).filter(l=>l.length>=24);
  let best=null;const put=r=>{if(!best||r.score>best.score)best=r};
  for(let i=0;i<L.length;i++){
   // pas: druhý řádek má 44 znaků
   let m=L[i].match(/^([A-Z0-9<]{9})([A-Z0-9])([A-Z0]{1}[A-Z0<]{2})([A-Z0-9]{6})([A-Z0-9])([MFX<])([A-Z0-9]{6})([A-Z0-9])/);
   if(m&&L[i].length>=36){const c=this.docno(m[1],m[2]),b=this.num(m[4]),bo=this.ok(b,this.num(m[5])),e=this.num(m[7]),eo=this.ok(e,this.num(m[8]));const pr=[L[i-1]||''].map(x=>x.replace(/^P[A-Z<][A-Z0]{1}[A-Z0<]{2}/,''))[0],n=this.names(pr);if(bo)put({kind:'pas',c,d:this.date(b,today,true),exp:eo?this.date(e):'',nat:this.abc(m[3]).replace(/</g,''),n,score:(c?2:0)+(bo?2:0)+(eo?1:0)+(n?1:0)})}
   // občanka: tři řádky po 30 znacích
   m=L[i].match(/^([A-Z0-9]{6})([A-Z0-9])([MFX<])([A-Z0-9]{6})([A-Z0-9])([A-Z0][A-Z0<]{2})/);
   if(m&&L[i].length<=34){const b=this.num(m[1]),bo=this.ok(b,this.num(m[2])),e=this.num(m[4]),eo=this.ok(e,this.num(m[5]));const a=(L[i-1]||'').match(/^[A-Z1][A-Z<][A-Z0<]{3}([A-Z0-9<]{9})([A-Z0-9])/),c=a?this.docno(a[1],a[2]):'',n=this.names(L[i+1]||'');if(bo)put({kind:'op',c,d:this.date(b,today,true),exp:eo?this.date(e):'',nat:this.abc(m[6]).replace(/</g,''),n,score:(c?2:0)+(bo?2:0)+(eo?1:0)+(n?1:0)})}
  }
  if(best){best.full=!!(best.c&&best.d&&best.exp&&best.n);if(best.n){best.p=this.title(best.n[0]);best.j=this.title(best.n[1])}}
  return best}
};
// Kontrola kvality a čtení fotky. Vše běží v prohlížeči, fotka se nikam neposílá.
const Cteni={

 script(u){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>no(Error(u));document.head.append(s)})},
 worker(){return this.w??=(async()=>{
  if(!self.Tesseract)await this.script('lib/tesseract.min.js');
  if(!self.MRZ_DATA)await this.script('lib/mrz-data.js');
  const data=Uint8Array.from(atob(self.MRZ_DATA),c=>c.charCodeAt(0));
  return new Promise((ok,no)=>{const t=setTimeout(()=>no(Error('čas')),90000);Tesseract.createWorker([{code:'mrz',data}],1,{workerPath:new URL('lib/tesseract-worker.js',document.baseURI).href,corePath:new URL('lib',document.baseURI).href,cacheMethod:'none',errorHandler:no}).then(w=>{clearTimeout(t);ok(w)},no)})
 })().catch(e=>{this.w=null;throw e})},
 async load(src){const i=new Image();i.src=src;await i.decode();return i},
 // plátno s otočením o daný úhel (stupně), delší strana nejvýš max
 canvas(i,max,deg=0){const k=Math.min(max/Math.max(i.naturalWidth||i.width,i.naturalHeight||i.height),2),w=(i.naturalWidth||i.width)*k,h=(i.naturalHeight||i.height)*k,a=deg*Math.PI/180,c=document.createElement('canvas'),W=Math.abs(w*Math.cos(a))+Math.abs(h*Math.sin(a)),H=Math.abs(w*Math.sin(a))+Math.abs(h*Math.cos(a));c.width=Math.round(W);c.height=Math.round(H);const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#888';g.fillRect(0,0,c.width,c.height);g.translate(c.width/2,c.height/2);g.rotate(a);g.drawImage(i,-w/2,-h/2,w,h);return c},
 gray(c){const{width:w,height:h}=c,d=c.getContext('2d').getImageData(0,0,w,h).data,y=new Float32Array(w*h);for(let i=0;i<y.length;i++)y[i]=.299*d[i*4]+.587*d[i*4+1]+.114*d[i*4+2];return{y,w,h}},
 // posuvné maximum (sm=1) nebo minimum (sm=-1) po řádcích, okno k
 posuv(a,w,h,k,sm){const o=new Float32Array(a.length),R=k>>1,q=new Int32Array(w+k);for(let r=0;r<h;r++){let z=0,e=0;const p=r*w;for(let x=0;x<w+R;x++){if(x<w){const v=a[p+x]*sm;while(e>z&&a[p+q[e-1]]*sm<=v)e--;q[e++]=x}if(x>=R){const c=x-R;while(q[z]<c-R)z++;o[p+c]=a[p+q[z]]}}}return o},
 otoc(a,w,h){const o=new Float32Array(a.length);for(let r=0;r<h;r++)for(let x=0;x<w;x++)o[x*h+r]=a[r*w+x];return o},
 // vyrovná stíny: odhadne barvu papíru bez písma (i s ostrou hranou stínu) a písmo k ní vztáhne
 rovne(c,okno){const g=c.getContext('2d',{willReadFrequently:true}),{width:w,height:h}=c,I=g.getImageData(0,0,w,h),d=I.data,y=new Float32Array(w*h),k=Math.max(5,Math.round(okno/2)|1);
  for(let i=0;i<y.length;i++)y[i]=.299*d[i*4]+.587*d[i*4+1]+.114*d[i*4+2];
  let b=this.posuv(y,w,h,k,1);b=this.otoc(b,w,h);b=this.posuv(b,h,w,k,1);b=this.posuv(b,h,w,k,-1);b=this.otoc(b,h,w);b=this.posuv(b,w,h,k,-1);
  for(let i=0;i<y.length;i++)d[i*4]=d[i*4+1]=d[i*4+2]=Math.max(0,Math.min(255,((y[i]+4)/(b[i]+4)-.4)*430));
  g.putImageData(I,0,0);return c},
 // rychlejší vyrovnání podle průměru okolí, na celou fotku a adresu
 prumer(c,okno){const g=c.getContext('2d',{willReadFrequently:true}),{width:w,height:h}=c,I=g.getImageData(0,0,w,h),d=I.data,S=new Float64Array((w+1)*(h+1)),y=new Float32Array(w*h),R=Math.max(6,Math.round(okno/2));
  for(let r=0,i=0;r<h;r++){let s=0;for(let x=0;x<w;x++,i++){y[i]=.299*d[i*4]+.587*d[i*4+1]+.114*d[i*4+2];s+=y[i];S[(r+1)*(w+1)+x+1]=S[r*(w+1)+x+1]+s}}
  for(let r=0,i=0;r<h;r++){const a=Math.max(0,r-R),b=Math.min(h,r+R+1);for(let x=0;x<w;x++,i++){const l=Math.max(0,x-R),p=Math.min(w,x+R+1),m=(S[b*(w+1)+p]-S[a*(w+1)+p]-S[b*(w+1)+l]+S[a*(w+1)+l])/((b-a)*(p-l)),v=Math.max(0,Math.min(255,(y[i]/(m+2)-.5)*560));d[i*4]=d[i*4+1]=d[i*4+2]=v}}
  g.putImageData(I,0,0);return c},
 quality(i){const{y,w,h}=this.gray(this.canvas(i,1000)),s=Float32Array.from(y).sort(),q=p=>s[Math.floor(p*(s.length-1))],lap=[];
  for(let r=1;r<h-1;r+=2)for(let c=1;c<w-1;c++){const k=r*w+c;lap.push(Math.abs(4*y[k]-y[k-1]-y[k+1]-y[k-w]-y[k+w]))}lap.sort((a,b)=>a-b);
  const B=25;let g=0,n=0;for(let r=0;r+B<=h;r+=B)for(let c=0;c+B<=w;c+=B){let o=0;for(let a=0;a<B;a+=3)for(let b=0;b<B;b+=3)if(y[(r+a)*w+c+b]>=250)o++;n++;if(o>60)g++}
  const range=Math.max(q(.98)-q(.02),1);return{side:Math.max(i.naturalWidth,i.naturalHeight),light:q(.9),sharp:lap[Math.floor(lap.length*.99)]/range,glare:g/n}},
 // náklon řádků: hledá úhel, při kterém jsou řádky písma nejvýraznější
 skew(i){const score=base=>{const{y,w,h}=this.gray(this.prumer(this.canvas(i,480,base),24)),P=[];for(let r=2;r<h-2;r++)for(let c=2;c<w-2;c++){const e=Math.abs(y[r*w+c]-y[r*w+c+1]);if(e>40)P.push(c-w/2,r-h/2,Math.min(e,160))}
   let best={v:-1,a:0};for(let a=-16;a<=16;a++){const t=a*Math.PI/180,S=Math.sin(t),C=Math.cos(t),H=new Float32Array(w+h);for(let k=0;k<P.length;k+=3)H[(P[k]*S+P[k+1]*C+(w+h)/2)|0]+=P[k+2];let v=0;for(let k=1;k<H.length;k++)v+=(H[k]-H[k-1])**2;if(v>best.v)best={v,a}}return{v:best.v,a:base+best.a}};
  const A=score(0),B=score(90);return A.v>=B.v?[A.a,B.a]:[B.a,A.a]},
// poloha řádků se znaky <<< na otočeném plátně
 pas(blocks){const L=(blocks||[]).flatMap(b=>b.paragraphs).flatMap(p=>p.lines).filter(l=>l.text.replace(/[^A-Z0-9<]/g,'').length>=24&&l.text.includes('<<'));if(!L.length)return null;const x0=Math.min(...L.map(l=>l.bbox.x0)),x1=Math.max(...L.map(l=>l.bbox.x1)),y0=Math.min(...L.map(l=>l.bbox.y0));const R=L.map(l=>({...l.bbox,t:l.text.replace(/[^A-Z0-9<]/g,'')})).sort((a,b)=>a.y0-b.y0);return{x0,w:x1-x0,y0,R}},
 // Adresa je na zadní straně české, slovenské a německé občanky nad řádky <<<. Nemá kontrolní číslice, host ji musí zkontrolovat.
 J:{CZE:'ces',SVK:'ces',D:'deu',DEU:'deu'},jw:{},
 jazyk(l){return this.jw[l]??=(async()=>{const r=await fetch('lib/'+l+'.bin');if(!r.ok)throw Error(l);const data=new Uint8Array(await r.arrayBuffer());return new Promise((ok,no)=>{const t=setTimeout(()=>no(Error('čas')),60000);Tesseract.createWorker([{code:l,data}],1,{workerPath:new URL('lib/tesseract-worker.js',document.baseURI).href,corePath:new URL('lib',document.baseURI).href,cacheMethod:'none',errorHandler:no}).then(w=>{clearTimeout(t);ok(w)},no)})})().catch(e=>{delete this.jw[l];throw e})},
 async adresa(i,m){const l=this.J[m.nat];if(!l)return null;
  const b=m.box,nw=i.naturalWidth,nh=i.naturalHeight,k=Math.min(1700/Math.max(nw,nh),2),x=b.x0-b.w*.04,y=b.y0-b.w*.53,W=b.w*1.06,H=b.w*.5,z=Math.min(2200/W,Math.max(1/k,1.3)),a=m.deg*Math.PI/180,c=document.createElement('canvas');
  c.width=Math.round(W*z);c.height=Math.round(H*z);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.scale(z,z);g.translate(m.cw/2-x,m.chh/2-y);g.rotate(a);g.drawImage(i,-nw*k/2,-nh*k/2,nw*k,nh*k);const c2=document.createElement('canvas');c2.width=c.width;c2.height=c.height;c2.getContext('2d').drawImage(c,0,0);this.prumer(c2,c.width/14);
  const w=await this.jazyk(l);let best=null;for(const[cx,psm]of[[c2,'11'],[c,'11'],[c2,'6'],[c,'6']]){await w.setParameters({tessedit_pageseg_mode:psm});const L=((await w.recognize(cx,{},{blocks:true})).data.blocks||[]).flatMap(b=>b.paragraphs).flatMap(p=>p.lines).flatMap(l=>Adresa.useky(l)).sort((p,q)=>p.y-q.y).map(l=>({t:l.t,c:l.c,x:l.x/c.width}));const r=Adresa.najdi(L,l,m.nat);if(r&&(!best||r.c>best.c))best=r;if(best&&best.c>80)break}return best},
 async read(src,today,step=()=>{}){const i=await this.load(src),q=this.quality(i),t0=Date.now();if(q.light<18)return{ok:false,why:'dark',q};step('load');const w=await this.worker();step('read');
  const[a,b]=this.skew(i);let best=null,pokus=0;
  for(const[deg,psm,st]of[[a,'11',1],[a,'11',3],[a+180,'11',1],[a,'11',0],[a,'6',1],[a+2,'11',1],[a-2,'11',1],[a,'11',2],[b,'11',1],[b+180,'11',1]]){await w.setParameters({tessedit_pageseg_mode:psm});const cv=this.canvas(i,1700,deg);if(st===3)this.rovne(cv,60);else if(st)this.prumer(cv,st===2?110:60);const o=(await w.recognize(cv,{},{text:true,blocks:true})).data,r=MRZ.parse(o.text,today);if(r&&(!best||r.score>best.score))best={...r,deg,box:this.pas(o.blocks),cw:cv.width,chh:cv.height};if(best?.full||Date.now()-t0>25000||(!best&&++pokus>2&&Date.now()-t0>9000)||(!best&&psm==='6'&&(q.light<25||q.sharp<.1)))break}
  if(best?.full){
   // jméno nemá kontrolní číslici, proto se čte víckrát a rozhoduje shoda
   const H={},b=best.box,q0=(()=>{if(!b)return null;if(best.kind==='pas')return b.R[0];const n=b.R.findIndex(l=>/^[0-9OISBZGQD]{7}[MFX<]/.test(l.t));if(n<0||b.R[n+1])return b.R[b.R.length-1];const l=b.R[n],v=l.y1-l.y0,d=n>0?l.y0-b.R[n-1].y0:v*2;return{y0:l.y0+d,y1:l.y1+d}})();best.jiste=false;
   const hlas=(n,v=1)=>{if(n){const k=n.join('|');H[k]=(H[k]||0)+v}};hlas(best.n);
   if(q0){const v=q0.y1-q0.y0,k=Math.min(1700/Math.max(i.naturalWidth,i.naturalHeight),2),A=best.deg*Math.PI/180;await w.setParameters({tessedit_pageseg_mode:'7'});
    // řádek se jménem zblízka, pokaždé jinak vyrovnaný stín
    for(const[okno,pad,z0]of[[1.2,.45,1],[2.2,.45,1],[.8,.6,1.3],[1.6,.3,.75],[0,.45,1],[3.5,.6,1]]){const x=b.x0-b.w*.02,y=q0.y0-v*pad,W=b.w*1.04,Hh=v*(1+2*pad),z=Math.min(44/v*z0*1.1,4),c=document.createElement('canvas');c.width=Math.round(W*z);c.height=Math.round(Hh*z);const g=c.getContext('2d');g.scale(z,z);g.translate(best.cw/2-x,best.chh/2-y);g.rotate(A);g.drawImage(i,-i.naturalWidth*k/2,-i.naturalHeight*k/2,i.naturalWidth*k,i.naturalHeight*k);if(okno)this.rovne(c,v*z*okno);
     const t=(await w.recognize(c)).data.text.toUpperCase().replace(/[^A-Z0-9<]/g,'').replace(/^P[A-Z<][A-Z]{1}[A-Z<]{2}(?=[A-Z])/,m=>best.kind==='pas'?'':m);hlas(MRZ.names(t));const T=Object.values(H).sort((a,b)=>b-a);if(T[0]>=3&&T[0]>(T[1]||0)+1)break}}
   const P=Object.entries(H).sort((a,b)=>b[1]-a[1]);best.n=P[0][0].split('|');best.p=MRZ.title(best.n[0]);best.j=MRZ.title(best.n[1]);best.jiste=P[0][1]>=3&&P[0][1]>(P[1]?.[1]||0)+1;
   let adr=null;if(best.kind==='op'&&best.box)try{adr=await this.adresa(i,best)}catch(e){console.warn(e)}return{ok:true,...best,adr,q}}
  const why=q.light<60?'dark':q.sharp<.16?'blur':q.glare>.012?'glare':q.side<1000?'small':best?'part':'side';return{ok:false,why,q,best}}
};

const Adresa={
 vel(s,l){const M=l==='deu'?/^(am|an|der|den|dem|im|in|bei|ob|und|zu|zur|zum|von|vor)$/:/^(nad|pod|u|v|ve|na|při|za|před|mezi|a|od|do|pri|nad|o)$/;return s.toLocaleLowerCase(l==='deu'?'de':'cs').split(' ').map((w,i)=>i&&M.test(w)?w:w.replace(/(^|[-/(.'])(\p{L})/gu,(x,p,c)=>p+c.toLocaleUpperCase())).join(' ')},
 // rozdělí řádek tam, kde je velká mezera (vedle adresy bývá jiný text)
 useky(l){const O=[];for(const w of l.words||[]){const h=w.bbox.y1-w.bbox.y0,p=O[O.length-1];if(p&&w.bbox.x0-p.x1<Math.max(h,p.h)*1.8){p.W.push(w);p.x1=w.bbox.x1;p.h=Math.max(p.h,h)}else O.push({W:[w],x:w.bbox.x0,x1:w.bbox.x1,y:w.bbox.y0,h})}return O.map(o=>({t:o.W.map(w=>w.text).join(' ').trim(),c:o.W.reduce((s,w)=>s+w.confidence,0)/o.W.length,x:o.x,y:o.y}))},
 cisti:s=>s.replace(/^[^\p{L}\d]+/u,'').replace(/[^\p{L}\d.)]+$/u,''),
 najdi(L,l,nat){const J=L.filter(x=>x.c>=50&&/[\p{L}\d]{2}/u.test(x.t)).map(x=>({...x,t:this.cisti(x.t)}));
  if(l==='deu'){for(let i=0;i<J.length;i++){const a=J[i].t.match(/^(?:D-?)?(\d{5}) (\p{L}[\p{L} .()/-]{1,45})$/u),B=J.slice(i+1).find(x=>Math.abs(x.x-J[i].x)<.05),b=B?.t;if(a&&b&&/^\p{L}.{2,45} \d+ ?[a-zA-Z]?$/u.test(b))return{m:this.vel(a[2],l),q:a[1],s:this.vel(b,l),c:Math.min(J[i].c,B.c)}}return null}
  // česká: obec / ulice č.p. číslo / okr.
  const n=J.findIndex(x=>/(^|\s)[čcćéeö&]\s?[.,]?\s?[pe]\s?[.,]\s?\d/i.test(x.t));
  if(nat==='CZE'){if(n<1)return null;const h=J[n].t.match(/^(.*?)(?:^|\s)[čcćéeö&]\s?[.,]?\s?([pe])\s?[.,]\s?(\d[\d/ ]*[a-z]?)$/i);if(!h)return null;const o=J.slice(0,n).reverse().find(x=>Math.abs(x.x-J[n].x)<.05);if(!o||/POBYT|RESIDEN|RODN|PERSONAL/i.test(o.t)||!/^\p{L}[\p{L}\d ,.()-]{1,48}$/u.test(o.t))return null;const c=h[3].replace(/ /g,''),u=h[1].trim();return{m:this.vel(o.t,l),q:'',s:u?this.vel(u,l)+(h[2].toLowerCase()==='e'?' č. e. ':' ')+c:(h[2].toLowerCase()==='e'?'č. e. ':'č. p. ')+c,c:Math.min(J[n].c,o.c)}}
  // slovenská: za nápisem adresa/pobyt, řádek končící číslem je ulice
  const s=J.findIndex(x=>/ADRES|POBYT/i.test(x.t));if(s<0)return null;const R=J.slice(s+1).filter(x=>Math.abs(x.x-J[s].x)<.05).slice(0,2),u=R.find(x=>/\d+[a-z]?$/i.test(x.t)),o=R.find(x=>x!==u&&/^\p{L}[\p{L} ,.-]+$/u.test(x.t));return u&&o?{m:this.vel(o.t,l),q:'',s:this.vel(u.t,l),c:Math.min(u.c,o.c)}:null}
};
