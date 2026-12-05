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
 id:"ricochet",title:"RICOCHET",tagline:"THE SKY IS YOUR PINBALL TABLE.",controls:["WASD + MOUSE / steer & look","LMB / grapple around carnival towers","E / launch from the round springs","F / air flip once per flight; side bumpers add combo points","R / return to last round spring"],sky:0xffd7bb,land:0x92aa79,grapple:true,emergency:false,playerColor:0xbe6a65,actionHint:"E / spring   F / flip",spawn:[0,1,-11],
 build(C){
  const {T,V,scene}=C,d=C.data;
  const mint=0x50a899,pink=0xde796e,red=0xb9534b,cream=0xf4dfb1,ink=0x43575a,blue=0x779fa9,gold=0xf2be73,violet=0x917997;
  const low=new T.CylinderGeometry(1,1,1,14),cyl=new T.CylinderGeometry(1,1,1,26),torus=new T.TorusGeometry(1,.093,7,30),orb=new T.IcosahedronGeometry(1,1),cone=new T.ConeGeometry(1,1,14);
  const P=(g,k,o,x,y,z,a=1,b=a,c=a,glow=0)=>{const o2=C.mesh(g,k,o,x,y,z);o2.scale.set(a,b,c);if(glow)o2.material=new T.MeshStandardMaterial({color:o,emissive:o,emissiveIntensity:glow,roughness:.7});return o2};
  function bar(g,ax,ay,az,bx,by,bz,r,k){const a=V(ax,ay,az),v=V(bx,by,bz).sub(a),m=C.box(g,a.addScaledVector(v,.5).toArray(),[r,v.length(),r],k);m.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return m;}
  function booth(g,x,z,color){C.house(g,x,z,4.9,3.7,2.95,cream,color);for(let j=0;j<8;j++){const m=C.box(g,[x+(j-3.5)*.64,2.39,z-2.10],[.64,.09,1.10],j%2?color:cream);m.rotation.x=-.14;}C.box(g,[x,1.74,z-1.88],[3.3,1.14,.075],ink);C.box(g,[x,1.22,z-2],[3.6,.15,.36],cream);C.anchor(V(x,4,z-1.9),"Ticket booth",g);}
  function light(g,x,z,h,color){P(g,low,ink,x,h*.5,z,.085,h,.085);P(g,orb,color,x,h+.06,z,.24,.30,.24,.27);P(g,low,ink,x,h+.32,z,.26,.14,.26);}
  function flag(g,x,y,z,color){P(g,low,ink,x,y-.72,z,.049,1.46,.049);const a=P(g,orb,color,x+.37,y-.11,z,.6,.32,.10);a.rotation.z=-.21;return a;}
  d.springs=[];d.flags=[];d.gates=[];d.bits=[];d.spinners=[];
  const s=[
   {x:0,y:0,z:0,rx:18,rz:17,name:"TICKET TERRACE",col:mint},
   {x:-7,y:2.3,z:37,rx:18,rz:16,name:"FERRIS FIELD",col:pink},
   {x:7,y:4.2,z:75,rx:20,rz:18,name:"THE WHIRL",col:blue},
   {x:1,y:6.15,z:113,rx:17,rz:16,name:"PRIZE PROMENADE",col:gold}
  ];
  for(let k=0;k<s.length;k++){
   const i=s[k],g=C.island({x:i.x,y:i.y,z:i.z,rx:i.rx,rz:i.rz,theme:{grass:0xa7b37b,stone:0xcda789}});i.g=g;i.p=V(i.x,i.y+1,i.z+2);
   C.box(g,[0,.06,-3],[7.9,.12,21.7],0xe4c99c);
   for(let j=-6;j<=6;j++){for(const u of [-1,1])C.box(g,[u*3.46,.135,j*1.53-2],[.61,.061,1.44],j%3===0?i.col:cream);}
   booth(g,-10,-4,i.col);booth(g,10,3,k%2?mint:pink);
   for(const x of [-5.7,5.7])for(const z of [-10,1,11])light(g,x,z,3.12,cream);
   for(const x of [-9,9]){d.flags.push(flag(g,x,5,-5,i.col));d.flags.push(flag(g,x,5,7,i.col));}
   for(const s of [-1,1]){for(let j=0;j<5;j++)C.box(g,[s*(4.98+(j%2)*.15),.42,-9+j*4.05],[.17,.87,.17],ink);
    for(const h of [.3,.74])C.box(g,[s*5.06,h,-.89],[.12,.13,16.4],i.col);
    C.anchor(V(s*6.2,7.8,5.8),"Pennant tower",g);
    bar(g,s*6.2,.05,5.8,s*6.2,7.7,5.8,.26,ink);
    P(g,cyl,i.col,s*6.2,7.8,5.8,.3,.32,.3,.15);
   }
   // The main pad is a brass trampoline. Side pads are optional score boosters.
   for(const [xx,zz,radius] of [[0,2,2.52],[-8.0,4.9,1.6],[8,-4,1.6]]){
    const at=V(i.x+xx,i.y+1,i.z+zz),group=new T.Group();scene.add(group);group.position.copy(at);group.position.y-=.92;
    P(group,cyl,ink,0,.07,0,radius+.19,.24,radius+.19);
    const saucer=P(group,cyl,i.col,0,.28,0,radius,.30,radius);
    P(group,torus,cream,0,.443,0,radius*.89,radius*.89,.42).rotation.x=-Math.PI/2;
    for(let j=0;j<12;j++){let a=j*Math.PI/6;P(group,orb,j%2===0?cream:gold,Math.cos(a)*(.87*radius),.41,Math.sin(a)*(.87*radius),.14,.10,.14);}
    d.springs.push({group,at,origin:at.clone(),main:xx===0,motor:xx!==0&&k>0&&k<3,i:k,phase:k*1.1+xx*.45,vi:V(),pulse:0,rad:radius,saucer});
   }
   if(k===1){
    const x=-8,z=6,y=8.95;
    for(const dx of [-2.4,2.4])for(const dz of [-1.9,1.9])bar(g,x+dx,0,z+dz,x,9.1,z,.29,navy());
    function navy(){return 0x3b5359;}
    const w=new T.Group();g.add(w);w.position.set(x,y,z+.72);
    for(const dz of [-.46,.46]){P(w,torus,cream,0,0,dz,7.6,7.6,.58);P(w,torus,pink,0,0,dz,7.03,7.03,.48);}
    P(w,cyl,blue,0,0,0,1.18,1.51,1.18).rotation.x=Math.PI/2;
    const seats=[];
    for(let j=0;j<10;j++){const a=j*Math.PI/5,xx=Math.cos(a)*7.15,yy=Math.sin(a)*7.15;bar(w,0,0,0,xx,yy,0,.133,j%2?pink:mint);
     const pod=new T.Group();w.add(pod);pod.position.set(xx,yy,.16);
     C.box(pod,[0,-.44,0],[1.12,.60,.75],j%2?mint:pink);C.box(pod,[0,.15,0],[1.3,.09,.85],cream);
     for(const side of [-1,1]){C.box(pod,[side*.50,-.07,0],[.09,.49,.08],ink);C.box(pod,[side*.50,0,.34],[.09,.18,.09],gold);}
     C.anchor(V(0,.24,0),"Gondola",pod);seats.push(pod);
    }
    d.spinners.push({w,seats,rate:.23});
   }
   if(k===2){
    const x=-8,z=8;
    const w=new T.Group();g.add(w);w.position.set(x,4.95,z);
    P(g,cyl,cream,x,2.5,z,.53,5.05,.53);P(w,cone,mint,0,.93,0,4.9,2.05,4.9);
    for(let j=0;j<8;j++){const a=j*Math.PI/4,xx=3.72*Math.cos(a),zz=3.72*Math.sin(a);bar(w,xx,-4,zz,xx,.63,zz,.10,gold);P(w,orb,j%2===0?pink:violet,xx,-2.57,zz,.56,.72,.54);C.anchor(V(xx,-.65,zz),"Carousel canopy",w);}
    d.spinners.push({w,carousel:true,rate:.37});
   }
  }
  const hoopGeo=new T.TorusGeometry(1,.053,8,36);
  for(let i=0;i<3;i++){
   const a=s[i],b=s[i+1],center=a.p.clone().lerp(b.p,.48);center.y=a.y+7.49;
   const g=new T.Group();scene.add(g);g.position.copy(center);
   const axis=b.p.clone().sub(a.p).setY(0).normalize();g.quaternion.setFromUnitVectors(V(0,0,1),axis);
   P(g,hoopGeo,a.col,0,0,0,4.05,4.05,1,.18);
   const gems=[];for(let k=0;k<12;k++){const a2=k*Math.PI/6;gems.push(P(g,orb,k%2?cream:gold,Math.cos(a2)*4.04,Math.sin(a2)*4.04,0,.19,.19,.19,.36));}
   const edge=P(g,hoopGeo,cream,0,0,.12,4.18,4.18,.48);
   d.gates.push({center,g,gems,normal:axis,scored:false,bonus:b.col});
  }
  const decor=C.island({x:34,y:-6,z:21,rx:11,rz:11,theme:"stone"});booth(decor,0,0,pink);C.tower(decor,3,3,7,1.05,blue);for(const zz of [-4,4])d.flags.push(flag(decor,-5,4,zz,mint));
  d.route=s;batchStatic(C,[...s.map(n=>n.g),decor],d.flags);C.setSpawn(V(0,1,-11));
 },
 start(C){
   const d=C.data;d.stage=0;d.time=0;d.points=0;d.chain=0;d.maxChain=0;d.flight=null;d.best=0;d.flip=true;d.done=false;d.cd=0;d.prev=C.p.clone();d.landingWas=false;C.say("Approach the mint spring. Press E to launch into the first hoop.");
 },
 respawn(C){C.data.flight=null;C.data.chain=0;},
 step(C,dt){
   const d=C.data,{V}=C;if(d.done)return;
   d.time+=dt;d.cd=Math.max(0,d.cd-dt);d.best=Math.max(d.best,C.v.length());
   const age=d.time;
   for(const s of d.springs){
    s.pulse=Math.max(0,s.pulse-dt*3);s.saucer.scale.y=.30-s.pulse*.20;
    if(s.motor){const a=age*1.15+s.phase,prev=s.at.clone();s.at.copy(s.origin).add(V(Math.sin(a)*1.28,.95+.75*Math.sin(a*1.49),Math.cos(a)*1.4));s.vi.copy(s.at).sub(prev).multiplyScalar(1/dt);s.group.position.copy(s.at);s.group.position.y-=.92;s.group.rotation.z=Math.sin(a)*.1;}
   }
   d.flags.forEach((f,i)=>f.rotation.z=-.22+Math.sin(age*4+i*.63)*.24);
   for(const o of d.spinners){if(o.carousel)o.w.rotation.y=age*o.rate;else{const a=age*o.rate;o.w.rotation.z=a;o.seats.forEach(s=>s.rotation.z=-a);}}
   for(let i=0;i<d.gates.length;i++){
    const g=d.gates[i];g.g.visible=!g.scored;
    for(let k=0;k<g.gems.length;k++)g.gems[k].scale.setScalar(.16+.10*(.5+.5*Math.sin(age*5+k*.7)));
   }
   const here=d.route[d.stage],gate=d.gates[d.stage];
   if(d.time>125){d.done=true;C.lose("TIME'S UP",d.points+" points / "+d.stage+" of 3 hoops");return;}
   if(d.stage===3&&C.p.distanceTo(here.p)<4.6&&C.ground){d.done=true;C.win("PERFECT LANDING",d.points+" points / "+d.maxChain+"× best combo / "+Math.round(d.best)+" m/s peak");return;}
   if(C.ground&&d.landingWas===false&&d.flight===null)d.chain=0;
   d.landingWas=C.ground;
   // Main plungers direct the initial bank; steering, grappling and rebound are live immediately.
   const pad=d.springs.find(s=>s.i===d.stage&&s.main);
   if(d.stage<3&&d.cd===0&&C.p.distanceTo(pad.at)<4.1&&C.tap("KeyE")){
     const next=d.route[d.stage+1],a=next.p.clone().sub(pad.at).setY(0).normalize(),range=next.p.clone().sub(pad.at).setY(0).length();
     C.v.copy(a.clone().multiplyScalar(range/1.60));C.v.y=18.55;d.flip=true;d.cd=.67;pad.pulse=1;
     d.flight={life:2.15,stage:d.stage,direction:a,pad:next.p,target:gate.center,resolved:false};
     C.fx(pad.at,here.col,19);C.sound(242,.19);C.say("SPRING BANK");
   }
   if(d.cd===0&&C.v.y<-.5&&!C.ground){
    for(const pad of d.springs){if(pad.main||C.p.distanceTo(pad.at)>pad.rad+1.2)continue;
      d.cd=.66;pad.pulse=1;C.v.y=13.3;C.v.x*=1.13;C.v.z*=1.13;C.v.addScaledVector(pad.vi,.44);d.chain=Math.min(d.chain+1,9);d.maxChain=Math.max(d.maxChain,d.chain);d.points+=150*d.chain;
      C.fx(pad.at,0xf4d080,15);C.sound(410+d.chain*37,.13);C.say("BUMPER ×"+d.chain);break;
    }
   }
   if(!C.ground&&d.flip&&C.tap("KeyF")){
     d.flip=false;C.v.addScaledVector(C.flat(),4.8);C.v.y=Math.max(5,C.v.y+1.8);
     d.points+=30+40*d.chain;C.fx(C.p,0xfbc485,14);C.sound(392,.11);C.say("AIR FLIP");
   }
   if(C.ground&&d.cd===0)d.flip=true;
   if(gate){
     const v=C.p.clone().sub(gate.center),dist=v.length();
     const delta=v.dot(gate.normal),old=d.prev.clone().sub(gate.center).dot(gate.normal);
     if(!gate.scored&&C.v.length()>5&&dist<3.82&&(old*delta<=0||Math.abs(delta)<.55)){
       gate.scored=true;
       d.chain=Math.min(d.chain+1,9);d.maxChain=Math.max(d.maxChain,d.chain);d.points+=d.chain*400;
       C.fx(gate.center,gate.bonus,23);C.sound(515+d.chain*80,.16);C.say("THREAD ×"+d.chain);
       if(d.flight)d.flight.resolved=true;
       d.stage++;
       const next=d.route[d.stage];C.checkpoint(next.p.clone().add(V(0,0,-5)));
     }
   }
   if(d.flight){
     const f=d.flight;f.life-=dt;
     if(f.life<.68&&f.resolved&&!C.ground){const to=f.pad.clone().sub(C.p).setY(0);if(to.length()<10){C.v.x+=dt*to.x*1.7;C.v.z+=dt*to.z*1.7;}}
     if(f.life<0){d.flight=null;if(!f.resolved){d.chain=0;C.say("MISSED THE HOOP / R RETURNS TO THE SPRING");}}
   }
   d.prev.copy(C.p);
   d.qa={hoops:d.stage,flight:!!d.flight,points:d.points,chain:d.chain,time:d.time};
   const at=d.route[d.stage],g=d.gates[d.stage];
   C.target(d.flight&&!d.flight.resolved&&g?g.center:at.p,d.flight&&!d.flight.resolved?"HOOP":d.stage===3?"PRIZE DECK":"SPRING · E");
   C.hud("TICKET SCORE",String(d.points).padStart(4,"0"),Math.ceil(125-d.time)+"S / "+d.stage+" OF 3 HOOPS"+(d.chain?" / ×"+d.chain:""));
 }
});

})();
