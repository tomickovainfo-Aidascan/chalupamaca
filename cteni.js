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
 names(l){l=l.replace(/[^A-Z<]/g,'<');const i=l.indexOf('<<');if(i<1)return null;const a=l.slice(0,i).replace(/</g,' ').trim(),b=l.slice(i).replace(/^<+/,'').split('<<')[0].replace(/</g,' ').trim();return a&&b?[a,b]:null},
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
 quality(i){const{y,w,h}=this.gray(this.canvas(i,1000)),s=Float32Array.from(y).sort(),q=p=>s[Math.floor(p*(s.length-1))],lap=[];
  for(let r=1;r<h-1;r+=2)for(let c=1;c<w-1;c++){const k=r*w+c;lap.push(Math.abs(4*y[k]-y[k-1]-y[k+1]-y[k-w]-y[k+w]))}lap.sort((a,b)=>a-b);
  const B=25;let g=0,n=0;for(let r=0;r+B<=h;r+=B)for(let c=0;c+B<=w;c+=B){let o=0;for(let a=0;a<B;a+=3)for(let b=0;b<B;b+=3)if(y[(r+a)*w+c+b]>=250)o++;n++;if(o>60)g++}
  const range=Math.max(q(.98)-q(.02),1);return{side:Math.max(i.naturalWidth,i.naturalHeight),light:q(.9),sharp:lap[Math.floor(lap.length*.99)]/range,glare:g/n}},
 // náklon řádků: hledá úhel, při kterém jsou řádky písma nejvýraznější
 skew(i){const score=base=>{const{y,w,h}=this.gray(this.canvas(i,480,base)),P=[];for(let r=2;r<h-2;r++)for(let c=2;c<w-2;c++){const e=Math.abs(y[r*w+c]-y[r*w+c+1]);if(e>14)P.push(c-w/2,r-h/2,Math.min(e,60))}
   let best={v:-1,a:0};for(let a=-16;a<=16;a++){const t=a*Math.PI/180,S=Math.sin(t),C=Math.cos(t),H=new Float32Array(w+h);for(let k=0;k<P.length;k+=3)H[(P[k]*S+P[k+1]*C+(w+h)/2)|0]+=P[k+2];let v=0;for(let k=1;k<H.length;k++)v+=(H[k]-H[k-1])**2;if(v>best.v)best={v,a}}return{v:best.v,a:base+best.a}};
  const A=score(0),B=score(90);return A.v>=B.v?[A.a,B.a]:[B.a,A.a]},
 async read(src,today,step=()=>{}){const i=await this.load(src),q=this.quality(i);step('load');const w=await this.worker();step('read');
  const[a,b]=this.skew(i);let best=null;
  for(const[deg,psm]of[[a,'11'],[a,'6'],[a+180,'11'],[a+2,'11'],[a-2,'11'],[b,'11'],[b+180,'11']]){await w.setParameters({tessedit_pageseg_mode:psm});const r=MRZ.parse((await w.recognize(this.canvas(i,1700,deg))).data.text,today);if(r&&(!best||r.score>best.score))best=r;if(best?.full||(!best&&psm==='6'&&(q.light<60||q.sharp<.16||q.glare>.012)))break}
  if(best?.full)return{ok:true,...best,q};
  const why=q.light<60?'dark':q.sharp<.16?'blur':q.glare>.012?'glare':q.side<1000?'small':best?'part':'side';return{ok:false,why,q,best}}
};
