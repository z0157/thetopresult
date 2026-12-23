// Shrinks a picture to w by h and keeps only how bright each spot is. Used by the page and by solver.js.
export function shades(g,src,w,h){
  g.imageSmoothingQuality='high';g.drawImage(src,0,0,w,h);const p=g.getImageData(0,0,w,h).data,o=new Float32Array(w*h);
  for(let i=0;i<o.length;i++)o[i]=Math.pow((p[i*4]*.3+p[i*4+1]*.55+p[i*4+2]*.15)/255,2);return o;
}
