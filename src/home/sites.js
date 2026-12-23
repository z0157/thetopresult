// Six sample sites, drawn at any size, each with a desktop and a phone layout. Units: 900 x 1000, or 450 x 920 on a phone.
export const FONTS='https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@6..96,500&family=Outfit:wght@400;500&family=Saira+Extra+Condensed:wght@700&family=Italiana&family=Kanit:ital,wght@1,700&family=Newsreader:opsz,wght@6..72,400&display=block';
export const FACES=['500 40px "Bodoni Moda"','500 40px Outfit','400 40px Outfit','700 40px "Saira Extra Condensed"','400 40px Italiana','italic 700 40px Kanit','400 40px Newsreader'];
export const SIZE={desk:[900,1000],phone:[450,920]};
const UI='Archivo, "Helvetica Neue", sans-serif';
let c;
const text=(s,x,y,z,col,o={})=>{c.fillStyle=col;c.textAlign=o.a||'left';c.font=`${o.w||500} ${z}px ${o.f||UI}`;if('letterSpacing' in c)c.letterSpacing=`${(o.t||0)*z}px`;c.fillText(s,x,y);const w=c.measureText(s).width;if('letterSpacing' in c)c.letterSpacing='0px';return w};
const box=(x,y,w,h,col,r=0)=>{c.fillStyle=col;c.beginPath();r?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h);c.fill()};
const rule=(x,y,w,col,t=1.5)=>box(x,y,w,t,col);
const btn=(s,x,y,w,h,bg,fg,r=0,z=20,f,wt=600)=>{box(x,y,w,h,bg,r);text(s,x+w/2,y+h/2+z*.35,z,fg,{a:'center',w:wt,f})};
// the name in the header: shrinks a little, then shortens, so it never runs into the menu
const logo=(s,x,y,z,col,o,max)=>{const wide=k=>{c.font=`${o.w||500} ${k}px ${o.f||UI}`;return c.measureText(s).width};let k=z;while(k>z*.8&&wide(k)>max)k-=.5;
  if(wide(k)>max){let t=s;while(t.length>1&&(s=t.trim()+'…',wide(k)>max))t=t.slice(0,-1)}text(s,x,y,k,col,o)};
const pic=(im,x,y,w,h,o={})=>{c.save();c.beginPath();o.circle?c.arc(x+w/2,y+h/2,w/2,0,7):c.roundRect(x,y,w,h,o.r||0);c.clip();
  if(im){const k=Math.max(w/im.width,h/im.height)*(o.z||1),W=im.width*k,H=im.height*k;c.drawImage(im,x+(w-W)*(o.x??.5),y+(h-H)*(o.y??.5),W,H)}else{c.fillStyle='#345';c.fillRect(x,y,w,h)}
  if(o.fade){const g=c.createLinearGradient(0,y,0,y+h);o.fade.forEach(([p,s])=>g.addColorStop(p,s));c.fillStyle=g;c.fillRect(x,y,w,h)}c.restore()};
// biggest type that fits: tries every way of breaking the name into lines
export function fit(g,s,font,wt,w,h,lh,max=1e4,tr=0,style=''){
  const words=s.split(/\s+/).filter(Boolean),n=Math.min(words.length,8);let best={z:0,l:[s]};g.font=`${style} ${wt} 100px ${font}`;if('letterSpacing' in g)g.letterSpacing=`${tr*100}px`;
  for(let m=0;m<1<<Math.max(0,n-1);m++){const L=[[]];words.forEach((x,i)=>{L[L.length-1].push(x);if(i<n-1&&m>>i&1)L.push([])});const l=L.map(a=>a.join(' ')),mw=Math.max(...l.map(x=>g.measureText(x).width));
    const z=Math.min(w/mw*100,h/(l.length*lh),max);if(z>best.z*1.001)best={z,l}}
  if('letterSpacing' in g)g.letterSpacing='0px';return best;}
const title=(s,x,y,w,h,col,o)=>{const F=fit(c,s,o.f,o.w,w,h,o.lh,o.max,o.t||0,o.s||''),b=F.l.length*F.z*o.lh,y0=o.bottom?y+h-b:o.mid?y+(h-b)/2:y;c.fillStyle=col;c.textAlign=o.a||'left';c.font=`${o.s||''} ${o.w} ${F.z}px ${o.f}`;if('letterSpacing' in c)c.letterSpacing=`${(o.t||0)*F.z}px`;
  F.l.forEach((l,i)=>c.fillText(l,x-F.z*(o.pull??.03),y0+F.z*(o.asc+i*o.lh)));if('letterSpacing' in c)c.letterSpacing='0px';return {z:F.z,h:b,y:y0}};

export const KINDS=[
{id:'restaurant',label:'Restaurant',name:'Your Restaurant',say:'Tonight’s menu first, and a table one tap away.',
 draw(n,im,p){const bg='#06222a',ice='#e6f5ef',dim='#8fbdb9',f='"Bodoni Moda",serif';box(0,0,900,1000,bg);
  if(p){pic(im,0,0,450,560,{x:.5,y:.6,fade:[[0,'#06222a66'],[.35,'#06222a00'],[.9,'#06222aff']]});logo(n,26,44,20,ice,{f},340);for(let i=0;i<2;i++)rule(396,32+i*10,28,ice,2);
    title(n,26,330,398,220,ice,{f,w:500,lh:.94,asc:.8,max:104,t:-.02,bottom:1});text('Tonight',26,622,30,ice,{f});['Oysters on ice','Brown crab toast','Turbot, seaweed butter'].forEach((s,i)=>{rule(26,644+i*46,398,'#1d4a50');text(s,26,674+i*46,19,dim)});
    btn('Book a table',26,806,398,72,'#c8f3e4',bg,0,22);return}
  logo(n,44,58,25,ice,{f},470);['Menu','Wine','Private rooms'].reduceRight((x,s)=>x-text(s,x,57,18,ice,{a:'right'})-34,856);
  pic(im,44,92,812,500,{x:.5,y:.72,fade:[[.3,'#06222a00'],[.95,'#06222aff']]});const t=title(n,44,430,812,270,ice,{f,w:500,lh:.9,asc:.78,max:196,t:-.025,mid:1});
  const y=Math.max(760,t.y+t.h+62);text('Tonight',44,y,34,ice,{f});['Oysters on ice','Brown crab toast','Turbot, seaweed butter'].forEach((s,i)=>{const q=y-26+i*48;rule(300,q,270,'#1d4a50');text(s,300,q+31,19,dim)});
  text('From five,',620,y,20,ice);text('Wednesday to Sunday',620,y+28,20,ice);btn('Book a table',620,y+56,236,64,'#c8f3e4',bg,0,20)}},
{id:'dentist',label:'Dentist',name:'Your Dental Practice',say:'Calm from the first second, with booking always in reach.',
 draw(n,im,p){const bg='#e6f3fb',ink='#083a66',f='Outfit,sans-serif';box(0,0,900,1000,bg);
  if(p){pic(im,60,300,470,470,{circle:1,x:.72});logo(n,26,46,20,ink,{f,w:500},340);for(let i=0;i<2;i++)box(396,32+i*11,28,4,ink,2);title(n,26,92,398,230,ink,{f,w:500,lh:.96,asc:.8,max:84,t:-.045});
    box(26,664,250,92,'#ffffff',26);text('Next free visit',50,702,18,'#5b86a6');text('Tomorrow, 9.40',50,732,24,ink,{f,w:500});btn('Book a visit',26,800,398,74,ink,'#fff',37,22,f,500);return}
  pic(im,330,150,700,700,{circle:1,x:.78});logo(n,48,64,24,ink,{f,w:500},500);['Care','Our team','New here?'].reduceRight((x,s)=>x-text(s,x,62,19,ink,{a:'right',f,w:500})-36,852);
  title(n,48,128,640,400,ink,{f,w:500,lh:.93,asc:.79,max:150,t:-.05});btn('Book a visit',48,590,220,70,ink,'#fff',35,21,f,500);
  [['Check-ups','Same week'],['Whitening','One hour'],['Children','Welcome from one']].forEach(([a,b],i)=>{box(48+i*272,800,258,142,'#ffffff',34);text(a,76+i*272,862,29,ink,{f,w:500,t:-.02});text(b,76+i*272,902,19,'#5b86a6',{f,w:400})})}},
{id:'electrician',label:'Electrician',name:'Your Electricians',say:'Says what you fix and how fast you answer.',
 draw(n,im,p){const co='#0a3cf0',f='"Saira Extra Condensed",sans-serif',N=n.toUpperCase();box(0,0,900,1000,'#f1f6ff');
  if(p){pic(im,0,0,450,640,{x:.66,y:.2,z:1.02,fade:[[0,'#0a3cf0'],[.3,'#0a3cf0d8'],[.72,'#0a3cf000']]});logo(N,26,48,28,'#fff',{f,w:700},340);for(let i=0;i<3;i++)rule(394,28+i*9,30,'#fff',3);title(N,26,84,398,300,'#fff',{f,w:700,lh:.84,asc:.79,max:150,t:-.012});
    ['Rewires','Fuse boards','Car chargers'].forEach((s,i)=>{text(s.toUpperCase(),26,690+i*42,34,'#04174d',{f,w:700});rule(26,701+i*42,398,'#b9cdf5')});btn('Call now',0,834,450,86,co,'#fff',0,26);return}
  pic(im,0,0,900,700,{x:0,y:.42,z:1.22});{const g=c.createLinearGradient(0,0,780,0);g.addColorStop(0,'#0a3cf0');g.addColorStop(.62,'#0a3cf0b8');g.addColorStop(1,'#0a3cf000');c.fillStyle=g;c.fillRect(0,0,900,700)}logo(N,44,62,32,'#fff',{f,w:700},520);['Work','Prices','Areas'].reduceRight((x,s)=>x-text(s,x,60,19,'#fff',{a:'right',w:600})-34,856);
  title(N,44,104,600,430,'#fff',{f,w:700,lh:.82,asc:.78,max:262,t:-.015});box(44,560,300,64,'#fff');text('Free this afternoon',64,600,22,'#04174d',{w:600});
  ['Rewires','Fuse boards','Car chargers'].forEach((s,i)=>{const x=44+i*204;text(s.toUpperCase(),x,778,42,'#04174d',{f,w:700});rule(x,796,184,'#04174d',3);['Whole house or','Swapped in','Fitted and'].slice(i,i+1).forEach(q=>text(q,x,832,18,'#3a5596'));['Whole house or one room','Swapped in a morning','Fitted and certified'].slice(i,i+1)});
  [['one room'],['a morning'],['certified']].forEach((q,i)=>text(q[0],44+i*204,856,18,'#3a5596'));box(656,700,244,300,co);text('Call',684,776,54,'#fff',{f,w:700});text('now',684,822,54,'#fff',{f,w:700});text('We pick up.',684,956,20,'#c9d8ff')}},
{id:'salon',label:'Hair salon',name:'Your Salon',say:'A mood, a price list and a way to book. Nothing else.',
 draw(n,im,p){const bg='#dde2e8',ink='#0b0e13',f='Italiana,serif';box(0,0,900,1000,bg);const L=(n.match(/[\p{L}\p{N}]/u)||['S'])[0].toUpperCase();
  const chrome=(x,y,z)=>{const g=c.createLinearGradient(0,y-z*.8,0,y);[[0,'#7f8c9b'],[.07,'#ffffff'],[.28,'#aeb9c6'],[.46,'#f7fafd'],[.5,'#4b5664'],[.56,'#97a4b3'],[.8,'#eef3f8'],[1,'#7b8896']].forEach(([a,b])=>g.addColorStop(a,b));c.fillStyle=g;c.textAlign='left';c.font=`400 ${z}px ${f}`;c.fillText(L,x,y)};
  if(p){pic(im,120,84,330,410,{x:.12});chrome(4,506,500);logo(n,26,50,21,ink,{f},340);for(let i=0;i<2;i++)rule(396,36+i*10,28,ink,1.6);title(n,26,520,398,120,ink,{f,w:400,lh:.98,asc:.82,max:74});[['Cut','45 min'],['Colour','90 min'],['Blow-dry','30 min']].forEach(([a,b],i)=>{rule(26,668+i*46,398,'#0b0e1333');text(a,26,699+i*46,20,ink);text(b,424,699+i*46,20,'#5b6673',{a:'right'})});btn('Book a chair',26,820,398,70,ink,'#fff',0,21);return}
  pic(im,430,100,470,560,{x:.1});chrome(18,690,790);logo(n,44,62,26,ink,{f},480);['Services','Stylists','Visit'].reduceRight((x,s)=>x-text(s,x,60,18,ink,{a:'right'})-32,856);
  title(n,44,716,430,230,ink,{f,w:400,lh:.95,asc:.82,max:104,mid:1});[['Cut','45 min'],['Colour','90 min'],['Blow-dry','30 min']].forEach(([a,b],i)=>{rule(520,700+i*50,336,'#0b0e1344');text(a,520,734+i*50,21,ink);text(b,856,734+i*50,21,'#5b6673',{a:'right'})});btn('Book a chair',520,868,336,70,ink,'#fff',0,20)}},
{id:'gym',label:'Gym',name:'Your Gym',say:'Energy up top, the timetable right under it.',
 draw(n,im,p){const bg='#050820',el='#2f4dff',ice='#dfe7ff',f='Kanit,sans-serif',N=n.toUpperCase();box(0,0,900,1000,bg);
  const slab=(x,y,w,h,k,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(x+k,y);c.lineTo(x+w,y);c.lineTo(x+w-k,y+h);c.lineTo(x,y+h);c.fill()};
  if(p){pic(im,0,0,450,600,{x:.55,fade:[[.3,'#05082000'],[1,'#050820ff']]});logo(N,26,48,22,'#fff',{f,w:'italic 700'},330);for(let i=0;i<3;i++)rule(398-i*4,30+i*9,26,'#fff',3);title(N,26,290,398,250,'#fff',{f,w:700,s:'italic',lh:.86,asc:.78,max:128,t:-.03,bottom:1});
    slab(-30,566,400,66,22,el);text('First week free',26,609,27,'#fff',{f,w:'italic 700'});[['06.00','Strength'],['12.15','Conditioning'],['18.30','Open floor']].forEach(([a,b],i)=>{text(a,26,684+i*42,22,'#7f93ff',{w:600});text(b,118,684+i*42,22,ice,{w:600})});btn('Try a class',26,814,398,74,ice,bg,0,22);return}
  pic(im,0,0,900,720,{x:.6,y:.35,fade:[[.35,'#05082000'],[1,'#050820ff']]});logo(N,44,64,27,'#fff',{f,w:'italic 700'},480);['Classes','Coaches','Prices'].reduceRight((x,s)=>x-text(s,x,60,19,'#fff',{a:'right',w:600})-34,856);
  title(N,44,250,812,400,'#fff',{f,w:700,s:'italic',lh:.83,asc:.77,max:270,t:-.035,bottom:1});slab(-40,676,470,84,30,el);text('First week free',44,730,36,'#fff',{f,w:'italic 700'});
  [['06.00','Strength'],['12.15','Conditioning'],['18.30','Open floor']].forEach(([a,b],i)=>{text(a,44+i*200,848,24,'#7f93ff',{w:600});text(b,44+i*200,882,24,ice,{w:600})});btn('Try a class',648,816,208,82,ice,bg,0,22)}},
{id:'law',label:'Law firm',name:'Your Law Firm',say:'Quiet, plain-spoken and easy to call.',
 draw(n,im,p){const bg='#f1f6f9',ink='#0c2333',f='Newsreader,serif';box(0,0,900,1000,bg);
  if(p){pic(im,0,0,450,330,{y:.45});title(n,26,372,398,190,ink,{f,w:400,lh:.95,asc:.76,max:86,t:-.035});text('Clear advice, in plain words.',26,604,23,'#4b6a7e',{f,w:400});['Property','Family','Business','Wills'].forEach((s,i)=>{const x=26+(i%2)*204,y=636+(i>>1)*62;rule(x,y,194,'#0c233333');text(s,x,y+38,25,ink,{f,w:400})});btn('Ask a question',26,806,398,72,ink,'#fff',0,21);return}
  pic(im,560,0,340,1000,{x:.42,z:1.12});logo(n,44,60,24,ink,{f,w:400},480);title(n,44,120,488,370,ink,{f,w:400,lh:.9,asc:.75,max:148,t:-.045});text('Clear advice,',44,556,32,'#4b6a7e',{f,w:400});text('in plain words.',44,594,32,'#4b6a7e',{f,w:400});
  ['Property','Family','Business','Wills'].forEach((s,i)=>{const x=44+(i%2)*238,y=676+(i>>1)*78;rule(x,y,218,'#0c233344');text(s,x,y+46,32,ink,{f,w:400,t:-.02})});btn('Ask a question',44,868,218,72,ink,'#fff',0,20)}}
];
const imgs={},load=(src,left)=>new Promise(r=>{const i=new Image;i.onload=()=>r(i);i.onerror=()=>left?setTimeout(()=>r(load(src,left-1)),700*(4-left)):r(null);i.src=src});
export const photo=id=>imgs[id]||(imgs[id]=load((photo.base||'/assets/home/')+id+'.webp',3));
export async function paint(cv,kind,name,phone,px){const [w,h]=phone?SIZE.phone:SIZE.desk,im=await photo(kind.id),n=(name||'').trim()||kind.name;if(im)await im.decode().catch(()=>{});cv.width=px;cv.height=Math.round(px*h/w);c=cv.getContext('2d');c.save();c.scale(px/w,px/w);c.textBaseline='alphabetic';kind.draw(n,im,phone);c.restore();return cv}
