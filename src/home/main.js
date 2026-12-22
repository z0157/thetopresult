// Home page. One sheet of glass, lit from behind, whose ripples are worked out so the light lands as a picture:
// the visitor's business name first, then finished websites.
// solver.js does the maths, stage.js draws the scene, sites.js draws the sample sites. This file runs the page.
import {createStage} from './stage.js';
import {KINDS,FONTS,FACES,paint,photo,fit} from './sites.js';

const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t),D=Math.PI/180;
const blend=(a,b,t)=>Array.isArray(a)?a.map((v,i)=>mix(v,b[i],t)):mix(a,b,t);
const root=document.documentElement,calm=matchMedia('(prefers-reduced-motion: reduce)').matches,pause=ms=>new Promise(r=>setTimeout(r,ms));
const WIDTHS=(()=>{const g=document.createElement('canvas').getContext('2d');g.font='800 condensed 20px Archivo';return /20px/.test(g.font)})(),F=s=>WIDTHS?s:s.replace(/ ?(extra-condensed|condensed|expanded)/,'');
const tidy=s=>s.trim().replace(/\s+/g,' '),canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};

/* ---------- the visitor's name ---------- */
const url=new URLSearchParams(location.search),field=$('#name');if(url.get('for')&&!field.value)field.value=tidy(url.get('for')).slice(0,60);
let name=field.value,settled=tidy(name)||'Your Business',typing=0,timer,later;
function label(){
  const n=tidy(name);$$('[data-name]').forEach(e=>e.textContent=n||'Your Business');
  const href='mailto:hello@thetopresult.com?subject='+encodeURIComponent(n?`A website for ${n}`:'A website for my business')+'&body='+encodeURIComponent(`Hi,\n\nI'd like to see a website for ${n||'my business'}.\n\nWhat we do: \nWhere we are: \nBest number to call: \n`);
  $$('[data-mail]').forEach(a=>a.href=href);
}
field.addEventListener('input',()=>{name=field.value.slice(0,60);label();typing=1;clearTimeout(timer);timer=setTimeout(()=>{typing=0;settled=tidy(name)||'Your Business';if(flat)return drawFlat();clearTimeout(later);later=setTimeout(prepare,900)},280)});
addEventListener('pageshow',()=>{if(field.value!==name)field.dispatchEvent(new Event('input'))}); // the browser put an earlier name back
$('#ask-name').addEventListener('submit',e=>{e.preventDefault();field.blur()});

/* ---------- where the camera stands, for wide screens and for tall ones ---------- */
const SHAPE={wide:{pane:[3.1,1.95,.30,.12],land:[6.3,7,.42,1]},tall:{pane:[1.7,1,.24,.10],land:[3.65,4.6,.36,1]},phone:{pane:[1.55,2.05,.26,.12],land:[3.3,6.75,.42,1]}};
const POSE={az:0,el:12,dist:14.4,tx:0,ty:1.5,tz:2,sx:0,sy:0,ray:.02,thread:.3,word:0,day:0,fov:34};
const WIDE={
  hero:{az:-20,tx:-.4,ty:1.75,tz:1.6,word:1,ray:.018},
  made:{az:-66,el:12,dist:15,ty:1.75,tz:3.2,sx:-.07,sy:-.27,ray:.05,thread:1},made2:{az:-74,el:15,dist:14.7,ty:1.75,tz:3.2,sx:-.07,sy:-.27,ray:.05,thread:1},
  work:{az:-17,el:50,dist:14.4,ty:0,tz:3.55,sx:.37,sy:.03,ray:.008,thread:.05},work2:{az:9,el:56,dist:14.4,ty:0,tz:3.55,sx:.40,sy:.03,ray:.008,thread:.05},
  phone:{az:-30,el:36,dist:12.4,ty:.3,tz:3.4,sx:.30,sy:.02,ray:.014,thread:.1},phone2:{az:-14,el:43,dist:12.4,ty:.2,tz:3.5,sx:.32,sy:.02,ray:.012,thread:.1},
  how:{az:30,el:18,dist:15.6,ty:1.2,tz:3,sx:-.50,ray:.026,thread:.4},how2:{az:17,el:29,dist:15.4,ty:.8,tz:3.2,sx:-.50,ray:.014,thread:.2},
  price:{az:24,el:20,dist:15.4,ty:1.1,tz:2.7,sx:-.50,ray:.018,day:1},price2:{az:14,el:23,dist:15.4,ty:1.1,tz:2.7,sx:-.50,ray:.018,day:1},
  start:{az:-34,el:9,dist:14.4,ty:1.6,tz:2.6,sx:.34,sy:.04,ray:.034,thread:.6},start2:{az:-25,el:14,dist:14.4,ty:1.5,tz:2.6,sx:.36,sy:.04,ray:.03,thread:.5},
};
const TALL={
  hero:{az:-13,el:11,dist:15,tx:.12,ty:1.6,tz:1.4,sy:.19,word:1,fov:38,ray:.02},
  made:{az:-56,el:15,dist:18.5,ty:1.2,tz:2.2,sy:-.36,fov:38,ray:.05,thread:1},made2:{az:-66,el:18,dist:18.5,ty:1.2,tz:2.2,sy:-.36,fov:38,ray:.05,thread:1},
  work:{az:-10,el:62,dist:18,ty:0,tz:3.7,sy:.31,fov:38,ray:.008,thread:.05},work2:{az:7,el:66,dist:18,ty:0,tz:3.7,sy:.31,fov:38,ray:.008,thread:.05},
  phone:{az:-10,el:44,dist:25,ty:.6,tz:3,sy:.24,fov:38,ray:.014,thread:.1},phone2:{az:5,el:52,dist:25,ty:.4,tz:3.2,sy:.24,fov:38,ray:.012,thread:.1},
  how:{az:22,el:26,dist:18.4,ty:1.1,tz:3,sy:.25,fov:38,ray:.03,thread:.4},how2:{az:9,el:38,dist:18.4,ty:.7,tz:3.2,sy:.27,fov:38,ray:.016,thread:.2},
  price:{az:14,el:24,dist:16,ty:.9,tz:2.2,sy:.40,fov:38,ray:.02,day:1},price2:{az:6,el:27,dist:16,ty:.9,tz:2.2,sy:.40,fov:38,ray:.02,day:1},
  start:{az:-26,el:12,dist:17.4,ty:1.1,tz:1.9,sy:.47,fov:38,ray:.034,thread:.6},start2:{az:-16,el:17,dist:17.8,ty:1,tz:1.9,sy:.47,fov:38,ray:.03,thread:.5},
};
// tall screens: the room each scene was composed for (top and bottom, as a share of the height)
const ROOM=[['hero','#top',.076,.734],['made','#made',.473,1],['work','#work',.076,.692],['phone','#phone',.076,.821],['how','#how',.076,.760],['price','#price',.076,.594],['start','#start',.076,.517]];
const NIGHT={top:[.0006,.0018,.012],mid:[.0015,.014,.17],hor:[.012,.20,1],floor:[.0008,.005,.036],glow:1.1,exp:1.1,lit:1.3,day:0,vig:.5};
const DAY={top:[.30,.50,.82],mid:[.40,.62,.92],hor:[.85,.95,1],floor:[.17,.32,.62],glow:.8,exp:1.5,lit:1.45,day:.35,vig:.12};
const S={t:3,mix:1,k:0,wave:.002,swirl:.05,fine:.0019,rip:new Float32Array(24),disp:.032,sun:[0,0],rad:.22,bev:.10,slope:.9,soft:3.4,dispG:.5,lamp:9,lampX:.02,lampY:0,sunI:1.2,relief:.5,gloss:1,span:1.5,fall:.35,
  ink:[2,2.5,3],ink2:[.10,.34,1],bloom:.14,tint:[.45,.8,1.25],keep:.6,rayIn:.6,cam:{},shift:[0,0]};
const words=['top','made','work','phone','how','price'].map(id=>({id,el:$('#'+id+' .hold'),o:1}));
let tall=false,poses=WIDE,vw=1,vh=1,ch=1,keys=[],spots={}; // ch: the canvas, which on phones also reaches behind the address bar
function measure(){
  vw=root.clientWidth;vh=innerHeight;ch=$('#view').clientHeight||vh;const was=tall;tall=matchMedia('(max-aspect-ratio:41/50)').matches;const set=tall?TALL:WIDE;poses={};for(const k in set)poses[k]={...POSE,...set[k]};root.classList.toggle('tall',tall);
  const at=s=>{const r=$(s).getBoundingClientRect(),y=r.top+scrollY;return {y,end:Math.max(y,y+r.height-vh)}};
  spots={made:at('#made'),work:at('#work'),phone:at('#phone'),how:at('#how'),price:at('#price'),ask:at('#ask'),start:at('#start')};const {made,work,phone,how,price,ask,start}=spots;
  if(tall){const gap=(s,below)=>{const h=$(s+' .hold').getBoundingClientRect(),c=$(s+' .col').getBoundingClientRect();return below?[(c.bottom-h.top)/ch,h.height/ch]:[64/ch,(c.top-h.top)/ch]};
    for(const [k,s,a0,b0] of ROOM){const [a,b]=gap(s,k==='made'),z=clamp((b-a)/(b0-a0),.55,1.2),mid=1-a-b,was=1-a0-b0;for(const q of [k,k+'2']){const p=poses[q];if(p){p.dist/=z;p.sy=mid-(was-p.sy)*z}}}}
  else{const z=$('#top .hold').offsetHeight/ch;if(z<.995&&!flat)for(const k in poses){const p=poses[k];p.dist/=z;p.sy=1-z+p.sy*z}
    if(vh<560){poses.hero.sx=.24;poses.made.sx=poses.made2.sx=-.26;poses.start.sx+=.06;poses.start2.sx+=.06}}
  // words come up as the light arrives and dissolve as they leave, gone before they reach the header
  for(const w of words){const h=w.el.getBoundingClientRect(),c=w.el.firstElementChild.getBoundingClientRect();w.y=w.id==='top'?-vh:spots[w.id].y;w.end=w.id==='top'?0:spots[w.id].end;w.d=Math.max(.13,(c.top-h.top-84)/vh)*vh}
  // the camera holds while a section is pinned, and flies in between; the questions hide the change from day back to night
  keys=[[0,0,'hero','hero'],[made.y,made.end,'made','made2'],[work.y,work.end,'work','work2'],[phone.y,phone.end,'phone','phone2'],[how.y,how.end,'how','how2'],[price.y,ask.y,'price','price2'],[start.y-vh,start.y,'start','start2']];
  if(was!==tall&&stage)setWord();
}
function poseAt(y){
  let i=0;while(i<keys.length-1&&y>=keys[i+1][0])i++;const [y0,y1,a,b]=keys[i],A=poses[a],B=poses[b],out={};let P=A,Q=B,t=clamp((y-y0)/Math.max(1,y1-y0));
  if(y>y1&&i<keys.length-1){P=B;Q=poses[keys[i+1][2]];t=ease(clamp((y-y1)/Math.max(1,keys[i+1][0]-y1)));if(calm)t=Math.round(t)}else if(calm)t=0;
  for(const k in P)out[k]=mix(P[k],Q[k],t);return out;
}

/* ---------- pictures for the light to make ---------- */
let stage=null,N=512,seq=0;const ready=[],upload=f=>stage?f():ready.push(f); // results that arrive before the scene does wait here
const recs=new Map(),todo=[],helpers=[],jobs=[new Map(),new Map()];
const big=canvas(2,2),small=canvas(2,2);
function solve(i,img,aspect,floor){return new Promise(done=>{const id=++seq,msg={id,img,w:N,h:N,aspect,floor,steps:26};jobs[i].set(id,{done,msg});helpers[i].postMessage(msg)})}
function hire(i,tries=0){ // a helper that fails to load (a weak signal, say) is tried again with the same work
  const w=helpers[i]=new Worker('/assets/home/solver.js');w.onmessage=({data})=>{const j=jobs[i].get(data.id);jobs[i].delete(data.id);if(j)j.done(data)};
  w.onerror=()=>{w.terminate();if(tries>2)return goFlat();setTimeout(()=>{if(flat)return;hire(i,tries+1);for(const j of jobs[i].values())helpers[i].postMessage(j.msg)},400*(tries+1))};
}
function raster(draw,aspect){ // draw at twice the size, shrink, keep only the brightness
  const m=N*2;if(big.width!==m){big.width=big.height=m;small.width=small.height=N}const g=big.getContext('2d'),h=small.getContext('2d',{willReadFrequently:true});
  g.setTransform(1,0,0,1,0,0);g.fillStyle='#000';g.fillRect(0,0,m,m);g.setTransform(m/aspect,0,0,m,0,0);g.fillStyle='#fff';g.textAlign='left';g.textBaseline='alphabetic';draw(g,aspect);
  h.imageSmoothingQuality='high';h.drawImage(big,0,0,N,N);const p=h.getImageData(0,0,N,N).data,o=new Float32Array(N*N);for(let i=0;i<o.length;i++)o[i]=Math.pow((p[i*4]*.3+p[i*4+1]*.55+p[i*4+2]*.15)/255,2);return o;
}
function drawName(g,a,s){ // whichever width of the typeface gives the biggest letters, stretched to suit the low camera
  const w=a*.87,h=.44;let best=null;for(const [f,k] of [['800 expanded',1],['800',.95],['800 condensed',.84]]){g.save();g.setTransform(1,0,0,1,0,0);const r=fit(g,s,'Archivo, sans-serif',F(f),w*1000,h*1000,.94,1e4,-.02);g.restore();r.z/=1000;if(!best||r.z*k>best.v)best={...r,f,v:r.z*k}}
  const {z,l,f}=best,s0=.058,tall=s0*1.6+l.length*z*.94,q=Math.min(2.2,.86/tall);g.save();g.scale(1,q);const y=(1/q-tall)/2,put=(t,x,yy,size,font)=>{g.save();g.translate(x,yy);g.scale(size/100,size/100);g.font=F(`${font} 100px Archivo, sans-serif`);if('letterSpacing' in g)g.letterSpacing='-2px';g.fillText(t,0,0);g.restore()};
  put('for',a*.07,y+s0*.8,s0,'600 expanded');l.forEach((t,i)=>put(t,a*.062,y+s0*1.6+z*(.76+i*.94),z,f));g.restore();
}
function need(id){
  const tag=id==='price'?id+tall:id+'|'+settled+(id==='name'?tall:'');let r=recs.get(tag);if(r)return r;
  r={id,tag,for:settled,map:null,pic:null};recs.set(tag,r);
  if(id==='name'||id==='price'){r.shape=tall?SHAPE.tall:SHAPE.wide;const a=r.shape.land[0]/r.shape.land[1];
    solve(0,raster(g=>{if(id==='name')return drawName(g,a,r.for);g.save();g.scale(.01,.01);g.font=F('800 condensed 100px Archivo, sans-serif');const w=g.measureText('$97').width,k=a*88/w;g.translate(a*6,50+k*37);g.scale(k,k*(tall?1.05:1));g.fillText('$97',0,0);g.restore()},a),a,.05).then(o=>{upload(()=>{r.map=stage.map(o.map,o.w,o.h)});if(id==='name'){r.ms=o.ms;$('#ms').textContent=(o.ms/1000).toFixed(1).replace(/^0\.0$/,'0.1')}});
  }else{r.shape=id[0]==='p'?SHAPE.phone:SHAPE.wide;todo.push(r);pump()}
  return r;
}
const prepare=()=>{if(stage&&!flat){KINDS.forEach((k,i)=>need((tall?'p':'s')+i));need((tall?'s':'p')+(KINDS.length-1))}};
let busy=false;const faces=new Promise(r=>need.fonts=r);
async function pump(){ // sample sites, one at a time, the one being looked at first
  if(busy)return;busy=true;
  try{await faces;while(todo.length){for(let i=todo.length-1;i>=0;i--)if(todo[i].for!==settled)recs.delete(todo.splice(i,1)[0].tag);if(!todo.length)break;
    const i=Math.max(0,todo.findIndex(r=>r.id===aim)),r=todo.splice(i,1)[0],phone=r.id[0]==='p',cv=await paint(canvas(1,1),KINDS[+r.id[1]],r.for==='Your Business'?'':r.for,phone,phone?(tall?900:760):(tall?1000:1300));
    r.pic=stage.picture(cv);await pause(16);const a=cv.width/cv.height,o=await solve(1,raster(g=>g.drawImage(cv,0,0,a,1),a),a,.12);r.map=stage.map(o.map,o.w,o.h);
    for(const [t,q] of recs)if(q.map&&q!==light.from&&q!==light.to&&q.for!==settled&&q.id!=='price'){stage.drop(q.map);stage.drop(q.pic);recs.delete(t)}await pause(30)}}
  finally{busy=false}
}

/* ---------- the light: melts out of one picture and gathers into the next ---------- */
const light={from:null,to:null,mix:1,devF:0,devT:0,k:0,stir:1};let aim='name',focus=1,kind=0,step=0;
function lightStep(dt){
  const r=need(aim),go=(a,b,s)=>a<b?Math.min(b,a+s):Math.max(b,a-s);
  if(r.map&&r!==light.to&&light.mix>=1){light.from=light.to;light.to=r;light.devF=light.devT;light.devT=0;light.mix=light.from?0:1}
  const rush=r!==light.to?2.4:1,held=!r.map||typing;if(calm)dt=10;
  light.mix=go(light.mix,1,dt/1.35*rush);light.devF=go(light.devF,0,dt/.42*rush);light.stir+=((held?1:0)-light.stir)*(1-Math.exp(-dt*5));light.k+=(focus-light.k)*(1-Math.exp(-dt*(focus>light.k?2.6:3.4)));
  const dev=light.to&&light.to.pic&&light.mix>.74&&focus===1&&light.k>.93&&!held?1:0;light.devT=go(light.devT,dev,dt/(dev?1.15:.4));
  const a=light.from||light.to,b=light.to,t=ease(light.mix),A=(a||{shape:SHAPE[tall?'tall':'wide']}).shape,B=b?b.shape:A;
  S.a=a?a.map:stage.flat;S.b=b?b.map:stage.flat;S.mix=light.mix;S.siteA=a&&a.pic;S.siteB=b&&b.pic;S.devA=ease(light.devF);S.devB=ease(light.devT);if(a===b)S.devA=0;
  S.pane=blend(A.pane,B.pane,t);S.land=blend(A.land,B.land,t);S.k=light.k;const loose=1-light.k;
  S.wave=calm?.001:.0017+.017*loose*Math.abs(loose)**.5+.006*light.stir;S.fine=calm?.0012:.0017+.0022*Math.max(0,loose)+.0016*light.stir;
}

/* ---------- touch: the pointer leans the light, a press sends a ring through it ---------- */
const hand={x:0,y:0,sx:0,sy:0,lx:9,ly:9};let ring=0;
function drop(u,v,amp){ // screen point > the bit of glass its light came from
  const p=stage&&stage.pick&&stage.pick(u,v,S);if(!p)return;if(amp<.01&&Math.hypot(p[0]-hand.lx,p[1]-hand.ly)<.07)return;hand.lx=p[0];hand.ly=p[1];S.rip.set([p[0],p[1],0,amp],ring*4);ring=(ring+1)%6;
}
addEventListener('pointermove',e=>{hand.x=e.clientX/vw*2-1;hand.y=e.clientY/vh*2-1;if(e.pointerType==='mouse'&&!calm)drop(e.clientX/vw,e.clientY/ch,.0045)},{passive:true});
addEventListener('pointerdown',e=>{if(!e.target.closest('a,button,input,summary,label')&&!calm)drop(e.clientX/vw,e.clientY/ch,.022)},{passive:true});

/* ---------- which part of the page we are in ---------- */
const list=$$('#kinds button'),steps=$$('#steps li');
function look(y){
  const {work,phone,how,price,ask,start}=spots,seg=(work.end-work.y)/KINDS.length;focus=1;
  const day=y>price.y-vh*.5&&y<start.y-60;root.classList.toggle('day',day);
  if(y>start.y-vh*1.2)aim='name';
  else if(y>price.y-vh*.6)aim='price';
  else if(y>how.y-vh*.55){step=clamp(Math.floor((y-how.y)/Math.max(1,how.end-how.y)*3),0,2);focus=[0,.6,1][step];aim=(tall?'p':'s')+kind;steps.forEach((s,i)=>s.classList.toggle('on',i===step))}
  else if(y>phone.y-vh*.5)aim=(tall?'s':'p')+kind;
  else if(y>work.y-vh*.55){const i=clamp(Math.floor((y-work.y)/Math.max(1,seg)),0,KINDS.length-1);if(i!==kind||!list[i].classList.contains('on')){kind=i;list.forEach((b,j)=>{b.classList.toggle('on',j===i);b.setAttribute('aria-current',j===i)});$('#say').textContent=KINDS[i].say}aim=(tall?'p':'s')+kind}
  else aim='name';
  return y>=ask.y-1&&y<=start.y-vh+1; // true while the questions cover the whole scene
}
list.forEach((b,i)=>b.addEventListener('click',()=>{const w=spots.work,seg=(w.end-w.y)/KINDS.length;scrollTo({top:w.y+seg*(i+.5),behavior:calm?'auto':'smooth'})}));

/* ---------- running it ---------- */
const LEVELS=[{px:3.4e6,q:{grid:512,light:1536,bands:7,rays:36000,aa:7,hops:5}},{px:1.7e6,q:{grid:512,light:1536,bands:5,rays:24000,aa:5,hops:4}},{px:9e5,q:{grid:256,light:1024,bands:5,rays:14000,aa:3,hops:3}},{px:4.6e5,q:{grid:256,light:768,bands:3,rays:8000,aa:1,hops:2}}];
const forced=+(url.get('q')??-1),api={S,light,get level(){return level},get cur(){return cur},get stage(){return stage},get aim(){return aim},get poses(){return poses},get room(){return ROOM.map(([k,s])=>{const h=$(s+' .hold').getBoundingClientRect(),c=$(s+' .col').getBoundingClientRect();return [k,+((c.top-h.top)/vh).toFixed(3),+((c.bottom-h.top)/vh).toFixed(3)]})}}; // ?q=0..3 pins the quality, for testing
let level=0,cur=null,last=0,frames=0,flat=false,stamp='';
function size(){const h=$('#view').clientHeight||vh,r=Math.min(devicePixelRatio||1,2),w=Math.round(vw*r),H=Math.round(h*r);stage.resize(w,H,Math.min(1,Math.sqrt(LEVELS[level].px/(w*H))))}
function setLevel(l){level=l;const q=LEVELS[l].q;stage.quality(q);size()}
function setWord(){const c=canvas(3072,tall?1240:1040),g=c.getContext('2d'),f=tall?'extra-condensed':'condensed',H=c.height;let k=400;g.fillStyle='#000';g.fillRect(0,0,3072,H);g.fillStyle='#fff';
  for(let i=0;i<4;i++){g.font=F(`800 ${f} ${k}px Archivo, sans-serif`);if('letterSpacing' in g)g.letterSpacing=`${-k*.03}px`;k*=3040/(g.measureText('Websites').width+k*.03)}g.fillText('Websites',8,H-30);S.word=stage.picture(c,S.word,true);
  const w=tall?6:22;S.wordP=tall?[1.34,.6,w,-3.6]:[3.5,0,w,-8];S.wordH=w*H/3072*(tall?2:1);S.gloss=tall?.5:1;S.lamp=tall?2.5:9;S.relief=tall?.8:.5}
function pose(dt){
  const y=scrollY,p=poseAt(y);hand.sx+=(hand.x-hand.sx)*(1-Math.exp(-dt*4));hand.sy+=(hand.y-hand.sy)*(1-Math.exp(-dt*4));
  if(!cur||calm)cur=p;else{const e=1-Math.exp(-dt*7);for(const k in p)cur[k]+=(p[k]-cur[k])*e}
  const lean=calm?0:1,asp=vw/vh,wide=tall?1:Math.max(1,1.5/asp);S.cam={az:(cur.az+hand.sx*2.4*lean)*D,el:(cur.el-hand.sy*1.3*lean)*D,dist:cur.dist,tx:cur.tx,ty:cur.ty,tz:cur.tz,fov:2*Math.atan(Math.tan(cur.fov/2*D)*wide)};
  S.shift=[cur.sx,cur.sy];S.sun=[hand.sx*.07*lean,0];S.ray=cur.ray*(light.to?1:.4);S.thread=cur.thread;S.wordA=clamp(cur.word);Object.assign(S,Object.fromEntries(Object.keys(NIGHT).map(k=>[k,blend(NIGHT[k],DAY[k],ease(clamp(cur.day)))])));
}
function frame(now){
  requestAnimationFrame(frame);const gap=now-last,idle=now-touched>20000;if(flat||gap<5.5||(idle&&gap<30))return;const dt=clamp(gap/1000,.001,.05);last=now;
  for(const w of words){const o=Math.round(ease(clamp(scrollY<w.y?1-(w.y-scrollY)/(vh*.5):1-(scrollY-w.end)/w.d))*50)/50;if(o!==w.o)w.el.style.opacity=w.o=o}
  if(document.hidden||look(scrollY)){gaps=[];sum=0;skip=4;return}
  if(!calm)S.t+=dt;for(let i=0;i<6;i++){S.rip[i*4+2]+=dt;if(S.rip[i*4+2]>2.6)S.rip[i*4+3]=0}
  lightStep(dt);pose(dt);
  if(calm){const s=JSON.stringify([S.cam,S.shift,light.to&&light.to.tag,S.devB,S.k,S.day,vw,vh]);if(s!==stamp){stamp=s;frames=0}if(frames++>9)return}
  stage.draw(S);
  if(idle)skip=4;else tune(gap,now);
}
let touched=0;for(const e of ['scroll','pointermove','pointerdown','keydown','input'])addEventListener(e,()=>{touched=performance.now()},{passive:true});
// Quality follows the frames themselves: step down when they arrive late, try a step up when there is room, undo it if that was too much.
let gaps=[],sum=0,skip=10,roof=0,trial=0,late=0,liveAt=0,cap=-1;
const shift=l=>{setLevel(l);N=l>1?256:512;gaps=[];sum=0;skip=10};
function tune(gap,now){
  if(forced>=0||calm||gap>600)return;if(skip>0){skip--;return}gaps.push(gap);sum+=gap;if(gaps.length<45&&!(sum>1400&&gaps.length>4))return;
  gaps.sort((p,q)=>p-q);const keep=gaps.slice(0,Math.ceil(gaps.length*.88)),m=keep.reduce((p,q)=>p+q)/keep.length;gaps=[];sum=0;api.gap=m;
  if(trial){const was=trial;trial=0;if(m>Math.max(was*1.3,18)){roof=level+1;return shift(level+1)}}
  const half=Math.abs(m-34)<3.2; // about 30 a second: often a phone saving power. If lighter pictures don't change it, go back to the better one
  if(level===cap){if(half)return;if(m>21)cap=99}
  if(m>21){if(half&&cap<0)cap=level;if(level<LEVELS.length-1){roof=level+1;shift(level+1)}else if(half&&cap<level)shift(cap);else if(m>110&&++late>1)goFlat()}
  else if(level>roof&&m<17.6&&now-liveAt>2200){trial=m;shift(level-1)}
}
const font=f=>Promise.race([document.fonts.load(f,'Websites$97'),pause(3500)]);
async function siteFonts(){const l=document.createElement('link');l.rel='stylesheet';l.href=FONTS;await Promise.race([new Promise(r=>{l.onload=l.onerror=r;document.head.append(l)}),pause(4000)]);await Promise.race([Promise.all(FACES.map(f=>document.fonts.load(f))),pause(4000)])}
async function begin(){
  label();measure();
  hire(0);hire(1);
  try{
    const lit=Promise.all(['800 condensed 100px Archivo','800 extra-condensed 100px Archivo','800 expanded 100px Archivo','600 expanded 100px Archivo','800 100px Archivo'].map(font)).then(()=>{need('name')});
    [stage]=await Promise.all([createStage($('#view')),lit]);
    $('#view').addEventListener('webglcontextlost',e=>{e.preventDefault();goFlat()});
    setWord();for(const f of ready.splice(0))f();const start=forced>=0?forced:matchMedia('(pointer:coarse)').matches?2:1;N=start>1?256:512;setLevel(start);
  }catch(e){console.info('Showing the still version:',e.message);return goFlat()}
  light.from=light.to=null;light.k=calm?1:0;addEventListener('resize',()=>{measure();size()});new ResizeObserver(measure).observe(document.body);
  const first=need('name');requestAnimationFrame(t=>{last=t;frame(t)});for(let i=0;!first.map;i++){if(i>500||flat)return goFlat();await pause(30)}root.classList.add('live');liveAt=performance.now();
  await pause(900);await siteFonts();need.fonts();KINDS.forEach(k=>photo(k.id));prepare();need('price');
}
/* ---------- without 3D: the same page with the samples as pictures ---------- */
async function drawFlat(){KINDS.forEach(k=>photo(k.id));for(const [i,k] of KINDS.entries()){let c=$('#k'+i);if(!c){c=canvas(1,1);c.id='k'+i;c.setAttribute('role','img');$('#stills').append(c)}c.setAttribute('aria-label',`Sample ${k.label.toLowerCase()} website`);await paint(c,k,tidy(name),false,900)}}
async function goFlat(){if(flat)return;flat=true;root.classList.add('flat');root.classList.remove('live','day');words.forEach(w=>w.el.style.opacity='');await siteFonts();drawFlat()}
begin();
window.__home=api;
