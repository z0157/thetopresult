// The six sample sites, and how each piece of them is drawn.
export const THEMES = [
 {id:'bakery',label:'Bakery',name:'Your Bakery',font:'"Bagel Fat One"',wt:400,lh:.92,ground:'#f79fc0',ink:'#40091f',
  page:'#fff4ec',r:.42,head:['#e23d2e','#fff1e2'],tag:'Baked this morning. Gone by three.',nav:['#40091f','#ffd9e6'],menu:['Bread','Cakes','Visit'],
  btn:['Order a cake','#40091f','#ffd9e6'],call:['#ffc53d','#40091f'],
  c1:['Sourdough','Every morning','#ffd9e6','#40091f'],c2:['Birthday cakes','Two days’ notice','#ffc53d','#40091f'],hours:['7 to 3','Tuesday to Sunday','#fff','#e23d2e'],map:['#bfe3c0','#fff','#e23d2e']},
 {id:'barber',label:'Barbershop',name:'Your Barbershop',font:'"Bevan"',wt:400,lh:1.02,ground:'#86b6ff',ink:'#081a4a',
  page:'#f3ead6',r:.1,head:['#0f2f8a','#f8edd5'],tag:'Sharp cuts. No appointment needed.',nav:['#c92a2a','#fff3dd'],menu:['Cuts','Shaves','Find us'],
  btn:['Book a chair','#c92a2a','#fff3dd'],call:['#081a4a','#f3ead6'],
  c1:['Haircut','Walk in any day','#fff','#0f2f8a'],c2:['Hot towel shave','Thirty minutes','#c92a2a','#fff3dd'],hours:['9 to 7','Monday to Saturday','#0f2f8a','#f8edd5'],map:['#d8cba9','#fff8e8','#c92a2a']},
 {id:'dentist',label:'Dentist',name:'Your Dental Practice',font:'"Fredoka"',wt:600,lh:.98,ground:'#7fdcc0',ink:'#04332c',
  page:'#ffffff',r:.62,head:['#d9f6ec','#04524a'],tag:'Gentle care for nervous people.',nav:['#ffffff','#04524a'],menu:['Care','Team','New here?'],
  btn:['Book a visit','#ff6f59','#ffffff'],call:['#04524a','#d9f6ec'],
  c1:['Check-ups','Same-week visits','#fff0c9','#04332c'],c2:['Whitening','One hour','#cfe6ff','#0b3563'],hours:['8 to 6','Monday to Friday','#04524a','#d9f6ec'],map:['#d9f6ec','#fff','#ff6f59']},
 {id:'garage',label:'Garage',name:'Your Garage',font:'"Anton"',wt:400,lh:1.06,up:1,ground:'#ff8b3d',ink:'#2a0f00',
  page:'#23262b',r:.05,head:['#ffd21f','#17181b'],tag:'Fixed right. Quoted first.',nav:['#17181b','#ffd21f'],menu:['Repairs','Tires','Quote'],
  btn:['Get a quote','#f04a1d','#fff'],call:['#f4f4f0','#17181b'],
  c1:['Brakes','Checked for free','#3a3f47','#fff'],c2:['Oil change','While you wait','#f4f4f0','#17181b'],hours:['8 to 5','Monday to Friday','#f04a1d','#fff'],map:['#4a5059','#7a828e','#ffd21f']},
 {id:'restaurant',label:'Restaurant',name:'Your Restaurant',font:'"Gloock"',wt:400,lh:1,ground:'#bccb52',ink:'#1e2705',
  page:'#123a2a',r:.24,head:['#f3e3c8','#123a2a'],tag:'Long dinners, short menu.',nav:['#0c2a1e','#f3e3c8'],menu:['Menu','Wine','Parties'],
  btn:['Book a table','#e8542f','#fff4e4'],call:['#bccb52','#123a2a'],
  c1:['Dinner','Changes weekly','#d98fa5','#33101c'],c2:['Sunday lunch','Bring everyone','#bccb52','#123a2a'],hours:['5 till late','Wednesday to Sunday','#e8542f','#fff4e4'],map:['#2c5a45','#5d8a72','#f3e3c8']},
 {id:'gym',label:'Gym',name:'Your Gym',font:'"Rubik Mono One"',wt:400,lh:1.04,up:1,ground:'#b9a8f7',ink:'#1a0d47',
  page:'#e9e6f5',r:.3,head:['#3b1fd1','#ffffff'],tag:'First week is free.',nav:['#1a0d47','#ffffff'],menu:['Classes','Coaches','Join'],
  btn:['Try a class','#ff4f7b','#ffffff'],call:['#ffffff','#1a0d47'],
  c1:['Strength','Six a day','#1a0d47','#fff'],c2:['Open gym','All hours','#c8f04c','#1a0d47'],hours:['5 to 11','Every day','#ffffff','#3b1fd1'],map:['#cfc6f5','#fff','#ff4f7b']}
];
// left, top, width, height in page units. z = how far the piece floats when pulled apart.
export const DESK={w:12,h:8.05}, PHONE={w:4.4,h:9};
export const TILES=[
 {k:'base', d:[0,0,12,8.05],       p:[0,0,4.4,9],         z:0},
 {k:'nav',  d:[.3,.3,11.4,.8],     p:[.2,.25,4,.66],      z:1.5},
 {k:'head', d:[.3,1.3,6.3,3.6],    p:[.2,1.08,4,2.25],    z:2.5},
 {k:'photo',d:[6.8,1.3,4.9,4.4],   p:[.2,3.5,4,2.1],      z:1.1},
 {k:'btn',  d:[.3,5.1,3.05,.9],    p:[.2,5.77,1.93,.72],  z:3.5},
 {k:'call', d:[3.55,5.1,3.05,.9],  p:[2.27,5.77,1.93,.72],z:2.9},
 {k:'c1',   d:[.3,6.2,3.05,1.55],  p:[.2,6.66,1.93,1.02], z:1.7},
 {k:'c2',   d:[3.55,6.2,3.05,1.55],p:[2.27,6.66,1.93,1.02],z:2.2},
 {k:'hours',d:[6.8,5.9,2.35,1.85], p:[.2,7.85,1.93,.95],  z:1.9},
 {k:'map',  d:[9.35,5.9,2.35,1.85],p:[2.27,7.85,1.93,.95],z:1.4}
];
const UI='"Instrument Sans",sans-serif', imgs={};
export const loadImg=id=>imgs[id]||(imgs[id]=new Promise(r=>{const i=new Image;i.onload=()=>{imgs[id+'!']=i;r(i)};i.onerror=()=>r(null);i.src='/assets/home/'+id+'.webp'}));
export const ready=t=>Promise.all([loadImg(t.id),loadImg(t.id+'2'),document.fonts.load(`${t.wt} 40px ${t.font}`,'Your'),document.fonts.load('600 40px "Instrument Sans"','Your')]).catch(()=>{});
export const colour=(t,k)=>k=='base'?t.page:k=='photo'?t.nav[0]:k=='c1'||k=='c2'||k=='hours'?t[k][2]:k=='btn'?t.btn[1]:t[k][0];

function fit(c,s,font,wt,w,h,lh,max){
  const words=s.split(/\s+/).filter(Boolean);let best={z:0,l:[s]};
  const n=words.length;
  for(let m=0;m<1<<Math.max(0,Math.min(n,7)-1);m++){
    const l=[[]];words.forEach((x,i)=>{l[l.length-1].push(x);if(m>>i&1&&i<n-1)l.push([])});
    const L=l.map(a=>a.join(' '));c.font=`${wt} 100px ${font}`;
    const mw=Math.max(...L.map(x=>c.measureText(x).width));
    const z=Math.min(w/mw*100,h/(L.length*lh),max);if(z>best.z)best={z,l:L};
  }
  return best;
}
const cover=(c,i,w,h)=>{if(!i)return;const s=Math.max(w/i.width,h/i.height);c.drawImage(i,(w-i.width*s)/2,(h-i.height*s)/2,i.width*s,i.height*s)};
const ell=(c,s,w)=>{if(c.measureText(s).width<=w)return s;while(s.length>1&&c.measureText(s+'…').width>w)s=s.slice(0,-1);return s.trim()+'…'};

export function draw(c,k,t,name,W,H,u,phone){ // W,H pixels; u pixels per page unit
  c.fillStyle=colour(t,k);c.fillRect(0,0,W,H);c.textBaseline='alphabetic';c.textAlign='left';
  name=(name||'').trim()||t.name;const N=t.up?name.toUpperCase():name;
  if(k=='nav'){
    c.fillStyle=t.nav[1];const pad=H*.42;c.font=`${t.wt} ${H*.42}px ${t.font}`;
    c.fillText(ell(c,N,W*(phone?.72:.46)),pad,H*.65);
    if(phone){for(let i=0;i<3;i++)c.fillRect(W-pad-H*.42,H*(.34+i*.14),H*.42,H*.055)}
    else{c.font=`600 ${H*.27}px ${UI}`;c.textAlign='right';let x=W-pad;[...t.menu].reverse().forEach(m=>{c.fillText(m,x,H*.6);x-=c.measureText(m).width+H*.55})}
  }else if(k=='head'){
    const p=u*(phone?.24:.38),tz=u*(phone?.215:.29),ah=H-p*2-tz*1.9,f=fit(c,N,t.font,t.wt,W-p*2,ah,t.lh,u*(phone?1.15:1.75));
    c.fillStyle=t.head[1];c.font=`${t.wt} ${f.z}px ${t.font}`;
    f.l.forEach((l,i)=>c.fillText(l,p-f.z*.03,p+f.z*(.8*Math.min(1,t.lh)+i*t.lh)));
    c.font=`600 ${tz}px ${UI}`;c.fillText(t.tag,p,H-p);
  }else if(k=='photo')cover(c,imgs[t.id+'!'],W,H);
  else if(k=='btn'||k=='call'){
    c.fillStyle=k=='btn'?t.btn[2]:t.call[1];c.textAlign='center';c.font=`600 ${H*.36}px ${UI}`;c.fillText(k=='btn'?t.btn[0]:'Tap to call',W/2,H*.625);
  }else if(k=='c1'||k=='c2'||k=='hours'){
    const a=t[k],p=H*.15;c.fillStyle=a[3];
    const s=t.up?a[0].toUpperCase():a[0],f=fit(c,s,t.font,t.wt,W-p*2,H*.5,t.lh,H*(k=='hours'?.34:.29));
    c.font=`${t.wt} ${f.z}px ${t.font}`;f.l.forEach((l,i)=>c.fillText(l,p,p+f.z*(.82+i*t.lh)));
    let z=Math.min(H*.145,W*.095);c.font=`600 ${z}px ${UI}`;z*=Math.min(1,(W-p*2)/c.measureText(a[1]).width);c.font=`600 ${z}px ${UI}`;c.fillText(a[1],p,H-p);
  }else if(k=='map'){
    c.strokeStyle=t.map[1];c.lineCap='round';
    [[-.1,.75,1.1,.35,.11],[.3,-.1,.62,1.1,.09],[.75,-.1,.9,1.1,.05],[-.1,.25,1.1,.02,.05],[-.1,1.02,1.1,.7,.05]].forEach(([a,b,x,y,l])=>{c.lineWidth=l*H;c.beginPath();c.moveTo(a*W,b*H);c.lineTo(x*W,y*H);c.stroke()});
    c.fillStyle=t.map[2];const x=W*.47,y=H*.4,r=H*.15;c.beginPath();c.arc(x,y,r,Math.PI*.85,Math.PI*.15);c.lineTo(x,y+r*2.1);c.closePath();c.fill();
    c.fillStyle=t.map[0];c.beginPath();c.arc(x,y,r*.4,0,7);c.fill();
  }
}
export function composite(cv,t,name,px=1200,phone=false){
  const P=phone?PHONE:DESK,u=px/P.w,c=cv.getContext('2d');cv.width=px;cv.height=Math.round(P.h*u);
  TILES.forEach(q=>{const [x,y,w,h]=(phone?q.p:q.d).map(v=>v*u),r=q.k=='base'?0:Math.min(t.r*u*(phone?.6:1),h/2,w/2);
    c.save();c.translate(x,y);c.beginPath();c.roundRect(0,0,w,h,r);c.clip();draw(c,q.k,t,name,w,h,u,phone);c.restore()});
}
