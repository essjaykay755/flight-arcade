// Swept point against an expanded box. Face normal points away from the obstacle.
// Strict tangency rules let a player slide across seams without snagging.
const Contact=(()=>{
 const axes=['x','y','z'],EPS=1e-7;
 function sweep(a,b,min,max,pad,limit=1){
  let enter=-Infinity,exit=limit,axis='',sign=0,depth=Infinity,insideAxis='',insideSign=0,inside=true;
  for(const k of axes){
   const lo=min[k]-pad[k],hi=max[k]+pad[k],p=a[k],d=b[k]-p;
   if(p<=lo+EPS||p>=hi-EPS)inside=false;
   else{const left=p-lo,right=hi-p;if(Math.min(left,right)<depth){depth=Math.min(left,right);insideAxis=k;insideSign=left<right?-1:1;}}
   if(Math.abs(d)<EPS){if(p<=lo+EPS||p>=hi-EPS)return null;continue;}
   const s=d>0?-1:1,near=((s<0?lo:hi)-p)/d,far=((s<0?hi:lo)-p)/d;
   if(near>enter){enter=near;axis=k;sign=s;}exit=Math.min(exit,far);
   if(exit<enter-EPS)return null;
  }
  if(inside)return {t:0,axis:insideAxis,sign:insideSign,depth};
  if(!axis||enter < -EPS||enter > limit||exit<=Math.max(enter,0)+EPS)return null;
  return {t:Math.max(0,enter),axis,sign,depth:0};
 }
 function polygon(x,z,edges){
  // Only the two vertices bracketing the ray matter on a star-shaped island.
  const n=edges.length,a=((Math.atan2(z,x)+2*Math.PI)%(2*Math.PI))*n/(2*Math.PI),i=Math.floor(a)%n;
  const v=edges[i],w=edges[(i+1)%n];
  return (w.x-v.x)*(z-v.z)-(w.z-v.z)*(x-v.x)>=-EPS;
 }
 return {sweep,polygon};
})();
