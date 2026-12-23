// The rendered scene: a sheet of glass, the light it bends, and the floor the light lands on.
// Passes: how the glass bends light > light on the floor > rays in the air > world > glass > bloom > film.
const HEAD='#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n';
const FULL='void main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0.,1.);}';
export const MARGIN=.14,RIPS=6;
const M2=`(1.+2.*${MARGIN})`;

// How far each point of the glass throws its light. Shared by the light, the rays and the glass itself.
const BEND=`
uniform sampler2D uA,uB;uniform float uMix,uK,uWave,uSwirl,uFine,uT,uAsp;uniform vec4 uRip[${RIPS}];
vec2 wv(vec2 p){vec2 g=vec2(0.);p.y/=uAsp;
  for(int i=0;i<5;i++){float a=float(i)*2.4+.6,f=8.+float(i)*6.5;vec2 d=vec2(cos(a),sin(a));g+=d*cos(dot(p,d)*f+uT*(.55+.17*float(i))+float(i)*1.7)*8./f;}
  return g*vec2(1.,uAsp);}
vec2 look(sampler2D m,vec2 s,float l){vec2 z=vec2(textureSize(m,0));return textureLod(m,(s*(z-1.)+.5)/z,l).xy;}
vec2 bend(vec2 s,float l){
  float n=.5+.5*sin(s.x*7.3+s.y*3.1+.4)*sin(s.y*6.1-s.x*2.3+1.);
  float m=smoothstep(0.,1.,clamp(uMix*1.7-n*.7,0.,1.));
  vec2 d=mix(look(uA,s,l),look(uB,s,l),m)*uK;
  d+=wv(s)*(uWave+uSwirl*4.*m*(1.-m));
  for(int i=0;i<${RIPS};i++){vec4 r=uRip[i];vec2 v=(s-r.xy)*vec2(1.,1./uAsp);float q=length(v)+1e-4,x=(q-r.z*.42)/.055;
    d+=v/q*vec2(1.,uAsp)*r.w*exp(-r.z*1.9)*exp(-x*x)*-x;}
  return d;}
// fine ripples: they barely move the picture, but make the light glitter like water
vec2 throwAt(vec2 s){vec2 p=s;p.y/=uAsp;p+=.018*sin(p.yx*11.+uT*vec2(.31,.27));vec2 g=vec2(0.);
  for(int i=0;i<5;i++){float a=float(i)*1.93+.35,f=30.+float(i)*12.;vec2 d=vec2(cos(a),sin(a));g+=d*cos(dot(p,d)*f+uT*(.8+.21*float(i))+float(i)*2.1)*(1.-.09*float(i));}
  return bend(s,0.)+g*vec2(1.,uAsp)*uFine;}
`;
const PLACE=`
uniform vec4 uPane;   // half width, half height, half depth, height of its foot above the floor
uniform vec4 uLand;   // width and length of the lit patch, where it starts, stretch
uniform vec2 uSun;    // sideways slant of the light
vec3 paneAt(vec2 s,float z){return vec3((s.x*2.-1.)*uPane.x,uPane.w+s.y*2.*uPane.y,z);}
vec3 floorAt(vec2 p){float z=uLand.z+p.y*uLand.y*uLand.w;return vec3((p.x-.5)*uLand.x+uSun.x*z,.002,z);}
vec2 floorUV(vec2 xz){float y=(xz.y-uLand.z)/(uLand.y*uLand.w);return vec2((xz.x-uSun.x*xz.y)/uLand.x+.5,y);}
`;
// Worked out once a frame, then reused by everything below: where each point lands (kept in two halves for precision)...
const THROW_F=BEND+`uniform int uG;out vec4 o;void main(){vec2 d=throwAt((gl_FragCoord.xy-.5)/float(uG-1)),h=floor(d*256.)/256.;o=vec4(h,d-h);}`;
// ...and the slope of the surface, softened so the ripples flow, with the ridges that catch the light
const RELIEF=256;
const RELIEF_F=BEND+`uniform float uSoft;out vec4 o;void main(){vec2 s=gl_FragCoord.xy/${RELIEF}.,h=vec2(exp2(uSoft)*.5/512.),b=vec2(0.);float e=.014,v=0.;
  for(int i=0;i<4;i++){b+=bend(clamp(s+h*(vec2(i&1,i>>1)*2.-1.),0.,1.),uSoft);float z=i<2?1.:-1.;vec2 g=i%2==0?vec2(1.,0.):vec2(0.,1.);v+=dot(bend(s+g*z*e,2.6),g)*z;}
  o=vec4(b*.25,pow(clamp(-v/(4.*e),0.,1.6),1.4)*smoothstep(0.,.1,min(min(s.x,1.-s.x),min(s.y,1.-s.y))),1.);}`;
const SPEC=`vec3 spectrum(float t){return vec3(smoothstep(.62,.12,t)+.35*smoothstep(.8,1.,t),1.-smoothstep(.12,.46,abs(t-.46)),smoothstep(.38,.82,t));}
uniform sampler2D uD;uniform int uG;vec2 thrown(ivec2 g){vec4 d=texelFetch(uD,g,0);return d.xy+d.zw;}
`;
const LIGHT_V=SPEC+`uniform int uL;uniform float uDisp,uGain;uniform vec2 uJit;out vec2 s;flat out vec3 c;
void main(){ivec2 g=ivec2(gl_VertexID%uG,gl_VertexID/uG);s=vec2(g)/float(uG-1);
  float t=(float(gl_InstanceID)+.5)/float(uL);vec2 p=s+thrown(g)*(1.+uDisp*(t*2.-1.));p.y+=uDisp*.12*(t*2.-1.);
  c=spectrum(t)/float(uL)*vec3(1.92,1.92,2.05)*uGain;
  gl_Position=vec4((p-.5)/(.5+${MARGIN})+uJit,0.,1.);}`;
const LIGHT_F=`in vec2 s;flat in vec3 c;uniform float uPx;out vec4 o;void main(){vec2 a=dFdx(s),b=dFdy(s);o=vec4(c*min(abs(a.x*b.y-a.y*b.x)*uPx,60.),1.);}`;
const RAY_V=SPEC+PLACE+`uniform mat4 uVP;uniform float uDisp,uIn,uT;out float e;flat out vec3 c;flat out float h;
void main(){int i=gl_VertexID/2;float q=float(gl_VertexID&1);ivec2 g=ivec2(fract(vec2(.7548776662,.5698402910)*float(i)+.5)*float(uG));vec2 s=vec2(g)/float(uG-1);
  h=fract(sin(float(i)*12.9898)*43758.5453);vec2 p=s+thrown(g)*(1.+uDisp*(h*2.-1.));c=mix(vec3(1.),spectrum(h)*1.6,.55);
  vec3 a=paneAt(s,uPane.z),b=floorAt(p),w;
  if(uIn>.5){vec3 d=normalize(vec3(-uSun.x*uLand.y,uPane.y*2.,-uLand.y*uLand.w));w=paneAt(s,-uPane.z)+d*(1.-q)*9.;}else w=mix(a,b,q);
  e=q;gl_Position=uVP*vec4(w,1.);}`;
const RAY_F=`in float e;flat in vec3 c;flat in float h;uniform float uRay,uIn,uT;out vec4 o;
void main(){float f=uIn>.5?e*e*.8:mix(.35,1.,e*e);float p=fract(h*7.+uT*.16-e*.9);f*=.75+2.2*smoothstep(.93,1.,p)*(1.-smoothstep(.995,1.,p));o=vec4(c*f*uRay*vec3(.20,.50,1.),1.);}`;

// Sky, lettering and lit floor, as seen by either the camera or the glass.
const ENV=`
uniform sampler2D uC,uWord,uSa,uSb,uRel;uniform vec4 uWordP; // centre x, foot y, width, z
uniform float uWordH,uWordA,uLit,uDevA,uDevB,uSeed,uDay,uGlow,uSpan,uFall;
uniform vec3 uTop,uMid,uHor,uFloor,uInk,uInk2;out vec4 o;
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
vec3 sky(vec3 d){float y=max(d.y,0.),a=atan(d.x,-d.z),s=exp(-a*a*uSpan);
  return uTop+uMid*exp(-y*3.6)*mix(.22,1.,s)+uHor*(exp(-y*11.)*s+uGlow*exp(-y*34.)*exp(-a*a*uSpan*5.));}
vec3 ink(float v){return mix(uInk*uInk2,uInk,smoothstep(-.05,.75,v));}
// light on the floor: electric blue in the shade, clean white where it gathers
vec3 paper(vec3 l){l.g=min(l.g,l.b*1.08+.02);l.r=min(l.r,(l.g+l.b)*.5+.02);float m=max(l.r,max(l.g,l.b));return l*mix(mix(vec3(.012,.17,1.15),vec3(.93,.975,1.),smoothstep(.15,2.,m)),vec3(1.),uDay);}
vec3 haze(vec2 uv){vec2 t=clamp((uv+${MARGIN})/${M2},0.,1.);vec2 q=max(abs(uv-.5)-.5-${MARGIN},0.);
  return (textureLod(uC,t,5.).rgb+textureLod(uC,t,7.).rgb)*.5*exp(-dot(q,q)*22.);}
vec3 surface(vec3 p,vec2 uv,vec3 L,vec3 A,vec3 B,float g,vec2 w){
  vec2 t=(uv+${MARGIN})/${M2},e=smoothstep(vec2(0.),vec2(.03),t)*smoothstep(vec2(1.),vec2(.97),t);
  vec3 c=uFloor*(.86+.2*(vn(p.xz*1.7)*.6+vn(p.xz*5.)*.4)+.1*(g-.5));
  c+=paper(L*e.x*e.y)*uLit*(.93+.14*g)*mix(1.,uFall,smoothstep(.35,1.1,uv.y));c+=haze(uv)*vec3(.05,.16,.62)*uLit*.22*(1.-uDay*.8);
  vec2 d=clamp(min(uv,1.-uv)/w+.5,0.,1.);float in1=d.x*d.y;
  if(uDevA+uDevB>0.&&in1>0.){
    float k=.10,a=in1*smoothstep(0.,k,uDevA*(1.+k)-uv.y),b=in1*smoothstep(0.,k,uDevB*(1.+k)-uv.y),li=.80+.22*dot(textureLod(uC,t,6.).rgb,vec3(.33));
    c=mix(c,A*A*1.25*li,a);c=mix(c,B*B*1.25*li,b);
    c+=vec3(.5,.8,1.)*1.4*step(1.,in1)*(a*(1.-a)*4.*step(.001,uDevA)*step(uDevA,.999)+b*(1.-b)*4.*step(.001,uDevB)*step(uDevB,.999));}
  return c;}
float fog(float t){return 1.-exp(-pow(max(t-9.,0.)*.026,2.2));}
`;
const CAM=`uniform vec3 uCam,uCX,uCY,uCZ;uniform vec2 uRes,uShift;uniform float uFoc;
vec2 lens(vec2 f){return (f/uRes*2.-1.-uShift)*vec2(uRes.x/uRes.y,1.)/uFoc;}`;

const WORLD_F=PLACE+ENV+CAM+`
uniform float uSlope,uGloss;
void main(){vec2 q=lens(gl_FragCoord.xy);vec3 D=uCZ+uCX*q.x+uCY*q.y,X=uCX*2./(uRes.y*uFoc),Y=uCY*2./(uRes.y*uFoc),rd=normalize(D);
  vec2 wq=vec2(1./uWordP.z,-1./uWordH);vec3 c;float t=-uCam.y/D.y;
  if(D.y<-1e-4&&t*length(D)<220.){
    vec3 p=uCam+D*t,a=t*(X-D*X.y/D.y),b=t*(Y-D*Y.y/D.y);vec2 uv=floorUV(p.xz);
    vec2 ga=vec2((a.x-uSun.x*a.z)/uLand.x,a.z/(uLand.y*uLand.w)),gb=vec2((b.x-uSun.x*b.z)/uLand.x,b.z/(uLand.y*uLand.w));
    float g=vn(p.xz*38.)*.5+vn(p.xz*91.)*.5;
    c=surface(p,uv,textureGrad(uC,(uv+${MARGIN})/${M2},ga/${M2},gb/${M2}).rgb,textureGrad(uSa,uv,ga,gb).rgb,textureGrad(uSb,uv,ga,gb).rgb,g,abs(ga)+abs(gb)+1e-5);
    // polished stone: the lettering and the glass stand in it, smeared a little with height
    float j=h21(gl_FragCoord.xy+uSeed)-.5;vec2 w=(vec2(vn(p.xz*2.3),vn(p.xz*2.3+9.))-.5)*.012;
    vec3 n=normalize(vec3(w.x,1.,w.y)),r=reflect(rd,n);r.y=abs(r.y);float F=(.025+.975*pow(1.-max(dot(-rd,n),0.),5.))*uGloss;
    vec3 R=sky(r);float rz=min(r.z,-.01),k=(uWordP.w-p.z)/rz,hz=max(k*r.y,0.),m=0.;
    vec2 wu=vec2((p.x+r.x*k-uWordP.x)*wq.x+.5,1.-(hz-uWordP.y)/uWordH);float wl=clamp(2.+hz*.55,2.,5.);
    for(int i=0;i<7;i++){vec2 u=wu;u.y+=(float(i)-3.+j)/3.*(.16+hz*.09)/uWordH;m+=textureLod(uWord,u,wl).r*step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);}
    R=mix(R,ink(1.-wu.y),m/7.*uWordA*exp(-hz*.34)*step(r.z,-.01));
    float l=(uPane.z-p.z)/rz;
    if(l>0.&&r.z<-.01){vec3 h=p+r*l;vec2 e=abs(vec2(h.x,h.y-uPane.w-uPane.y))-uPane.xy;float i=smoothstep(.02,-.02,max(e.x,e.y));
      if(i>0.){vec2 s=vec2(h.x/uPane.x*.5+.5,(h.y-uPane.w)/uPane.y*.5),bn=textureLod(uRel,s,0.).xy;vec3 x=normalize(r+vec3(-bn.x,bn.y,0.)*uSlope*.6);
        float v=(uWordP.w-h.z)/min(x.z,-.01);vec2 u=vec2((h.x+x.x*v-uWordP.x)*wq.x+.5,1.-(h.y+x.y*v-uWordP.y)/uWordH);
        float wd=textureLod(uWord,u,3.).r*uWordA*step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);
        vec3 G=mix(sky(vec3(x.x,abs(x.y),x.z)),ink(1.-u.y),wd)*vec3(.70,.92,1.)+vec3(.2,.5,1.)*.08*smoothstep(-.10,-.02,max(e.x,e.y));
        R=mix(R,G,i*exp(-max(h.y-uPane.w,0.)*.28));}}
    vec2 on2=smoothstep(vec2(-.01),vec2(.02),min(uv,1.-uv));R*=mix(vec3(.42,.74,1.),vec3(1.),uDay);c=mix(c,R,F*mix(1.,mix(.22,.08,max(uDevA,uDevB)),on2.x*on2.y));
    c=mix(c,sky(vec3(rd.x,.001,rd.z)),fog(t*length(D)));
  }else c=sky(vec3(rd.x,max(rd.y,.001),rd.z));
  float s=(uWordP.w-uCam.z)/D.z;
  if(s>0.&&D.z<-1e-3&&(D.y>=0.||s<t)){vec3 p=uCam+D*s,a=s*(X-D*X.z/D.z),b=s*(Y-D*Y.z/D.z);vec2 u=vec2((p.x-uWordP.x)*wq.x+.5,1.-(p.y-uWordP.y)/uWordH);
    if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.)c=mix(c,ink(1.-u.y),textureGrad(uWord,u,a.xy*wq,b.xy*wq).r*uWordA);}
  o=vec4(min(c,vec3(40.)),1.);}`;

// The glass: a rounded sheet, traced properly, with a separate path for red, green and blue.
const GLASS_F=PLACE+ENV+CAM+`
uniform float uSlope,uRad,uBev,uDispG,uLamp,uSunI,uRelief;uniform vec2 uLampP;uniform vec3 uSunD;uniform int uAA,uHops;
float slot(vec3 d,vec3 c,vec3 x,vec2 s,float b){float k=max(dot(d,c),1e-3);vec3 p=d/k-c;vec2 q=abs(vec2(dot(p,x),dot(p,cross(c,x))))-s;return smoothstep(b,-b,max(q.x,q.y))*step(.002,k);}
vec3 studio(vec3 d){ // soft lamps on the camera side, seen only in reflections; the main one follows the camera
  vec3 c=mix(uMid*.10,uTop*.6+uMid*.05,smoothstep(-.2,.8,d.y)),l=normalize(vec3(uLampP,1.)),x=vec3(.898,-.439,0.);
  c+=vec3(.40,.72,1.)*2.6*slot(d,vec3(-.754,.278,.595),vec3(.620,0.,.785),vec2(.10,1.1),.03);
  c+=vec3(.30,.62,1.)*1.5*slot(d,vec3(.759,.345,.552),vec3(.588,0.,-.809),vec2(.22,.9),.06);
  c+=vec3(.45,.76,1.)*2.2*slot(d,vec3(.091,.908,.409),vec3(1.,0.,0.),vec2(1.3,.16),.05);
  c+=vec3(.38,.72,1.)*uLamp*slot(d,l,x,vec2(.055,1.2),.07);
  c+=vec3(.60,.86,1.)*uLamp*.5*slot(d,normalize(vec3(uLampP+vec2(.15,0.),1.)),x,vec2(.006,1.2),.012);return c;}
vec3 env(vec3 p,vec3 d){vec3 c=vec3(0.);float t=d.y<-1e-4?-p.y/d.y:1e9;
  if(t<120.){vec3 f=p+d*t;vec2 uv=floorUV(f.xz),u=(uv+${MARGIN})/${M2};
    c=surface(f,uv,textureLod(uC,u,1.3).rgb,textureLod(uSa,uv,1.8).rgb,textureLod(uSb,uv,1.8).rgb,.5,vec2(.004));c=mix(c,sky(vec3(d.x,.001,d.z)),d.z<0.?fog(t):0.);
  }else if(d.z<0.)c=sky(vec3(d.x,max(d.y,.001),d.z));
  if(d.z<-1e-3){float s=(uWordP.w-p.z)/d.z;if(s<t){vec3 f=p+d*s;vec2 u=vec2((f.x-uWordP.x)/uWordP.z+.5,1.-(f.y-uWordP.y)/uWordH);
      c=mix(c,ink(1.-u.y),textureLod(uWord,u,1.3).r*uWordA*step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.));}
    float k=max(dot(d,uSunD),0.);c+=vec3(.55,.80,1.)*uSunI*(pow(k,12.)*.35+pow(k,90.)*2.+pow(k,900.)*30.);
  }else c+=studio(d);
  return c;}
float sd(vec3 p){vec2 q=abs(p.xy)-uPane.xy+uRad;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-uRad;vec2 w=vec2(d,abs(p.z)-uPane.z)+uBev;return min(max(w.x,w.y),0.)+length(max(w,0.))-uBev;}
vec3 nr(vec3 p){vec2 q=abs(p.xy)-uPane.xy+uRad;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-uRad;
  vec2 e=(q.x>0.&&q.y>0.)?normalize(q)*sign(p.xy):(q.x>q.y?vec2(sign(p.x),0.):vec2(0.,sign(p.y)));vec2 w=vec2(d,abs(p.z)-uPane.z)+uBev;
  vec2 k=(w.x>0.&&w.y>0.)?normalize(w):(w.x>w.y?vec2(1.,0.):vec2(0.,1.));vec3 n=vec3(e*k.x,k.y*sign(p.z));
  if(k.y>.5&&p.z>0.){vec2 b=textureLod(uRel,p.xy/uPane.xy*.5+.5,0.).xy;n=normalize(n+vec3(b.x,-b.y,0.)*uSlope*smoothstep(0.,.16,-d)*k.y);}
  return n;}
float fres(float c){float r=.0426;return r+(1.-r)*pow(1.-clamp(c,0.,1.),5.);}
void main(){vec3 c0=vec3(0.,uPane.w+uPane.y,0.),O=uCam-c0;vec4 sum=vec4(0.);float cnt=0.;vec2 H=vec2(2./(uRes.y*uFoc));
  for(int a=0;a<=uAA;a++){
    vec2 q=lens(gl_FragCoord.xy);if(a>0){float g=float(a)*2.399+.8;q+=H*.62*sqrt((float(a)-.3)/float(uAA))*vec2(cos(g),sin(g));}
    vec3 rd=normalize(uCZ+uCX*q.x+uCY*q.y),iv=1./rd,b=uPane.xyz+.01,n1=(-b-O)*iv,n2=(b-O)*iv,mn=min(n1,n2),mx=max(n1,n2);
    float t=max(max(mn.x,mn.y),max(mn.z,0.)),T=min(min(mx.x,mx.y),mx.z),px=1.3*H.x*.5,near=0.;bool hit=false,edge=false;cnt+=1.;
    if(T>t){float ds=1.;for(int i=0;i<40;i++){ds=sd(O+rd*t);near=max(near,1.-ds/(px*t));if(ds<.0008){hit=true;break;}t+=ds;if(t>T+.02)break;}}
    if(hit){
      vec3 p=O+rd*t,n=nr(p);if(dot(n,rd)>0.)n=normalize(n-rd*dot(n,rd)*1.02);
      edge=max(abs(p.x)-uPane.x,abs(p.y)-uPane.y)>-uBev*3.6||abs(n.z)<.8;
      float F=fres(dot(-rd,n)),w=0.,L=0.,io=1.5;vec3 A=vec3(0.),x=p,d=rd;int ch=-1;
      // step 0 is the mirror reflection; after that, a few hops inside for each colour
      for(int i=0;i<=uHops*3;i++){vec3 from,dir,tint;
        if(i==0){from=p+n*.01;dir=reflect(rd,n);tint=vec3(F);}
        else{if((i-1)%uHops==0){ch++;io=1.47+.035*float(ch)*uDispG;d=refract(rd,n,1./io);x=p-n*.004;w=1.-F;L=0.;}
          if(w<.05)continue;
          float r=0.;for(int k=0;k<14;k++){float s=-sd(x+d*r);r+=max(s,.0015);if(s<.0012)break;}
          x+=d*r;L+=r;vec3 m=nr(x);if(dot(m,d)<0.)m=normalize(m-d*dot(m,d)*1.02);dir=refract(d,-m,io);from=x+m*.01;
          float f=dot(dir,dir)>0.?fres(dot(d,m)):1.;vec3 pick=vec3(ch==0,ch==1,ch==2);tint=pick*w*(1.-f)*exp(-L*dot(pick,vec3(.34,.10,.055)));
          w*=f;if(i%uHops==0)A+=pick*w*uMid*.35;d=reflect(d,-m);x-=m*.004;if(f>=1.)continue;}
        A+=env(c0+from,dir)*tint;}
      if(p.z>uPane.z-.02)A+=vec3(.10,.38,1.)*uRelief*textureLod(uRel,p.xy/uPane.xy*.5+.5,0.).z; // the ripples catch the light passing through them
      sum+=vec4(min(A,vec3(12.)),1.);
    }else edge=near>0.;
    if(!edge)break;}
  o=sum/cnt;}`;

const COPY_F=`uniform sampler2D uX;out vec4 o;void main(){o=vec4(0.);}`;
const DOWN_F=`uniform sampler2D uX;uniform vec2 uP;out vec4 o;void main(){vec2 u=gl_FragCoord.xy*uP*2.;vec4 c=texture(uX,u)*4.;c+=texture(uX,u+uP*vec2(1,1))+texture(uX,u+uP*vec2(-1,1))+texture(uX,u+uP*vec2(1,-1))+texture(uX,u-uP);o=c/8.;}`;
const UP_F=`uniform sampler2D uX;uniform vec2 uP;uniform float uW;out vec4 o;void main(){vec2 u=gl_FragCoord.xy*uP*.5;vec4 c=vec4(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)c+=texture(uX,u+vec2(x,y)*uP)*float((2-abs(x))*(2-abs(y)));o=vec4(c.rgb/16.*uW,1.);}`;
const POST_F=`uniform sampler2D uX,uBl,uR;uniform vec2 uOut;uniform float uSeed,uExp,uBloom,uFade,uVig,uThread;uniform vec3 uTint;out vec4 o;
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec2 u=gl_FragCoord.xy/uOut,v=u-.5,s=v*dot(v,v)*.0035,h=2./vec2(textureSize(uR,0));
  vec3 c=vec3(texture(uX,u+s).r,texture(uX,u).g,texture(uX,u-s).b),r=vec3(0.);
  for(int i=0;i<8;i++){float a=float(i)*.785+.3,k=i%2==0?1.:2.4;r+=textureLod(uR,u+h*k*vec2(cos(a),sin(a)),2.2).rgb;}
  c+=texture(uR,u).rgb*uThread+r*.125*(1.-uThread); // rays: part thread, part silk
  c=mix(c,texture(uBl,u).rgb*uTint,uBloom);c*=uExp*(1.-uVig*smoothstep(.25,1.05,length(v*vec2(1.05,1.))*1.35));
  c=1.-exp(-c*(1.+c*.35));c=pow(max(c,0.),vec3(1./2.2));c+=(h21(gl_FragCoord.xy+uSeed*61.)-.5)*.022;o=vec4(c*uFade,1.);}`;

export async function createStage(canvas,opt={}){
  const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,depth:false,stencil:false,powerPreference:'high-performance',failIfMajorPerformanceCaveat:true,preserveDrawingBuffer:!!opt.keep});
  if(!gl)throw Error('no webgl2');if(!gl.getExtension('EXT_color_buffer_float')&&!gl.getExtension('EXT_color_buffer_half_float'))throw Error('no float targets');
  gl.getExtension('OES_texture_float_linear');const an=gl.getExtension('EXT_texture_filter_anisotropic'),par=gl.getExtension('KHR_parallel_shader_compile');
  // start every program first, then wait without blocking the page
  const begin=(v,f)=>{const p=gl.createProgram();p.s=[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]].map(([t,s])=>{const o=gl.createShader(t);gl.shaderSource(o,HEAD+s);gl.compileShader(o);gl.attachShader(p,o);return o});gl.linkProgram(p);return p};
  const raw={throw:begin(FULL,THROW_F),relief:begin(FULL,RELIEF_F),light:begin(LIGHT_V,LIGHT_F),ray:begin(RAY_V,RAY_F),world:begin(FULL,WORLD_F),glass:begin(FULL,GLASS_F),clear:begin(FULL,COPY_F),down:begin(FULL,DOWN_F),up:begin(FULL,UP_F),post:begin(FULL,POST_F)},P={};
  for(const k in raw){const p=raw[k],t0=performance.now();if(par)while(!gl.isContextLost()&&!gl.getProgramParameter(p,par.COMPLETION_STATUS_KHR))await new Promise(r=>setTimeout(r,12));
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(k+': '+p.s.map(s=>gl.getShaderInfoLog(s)||'').join('')+(gl.getProgramInfoLog(p)||''));if(opt.log)opt.log(k,performance.now()-t0);
    const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name.replace('[0]','')]=[gl.getUniformLocation(p,a.name),a.type]}P[k]={p,u}}
  const set=(P,o)=>{for(const k in o){const u=P.u[k];if(!u)continue;const v=o[k],l=u[0];switch(u[1]){
    case gl.FLOAT:gl.uniform1f(l,v);break;case gl.FLOAT_VEC2:gl.uniform2fv(l,v);break;case gl.FLOAT_VEC3:gl.uniform3fv(l,v);break;case gl.FLOAT_VEC4:gl.uniform4fv(l,v);break;
    case gl.FLOAT_MAT4:gl.uniformMatrix4fv(l,false,v);break;default:gl.uniform1i(l,v)}}};
  const tex=(w,h,i,f,t,d,min)=>{const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,i,w,h,0,f,t,d);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,min||gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return x};
  const target=(w,h,mip)=>{const t=tex(w,h,gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT,null,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('float target refused');gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);return {t,f,w,h}};
  const free=o=>{if(o){gl.deleteTexture(o.t);gl.deleteFramebuffer(o.f)}},use=(i,t)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t)},tri=()=>gl.drawArrays(gl.TRIANGLES,0,3);
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);const Q={grid:512,light:1536,bands:7,rays:36000,aa:7,hops:5,...opt.quality};
  let G=0,count=0,ib=null,C=null,TH=null,RL=target(RELIEF,RELIEF),S,R,B=[],W=0,H=0,cw=0,ch=0;
  function quality(q){Object.assign(Q,q);
    if(G!==Q.grid+1){const n=Q.grid;G=n+1;const ix=new Uint32Array(n*n*6);let k=0;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const a=y*G+x,b=a+1,d=a+G,e=d+1;ix[k++]=a;ix[k++]=b;ix[k++]=d;ix[k++]=b;ix[k++]=e;ix[k++]=d}
      if(ib)gl.deleteBuffer(ib);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib=gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);count=ix.length;free(TH);TH=target(G,G)}
    if(!C||C.w!==Q.light){free(C);C=target(Q.light,Q.light,true);if(an){gl.bindTexture(gl.TEXTURE_2D,C.t);gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8)}}}
  quality({});
  const black=tex(1,1,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4)),flat=tex(2,2,gl.RG16F,gl.RG,gl.FLOAT,new Float32Array(8));
  function resize(w,h,scale){cw=w;ch=h;if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}const a=Math.max(2,Math.round(w*scale)),b=Math.max(2,Math.round(h*scale));if(a===W&&b===H)return;W=a;H=b;
    free(S);free(R);B.forEach(free);S=target(W,H);R=target(W,H,true);B=[];let x=W,y=H;for(let i=0;i<7&&Math.min(x,y)>8;i++){x=Math.ceil(x/2);y=Math.ceil(y/2);B.push(target(x,y))}}
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  return {gl,Q,flat,black,resize,quality,
    map(d,w,h){const t=tex(w+1,h+1,gl.RG16F,gl.RG,gl.FLOAT,d,gl.LINEAR_MIPMAP_LINEAR);gl.generateMipmap(gl.TEXTURE_2D);return t},
    picture(cv,old,mask){const t=old||gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,mask?gl.R8:gl.RGBA8,mask?gl.RED:gl.RGBA,gl.UNSIGNED_BYTE,cv);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.generateMipmap(gl.TEXTURE_2D);
      for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);return t},
    drop(t){if(t&&t!==flat&&t!==black)gl.deleteTexture(t)},
    // where a point of the scene lands on screen, 0..1 from the top left
    project(p){const V=this.VP;if(!V)return null;const c=[0,1,3].map(r=>V[r]*p[0]+V[4+r]*p[1]+V[8+r]*p[2]+V[12+r]);return c[2]>0?[c[0]/c[2]*.5+.5,.5-c[1]/c[2]*.5]:null},
    // the point of the glass whose light reaches this spot on screen (0..1 from the top left), or null
    pick(u,v,s){const c=this.eye;if(!c)return null;const qx=(u*2-1-c.sh[0])*c.as/c.foc,qy=(1-v*2-c.sh[1])/c.foc,d=[0,1,2].map(i=>c.Z[i]+c.X[i]*qx+c.Y[i]*qy),o=c.cam,P=s.pane,L=s.land;
      const t=(P[2]-o[2])/d[2];if(t>0){const x=(o[0]+d[0]*t)/P[0]*.5+.5,y=(o[1]+d[1]*t-P[3])/P[1]*.5;if(x>0&&x<1&&y>0&&y<1)return [x,y]}
      if(d[1]<0){const f=-o[1]/d[1],z=o[2]+d[2]*f,x=(o[0]+d[0]*f-s.sun[0]*z)/L[0]+.5,y=(z-L[2])/(L[1]*L[3]);if(x>0&&x<1&&y>0&&y<1)return [x,y]}return null},
    draw(s){
      const {az,el,dist,tx,ty,tz,fov}=s.cam,ca=Math.cos(az),sa=Math.sin(az),ce=Math.cos(el),se=Math.sin(el),cam=[tx+dist*sa*ce,ty+dist*se,tz+dist*ca*ce];
      const Z=[-sa*ce,-se,-ca*ce],X=[ca,0,-sa],Y=[X[1]*Z[2]-X[2]*Z[1],X[2]*Z[0]-X[0]*Z[2],X[0]*Z[1]-X[1]*Z[0]],foc=1/Math.tan(fov/2),sh=s.shift,n=.1,f=200;
      const row=(v,k)=>[v[0]*k,v[1]*k,v[2]*k,-dot(v,cam)*k],a=row(X,foc*H/W),b=row(Y,foc),z=row(Z,1);for(let i=0;i<4;i++){a[i]+=z[i]*sh[0];b[i]+=z[i]*sh[1]} // the lens can shift, so the subject can sit off-centre
      this.eye={cam,X,Y,Z,foc,sh,as:W/H};
      const VP=this.VP=new Float32Array(16);for(let i=0;i<4;i++){VP[i*4]=a[i];VP[i*4+1]=b[i];VP[i*4+2]=z[i]*(f+n)/(f-n)-(i===3?2*f*n/(f-n):0);VP[i*4+3]=z[i]}
      const sd=[-s.sun[0]*s.land[1],s.pane[1]*2,-s.land[1]*s.land[3]],sl=Math.hypot(...sd),lc=ce*Math.max(ca,.2);
      const U={uA:0,uB:1,uMix:s.mix,uK:s.k,uWave:s.wave,uSwirl:s.swirl,uFine:s.fine,uT:s.t,uAsp:s.land[0]/s.land[1],uRip:s.rip,uPane:s.pane,uLand:s.land,uSun:s.sun,uDisp:s.disp,
        uCam:cam,uCX:X,uCY:Y,uCZ:Z,uRes:[W,H],uShift:sh,uFoc:foc,uC:2,uD:8,uRel:9,uG:G,uWord:3,uSa:4,uSb:5,uWordP:s.wordP,uWordH:s.wordH,uWordA:s.wordA,uGloss:s.gloss,uLit:s.lit,uDevA:s.devA||0,uDevB:s.devB||0,uSlope:s.slope,uSeed:(s.t*60%997)|0,uDay:s.day||0,uGlow:s.glow,uSpan:s.span,uFall:s.fall,
        uTop:s.top,uMid:s.mid,uHor:s.hor,uFloor:s.floor,uInk:s.ink,uInk2:s.ink2,uRad:s.rad,uBev:s.bev,uDispG:s.dispG??1,uSoft:s.soft,uLamp:s.lamp,uSunI:s.sunI,uRelief:s.relief,uAA:Q.aa,uHops:Q.hops,
        uLampP:[-sa*ce/lc*.86+s.lampX,-se/lc*.86+s.lampY],uSunD:sd.map(v=>v/sl)};
      gl.bindVertexArray(vao);use(0,s.a||flat);use(1,s.b||flat);gl.disable(gl.DEPTH_TEST);
      for(const [p,t] of [[P.throw,TH],[P.relief,RL]]){gl.bindFramebuffer(gl.FRAMEBUFFER,t.f);gl.viewport(0,0,t.w,t.h);gl.useProgram(p.p);set(p,U);tri()}
      use(8,TH.t);use(9,RL.t);
      // 1. light on the floor, one pass per colour band, averaged a little over time
      gl.bindFramebuffer(gl.FRAMEBUFFER,C.f);gl.viewport(0,0,C.w,C.h);gl.enable(gl.BLEND);const keep=s.keep??.6,pu=C.w/(1+2*MARGIN);
      gl.blendColor(0,0,0,keep);gl.blendFunc(gl.ZERO,gl.CONSTANT_ALPHA);gl.useProgram(P.clear.p);tri();
      gl.blendFunc(gl.ONE,gl.ONE);gl.useProgram(P.light.p);set(P.light,{...U,uL:Q.bands,uGain:1-keep,uPx:pu*pu,uJit:[(Math.random()-.5)*2/C.w,(Math.random()-.5)*2/C.w]});gl.drawElementsInstanced(gl.TRIANGLES,count,gl.UNSIGNED_INT,0,Q.bands);
      gl.disable(gl.BLEND);use(2,C.t);gl.generateMipmap(gl.TEXTURE_2D);
      // 2. rays in the air
      gl.bindFramebuffer(gl.FRAMEBUFFER,R.f);gl.viewport(0,0,W,H);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);
      if(s.ray>0){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.useProgram(P.ray.p);const g=s.ray*36000/Q.rays*W/1440*(s.rayFit??1);set(P.ray,{...U,uVP:VP,uRay:g,uIn:0});gl.drawArrays(gl.LINES,0,Q.rays*2);
        if(s.rayIn>0){set(P.ray,{uIn:1,uRay:g*s.rayIn});gl.drawArrays(gl.LINES,0,Q.rays)}gl.disable(gl.BLEND)}
      use(6,R.t);gl.generateMipmap(gl.TEXTURE_2D);
      // 3. the world, then the glass over the part of the screen it covers
      use(3,s.word||black);use(4,s.siteA||black);use(5,s.siteB||black);gl.bindFramebuffer(gl.FRAMEBUFFER,S.f);gl.useProgram(P.world.p);set(P.world,U);tri();
      let x0=1,y0=1,x1=0,y1=0,all=false;for(let i=0;i<8;i++){const q=this.project([(i&1?1:-1)*(s.pane[0]+.05),i&2?s.pane[3]-.05:s.pane[3]+s.pane[1]*2+.05,(i&4?1:-1)*(s.pane[2]+.05)]);if(!q){all=true;break}x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,1-q[1]);y1=Math.max(y1,1-q[1])}
      if(all){x0=y0=0;x1=y1=1}x0=Math.max(0,Math.floor(x0*W)-2);y0=Math.max(0,Math.floor(y0*H)-2);x1=Math.min(W,Math.ceil(x1*W)+2);y1=Math.min(H,Math.ceil(y1*H)+2);
      if(x1>x0&&y1>y0){gl.enable(gl.SCISSOR_TEST);gl.scissor(x0,y0,x1-x0,y1-y0);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(P.glass.p);set(P.glass,U);tri();gl.disable(gl.BLEND);gl.disable(gl.SCISSOR_TEST)}
      // 4. bloom
      gl.useProgram(P.down.p);let src=S;B.forEach((b,i)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,b.f);gl.viewport(0,0,b.w,b.h);use(7,src.t);set(P.down,{uX:7,uP:[.5/b.w,.5/b.h]});tri();
        if(!i&&s.ray>0){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);use(7,R.t);tri();gl.disable(gl.BLEND)}src=b});
      gl.useProgram(P.up.p);gl.enable(gl.BLEND);gl.blendColor(0,0,0,.42);gl.blendFunc(gl.ONE,gl.CONSTANT_ALPHA);
      for(let i=B.length-1;i>0;i--){const d=B[i-1];gl.bindFramebuffer(gl.FRAMEBUFFER,d.f);gl.viewport(0,0,d.w,d.h);use(7,B[i].t);set(P.up,{uX:7,uP:[1/B[i].w,1/B[i].h],uW:.58});tri()}gl.disable(gl.BLEND);
      // 5. film
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cw,ch);gl.useProgram(P.post.p);use(3,S.t);use(4,B[0].t);
      set(P.post,{uX:3,uBl:4,uR:6,uOut:[cw,ch],uSeed:(s.t*24%997)|0,uExp:s.exp,uBloom:s.bloom,uTint:s.tint,uThread:s.thread,uFade:s.fade??1,uVig:s.vig??.5});tri();
      for(let i=3;i<10;i++)use(i,black);
    }};
}
