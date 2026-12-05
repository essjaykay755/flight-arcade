(()=>{

// Batch stationary, untextured architecture without touching gameplay reference meshes.
function batchStatic(C,parents,skip=[]){
 const T=C.T,P=new T.Vector3(),N=new T.Vector3(),NM=new T.Matrix3(),excluded=new Set([...skip,...C.anchors.map(a=>a.marker)]);
 for(const parent of parents){
  const bins=new Map();
  for(const m of parent.children){
   const g=m.geometry,q=m.material;
   if(!m.isMesh||m.isInstancedMesh||m.isSkinnedMesh||m.children.length||excluded.has(m)||!g?.attributes?.position||!g.attributes.normal||!q?.isMeshStandardMaterial||q.transparent||q.opacity!==1||q.vertexColors||q.map||q.alphaMap||q.normalMap||q.roughnessMap||q.metalnessMap||q.emissiveMap||q.emissive.getHex()!==0)continue;
   const key=[q.side,q.roughness,q.metalness,q.fog,q.flatShading,m.receiveShadow,m.castShadow].join(':');
   if(!bins.has(key))bins.set(key,[]);bins.get(key).push(m);
  }
  for(const meshes of bins.values()){
   if(meshes.length<4)continue;
   const vertices=[],normals=[],colors=[],first=meshes[0],q=first.material;
   for(const m of meshes){
    m.updateMatrix();NM.getNormalMatrix(m.matrix);
    const g=m.geometry,p=g.attributes.position,n=g.attributes.normal,ix=g.index,c=m.material.color;
    for(let i=0,end=ix?ix.count:p.count;i<end;i++){
     const j=ix?ix.getX(i):i;
     P.fromBufferAttribute(p,j).applyMatrix4(m.matrix);
     N.fromBufferAttribute(n,j).applyNormalMatrix(NM);
     vertices.push(P.x,P.y,P.z);normals.push(N.x,N.y,N.z);colors.push(c.r,c.g,c.b);
    }
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
   geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   geo.computeBoundingSphere();
   const mat=new T.MeshStandardMaterial({side:q.side,roughness:q.roughness,metalness:q.metalness,fog:q.fog,flatShading:q.flatShading,vertexColors:true}),mesh=new T.Mesh(geo,mat);
   mesh.castShadow=first.castShadow;mesh.receiveShadow=first.receiveShadow;parent.remove(...meshes);parent.add(mesh);
  }
 }
}

register({
 id:"polarity",title:"POLARITY",tagline:"CHANGE THE SIGN. CHANGE THE ROUTE.",controls:["WASD + MOUSE / move & aim","LMB or F / attract · RMB or Q / repel","E / engage the cross-gap field","R / return to last station"],sky:0xb9d1c6,land:0x9ca584,grapple:false,emergency:false,playerColor:0x4e897b,spawn:[0,1,-12],
 build(C){
 const {T,V,scene}=C,D=C.data;D.nodes=[];D.sparks=[];D.poles=[];D.coils=[];
 const navy=0x394b53,sea=0x5d8b84,cream=0xe3d6aa,gold=0xe9b66b,blue=0x48c2cc,red=0xda7969;
 const cyl=new T.CylinderGeometry(1,1,1,16),ball=new T.IcosahedronGeometry(1,1),torus=new T.TorusGeometry(1,.09,6,28),cone=new T.ConeGeometry(1,1,9);
 function part(g,geo,color,x,y,z,a=1,b=a,c=a,power=0){const m=C.mesh(g,geo,color,x,y,z);m.scale.set(a,b,c);if(power)m.material=new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:power,roughness:.55});return m;}
 function bar(g,a,b,h,col){let p=V(...a),d=V(...b).sub(p),m=C.box(g,p.addScaledVector(d,.5).toArray(),[h,d.length(),h],col);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return m;}
 function coil(g,x,y,z,scale,tone){
   const m=new T.Group();g.add(m);m.position.set(x,y,z);
   part(m,cyl,navy,0,0,0,.55*scale,2.9*scale,.55*scale);
   for(let j=-3;j<=3;j++)part(m,cyl,j%2===0?cream:sea,0,j*.37*scale,0,.91*scale,.16*scale,.91*scale);
   const h=part(m,ball,tone,0,1.49*scale,0,.65*scale,.54*scale,.65*scale,.45);
   part(m,torus,gold,0,1.52*scale,0,.81*scale,.81*scale,.46).rotation.x=-Math.PI/2;
   return {m,h};
 }
 const spec=[
  [0,0,0,17,18,"INDUCTION LAB",1,0x6e8f80],
  [9,4,37,19,18,"INVERTER YARD",-1,0xb28f74],
  [-3,8,78,19,19,"NORTH SWITCHBOARD",1,0x678f8b]
 ];
 const colors=[blue,red,blue];
 for(let i=0;i<spec.length;i++){
  const [x,y,z,rx,rz,name,sign,wall]=spec[i],g=C.island({x,y,z,rx,rz,theme:{grass:0x91aa84,stone:0xb4a78a}});
  C.house(g,-10,-3,7.8,7.2,4.3,wall,navy);
  C.house(g,10,2,7.1,8.0,4.8,i%2?sea:cream,i%2?navy:sea);
  for(const s of [-1,1]){
   C.box(g,[s*4.2,.065,2],[.36,.14,14],navy);
   for(let j=0;j<12;j++)C.box(g,[s*4.2,.15,-5+j*1.18],[.48,.08,.27],j%3===0?gold:cream);
  }
  for(const s of [-1,1]){
    const cx=s*7.7,zz=6.8;
    C.box(g,[cx,.23,zz],[2.35,.46,2.3],cream);
    for(let j=0;j<5;j++){const h=j*2;
      for(const v of [-1,1]){bar(g,[cx-.62,h,zz+v*.62],[cx+.62,h+2,zz+v*.62],.12,sea);
       bar(g,[cx+v*.62,h,zz-.62],[cx+v*.62,h+2,zz+.62],.12,cream);
       bar(g,[cx+v*.62,h,zz-v*.62],[cx+v*.62,h+2,zz-v*.62],.13,navy);}
      C.box(g,[cx,h+.09,zz],[1.40,.16,1.43],sea);
    }
    const p=coil(g,cx,10.15,zz,.73,colors[i]);
    D.coils.push(p);
    C.solid(g,cx,5.3,zz,1.43,10.7,1.45);
    const tp=V(x+cx,y+11.7,z+zz);D.poles.push({p:tp,g:p.h,name:"Pylon"});
   }
  for(let j=0;j<12;j++){const a=-7.7+j*1.4,b=a+1.4;bar(g,[a,11.28-.5*Math.sin(j/12*Math.PI),6.8],[b,11.28-.5*Math.sin((j+1)/12*Math.PI),6.8],.049,navy);}
  const pad=V(x+sign*2.6,y+1,z-2.25),padB=C.ring(pad.clone().add(V(0,-.91,0)),colors[i],1.62);padB.rotation.x=-Math.PI/2;
  C.box(g,[sign*2.6,.065,-2.25],[3.15,.11,3.1],navy);
  const anchorP=V(x+4.75,y+8,z-10.85),c=coil(g,4.75,6.4,-10.85,.96,colors[i]);D.poles.push({p:anchorP,g:c.h,name:"Induction head"});
  C.box(g,[4.75,3.12,-10.85],[.30,6.21,.30],navy);C.solid(g,4.75,3.12,-10.85,.32,6.22,.32);
  const trackZ=3.65,load=new T.Group();scene.add(load);
  const core=part(load,ball,colors[i],0,0,0,.81,.73,.78,.53);
  part(load,torus,cream,0,0,0,.91,.91,.42).rotation.y=.45;
  const slip=part(load,torus,gold,0,0,0,.99,.99,.44);slip.rotation.x=Math.PI/2;
  for(const zz of [trackZ-.76,trackZ+.76]){C.box(g,[0,1.70,zz],[11.4,.102,.14],navy);for(const xx of [-4.67,0,4.67]){C.box(g,[xx,.82,zz],[.13,1.62,.13],navy);C.box(g,[xx,.11,zz],[.89,.17,.35],sea);}}
  const socketX=i===2?-.3:i===1?4.13:0,sock=V(x+socketX,y+2.03,z+trackZ);
  const hoop=C.ring(sock.clone(),gold,1.14);hoop.rotation.y=Math.PI/2;
  const end=V(x+(i===1?-1.94:sign*4.9),y+2.03,z+trackZ);
  const exit=V(x,y+1,z+13.2),r=C.ring(exit.clone().add(V(0,-.88,0)),gold,1.98);r.rotation.x=-Math.PI/2;
  D.nodes.push({x,y,z,name,g,sign,pad,load,core,end,socket:sock,exit,r,anchorP,need:i===2?2:1,beam:null});
  // Side-mounted rectifiers, ceramic fins and insulated conduits.
  for(let j=0;j<4;j++){const xx=5.3+j*.97;part(g,cyl,sea,xx,.94,-2.9,.38,1.82,.38);part(g,cyl,cream,xx,1.90,-2.9,.45,.14,.45);if(j<3)bar(g,[xx,1.9,-2.9],[xx+.96,1.9,-2.9],.08,navy);}
 }
 const out=C.island({x:-33,y:-4,z:21,rx:10,rz:9,theme:"stone"});C.house(out,0,0,5,4,3.7,cream,sea);for(const x of [-3,3])coil(out,x,4,0,1.4,turq());
 function turq(){return 0x66aaa5;}
 const yard=C.island({x:41,y:-2,z:62,rx:12,rz:11,theme:"moss"});C.house(yard,1,-3,5.9,6,4,sea,navy);for(const x of [-3,5]) coil(yard,x,4.4,3,1.4,red);
 const beamGeo=new T.BufferGeometry(),arr=new Float32Array(60);
 beamGeo.setAttribute("position",new T.BufferAttribute(arr,3));
 const bolt=new T.Line(beamGeo,new T.LineBasicMaterial({color:blue,transparent:true,opacity:.92,depthWrite:false}));bolt.frustumCulled=false;bolt.visible=false;scene.add(bolt);D.bolt=bolt;
 batchStatic(C,[...D.nodes.map(n=>n.g),out,yard]);
 C.setSpawn(V(0,1,-12));
 },
 start(C){const d=C.data;d.phase=0;d.time=0;d.flight=null;d.charge=0;d.done=false;d.reversals=0;d.nodes.forEach((n,i)=>{n.progress=0;n.turned=false;n.active=false;n.load.position.copy(n.end);});C.say("Stand on the coil plate. Shift the battery with your field.");},
 respawn(C){C.data.flight=null;},
 step(C,dt){
 const d=C.data,{V}=C;if(d.done)return;d.time+=dt;const t=d.time,n=d.nodes[d.phase];
 const l=C.mouse[0]||C.keys.has("KeyF"),r=C.mouse[1]||C.keys.has("KeyQ"),sign=l&&!r?1:r&&!l?-1:0;
 const at=C.p.distanceTo(n.pad)<3.45&&!d.flight;
 const tool=sign!==0;
 let ray=null,hue=sign===1?0x62d4d9:0xf58976;
 if(!n.active&&at&&tool){
   const expected=n.turned?-1:n.sign;
   ray=n.load.position.clone();
   if(expected===sign){
    const previous=n.progress;n.progress=Math.min(1,n.progress+dt*(n.turned?.86:.64));
    if(n.need===2&&!n.turned&&n.progress>.49){n.turned=true;n.progress=.49;d.reversals++;C.say("HOLD REPEL TO SEAT THE BATTERY");C.sound(370,.13);}
    if(previous===0)C.sound(sign===1?285:190,.13);
   } else if(n.turned&&n.progress>.49)n.progress=Math.max(.49,n.progress-dt*.27);
   else if(!n.turned)n.progress=Math.max(0,n.progress-dt*.18);
   if(n.progress>=1){
     n.active=true;C.fx(n.socket,0xbbe4ab,25);
     C.sound(595,.2);C.say(n.name+" / LIVE");
   }
 }
 const smooth=q=>q*q*(3-2*q);
 n.load.position.copy(n.end).lerp(n.socket,smooth(n.progress));
 for(const s of d.nodes){s.load.rotation.y+=dt*(s.active?.22:1.05);s.r.scale.setScalar(s.active?1+.13*Math.sin(t*4):.88);}
 for(const p of d.coils)p.h.rotation.y=t*.5;
 if(!at&&tool&&!d.flight){
   const aim=C.dir(),choices=d.poles.map(k=>{const v=k.p.clone().sub(C.p),length=v.length();return {k,length,a:v.normalize().dot(aim)};}).filter(q=>q.length<38&&q.length>2.5&&q.a>.75).sort((a,b)=>b.a-a.a);
   if(choices.length){
      const pole=choices[0].k,delta=pole.p.clone().sub(C.p),length=delta.length();ray=pole.p.clone();
      let force=Math.min(34,8+length*1.29)*sign;
      C.v.addScaledVector(delta.normalize(),dt*force);
      if(!C.ground&&sign===1)C.v.y+=dt*4;
      if(C.ground&&sign===1&&delta.y>.32)C.v.y+=dt*6;
      if((C.click[0]||C.click[1]||C.tap("KeyF")||C.tap("KeyQ")))C.sound(sign===1?310:190,.12);
   }
 }
 if(n.active&&d.phase===2&&C.p.distanceTo(n.exit)<4.45){d.done=true;C.win("THE FIELD IS LIVE","Three substations synchronized / "+Math.round(t)+" s / "+d.reversals+" planned reversal");return;}
 if(n.active&&d.phase<2&&C.p.distanceTo(n.exit)<5.0&&C.tap("KeyE")&&!d.flight){
  const next=d.nodes[d.phase+1],land=V(next.x,next.y+1,next.z-9),a=land.clone().sub(C.p);a.y=0;
  d.flight={life:1.6,target:land,from:n,anchor:next.anchorP,next,v:a.clone().normalize().multiplyScalar(16.3)};
  C.v.copy(d.flight.v);C.v.y=13.8;C.fx(n.exit,0xabebe2,16);C.sound(241,.14);C.say("FIELD TRANSFER / HOLD ATTRACT TO ARC HIGHER");
 }
 if(d.flight){
   const jump=d.flight;jump.life-=dt;
   const delta=jump.target.clone().sub(C.p),xz=delta.clone().setY(0),h=xz.length();
   const cap=h<6?Math.min(16,h*2.5):17.8;
   if(h>.05){const guide=xz.normalize().multiplyScalar(cap),correction=guide.sub(C.v.clone().setY(0));C.v.addScaledVector(correction,dt*3.4);}
   if(jump.life>.31)C.v.y+=dt*(l?9:5);
   ray=jump.anchor;hue=l?0x8ff4ef:0x67b9c6;
   
   if(C.ground&&h<11&&C.p.y>=jump.next.y+.8&&jump.life<.93){
    d.phase++;C.checkpoint(jump.target,0);d.flight=null;C.say(jump.next.name);
   }else if(jump.life<-1.05){d.flight=null;}
 }
 if(ray){
  const bolt=d.bolt,arr=bolt.geometry.attributes.position;
  for(let i=0;i<arr.count;i++){
   const s=i/(arr.count-1),p=C.p.clone().add(V(0,.34,0)).lerp(ray,s),b=Math.sin(Math.PI*s)*.31;
   p.x+=b*Math.sin(t*44+i*7.9);p.y+=b*Math.cos(t*42+i*5.2);
   arr.setXYZ(i,p.x,p.y,p.z);
  }
  arr.needsUpdate=true;bolt.material.color.setHex(hue);bolt.visible=true;
 }else d.bolt.visible=false;
 d.qa={station:d.phase,flight:!!d.flight,grid:d.nodes.filter(z=>z.active).length,progress:d.nodes[d.phase].progress,reverse:d.nodes[d.phase].turned};
 if(d.flight){C.target(d.flight.anchor,"NEXT COIL");C.hud("GRID",d.nodes.filter(z=>z.active).length+" / 3","Airborne / hold attract for a higher arc");}
 else {const s=d.nodes[d.phase];C.target(s.active?s.exit:s.pad,s.active?(d.phase===2?"FINAL TERMINAL":"TRANSFER · E"):"FIELD PLATE");
   const clue=s.turned||s.sign<0?"REPEL":"ATTRACT";
   C.hud("GRID",d.nodes.filter(z=>z.active).length+" / 3",s.active?(d.phase===2?"Reach the final terminal":"Reach transfer plate and press E"):(at?"Hold "+clue+" / "+Math.round(s.progress*100)+"%":"Find the plate / "+clue));
 }
 }
});

})();
