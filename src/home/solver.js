// Works out how a sheet of glass has to bend light so that it lands as a given picture.
// The light starts out even. We need a smooth map that moves it so the picture's bright parts
// receive more and its dark parts less: one Poisson solve (by cosine transform) gives the flow,
// then every point on the glass is carried along that flow to find where its light lands.
import {shades} from './shades.js';

function makeFFT(n){
  const cos=new Float64Array(n/2),sin=new Float64Array(n/2),rev=new Uint32Array(n),bits=Math.log2(n);
  for(let i=0;i<n/2;i++){cos[i]=Math.cos(2*Math.PI*i/n);sin[i]=Math.sin(2*Math.PI*i/n)}
  for(let i=0;i<n;i++){let r=0;for(let b=0;b<bits;b++)if(i>>b&1)r|=1<<(bits-1-b);rev[i]=r}
  return (re,im,inv)=>{
    for(let i=0;i<n;i++){const j=rev[i];if(j>i){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
    for(let len=2;len<=n;len<<=1){const h=len>>1,st=n/len;
      for(let i=0;i<n;i+=len)for(let k=0,q=0;k<h;k++,q+=st){
        const c=cos[q],s=inv?sin[q]:-sin[q],a=i+k,b=a+h,x=re[b]*c-im[b]*s,y=re[b]*s+im[b]*c;
        re[b]=re[a]-x;im[b]=im[a]-y;re[a]+=x;im[a]+=y}}
  };
}
// cosine transform of length n using one complex FFT of length n
function makeDCT(n){
  const fft=makeFFT(n),re=new Float64Array(n),im=new Float64Array(n),c=new Float64Array(n),s=new Float64Array(n);
  for(let k=0;k<n;k++){c[k]=Math.cos(Math.PI*k/(2*n));s[k]=Math.sin(Math.PI*k/(2*n))}
  return {
    fwd(a,o,st){for(let i=0;i<n/2;i++){re[i]=a[o+2*i*st];re[n-1-i]=a[o+(2*i+1)*st]}im.fill(0);fft(re,im,false);
      for(let k=0;k<n;k++)a[o+k*st]=re[k]*c[k]+im[k]*s[k]},
    inv(a,o,st){const x0=a[o];re[0]=x0;im[0]=0;
      for(let k=1;k<n;k++){const p=a[o+k*st],q=a[o+(n-k)*st];re[k]=p*c[k]+q*s[k];im[k]=p*s[k]-q*c[k]}
      fft(re,im,true);for(let i=0;i<n/2;i++){a[o+2*i*st]=re[i]/n;a[o+(2*i+1)*st]=re[n-1-i]/n}}
  };
}
const dcts={};const dct=n=>dcts[n]||(dcts[n]=makeDCT(n));

export function solve(img,w,h,aspect,floor=.07,steps=26){
  // aspect = width / height of the patch of floor
  const N=w*h,f=new Float64Array(N);let mean=0;
  for(let i=0;i<N;i++){f[i]=floor+(1-floor)*img[i];mean+=f[i]}mean/=N;
  const u=new Float64Array(N);for(let i=0;i<N;i++){f[i]/=mean;u[i]=1-f[i]}
  const dx=aspect/w,dy=1/h,X=dct(w),Y=dct(h);
  for(let y=0;y<h;y++)X.fwd(u,y*w,1);for(let x=0;x<w;x++)Y.fwd(u,x,w);
  for(let y=0;y<h;y++){const ly=(2*Math.cos(Math.PI*y/h)-2)/(dy*dy);
    for(let x=0;x<w;x++){const l=ly+(2*Math.cos(Math.PI*x/w)-2)/(dx*dx);u[y*w+x]=x||y?u[y*w+x]/l:0}}
  for(let x=0;x<w;x++)Y.inv(u,x,w);for(let y=0;y<h;y++)X.inv(u,y*w,1);
  // flow and brightness on cell centres with a border, packed for quick sampling
  const W=w+2,H=h+2,F=new Float32Array(W*H*4);
  const at=(x,y)=>u[Math.min(h-1,Math.max(0,y))*w+Math.min(w-1,Math.max(0,x))];
  for(let y=-1;y<=h;y++)for(let x=-1;x<=w;x++){
    const cx=Math.min(w-1,Math.max(0,x)),cy=Math.min(h-1,Math.max(0,y)),o=((y+1)*W+x+1)*4;
    let gx=(at(cx+1,cy)-at(cx-1,cy))/(2*dx),gy=(at(cx,cy+1)-at(cx,cy-1))/(2*dy);
    if(x<0||x>=w)gx=-gx;if(y<0||y>=h)gy=-gy;           // light never crosses the edge
    F[o]=gx/aspect*w;F[o+1]=gy*h;F[o+2]=f[cy*w+cx]}      // in cells
  const gw=w+1,gh=h+1,out=new Float32Array(gw*gh*2);
  const ts=[];for(let i=0;i<=steps;i++)ts.push(1-Math.pow(1-i/steps,1.6));
  for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){
    let px=i,py=j;
    for(let k=0;k<steps;k++){
      const t0=ts[k],dt=ts[k+1]-t0;let qx=px,qy=py,vx=0,vy=0;
      for(let r=0;r<2;r++){
        const t=r?t0+dt/2:t0,X=qx+.5,Y=qy+.5;let ix=X|0,iy=Y|0;if(ix>w)ix=w;if(iy>h)iy=h;if(ix<0)ix=0;if(iy<0)iy=0;
        const fx=X-ix,fy=Y-iy,a=(iy*W+ix)*4,b=a+W*4,c0=(1-fx)*(1-fy),c1=fx*(1-fy),c2=(1-fx)*fy,c3=fx*fy;
        const rho=1-t+t*(F[a+2]*c0+F[a+6]*c1+F[b+2]*c2+F[b+6]*c3);
        vx=(F[a]*c0+F[a+4]*c1+F[b]*c2+F[b+4]*c3)/rho;vy=(F[a+1]*c0+F[a+5]*c1+F[b+1]*c2+F[b+5]*c3)/rho;
        if(!r){qx=px+vx*dt/2;qy=py+vy*dt/2;qx=qx<0?0:qx>w?w:qx;qy=qy<0?0:qy>h?h:qy}
      }
      px+=vx*dt;py+=vy*dt;px=px<0?0:px>w?w:px;py=py<0?0:py>h?h:py;
    }
    const o=(j*gw+i)*2;out[o]=(px-i)/w;out[o+1]=(py-j)/h;
  }
  return {map:out,mean};
}
let g;
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope)
  self.onmessage=({data:d})=>{let img=d.img;
    if(!(img instanceof Float32Array)){if(!g||g.canvas.width!==d.w)g=new OffscreenCanvas(d.w,d.h).getContext('2d',{willReadFrequently:true});img=shades(g,d.img,d.w,d.h);d.img.close()}
    const t=performance.now(),r=solve(img,d.w,d.h,d.aspect,d.floor,d.steps);
    self.postMessage({id:d.id,w:d.w,h:d.h,map:r.map,mean:r.mean,ms:performance.now()-t},[r.map.buffer])};
