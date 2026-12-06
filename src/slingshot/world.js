function makeWorld(T,scene){
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), TAU=2*Math.PI;
let seed=1973;const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296),mix=(a,b,t)=>a+(b-a)*t;
const G={box:new T.BoxGeometry(),cyl:new T.CylinderGeometry(1,1,1,14),circ:new T.CylinderGeometry(1,1,1,36),low:new T.CylinderGeometry(1,1,1,6),cone:new T.ConeGeometry(1,1,10),ball:new T.IcosahedronGeometry(1,1),orb:new T.SphereGeometry(1,20,12),ring:new T.TorusGeometry(1,.11,7,28),roof:new T.CylinderGeometry(1,1,1,3,1,false,Math.PI/6),top:new T.SphereGeometry(1,28,12,0,TAU,0,Math.PI/2),oct:new T.OctahedronGeometry(1)};
const c={stone:0xd0ae80,edge:0xf0d9ab,brick:0xb7775b,plaster:0xf3e0bd,wood:0x785b47,dark:0x394d48,sea:0x558077,leaf:0x829653,grass:0x9baa65,gold:0xeab875,red:0xa84e39,glass:0x3e5a59};
const solid=[],slopes=[],anchors=[],animated=[],rings=[],islands=[],bg=[],mergeParents=new Set();let I;const dummy=new T.Object3D();
function part(geo,color,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0,parent=null){
 const g=typeof geo==='string'?G[geo]:geo, col=new T.Color(color);
 if(parent){const m=new T.Mesh(g,new T.MeshStandardMaterial({color,roughness:.88,side:T.DoubleSide}));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.set(rx,ry,rz);m.castShadow=true;parent.add(m);if(!parent.userData.dynamicObjects)mergeParents.add(parent);return m}
 let data=I.batch.get(g);if(!data)I.batch.set(g,data=[]);dummy.position.set(x+I.x,y+I.y,z+I.z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();data.push([dummy.matrix.clone(),col]);
}
const B=(x,y,z,w,h,d,col,rx=0,ry=0,rz=0,p=null)=>part('box',col,x,y,z,w,h,d,rx,ry,rz,p);
function group(x,y,z,parent){const p=new T.Group();p.position.set(x+(parent?0:I.x),y+(parent?0:I.y),z+(parent?0:I.z));(parent||scene).add(p);return p}
function beam(a,b,width,col,parent=null,depth=width){let d=b.clone().sub(a),m=a.clone().addScaledVector(d,.5);const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize()));return B(m.x,m.y,m.z,width,d.length(),depth,col,e.x,e.y,e.z,parent)}
function box(x,y,z,w,h,d){solid.push({min:V(I.x+x-w/2,I.y+y-h/2,I.z+z-d/2),max:V(I.x+x+w/2,I.y+y+h/2,I.z+z+d/2),island:I});}
function attach(x,y,z,p=null,name=I.name,kind=''){const a={p:V(x+(p?0:I.x),y+(p?0:I.y),z+(p?0:I.z)),local:V(x,y,z),parent:p,island:I,name,kind};anchors.push(a);
part('ring',c.gold,x,y,z,.40,.40,.40,0,0,0,p);part('ball',c.edge,x,y,z,.13,.13,.13,0,0,0,p);return a}
function island(name,x,y,z,rx,rz,label){
 I={id:islands.length,name,x,y,z,rx,rz,label,batch:new Map(),spawn:V(x,y+1,z),v:V(x,y,z)};islands.push(I);
 const n=21,h=11+rand()*10;
 const base=Array.from({length:n},(_,k)=>.90+rand()*.10+.05*Math.sin(k*2.4));I.outline=base;I.edges=base.map((d,j)=>({x:Math.cos(TAU*j/n)*d,z:Math.sin(TAU*j/n)*d}));
 const pos=[],cols=[],color=new T.Color(),tones=[0xb6a265,0xd8ba84,0xb49777,0x9b816d,0x846b5c,0x74665e]; 
 const layers=[[0,1],[-.52,1.018],[-2.0,.99],[-h*.25,.91],[-h*.52,.74],[-h*.8,.54],[-h,.23],[-h*1.15,.015]];
 const vertex=(r,k)=>{const i=k%n,a=TAU*i/n, [yy,rr]=layers[r],r2=base[i]*rr;return [Math.cos(a)*rx*r2,yy+(r>0?Math.sin(i*3.18)*Math.min(r*.4,1.9):0),Math.sin(a)*rz*r2]};
 function face(a,b,d,col){pos.push(...a,...b,...d);color.setHex(col).multiplyScalar(.82+rand()*.25);for(let k=0;k<3;k++)cols.push(color.r,color.g,color.b)}
 for(let k=0;k<n;k++){face([0,0,0],vertex(0,k+1),vertex(0,k),[c.grass,0xa4aa69,0xaab478,0x9ca35f][k%4]);for(let r=0;r<layers.length-1;r++){face(vertex(r,k),vertex(r,k+1),vertex(r+1,k),tones[Math.min(r,5)]);face(vertex(r,k+1),vertex(r+1,k+1),vertex(r+1,k),tones[Math.min(r,5)]);}}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.computeVertexNormals();const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide}));mesh.position.copy(I.v);mesh.receiveShadow=true;scene.add(mesh);
 for(let k=0;k<110;k++){const a=rand()*TAU,rr=Math.sqrt(rand())*.89,xx=Math.cos(a)*rx*rr,zz=Math.sin(a)*rz*rr;if(k<73){for(let j=0;j<3;j++)part('low',j%2?0xc2b980:0x818e57,xx+j*.14,.095,zz+j*.13,.046,.2+rand()*.21,.046,0,0,-.15+j*.16)}else part('ball',0xb7a578,xx,.095,zz,.15+rand()*.27,.09+rand()*.1,.16+rand()*.24)}
 for(let k=0;k<14;k++){const a=k*TAU/14+.21,rr=.93;let xx=Math.cos(a)*rx*rr,zz=Math.sin(a)*rz*rr;for(let j=0;j<5;j++){let x2=xx*.95+Math.sin(j*.8+k)*.34,z2=zz*.96+j*.13;beam(V(xx,-j*.47,zz),V(x2,-(j+1)*.47,z2),.09-j*.011,0x95734c);xx=x2;zz=z2}}
 return I;
}
function path(x,z,w,d){B(x,.045,z,w,.09,d,0xc7b18a);for(let j=-d/2+.65;j<d/2;j+=1.25){B(x-w*.43,.10,z+j,w*.12,.035,1.16,0xdfc39b);B(x+w*.43,.10,z+j,w*.12,.035,1.16,0xdfc39b)}}
function tree(x,z,s=1,y=0){part('low',c.wood,x,y+1.00*s,z,.26*s,2.3*s,.26*s,0,0,.14);for(let j=0;j<5;j++)part('ball',[0x879b59,0xa2ae63,0xb2b66b,0x788852,0x98a363][j],x+Math.cos(j*1.9)*s*.58,y+(2+j*.21)*s,z+Math.sin(j*1.9)*s*.57,1.03*s,.96*s,1.03*s,0,j*.35,0)}
function fence(x,z,d,dir=0,y=0){const dx=Math.sin(dir),dz=Math.cos(dir);for(let j=0;j<=d+.01;j+=2){B(x+j*dx,y+.47,z+j*dz,.17,.94,.17,c.wood);B(x+j*dx,y+.99,z+j*dz,.23,.15,.23,c.edge);}for(const h of [.3,.74])B(x+d*dx/2,y+h,z+d*dz/2,.10,.13,d,c.wood,0,dir);}
function windowF(x,y,z,w=1.1,h=1.35,sh=true){B(x,y,z,w+.18,h+.16,.08,c.wood);B(x,y,z+.05,w,h,.04,c.glass);B(x,y,z+.092,.09,h,.05,c.edge);B(x,y+.10,z+.10,w,.075,.05,c.edge);B(x,y-h/2-.065,z+.13,w+.3,.12,.26,c.edge);if(sh){for(const d of [-1,1]){B(x+d*(w/2+.16),y,z+.05,.26,h,.12,c.sea);for(let a=-h*.35;a<h*.4;a+=.19)B(x+d*(w/2+.16),y+a,z+.121,.22,.042,.022,0x79918a)}}}
function sign(txt,x,y,z,w=3,color=c.dark){
const cvs=document.createElement('canvas');cvs.width=512;cvs.height=128;const ctx=cvs.getContext('2d');ctx.fillStyle=new T.Color(color).getStyle();ctx.fillRect(0,0,512,128);ctx.strokeStyle='#e6c794';ctx.lineWidth=4;ctx.strokeRect(12,12,488,104);ctx.font='900 49px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#f2dfb0';ctx.fillText(txt,256,67,451);const tex=new T.CanvasTexture(cvs);tex.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(w,w/4),new T.MeshStandardMaterial({map:tex,roughness:1}));m.position.set(I.x+x,I.y+y,I.z+z);scene.add(m)}
function house(x,z,w,d,h,type=0,y=0,tag=''){
 const skin=[c.plaster,0xd5a084,0xb7b988,0xd8bc91][type%4],roof=[c.red,c.sea,0x726b54,0x927259][type%4],ridge=w*.28,slope=Math.atan2(ridge,w/2+.39),len=Math.hypot(ridge,w/2+.39);
 B(x,y+h/2,z,w,h,d,skin);box(x,y+h/2,z,w,h,d);slopes.push({x:x+I.x,z:z+I.z,w:w/2+.32,d:d/2+.36,y:y+h+I.y,ridge});B(x,y+.26,z,w+.24,.52,d+.24,c.stone);B(x,y+h-.22,z,w+.27,.21,d+.27,c.edge);
 for(let j=0;j<h-.2;j+=.5){for(const s of [-1,1])B(x+s*w/2,y+j+.23,z+d/2+.047,.40+(Math.round(j*2)%2)*.18,.21,.095,c.edge)}
 for(const s of [-1,1]){
 B(x+s*(w/4+.17),y+h+ridge*.5,z,len,.16,d+.76,roof,0,0,-s*slope);
 for(let t=0;t<=7;t++){const f=t/7;B(x+s*f*(w/2+.36),y+h+(1-f)*ridge+.12,z,.10,.075,d+.78,t%2?roof:c.wood,0,0,-s*slope);}
 for(let j=-(d+.45)/2;j<(d+.61)/2;j+=.6)B(x+s*(w/4+.16),y+h+ridge*.5+.125,z+j,len,.032,.072,tint(roof,1.19),0,0,-s*slope);
 for(const f of [-1,1])beam(V(x,y+h+ridge,z+f*(d/2+.40)),V(x+s*(w/2+.38),y+h,z+f*(d/2+.40)),.19,c.wood);
 B(x+s*(w/2+.41),y+h-.10,z,.14,.16,d+.78,c.wood);part('cyl',c.wood,x+s*(w/2+.355),y+h/2-.14,z+d/2,.068,h,.068);
 }
 const g=new T.Shape();g.moveTo(-w/2,0);g.lineTo(w/2,0);g.lineTo(0,ridge);g.lineTo(-w/2,0);const gh=new T.ShapeGeometry(g);part(gh,skin,x,y+h,z+d/2,1,1,1);part(gh,skin,x,y+h,z-d/2,1,1,1,0,Math.PI,0);
 B(x+.26*w,y+h+ridge*.56,z-.22*d,.84,1.5,.88,c.brick);B(x+.26*w,y+h+ridge*.56+.76,z-.22*d,1.02,.23,1.05,c.edge);
 B(x,y+1.00,z+d/2+.075,1.30,2,.18,c.wood);B(x,y+1.13,z+d/2+.18,1.08,1.8,.045,c.dark);B(x+.39,y+.92,z+d/2+.21,.085,.10,.05,c.gold);
 for(const s of [-1,1]){windowF(x+w*.30*s,y+1.58,z+d/2+.035,.88,1.16);if(h>4){
 windowF(x+w*.30*s,y+h-.95,z+d/2+.035,.98,1.19);B(x+w*.30*s,y+h-1.66,z+d/2+.26,1.27,.22,.39,c.wood);for(let j=0;j<5;j++)part('ball',j%2?0xd89580:0x91a562,x+w*.30*s+(j-2)*.18,y+h-1.49,z+d/2+.3,.14,.16,.14);}}
 if(tag)sign(tag,x,y+2.53,z+d/2+.21,Math.min(w*.68,4.2));
 if(tag)attach(x+w*.22,y+h+ridge*.68,z-d/2-.51,null,tag+' eave');
 for(const ss of [-1,1]){
  for(const f of [-1,1]){const q=x+ss*w*.28,py=y+1.64,pz=z+f*(d/2+.064);
   if(f<0){B(q,py,pz,1.16,1.25,.10,c.wood);B(q,py,pz-.065,.89,.98,.065,c.glass);B(q,py,pz-.108,.059,1.01,.038,c.edge);B(q,py+.05,pz-.111,.91,.055,.042,c.edge);B(q,py-.54,pz-.15,1.26,.151,.27,c.edge);}
   const zz=z+ss*d*.27,xx=x+f*(w/2+.067);
   B(xx,py,zz,.096,1.24,1.15,c.wood);B(xx+f*.066,py,zz,.064,.98,.91,c.glass);
   B(xx+f*.107,py,zz,.038,.98,.061,c.edge);B(xx+f*.11,py+.05,zz,.042,.055,.90,c.edge);B(xx+f*.13,py-.56,zz,.26,.15,1.26,c.edge);
   B(xx-f*.014,y+h-.39,z+ss*d*.46,.37,.58,.15,c.wood,ss*.41);
  }
 }
}
function tint(col,t){return new T.Color(col).multiplyScalar(t).getHex()}
function walkway(x,y,z,w,d){B(x,y-.17,z,w,.34,d,c.wood);box(x,y-.17,z,w,.34,d);for(let j=-d/2+.18;j<d/2;j+=.36)B(x,y+.013,z+j,w,.028,.31,0xa17e59);}
function steps(x,y,z,width,run,rise,n){for(let j=0;j<n;j++){let h=(j+1)*rise/n;B(x,y+h/2,z+j*run/n,width,h,run/n,c.stone);box(x,y+h/2,z+j*run/n,width,h,run/n);B(x,y+h,z+j*run/n,width,.08,run/n+.016,c.edge);}}
function gantry(x,y,z,width=8,height=8,kind='relay'){
 for(const d of [-1,1]){const xx=x+d*width/2;B(xx,y+height/2,z,.34,height,.39,c.dark);B(xx,y+.23,z,.78,.46,.75,c.stone);box(xx,y+height/2,z,.34,height,.39);beam(V(xx,y+height-1.95,z),V(xx-d*1.7,y+height,z),.23,c.wood);attach(xx,y+height-.20,z,null,kind,kind);}
 B(x,y+height,z,width+.82,.38,.51,c.wood);for(let j=-width/2;j<=width/2;j+=1.1)B(x+j,y+height+.25,z,.37,.12,.68,c.edge);
}
function fountain(x,z){part('cyl',c.stone,x,.26,z,2.6,.52,2.6);part('cyl',c.sea,x,.535,z,2.34,.025,2.34);part('cyl',c.edge,x,.62,z,.42,1.25,.42);part('cyl',c.edge,x,1.19,z,.91,.17,.91);part('ball',c.gold,x,1.48,z,.24,.41,.24);const p=group(x,1.29,z);p.userData.dynamicObjects=true;for(let i=0;i<18;i++)part('ball',0x9bd2c0,0,0,0,.055,.13,.055,0,0,0,p);animated.push(t=>p.children.forEach((m,j)=>{const f=((t*.7+j/18)%1),a=j*2.39996;m.position.set(Math.cos(a)*f*1.8,Math.sin(f*Math.PI)*1.45-f*.7,Math.sin(a)*f*1.8)}));}
function banner(x,y,z,side=1,col=c.red){const p=group(x,y,z);p.userData.dynamicObjects=true;B(0,.04,0,1.04,.065,.08,c.wood,0,0,0,p);for(let j=0;j<6;j++)B((j-2.5)*.14,-.53-.09*(1-Math.abs(j-2.5)/2.5),0,.147,1.12,.044,col,0,0,0,p);animated.push(t=>{for(let j=1;j<7;j++){p.children[j].position.z=.15*Math.sin(t*3+j*.64+side);p.children[j].rotation.y=.2*Math.sin(t*3+j*.64+side)}});}
function landmarkPins(x,z,w,h){for(const d of [-1,1])attach(x+d*w,h,z);}

island('CLOCKTOWER SQUARE',0,0,0,24,23,'01');I.spawn=V(0,1.05,-13);path(0,-4,7,30);gantry(0,0,0,7.6,7.3,'launch gantry');fountain(-9,2);
house(-13,-7,6.6,5.3,4.4,0,0,'AIR POST');house(11,-11,7,6.2,4.7,1,0,'SUPPLIES');house(13,4,7.1,6,5.1,3,0,'BELL WARD');tree(-16,7,1.1);tree(10,-16,.9);tree(-8,-14,.82);tree(16,-3,1);banner(-4.7,5.45,0,-1);banner(4.7,5.45,0,1,0x69877d);
{
const z=11;for(const s of [-1,1]){let x=s*3.2;B(x,4,z,2.8,8,6.8,c.brick);box(x,4,z,2.8,8,6.8);for(let j=.6;j<8;j+=.51)B(x,j,z+3.45,2.92,.10,.13,j%2>.6?c.stone:c.edge);}
B(0,13.7,z,9.2,12,7,c.stone);box(0,13.7,z,9.2,12,7);for(const y of [7.65,8.32,12.1,15.1,19.7,20.12])B(0,y,z,9.55,.23,7.48,c.edge);
for(let j=0;j<11;j++){const a=j*Math.PI/10;B(Math.cos(a)*2.48,3.95+Math.sin(a)*2.52,z-3.48,.72,.52,.37,c.edge,0,0,a-Math.PI/2);B(Math.cos(a)*2.48,3.95+Math.sin(a)*2.52,z+3.49,.72,.52,.37,c.edge,0,0,a-Math.PI/2);}
for(const x of [-3.77,3.77])for(const zz of [z-3.59,z+3.57])B(x,13.9,zz,.67,10.74,.39,c.edge);
for(let k=0;k<4;k++){let a=k*Math.PI/2,px=Math.sin(a)*4.7,pz=z+Math.cos(a)*3.63,p=group(px,16.5,pz);p.rotation.y=a;part('cyl',c.wood,0,0,.041,2.09,.28,2.09,Math.PI/2,0,0,p);part('cyl',0xf4deb0,0,0,.203,1.86,.045,1.86,Math.PI/2,0,0,p);for(let j=0;j<12;j++){const aa=j*TAU/12;B(Math.sin(aa)*1.58,Math.cos(aa)*1.58,.244,j%3===0?.14:.075,j%3===0?.29:.17,.045,c.dark,0,0,-aa,p);}
let h=group(0,0,.29,p),m=group(0,0,.34,p);B(0,.51,0,.16,1.2,.044,c.dark,0,0,0,h);B(0,.70,0,.095,1.60,.042,c.red,0,0,0,m);part('ball',c.gold,0,0,.39,.14,.14,.08,0,0,0,p);animated.push(t=>{m.rotation.z=-.33-t*.045;h.rotation.z=1.22-t*.00375});}
part('cone',c.sea,0,22.2,z,6.2,4.3,5.0,0,Math.PI/4);part('cyl',c.gold,0,24.76,z,.12,1.9,.12);part('ball',c.gold,0,25.66,z,.37,.43,.37);
for(const s of [-1,1]){attach(s*4.9,19.45,z-3.83);attach(s*4.9,19.45,z+3.83);}attach(0,25.65,z);
sign('BELL WARD',0,9.37,z+3.85,4.2);
}
I.core=V(-8,2.1,-2);I.drop=V(6,1.3,-1);rings.push({p:V(0,3.25,11),a:Math.PI,name:'BELL THREAD',radius:2.15});
island('NORTH MILL',-39,4,30,19,17,'02');I.spawn=V(-37,5,25);path(3,-4,4.8,14);house(8,-4,7,5,4,3,0,'GRAIN');house(-8,3,5.3,4.3,3,0);tree(-9,-8,.92);tree(11,6,.98);
{
const x=-1,z=5;part('cyl',c.stone,x,4.1,z,3.66,8.2,3.57);for(let j=.40;j<8.1;j+=.57){part('circ',j%2>.4?0xba9770:c.edge,x,j,z,3.70,.071,3.61);for(let k=0;k<12;k++){const a=(k+j*.5)*TAU/12;B(x+3.69*Math.sin(a),j+.27,z+3.6*Math.cos(a),.047,.48,.11,0xaf8d68,0,a);}}
part('cone',c.red,x,10.07,z,4.43,3.96,4.32);box(x,4.2,z,6.8,8.4,6.6);windowF(x,4.62,z+3.60,1.18,1.1,false);
const wheel=group(x,8.9,z-4.19);part('cyl',c.wood,0,0,0,.58,1.12,.58,Math.PI/2,0,0,wheel);part('cyl',c.gold,0,0,-.48,.72,.14,.72,Math.PI/2,0,0,wheel);
for(let k=0;k<4;k++){let o=group(0,0,-.36,wheel);o.rotation.z=k*Math.PI/2;B(0,4.44,0,.29,8.9,.24,c.wood,0,0,0,o);B(.99,5.6,.1,1.73,5.55,.095,0xefdbad,0,0,0,o);B(1.86,5.6,.15,.09,5.6,.21,c.wood,0,0,0,o);beam(V(0,2.88,.19),V(1.86,8.37,.19),.08,c.wood,o);for(let j=3;j<8.45;j+=.51)B(.92,j,.18,1.87,.061,.09,c.wood,0,0,0,o);attach(0,8.76,-.30,o,'Mill sail');}
animated.push(t=>wheel.rotation.z=t*.37);attach(x,11.8,z);
for(const x of [-9,7]){part('cyl',c.wood,x,2.0,10,1.55,4,1.55);part('cone',c.sea,x,4.55,10,1.86,1.5,1.86);for(let y=.55;y<4;y+=.83)part('circ',c.edge,x,y,10,1.6,.11,1.6);attach(x,5,10);}
for(let j=0;j<58;j++){const x=-11+(j%10)*.68,z=-8-Math.floor(j/10)*.51;for(let s=0;s<3;s++){const xx=x+rand()*.28;part('low',0xccad63,xx,.3,z,.027,.6,.03,0,0,.10);part('ball',c.gold,xx-.04,.65,z,.08,.17,.063,0,0,.22)}}
}
gantry(5,0,-9,7,6.2);fence(-12,-5,8,0);I.core=V(-32,2+I.y,20);I.drop=V(-34,5.3,34);rings.push({p:V(-36,9.2,33),a:.3,name:'MILL CUT',radius:2.35});
island('HIGHLINE DEPOT',37,2,32,15,24,'03');I.spawn=V(36,3,26);house(-6,-4,6,9,5,3,0,'HIGHLINE');path(1,-4,3,31);walkway(-2,.36,7,4,13);fence(-3,-15,7,0);tree(8,-9,1);
{
for(let z=-22;z<24;z+=.68){B(4,.09,z,3.32,.17,.27,c.wood);if(z>18){B(2.67,-.85,z,1.02,1.26,.21,c.wood,0,0,.4);B(5.31,-.85,z,1.02,1.22,.21,c.wood,0,0,-.4);}}
for(const x of [2.91,5.1])B(x,.199,.75,.092,.11,46.5,c.dark);
const x=4,z=-1;B(x,.98,z,2.39,.58,8.1,c.red);box(x,2.0,z,2.26,3.7,8);part('cyl',c.dark,x,2.05,z+1.05,.93,5.89,.93,Math.PI/2);part('cyl',c.gold,x,2.05,z+3.96,.87,.13,.87,Math.PI/2);for(let j=-1;j<4;j++)part('cyl',c.wood,x,2.05,z+j,.97,.12,.97,Math.PI/2);
part('cyl',c.dark,x,3.25,z+2.49,.28,.99,.28);part('cyl',c.gold,x,3.74,z+2.49,.35,.19,.35);B(x,2.44,z-2.7,2.47,2.38,2.6,c.sea);B(x,3.76,z-2.7,2.74,.23,2.85,c.dark);windowF(x,2.8,z-1.39,1.72,.77,false);
for(const s of [-1,1]){for(let j=-2.6;j<3.41;j+=1.46){part('cyl',c.dark,x+s*1.17,.68,z+j,.55,.23,.55,0,0,Math.PI/2);part('cyl',c.red,x+s*1.30,.68,z+j,.36,.085,.36,0,0,Math.PI/2);}B(x+s*1.36,.65,z,.09,.12,5.65,c.gold,0,0,.041);}
for(const z of [-11,7,12]){B(4,1.29,z,2.55,2.17,3.88,0xb78659);box(4,1.29,z,2.55,2.17,3.88);for(const d of [-1,1])for(let j=-1.8;j<=1.81;j+=.45)B(4+d*1.3,1.29,z+j,.09,2.13,.065,c.wood);}
for(let z=-17;z<19;z+=7){B(7.6,2.6,z,.22,5.2,.22,c.wood);B(7.6,4.9,z,2.25,.15,.13,c.wood);for(const s of [-1,0,1])part('cyl',c.edge,7.6+s*.85,5.03,z,.11,.19,.11);attach(7.6,5.2,z);if(z<11)for(let s=-1;s<=1;s++)beam(V(7.6+s*.85,5.16,z),V(7.6+s*.85,5.16,z+7),.029,c.dark);}
for(const s of [-1,1])for(const d of [-1,1])B(-6+s*1.04,2.5,12+d*1.04,.22,5,.22,c.wood);
part('cyl',c.sea,-6,6.0,12,1.89,2.8,1.89);part('cone',c.dark,-6,7.64,12,2.09,1.21,2.09);for(const y of [4.79,5.6,6.9])part('circ',c.edge,-6,y,12,1.95,.10,1.95);attach(-6,8.3,12);attach(-6,6.4,-7);
}
gantry(-3,0,-13,8,7);I.core=V(36,4,33);I.drop=V(39,3.3,48);rings.push({p:V(36,5.6,48),a:0,name:'HIGHLINE SKIM',radius:2.4});

island('COPPER WORKS',-40,7,75,20,17,'04');I.spawn=V(-35,8,64);path(5,-5,5.4,20);house(-7,-2,10,10,6.8,1,0,'COPPER WORKS');house(9,6,6,6,4.5,2,0,'BOILER');tree(9,-10,.82);
{
for(const x of [-10,-4]){part('cyl',c.brick,x,8.95,1,1.21,5.85,1.21);for(let y=6.2;y<12.34;y+=.40)part('cyl',c.stone,x,y,1,1.25,.09,1.25);part('cyl',c.dark,x,12.13,1,1.37,.43,1.37);attach(x,12.47,1);}
walkway(9,4.8,-3,3.3,8.3);fence(7.6,-7,8,0,4.8);fence(10.4,-7,8,0,4.8);steps(9,0,-12,2.3,7,4.8,13);
for(let z=-7;z<1;z+=3)B(9,2.3,z,.35,4.6,.36,c.dark);
function pipe(a,b,r){const d=b.clone().sub(a),m=a.clone().addScaledVector(d,.5),e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize()));part('cyl',c.sea,m.x,m.y,m.z,r,d.length(),r,e.x,e.y,e.z);part('ball',c.sea,a.x,a.y,a.z,r,r,r);}
for(const x of [-13,-11.8,-10.6]){pipe(V(x,.2,5),V(x,4.4,5),.25);pipe(V(x,4.4,5),V(x,4.4,2),.25);}
const px=1,pz=4;for(let y=0;y<=18;y+=2){for(const a of [-1,1])for(const b of [-1,1]){if(y<18)B(px+a*.77,y+1,pz+b*.77,.13,2.05,.13,c.dark);B(px,y,pz+b*.77,1.67,.12,.13,c.gold);B(px+a*.77,y,pz,.13,.12,1.67,c.gold);}if(y<18)for(const a of [-1,1]){beam(V(px-.77,y,pz+a*.77),V(px+.77,y+2,pz+a*.77),.095,c.wood);beam(V(px+a*.77,y,pz-.77),V(px+a*.77,y+2,pz+.77),.095,c.wood);}}
box(px,8.8,pz,1.62,17.8,1.62);B(px,18,pz,2.13,.32,2.13,c.dark);
const g=group(px,18.1,pz);for(const r of [-.48,.48]){beam(V(-3,0,r),V(12.5,0,r),.17,c.wood,g);beam(V(-3,0,r),V(0,2,r),.15,c.gold,g);beam(V(0,2,r),V(12.5,0,r),.14,c.gold,g);for(let j=0;j<12;j++){let x=-2+j*1.25;beam(V(x,0,r),V(x+1.03,x<0?1.8:2*(1-(x+1.03)/12.5),r),.082,c.dark,g);}}
B(-2.25,-.39,0,1.51,.74,1.23,c.stone,0,0,0,g);beam(V(10.8,0,0),V(10.8,-5.4,0),.065,c.dark,g);B(10.8,-5.45,0,1.06,.23,.74,c.gold,0,0,0,g);attach(12.47,.14,0,g,'Crane jib');attach(10.8,-5.33,0,g,'Crane hook');attach(px,18.15,pz);animated.push(t=>g.rotation.y=.45+.52*Math.sin(.19*t));
}
gantry(5,0,-9,8,7.4);I.core=V(-35,9,72);I.drop=V(-34,8.3,80);rings.push({p:V(-33,12.8,67),a:0,name:'COPPER NEEDLE',radius:2.25});

island('JUNIPER VILLAGE',40,5,-16,19,18,'05');I.spawn=V(36,6,-19);path(0,-2,4.3,20);house(-6,-7,5.2,4.2,4.5,2,0,'TEA');house(6,-8,5.2,5,4.8,0,0,'LODGING');house(9,1,5.3,4.3,4.1,1,0);
B(-7,.66,6,12,1.32,9.8,c.stone);box(-7,.66,6,12,1.32,9.8);steps(-3,0,-3,2.7,4.8,1.32,8);house(-7,7,6.1,4.4,3.6,3,1.32,'JUNIPER');house(6,8,5.1,4.1,4,2,0);
tree(-11,2,1.05,1.32);tree(11,-8,.92);tree(-10,-8,.88);tree(1,10,1.04);fence(-12,2,8,0,1.32);fence(12,3,6,0);
for(let j=0;j<7;j++){const x=-4+j*.74;beam(V(x,5.2+Math.cos(j*.44)*.25,2),V(x+.74,5.2+Math.cos((j+1)*.44)*.25,2),.034,c.wood);banner(x,5.15+Math.cos(j*.44)*.25,2,j,j%2?0xd7b495:0x738d83);}
gantry(-5,0,-10,8,6.9);landmarkPins(3,7,5,8);I.core=V(39,7,-20);I.drop=V(42,6.3,-11);rings.push({p:V(41,9,-13),a:0,name:'JUNIPER LANE',radius:2.2});

island('THE BROKEN AQUEDUCT',12,8,72,23,16,'06');I.spawn=V(12,9,64);tree(14,-1,1.07);tree(-12,-7,.88);path(3,-3,7,18);
for(const x of [-14,-7,0,7,14]){B(x,4.55,3,1.74,9.1,3.4,c.stone);box(x,4.55,3,1.74,9.1,3.4);for(let h=.33;h<8.8;h+=.57){B(x,h,3,1.8,.086,3.48,c.edge);B(x+(.22*Math.sin(h*5)),h+.27,4.75,.052,.45,.072,c.wood);}for(const h of [.35,3.84,8.93])B(x,h,3,2.10,.20,3.78,c.edge);}
for(const x of [-10.5,-3.5,3.5,10.5]){
 for(let j=0;j<11;j++){const a=j*Math.PI/10;B(x+Math.cos(a)*2.66,4.28+Math.sin(a)*2.86,3,.69,.83,3.47,j%2?c.edge:c.stone,0,0,a-Math.PI/2);}
 if(x!==3.5){B(x,8.60,3,6.94,1.06,3.44,c.stone);box(x,8.6,3,6.94,1.06,3.44);B(x,9.2,3,6.96,.17,3.87,c.edge);B(x,9.48,4.61,6.96,.52,.28,c.stone);B(x,9.48,1.39,6.96,.52,.28,c.stone);}
 attach(x-2.35,9.8,1.2);attach(x+2.3,9.8,4.8);rings.push({p:V(I.x+x,I.y+3.28,I.z+3),a:0,name:'AQUEDUCT THREAD',radius:2.17});
}
for(let j=0;j<7;j++)B(3.6+rand()*3-1.5,1+rand()*3,5+rand()*4,.4,.32,.42,c.stone,.31,j*.51,.58);
gantry(-5,0,-9,7,7.25);I.core=V(9,10,71);I.drop=V(18,9.3,68);

island('APHELION OBSERVATORY',-12,21,109,16,14,'07');I.spawn=V(-9,22,102);path(2,-4,4.8,13);house(7,-1,5,4,3.4,2,0,'APHELION');tree(-9,-5,.81);
{
const x=-3,z=3;part('circ',c.plaster,x,2.64,z,5.21,5.28,5.21);part('circ',c.stone,x,.32,z,5.34,.64,5.34);part('circ',c.edge,x,5.28,z,5.39,.38,5.39);part('top',c.sea,x,5.53,z,5.12,4.59,5.12);box(x,2.65,z,9.56,5.3,9.56);
for(let j=0;j<12;j++){const a=j*TAU/12,d=V(Math.sin(a),0,Math.cos(a));B(x+d.x*5.10,2.85,z+d.z*5.10,.5,4.18,.52,c.edge,0,a);const r=group(x,5.54,z);r.rotation.y=a;for(let k=0;k<10;k++){const a0=k*Math.PI/20,a1=(k+1)*Math.PI/20;beam(V(0,Math.sin(a0)*4.65,Math.cos(a0)*5.14),V(0,Math.sin(a1)*4.65,Math.cos(a1)*5.14),.09,0xa3b193,r);}}
const t=group(x,8.98,z),tube=group(0,0,0,t);tube.rotation.x=-.68;part('cyl',c.dark,0,0,1,.56,6.32,.56,Math.PI/2,0,0,tube);part('cyl',c.gold,0,0,4,.74,1.06,.74,Math.PI/2,0,0,tube);part('cyl',0x7eb7b2,0,0,4.58,.61,.05,.61,Math.PI/2,0,0,tube);part('cyl',c.gold,0,0,-1.85,.59,.53,.59,Math.PI/2,0,0,tube);
attach(0,0,4.71,tube,'Telescope');animated.push(ti=>t.rotation.y=.40+.67*Math.sin(ti*.2));attach(-6,8.92,4);attach(1,8.92,4);
}
gantry(1,0,-8,7.5,8.1);I.core=V(-6,23,104);I.drop=V(-12,22.3,99);rings.push({p:V(-12,26.4,100.5),a:0,name:'APHELION RISE',radius:2.4});

const material=new T.MeshStandardMaterial({roughness:1,side:T.DoubleSide});
for(const i of islands)for(const [g,data] of i.batch){
 const im=new T.InstancedMesh(g,material,data.length);data.forEach(([m,c],j)=>{im.setMatrixAt(j,m);im.setColorAt(j,c)});im.receiveShadow=true;im.castShadow=g!==G.ball&&g!==G.low&&g!==G.circ;im.computeBoundingSphere();scene.add(im);
}
I={x:0,y:0,z:0,batch:new Map()};
const clouds=new T.InstancedMesh(G.ball,new T.MeshBasicMaterial({color:0xe7e2be}),84);
for(let k=0;k<84;k++){const a=k*2.39996,d=35+Math.sqrt(rand())*183;const x=Math.cos(a)*d,z=Math.sin(a)*d+28,y=-23-rand()*26,s=4.5+rand()*12;dummy.position.set(x,y,z);dummy.rotation.set(0,rand()*Math.PI,0);dummy.scale.set(s,.84+rand()*2.75,s*(.41+rand()*.33));dummy.updateMatrix();clouds.setMatrixAt(k,dummy.matrix);}scene.add(clouds);bg.push([clouds,0,0,0]);
const batchMat=new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide});
const pt=new T.Vector3(),normal=new T.Vector3(),nm=new T.Matrix3();
for(const root of mergeParents){
 const parts=root.children.filter(o=>o.isMesh);if(parts.length<3)continue;
 const positions=[],normals=[],colors=[];
 for(const m of parts){m.updateMatrix();nm.getNormalMatrix(m.matrix);const g=m.geometry,pp=g.attributes.position,nn=g.attributes.normal,ii=g.index,co=m.material.color;
 for(let k=0;k<(ii?ii.count:pp.count);k++){const j=ii?ii.getX(k):k;pt.fromBufferAttribute(pp,j).applyMatrix4(m.matrix);normal.fromBufferAttribute(nn,j).applyNormalMatrix(nm);positions.push(pt.x,pt.y,pt.z);normals.push(normal.x,normal.y,normal.z);colors.push(co.r,co.g,co.b);}root.remove(m);m.material.dispose();}
 const g=new T.BufferGeometry();for(const [key,data] of [['position',positions],['normal',normals],['color',colors]])g.setAttribute(key,new T.Float32BufferAttribute(data,3));g.computeBoundingSphere();const m=new T.Mesh(g,batchMat);m.castShadow=true;root.add(m);
}
const point=new T.Vector3();
function update(t){animated.forEach(f=>f(t));for(const a of anchors)if(a.parent){point.copy(a.local);a.parent.localToWorld(point);a.p.copy(point);}}
function floorAt(x,z,ceiling=Infinity){
 let h=-Infinity;
 for(const i of islands){if(i.y<=h||i.y>ceiling)continue;const xx=(x-i.x)/i.rx,zz=(z-i.z)/i.rz;
  if(xx*xx+zz*zz<1.13&&Contact.polygon(xx,zz,i.edges))h=i.y;}
 return h;
}
return {V,G,c,islands,solid,slopes,anchors,rings,bg,update,floorAt};
}
