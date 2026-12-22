import * as T from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {THEMES,TILES,DESK,PHONE,draw,composite,ready,colour} from './sites.js';
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,smooth=t=>t*t*(3-2*t);
let theme=THEMES[0],name='',scene3=null;

/* ---------- page state ---------- */
const input=$('#biz'),picks=$('#picks'),wall=$('#wall'),root=document.documentElement;
THEMES.forEach(t=>{
  const b=document.createElement('button');b.type='button';b.textContent=t.label;b.dataset.id=t.id;b.onclick=()=>setTheme(t);picks.append(b);
  const f=document.createElement('button');f.type='button';f.className='look';f.dataset.id=t.id;f.style.setProperty('--g',t.ground);
  f.innerHTML=`<canvas aria-hidden="true"></canvas><span>${t.label}</span>`;f.setAttribute('aria-label',`Show the ${t.label.toLowerCase()} design in 3D`);
  f.onclick=()=>{setTheme(t);scrollTo({top:0,behavior:calm?'auto':'smooth'})};wall.append(f);
});
function paint(){
  root.style.setProperty('--ground',theme.ground);root.style.setProperty('--ink',theme.ink);
  $('meta[name=theme-color]').content=theme.ground;
  input.placeholder=theme.name;
  $$('[data-id]',picks).forEach(b=>b.setAttribute('aria-pressed',b.dataset.id==theme.id));
}
function mail(){
  const n=name.trim(),s=n?`A website for ${n}`:'A website for my business';
  const b=`Hi,\n\nI'd like to see a website for ${n||'my business'}.\n\nWhat we do: ${theme.label.toLowerCase()}\nWhere we are: \nBest number to reach me: \n`;
  $$('[data-mail]').forEach(a=>a.href=`mailto:hello@thetopresult.com?subject=${encodeURIComponent(s)}&body=${encodeURIComponent(b)}`);
  $$('[data-name]').forEach(e=>e.textContent=n||e.dataset.name);
}
let wallSeen=false,wallT;
function drawWall(){if(!wallSeen)return;clearTimeout(wallT);wallT=setTimeout(()=>THEMES.forEach(t=>ready(t).then(()=>composite($(`.look[data-id=${t.id}] canvas`),t,name,1100))),120)}
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){wallSeen=true;drawWall();o.disconnect()}},{rootMargin:'900px'}).observe(wall);
async function setTheme(t){if(t==theme)return;theme=t;paint();mail();await ready(t);if(theme==t){scene3?scene3.flip():flat()}}
input.addEventListener('input',()=>{name=input.value;mail();drawWall();scene3?scene3.rename():flat()});
$('#start').addEventListener('submit',e=>{e.preventDefault();input.blur();scene3&&scene3.flip()});
function flat(){$('#flat').hidden=false;composite($('#flat'),theme,name,1400)}
paint();mail();

/* ---------- 3D ---------- */
const SEG=9,BEV=5;
function slab(){ // rounded slab whose corners stay round whatever size it is stretched to
  const C=[];[[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]].forEach(([sx,sy,q])=>{for(let i=0;i<SEG;i++){const a=(q+i/(SEG-1))*Math.PI/2;C.push([sx,sy,Math.cos(a),Math.sin(a)])}});
  const n=C.length,rings=[];
  for(let i=0;i<BEV;i++){const a=i/(BEV-1)*Math.PI/2;rings.push([1-Math.sin(a),Math.cos(a),1])}
  for(let i=0;i<BEV;i++){const a=i/(BEV-1)*Math.PI/2;rings.push([1-Math.cos(a),Math.sin(a),-1])}
  const V=n*rings.length+2*n+2,g=new T.BufferGeometry(),pos=new Float32Array(V*3),nor=new Float32Array(V*3),uv=new Float32Array(V*2),cap=[],side=[];
  for(let r=0;r<rings.length-1;r++)for(let i=0;i<n;i++){const a=r*n+i,b=r*n+(i+1)%n,c=a+n,d=b+n;side.push(a,c,b,b,c,d)}
  const f=n*rings.length,b=f+n,cf=b+n,cb=cf+1;
  for(let i=0;i<n;i++){const j=(i+1)%n;cap.push(cf,f+i,f+j);side.push(cb,b+j,b+i)}
  rings.forEach(([ins,nz,s],r)=>C.forEach((c,i)=>{const o=(r*n+i)*3,xy=Math.sqrt(1-nz*nz);nor[o]=c[2]*xy;nor[o+1]=c[3]*xy;nor[o+2]=nz*s}));
  for(let i=0;i<n;i++){nor[(f+i)*3+2]=1;nor[(b+i)*3+2]=-1}nor[cf*3+2]=1;nor[cb*3+2]=-1;
  g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));
  g.setIndex([...cap,...side]);g.addGroup(0,cap.length,0);g.addGroup(cap.length,side.length,1);
  let last='';
  g.size=(w,h,d,R,bv)=>{const key=w.toFixed(3)+h.toFixed(3)+R.toFixed(3);if(key==last)return;last=key;
    R=Math.min(R,w/2-.002,h/2-.002);R=Math.max(R,bv+.004);
    const put=(o,c,ins,z)=>{const x=c[0]*(w/2-R)+c[2]*(R-ins),y=c[1]*(h/2-R)+c[3]*(R-ins);pos[o*3]=x;pos[o*3+1]=y;pos[o*3+2]=z;uv[o*2]=x/w+.5;uv[o*2+1]=y/h+.5};
    rings.forEach(([ins,nz,s],r)=>C.forEach((c,i)=>put(r*n+i,c,ins*bv,s*(d/2-bv+nz*bv))));
    C.forEach((c,i)=>{put(f+i,c,bv,d/2);put(b+i,c,bv,-d/2)});
    pos[cf*3+2]=d/2;pos[cb*3+2]=-d/2;uv[cf*2]=uv[cf*2+1]=.5;
    g.attributes.position.needsUpdate=g.attributes.uv.needsUpdate=true;g.computeBoundingSphere()};
  return g;
}
function build(){
  const cv=$('#stage'),re=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});
  re.shadowMap.enabled=true;re.shadowMap.type=T.PCFShadowMap;re.toneMapping=T.NoToneMapping;
  const sc=new T.Scene,cam=new T.PerspectiveCamera(26,1,.1,200),grp=new T.Group;sc.add(grp);cam.position.z=40;
  sc.environment=new T.PMREMGenerator(re).fromScene(new RoomEnvironment,.03).texture;sc.environmentIntensity=.3;
  const key=new T.DirectionalLight('#fff',1.95);key.position.set(-9,15,24);key.castShadow=true;key.shadow.mapSize.set(2048,2048);
  Object.assign(key.shadow.camera,{left:-22,right:22,top:19,bottom:-19,near:5,far:65});key.shadow.radius=7;key.shadow.bias=-.0006;key.shadow.normalBias=.03;sc.add(key,key.target);
  sc.add(new T.HemisphereLight('#fff','#d8c8d8',.6));
  const wallM=new T.Mesh(new T.PlaneGeometry(140,100),new T.ShadowMaterial({opacity:.2}));wallM.position.z=-6.5;wallM.receiveShadow=true;sc.add(wallM);
  const small=innerWidth<760,res=small?120:190,max=re.capabilities.getMaxAnisotropy();
  const tiles=TILES.map((q,i)=>{
    const face=new T.MeshPhysicalMaterial({roughness:.6,specularIntensity:.35,clearcoat:.22,clearcoatRoughness:.12}),body=new T.MeshPhysicalMaterial({roughness:.4,specularIntensity:.6,clearcoat:.6,clearcoatRoughness:.18});
    const m=new T.Mesh(slab(),[face,body]);m.castShadow=m.receiveShadow=true;m.userData.i=i;grp.add(m);
    const a=i*2.4;
    return {q,i,m,face,body,tex:[null,null],theme,pos:new T.Vector3(Math.cos(a)*26,Math.sin(a)*20,14+i*2),vel:new T.Vector3,rot:new T.Vector3(a,a*.7,a*.4),rv:new T.Vector3,ft:-1,swapped:true,push:0,wait:calm?0:.15+i*.075,bump:0};
  });
  function skin(t){
    [0,1].forEach(ph=>{const [,,w,h]=ph?t.q.p:t.q.d,k=ph?1.9:1,c=t.tex[ph]?.image||document.createElement('canvas');
      c.width=Math.round(w*res*k);c.height=Math.round(h*res*k);draw(c.getContext('2d'),t.q.k,t.theme,name,c.width,c.height,res*k,!!ph);
      if(!t.tex[ph]){const x=t.tex[ph]=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;x.anisotropy=Math.min(8,max)}
      t.tex[ph].needsUpdate=true});
    t.body.color.set(colour(t.theme,t.q.k));
  }
  tiles.forEach(skin);

  /* poses come from the page: each [data-pose] element holds one */
  const P={
    hero:{x:.225,y:-.02,s:.555,rx:-.3,ry:-.5,rz:.07,e:.62,p:0,f:''},
    name:{x:.235,y:0,s:.52,rx:-.16,ry:-.78,rz:.03,e:1.15,p:0,f:'head nav'},
    call:{x:.265,y:.02,s:.5,rx:-.5,ry:-.42,rz:.12,e:1.05,p:0,f:'btn call'},
    pics:{x:.19,y:0,s:.52,rx:-.12,ry:.62,rz:-.04,e:1.1,p:0,f:'photo c1 c2'},
    find:{x:.235,y:.03,s:.5,rx:-.62,ry:.2,rz:-.05,e:1,p:0,f:'hours map'},
    flat:{x:.2,y:0,s:.52,rx:-.05,ry:-.1,rz:0,e:.12,p:0,f:''},
    phone:{x:.2,y:0,s:.5,rx:-.1,ry:-.42,rz:.04,e:.5,p:1,f:''},
    end:{x:.2,y:0,s:.5,rx:-.06,ry:.3,rz:-.03,e:.3,p:1,f:''}
  };
  const M={hero:{x:.03,y:-.225,s:.9},name:{x:.05,y:.15,s:.8},call:{x:.07,y:.15,s:.8},pics:{x:0,y:.17,s:.86},find:{x:0,y:.17,s:.9},flat:{x:0,y:.17,s:.86},phone:{x:0,y:.11,s:.72},end:{x:0,y:.16,s:.72}};
  let stops=[],W=1,H=1,mob=false;
  function layout(){
    W=innerWidth;H=innerHeight;mob=W<860;re.setPixelRatio(Math.min(devicePixelRatio,mob?1.6:1.75));re.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();
    stops=$$('[data-pose]').map(e=>{const r=e.getBoundingClientRect(),k=e.dataset.pose;return{y:r.top+scrollY+r.height/2-H/2,v:{...P[k],...(mob?M[k]:0)}}});stops[0].y=0;
  }
  addEventListener('resize',layout);document.fonts.ready.then(layout);layout();
  function pose(){
    const y=scrollY;let i=0;while(i<stops.length-2&&y>stops[i+1].y)i++;
    const a=stops[i],b=stops[i+1],u=clamp((y-a.y)/(b.y-a.y)),g=smooth(clamp((u-.16)/.68)),o={f:u<.5?a.v.f:b.v.f};
    for(const k in a.v)if(k!='f')o[k]=lerp(a.v[k],b.v[k],g);return o;
  }

  /* pointer: hover presses pieces up, drag pulls one out, dragging the background turns it */
  const ray=new T.Raycaster,mp=new T.Vector2(9,9);let hot=null,held=null,turn=null,spin={x:0,y:0,vx:0,vy:0},par={x:0,y:0},plane=new T.Plane,hit=new T.Vector3,off=new T.Vector3,down=null;
  const own=e=>!e.target.closest('a,button,input,summary,.solid,header');
  const aim=e=>{mp.set(e.clientX/W*2-1,1-e.clientY/H*2);ray.setFromCamera(mp,cam)};
  const pick=()=>{const h=ray.intersectObjects(tiles.map(t=>t.m))[0];return h&&h.object.userData.i>0?h:null};
  addEventListener('pointermove',e=>{
    aim(e);par.x=mp.x;par.y=mp.y;
    if(held){if(ray.ray.intersectPlane(plane,hit))held.goal=grp.worldToLocal(hit.clone().sub(off))}
    else if(turn){spin.vy=(e.clientX-turn.x)*.006;spin.vx=(e.clientY-turn.y)*.004;spin.y+=spin.vy;spin.x+=e.pointerType=='touch'?0:spin.vx;turn={x:e.clientX,y:e.clientY}}
    else{const h=e.pointerType!='touch'&&own(e)&&live?pick():null;hot=h?tiles[h.object.userData.i]:null;root.classList.toggle('grab',!!hot)}
  },{passive:true});
  addEventListener('pointerdown',e=>{
    if(e.button||!own(e)||!live)return;aim(e);down={x:e.clientX,y:e.clientY,t:performance.now()};const h=pick();
    if(h){held=tiles[h.object.userData.i];down.h=held;plane.setFromNormalAndCoplanarPoint(cam.getWorldDirection(new T.Vector3).negate(),h.point);const w=held.m.getWorldPosition(new T.Vector3);off.copy(h.point).sub(w);held.goal=held.pos.clone();held.goal.z+=1}
    else if(ray.intersectObject(tiles[0].m).length||e.clientX>W*.42||mob)turn={x:e.clientX,y:e.clientY};
    if(held||turn){root.classList.add('grabbing');if(e.pointerType!='touch')e.preventDefault()}
  });
  const up=e=>{if(down?.h&&e.type=='pointerup'&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<6&&performance.now()-down.t<350){down.h.ft=0;down.h.swapped=true}
    if(held)held.goal=null;held=turn=down=null;root.classList.remove('grabbing')};
  addEventListener('pointerup',up);addEventListener('pointercancel',up);

  const cur=pose(),wp=new T.Vector3;let last=performance.now(),live=true,clock=0,slow=0;
  function frame(now){
    requestAnimationFrame(frame);
    const dt=Math.min(.033,(now-last)/1000);last=now;live=$('#story').getBoundingClientRect().bottom>0;cv.style.visibility=live?'':'hidden';if(!live||document.hidden)return;
    clock+=dt;const to=pose(),k=calm?1:1-Math.exp(-dt*9);for(const j in cur)if(j!='f')cur[j]=lerp(cur[j],to[j],k);
    if(!turn){spin.x+=spin.vx;spin.y+=spin.vy;spin.vx*=.94;spin.vy*=.94;spin.x*=1-dt*.9;spin.y*=1-dt*.9}spin.x=clamp(spin.x,-.8,.8);
    const vh=2*Math.tan(cam.fov*Math.PI/360)*cam.position.z,vw=vh*cam.aspect;
    const full=lerp(Math.min(vw*cur.s/12,vh*.86/8),Math.min(vh*(mob?.6:.8)/9,vw*(mob?.6:.34)/4.4),smooth(clamp(cur.p)));
    grp.scale.setScalar(full);grp.position.set(cur.x*vw,cur.y*vh+(calm?0:Math.sin(clock*.7)*.12),0);
    grp.rotation.set(cur.rx+spin.x-par.y*.05,cur.ry+spin.y+par.x*.09,cur.rz);
    const sub=2;
    tiles.forEach(t=>{
      if(t.wait>0){t.wait-=dt;t.m.visible=false;return}t.m.visible=true;
      const q=t.q,lp=smooth(clamp(cur.p*1.55-t.i*.055)),dx=q.d,px=q.p,DW=DESK,PW=PHONE;
      const w=lerp(dx[2],px[2],lp),h=lerp(dx[3],px[3],lp);
      let gx=lerp(dx[0]+dx[2]/2-DW.w/2,px[0]+px[2]/2-PW.w/2,lp),gy=-lerp(dx[1]+dx[3]/2-DW.h/2,px[1]+px[3]/2-PW.h/2,lp);
      const lit=to.f&&to.f.split(' ').includes(q.k);
      t.push=lerp(t.push,(hot==t&&!held?.55:0)+(lit?1.5:0),1-Math.exp(-dt*10));
      let gz=q.k=='base'?0:.3+q.z*cur.e+t.push+Math.sin(lp*Math.PI)*3.2;
      if(t.goal){gx=t.goal.x;gy=t.goal.y;gz=Math.max(.3,t.goal.z)}
      if(calm){t.pos.set(gx,gy,gz);t.rot.set(0,0,0)}
      else for(let s=0;s<sub;s++){const d=dt/sub,K=t.goal?260:135,D=t.goal?26:15;
        t.vel.x+=((gx-t.pos.x)*K-t.vel.x*D)*d;t.vel.y+=((gy-t.pos.y)*K-t.vel.y*D)*d;t.vel.z+=((gz-t.pos.z)*K-t.vel.z*D)*d;t.pos.addScaledVector(t.vel,d);
        const ax=clamp(-t.vel.y*.022,-.7,.7),ay=clamp(t.vel.x*.022,-.7,.7);
        t.rv.x+=((ax-t.rot.x)*150-t.rv.x*11)*d;t.rv.y+=((ay-t.rot.y)*150-t.rv.y*11)*d;t.rv.z+=((0-t.rot.z)*110-t.rv.z*12)*d;t.rot.addScaledVector(t.rv,d)}
      let fa=0;
      if(t.ft>=0){t.ft+=dt/(calm?.01:.62);const v=t.ft-(t.lag||0);
        if(v>.5&&!t.swapped){t.swapped=true;t.theme=theme;skin(t)}
        if(v>=1){t.ft=-1;t.lag=0}else if(v>0){const z=smooth(v);fa=z<.5?z*Math.PI:(z-1)*Math.PI}}
      const base=q.k=='base',pf=base?0:lp<.5?lp*Math.PI:(lp-1)*Math.PI;
      if(base&&t.ft>=0)fa*=0;
      const tex=t.tex[lp<.5?0:1];if(t.face.map!==tex){t.face.map=tex;t.face.needsUpdate=true}
      const th=base?.34:.24;t.r=lerp(t.r??t.theme.r,t.theme.r,1-Math.exp(-dt*12));
      t.m.geometry.size(w,h,th,base?lerp(.35,.62,lp):t.r*lerp(1,.7,lp)+.001,base?.1:.055);
      t.bump*=Math.exp(-dt*9);t.m.scale.setScalar(1+t.bump*.05);
      t.m.position.copy(t.pos);t.m.rotation.set(t.rot.x+pf,t.rot.y+fa,t.rot.z);
    });
    re.render(sc,cam);
    if(dt>.03&&clock>3&&++slow==50)re.setPixelRatio(1),re.setSize(W,H,false); // ease off on slow machines
  }
  requestAnimationFrame(frame);
  let rn;
  return {
    flip(){tiles.forEach(t=>{t.ft=0;t.lag=calm?0:t.i*.07;t.swapped=false})},
    rename(){cancelAnimationFrame(rn);rn=requestAnimationFrame(()=>tiles.forEach(t=>{if(t.q.k=='head'||t.q.k=='nav'){skin(t);t.bump=1}}))}
  };
}
ready(theme).then(()=>{try{scene3=build();root.classList.add('three')}catch(e){console.warn('3D unavailable, showing the flat version',e);root.classList.add('no3d');flat()}
  const later=window.requestIdleCallback||(f=>setTimeout(f,1500));later(()=>THEMES.forEach(ready))});
