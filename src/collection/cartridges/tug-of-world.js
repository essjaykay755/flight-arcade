register({
 emergency:false,dynamic:true,menuFocus:[1,3,21],menuDistance:69,playerColor:0xb86f55,id:'tug-of-world',title:'TUG OF WORLD',tagline:'Rebuild the map one cable at a time.',sky:0xd1dcc9,land:0xd5b685,
 controls:'Hold a mouse button to grab a ring. Hold E to haul while on the Dockyard plate. Once the bridge locks, cross and stand on the district seal. R returns to the dockyard.',
 build(C){
  const {T,V}=C,d=C.data;
  const batchBoxes=(root)=>{
   const nodes=[];root.traverse(o=>{if(o.isGroup||o.isScene)nodes.push(o);});
   for(const node of nodes){const rows=node.children.filter(m=>m.isMesh&&!m.isInstancedMesh&&m.geometry.type==='BoxGeometry'&&m.material.isMeshStandardMaterial&&!m.material.map&&!m.material.transparent);if(rows.length<5)continue;
    const p=rows[0],m=new T.InstancedMesh(p.geometry,new T.MeshStandardMaterial({color:0xffffff,roughness:.85}),rows.length);
    m.castShadow=true;m.receiveShadow=true;
    rows.forEach((a,i)=>{a.updateMatrix();m.setMatrixAt(i,a.matrix);m.setColorAt(i,a.material.color);node.remove(a);});
    m.computeBoundingSphere();node.add(m);
   }
  };
  const copper=0xaa5e43,cream=0xead0a2,brass=0xc69654,teal=0x426d62,pine=0x59605a,dark=0x3d4949;
  const part=(g,k,col,x,y,z)=>C.mesh(g,k,col,x,y,z);
  const post=(g,x,z,color=pine)=>{C.box(g,[x,.65,z],[.23,1.3,.23],color);C.box(g,[x,1.35,z],[.36,.16,.36],cream)};
  const disc=(g,x,y,z,color,r)=>part(g,new T.CylinderGeometry(r,r,.15,28),color,x,y,z);
  const sign=(g,label,x,y,z)=>{const s=document.createElement('canvas');s.width=256;s.height=64;const c=s.getContext('2d');c.fillStyle='#2e4e49';c.fillRect(0,0,256,64);c.strokeStyle='#eac58d';c.lineWidth=3;c.strokeRect(4,4,248,56);c.font='bold 25px Georgia';c.textAlign='center';c.fillStyle='#fff0cc';c.fillText(label,128,41);const tex=new T.CanvasTexture(s);tex.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(3.1,.78),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));m.position.set(x,y,z);m.rotation.y=Math.PI;g.add(m)};
  const home=C.island({x:0,y:0,z:0,rx:12,rz:12,theme:{grass:0xa1b47a,stone:0xc6ad8c}});d.home=home;
  C.house(home,-7,-3.8,5,5,3.6,cream,teal);C.house(home,7,-4.5,4.5,5,3.8,0xd6a47e,copper);
  C.box(home,[0,.03,2.5],[6,.06,17],0xe9cd98);
  for(let i=-5;i<=5;i++){C.box(home,[i*1.2,.065,5.4],[1.13,.048,1.02],0xb99a77);}
  for(const a of [-1,1]){for(let z=-3;z<=7;z+=2)post(home,a*3.55,z);C.box(home,[a*3.55,.92,2],[.12,.125,10.3],dark);}
  const winch=new T.Group();home.add(winch);winch.position.set(-3.75,0,3.7);
  C.box(winch,[0,.20,0],[1.65,.4,1.24],dark);
  C.box(winch,[-.6,.75,0],[.23,1.08,1.13],teal);C.box(winch,[.6,.75,0],[.23,1.08,1.13],teal);
  const drum=part(winch,new T.CylinderGeometry(.42,.42,1.18,16),brass,0,.86,0);drum.rotation.z=Math.PI/2;d.drum=drum;
  for(let i=0;i<9;i++){const j=part(winch,new T.TorusGeometry(.405,.042,6,16),dark,(i-4)*.11,.86,0);j.rotation.y=Math.PI/2;}
  sign(home,'DOCKYARD',0,1.8,7.0);
  d.plate=V(0,1.15,3.8);d.mark=disc(home,0,.09,3.8,teal,2.05);
  const pmat=d.mark.material.clone();d.mark.material=pmat;
  d.sectors=[
   {name:'JUNIPER QUAY',x:-26,z:32,endX:-19,endZ:12,col:0xd89d74,roof:0x9b5142},
   {name:'SAILMAKERS',x:29,z:39,endX:20,endZ:15,col:0xf2d7a2,roof:0x587d72},
   {name:'BELL GARDENS',x:3,z:49,endX:0,endZ:22.5,col:0xd4bc84,roof:0x687882}
  ].map((s,i)=>{
   const g=C.island({x:s.x,y:0,z:s.z,rx:9.9,rz:10.2,theme:{grass:i===0?0xa4ad6d:i===1?0x96aa78:0xb1af7c,stone:0xc6aa86}});s.g=g;
   const axis=V(s.endX,0,s.endZ).normalize();s.axis=axis;
   const front=axis.clone().multiplyScalar(-6.65);
   C.box(g,[front.x,.06,front.z],[6.45,.12,5.4],0xc0a07b);
   const portal=new T.Group();portal.position.copy(front);portal.rotation.y=Math.atan2(axis.x,axis.z);g.add(portal);
   for(const a of [-1,1]){
    C.box(portal,[a*2.1,2.35,0],[.39,4.7,.44],dark);
    C.box(portal,[a*2.1,.42,0],[.68,.84,.65],0xc39c79);
    const b=C.box(portal,[a*1.66,4.0,0],[.20,1.75,.30],copper);b.rotation.z=a*.60;
   }
   C.box(portal,[0,4.62,0],[5.36,.34,.58],s.roof);C.box(portal,[0,4.88,0],[5.65,.17,.72],cream);
   s.anchor=C.anchor(V(0,5.08,0),s.name+' tow ring',portal);
   C.house(g,-4.8,1.0,4.4,4.15,4.15,s.col,s.roof);
   C.house(g,4.6,1.32,4.2,4.5,3.7,0xefc99d,teal);
   C.house(g,3.15,5.6,3.05,2.82,2.8,0xc99f86,copper);
   const tower=C.tower(g,-3.1,5.1,i===1?8.4:10.2,i===1?1.22:1.36,i===0?0xd59168:cream);
   if(i===1){
    const sails=new T.Group();g.add(sails);sails.position.set(-3.1,7.2,3.60);
    for(let b=0;b<4;b++){const a=b*Math.PI/2;const arm=new T.Group();arm.rotation.z=a;sails.add(arm);C.box(arm,[0,2.38,0],[.18,4.8,.15],dark);
     C.box(arm,[-.56,2.9,.08],[1.08,2.65,.095],cream);
     for(let j=0;j<6;j++)C.box(arm,[-.53,1.7+j*.43,.17],[1.13,.055,.1],brass);}
    part(sails,new T.CylinderGeometry(.43,.43,.38,18),brass,0,0,.15).rotation.x=Math.PI/2;s.sails=sails;
   }else{
    const clock=new T.Group();g.add(clock);clock.position.set(-3.1,8.65,3.65);
    part(clock,new T.CylinderGeometry(.79,.79,.12,28),dark,0,0,0).rotation.x=Math.PI/2;
    part(clock,new T.CylinderGeometry(.67,.67,.16,28),cream,0,0,-.065).rotation.x=Math.PI/2;
    for(let j=0;j<12;j++){const a=j*Math.PI/6;const q=C.box(clock,[Math.sin(a)*.56,Math.cos(a)*.56,-.155],[.047,.13,.03],dark);q.rotation.z=-a;}
    const hand=new T.Group();clock.add(hand);C.box(hand,[0,.23,-.18],[.055,.5,.065],copper);s.hand=hand;
   }
   sign(portal,s.name,0,3.66,-.38);
   s.seal=V(front.x*.39,1.15,front.z*.39);s.sealMesh=disc(g,s.seal.x,.16,s.seal.z,brass,1.57);
   for(let k=0;k<3;k++){const a=k*Math.PI*2/3;C.box(g,[s.seal.x+Math.sin(a)*1.1,.24,s.seal.z+Math.cos(a)*1.1],[.27,.31,.27],cream);}
   const bridge=new T.Group();C.scene.add(bridge);bridge.rotation.y=Math.atan2(axis.x,axis.z);
   const span=Math.hypot(s.endX,s.endZ),start=8.0,end=span-6.9,len=end-start;
   bridge.position.copy(axis.clone().multiplyScalar((start+end)*.5));bridge.position.y=-100;s.bridge=bridge;
   C.box(bridge,[0,-.105,0],[3.45,.24,len+.65],dark);C.solid(bridge,0,-.125,0,3.5,.24,len+.66);
   for(let k=0;k<=len/.57;k++){let z=-len/2+k*.57;C.box(bridge,[0,.045,z],[3.55,.10,.535],0xc49260);if(k%3===0)for(const a of [-1,1])post(bridge,a*1.66,z);}
   for(const a of [-1,1])C.box(bridge,[a*1.66,.93,0],[.095,.095,len],dark);
   return s;
  });
  const skiff=new T.Group();C.scene.add(skiff);d.skiff=skiff;
  part(skiff,new T.CapsuleGeometry(.6,1.43,3,10),copper,0,0,0).rotation.x=Math.PI/2;
  C.box(skiff,[0,.05,.07],[2.2,.12,1.0],cream);C.box(skiff,[0,.66,-.17],[.9,.86,.83],dark);
  const mast=part(skiff,new T.CylinderGeometry(.054,.072,1.39,8),dark,0,1.37,-.1);
  C.box(skiff,[.28,1.86,-.1],[.67,.37,.05],copper);
  for(const g of [d.home,d.skiff,...d.sectors.flatMap(s=>[s.g,s.bridge])])batchBoxes(g);
  C.setSpawn(V(0,1.16,3.8));
 },
 start(C){const d=C.data;d.claims=0;d.timer=165;d.hold=0;d.end=false;d.sectors.forEach(x=>{x.lock=false;x.claim=false;x.u=0;x.vel=0;});},
 step(C,dt){
  const d=C.data,{V}=C;
  d.timer-=dt; if(d.timer<0&&!d.end){d.end=true;C.lose('HARBOR CLOSED','The tide won this shift. Set your lines sooner and use R to return to the winch.');return;}
  d.skiff.position.set(Math.sin(C.t*.52)*16,3.6+Math.sin(C.t*1.7)*.28,22+Math.cos(C.t*.52)*10);
  d.skiff.rotation.y=1.1-C.t*.52;
  const onPlate=C.p.distanceTo(d.plate)<2.46&&Math.abs(C.p.y-d.plate.y)<1.3;
  const brace=onPlate&&C.keys.has('KeyE');if(brace)C.dragLines=true;
  let chosen=null;
  for(const s of d.sectors){
   if(s.sails)s.sails.rotation.z=C.t*.47;if(s.hand)s.hand.rotation.z=-C.t*.35;
   if(s.lock)continue;
   const wired=C.cables.some(k=>k?.a===s.anchor);
   if(wired&&brace&&!chosen){
    chosen=s;const counter=d.skiff.position.distanceTo(s.g.position)<13?.6:1;
    s.vel=Math.min(.32*counter,s.vel+dt*.42);C.p.x+=(d.plate.x-C.p.x)*Math.min(1,dt*6);C.p.z+=(d.plate.z-C.p.z)*Math.min(1,dt*6);C.v.x*=.12;C.v.z*=.12;
    d.drum.rotation.x+=dt*12;
    if(Math.floor(C.t*8)!==Math.floor((C.t-dt)*8))C.sound(82+s.u*48,.19);
   } else s.vel*=Math.pow(.035,dt);
   s.u=Math.min(1,s.u+s.vel*dt);
   s.g.position.x=s.x+(s.endX-s.x)*s.u;s.g.position.z=s.z+(s.endZ-s.z)*s.u;
   if(s.u>=1){s.lock=true;s.bridge.position.y=0;C.say(s.name+' · BRIDGE LOCKED');C.sound(530,.43);C.fx(s.g.position.clone().add(V(0,1.3,0)),0xffd9a4,15);}
  }
  const pending=d.sectors.find(s=>s.lock&&!s.claim);
  if(pending){
   const q=pending.g.localToWorld(pending.seal.clone());
   if(C.p.distanceTo(q)<1.73){pending.claim=true;d.claims++;pending.sealMesh.material=pending.sealMesh.material.clone();pending.sealMesh.material.color.setHex(0x4f9978);
    C.say('CHARTER SEALED · '+pending.name);C.fx(q,0xffd581,24);C.sound(660,.50);
    if(d.claims===d.sectors.length){d.end=true;C.win('PORT REUNITED','You hauled in all three districts and claimed every charter with '+Math.max(0,Math.ceil(d.timer))+' seconds left.');return;}
   }
  }
  const candidate=d.sectors.find(s=>!s.lock);
  if(pending&&!pending.claim){C.target(pending.g.localToWorld(pending.seal.clone()),pending.name+' SEAL');}
  else if(chosen){C.target(chosen.anchor.p,chosen.name);}
  else if(onPlate&&candidate){C.target(candidate.anchor.p,candidate.name+' TOW RING');}
  else C.target(d.plate,'WINCH PLATE');
  d.qa={claims:d.claims,elapsed:Math.round(165-d.timer),sectors:d.sectors.map(s=>({name:s.name,x:s.g.position.x,z:s.g.position.z,u:s.u,lock:s.lock,claim:s.claim}))};
  C.hud('CHARTERS',d.claims+' / 3',chosen?'HAULING '+Math.round(chosen.u*100)+'% · HOLD E + CABLE':pending&&!pending.claim?'CROSS THE BRIDGE · '+pending.name:onPlate?'AIM AT A TOW RING · HOLD CABLE + E':'RETURN TO THE DOCKYARD PLATE');
 }
});
