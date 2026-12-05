register({
 emergency:false,dynamic:true,menuFocus:[0,2,17],menuDistance:60,horizon:0xc8d8cf,playerColor:0x487870,id:'anchorless',title:'ANCHORLESS',tagline:'Steal the anchors before the harbor drifts out of range.',sky:0xb5d7d6,land:0xd4bba0,
 controls:'Hold mouse buttons to swing between drifting docks. Space reels your line. Tap E at a glowing core, then E at your home winch. Three cores secure the harbor. R recalls, dropping cargo.',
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
  const red=0xac5645,white=0xf3dfbf,yellow=0xe6b16a,turq=0x4e8c82,navy=0x304c53,wood=0x89664c;
  const mesh=(p,geo,c,x,y,z)=>C.mesh(p,geo,c,x,y,z);
  const cyl=(p,color,x,y,z,rt,rb,h,n=18)=>mesh(p,new T.CylinderGeometry(rt,rb,h,n),color,x,y,z);
  const group=(parent,x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;};
  const lantern=(g,x,y,z)=>{C.box(g,[x,y-.18,z],[.34,.13,.34],navy);C.box(g,[x,y,z],[.24,.29,.24],yellow);cyl(g,navy,x,y+.21,z,.09,.24,.15,8);};
  const mast=(g,x,y,z,h=6)=>{cyl(g,navy,x,y+h*.5,z,.10,.17,h,8);C.box(g,[x,y+h-.28,z],[2,.14,.15],wood);lantern(g,x,y+h+.04,z);return C.anchor(V(x,y+h+.37,z),'Semaphore lantern',g);};
  const pier=(g,x,z,w,l)=>{
   C.box(g,[x,-.18,z],[w,.41,l],wood);C.solid(g,x,-.18,z,w,.41,l);
   for(let j=-l*.5+.22;j<l*.5;j+=.44)C.box(g,[x,.048,z+j],[w+.03,.065,.396],0xbe9266);
   for(const s of [-1,1])for(let j=-l*.5+.40;j<l*.5;j+=1.86){
     const xx=x+s*(w/2-.08);C.box(g,[xx,-.53,z+j],[.21,2.29,.27],navy);
     C.box(g,[xx,.66,z+j],[.29,.12,.30],yellow);
   }
  };
  const crate=(g,x,y,z,c=turq)=>{
   C.box(g,[x,y+.46,z],[1.24,.90,1.0],c);
   for(const s of [-1,1]){C.box(g,[x+s*.49,y+.47,z],[.12,.94,1.04],wood);C.box(g,[x,y+.48,z+s*.512],[1.22,.086,.066],white,0,0,s*.65);}
  };
  const home=C.island({x:0,y:0,z:0,rx:11,rz:12,theme:{grass:0x94a984,stone:0xcfbda1}});d.home=home;
  C.house(home,-6,-4,5.8,5,3.7,0xe5c4a4,0xaa614f);C.house(home,5,-4.6,4.4,4.8,3.1,white,turq);
  pier(home,0,8.8,5.5,8);
  mast(home,-4,0,5,6.5);mast(home,4,0,5,6.5);
  d.pad=V(0,1.15,4.2);cyl(home,navy,0,.08,4.2,2.38,2.45,.15,26);cyl(home,0x72ae93,0,.18,4.2,1.95,1.95,.075,26);
  C.box(home,[0,.23,4.2],[.22,.075,3.0],white);C.box(home,[0,.23,4.2],[3.0,.075,.22],white);
  const homeFlag=group(home,-2.76,2.84,4.4);d.homeFlag=homeFlag;cyl(home,navy,-2.76,1.65,4.4,.10,.14,3.3,7);C.box(homeFlag,[.64,.12,0],[1.27,.70,.11],turq);
  crate(home,3,-.02,7);crate(home,4.6,-.02,7.6,red);
  const labels=['LIGHTHOUSE','TIDE MARKET','SIGNAL STATION'];
  d.docks=[[-23,1.6,28,9.8,10.6,.6],[24,3.3,31,10.1,9.8,2.16],[0,5.4,50,12.6,11.0,4.1]].map((a,i)=>{
   const [x,y,z,rx,rz,phase]=a,g=C.island({x,y,z,rx,rz,theme:{grass:[0xa5b489,0x9bac75,0x8ba48b][i],stone:[0xc4a589,0xbeb4a0,0xbba790][i]}});
   pier(g,0,-8.05,5.65,7.3);
   for(const j of [-1,1]){mast(g,2.85*j,0,-6.55,6.7);crate(g,3.61*j,0,-3.6,j===1?red:turq);}
   const pg=group(g,0,0,0);
   if(i===0){
    cyl(g,0xcbac87,-2.65,.70,1.77,2.28,2.40,1.4,24);
    cyl(g,white,-2.65,5.34,1.77,1.76,2.03,8.98,26);C.solid(g,-2.65,5.1,1.77,3.49,10.2,3.49);
    for(const y of [2.75,6.45])cyl(g,red,-2.65,y,1.77,2.013-(y-1.3)*.027,2.06-(y-1.3)*.027,1.58,26);
    cyl(g,navy,-2.65,9.86,1.77,2.25,2.28,.46,26);cyl(g,0x8abcb0,-2.65,10.55,1.77,1.40,1.40,1.13,20);
    for(let j=0;j<12;j++){const a=j*Math.PI/6;C.box(g,[-2.65+Math.sin(a)*1.43,10.55,1.77+Math.cos(a)*1.43],[.10,1.16,.095],navy);}
    cyl(g,red,-2.65,11.69,1.77,.18,1.81,1.15,18);cyl(g,yellow,-2.65,12.45,1.77,.17,.20,.54,12);
    C.anchor(V(-2.65,12.72,1.77),'Lighthouse crown',g);
    const beam=group(g,-2.65,10.57,1.77);const q=mesh(beam,new T.ConeGeometry(2.45,15.0,14,1,true),0xf5c777,0,0,-7.54);q.rotation.x=Math.PI/2;
    q.material=new T.MeshBasicMaterial({color:0xffe9ae,transparent:true,opacity:.13,depthWrite:false,side:T.DoubleSide});
    pg.beam=beam;
    C.house(g,4.15,3.12,4.0,4.5,3.4,0xe5c7ad,red);
   }else if(i===1){
    C.house(g,-4.75,1.2,4.6,5,4.3,0xf1d9b6,red);C.house(g,4.35,2.9,4.63,5.5,4.5,0xd1be97,turq);
    for(const j of [-1,1])for(let k=0;k<3;k++){const x=j*2.9,z=3+k*1.37;C.box(g,[x,.85,z],[.17,1.70,.17],navy);
     const aw=C.box(g,[j*3.8,1.7,z],[1.88,.073,1.35],k%2?white:yellow);aw.rotation.z=j*.12;}
    const sail=mesh(g,new T.CapsuleGeometry(.59,4.5,3,10),red,-5,1.38,-6);sail.rotation.x=Math.PI/2;
    cyl(g,wood,-5,2.9,-6,.065,.1,3.12,9);C.box(g,[-4.39,3.1,-6.02],[1.25,1.65,.08],white);
    C.anchor(V(-5,4.58,-6),'Market skiff',g);mast(g,-3,1.1,6.1,8);
   }else{
    C.house(g,-5.1,3.9,5.2,5.4,4.65,0xd9b79a,turq);
    const tower=C.tower(g,4.95,3.8,11.8,1.64,red);
    C.box(g,[4.95,9.73,3.8],[4.10,.24,2.59],navy);
    for(const s of [-1,1])for(let k=0;k<5;k++)C.box(g,[4.95+s*1.93,10.15,3.8+(k-2)*.49],[.086,.85,.096],white);
    const rotor=group(g,4.95,12.75,3.8);C.box(rotor,[0,0,0],[5.28,.11,.21],wood);
    for(const s of [-1,1]){C.box(rotor,[s*2.19,.42,0],[.69,.7,.20],yellow);C.anchor(V(s*2.56,.22,0),'Rotating signal',rotor);}
    pg.rotor=rotor; mast(g,-5.5,0,-3.6,10);
   }
   const q=V(0,1.35,-1.35);
   const core=group(g,q.x,q.y,q.z);const shell=mesh(core,new T.OctahedronGeometry(.69),0x82d4b7,0,.35,0);const ring=mesh(core,new T.TorusGeometry(.78,.088,8,22),yellow,0,.35,0);ring.rotation.x=.63;
   for(let j=0;j<4;j++){const a=j*Math.PI/2;cyl(g,yellow,Math.sin(a)*1.40,.21,q.z+Math.cos(a)*1.40,.10,.16,.4,7);}
   cyl(g,navy,q.x,.08,q.z,1.57,1.67,.21,24);
   lantern(g,-2,-.10,5);lantern(g,2,-.10,5);
   return {g,x,y,z,phase,core,shell,q,pg,name:labels[i],taken:false};
  });
  const inspect=group(C.scene,0,0,0);d.inspect=inspect;
  mesh(inspect,new T.SphereGeometry(.61,16,10),navy,0,0,0);
  mesh(inspect,new T.SphereGeometry(.25,16,10),0xf1a06f,0,.05,.48);
  const cage=mesh(inspect,new T.TorusGeometry(.93,.096,7,20),white,0,0,0);cage.rotation.x=Math.PI/2;
  for(const k of [-1,1])C.box(inspect,[k*.94,0,0],[.61,.17,.57],red);
  for(const g of [d.home,d.inspect,...d.docks.map(s=>s.g)])batchBoxes(g);
  C.setSpawn(V(0,1.18,3.9));
 },
 start(C){const d=C.data;d.hold=null;d.delivered=0;d.left=150;d.previous=null;d.stun=0;d.finished=false;},
 step(C,dt){
  const d=C.data,{V}=C;d.left-=dt;d.stun=Math.max(0,d.stun-dt);
  if(d.finished)return;
  if(d.left<0){d.finished=true;C.lose('CHANNEL LOST','The harbor moved beyond recovery. Watch the rotating approach rings and head straight back after each lift.');return;}
  d.homeFlag.rotation.y=Math.sin(C.t*2.4)*.3;
  for(const s of d.docks){
   const a=C.t*.235+s.phase;
   s.g.position.set(s.x+Math.sin(a)*(s.name==='SIGNAL STATION'?6.4:3.55),s.y+Math.sin(a*1.23)*.69,s.z+Math.cos(a*.78)*3.20);
   s.g.rotation.y=Math.sin(a*.82)*(s.name==='TIDE MARKET'?.62:.4);
   s.shell.rotation.y=C.t*1.8;s.core.position.y=s.q.y+Math.sin(C.t*2.1+s.phase)*.18;
   if(s.pg.beam)s.pg.beam.rotation.y=C.t*.62;
   if(s.pg.rotor)s.pg.rotor.rotation.y=C.t*.78;
  }
  d.inspect.position.set(Math.sin(C.t*.43)*17.8,4.1+Math.cos(C.t*.51)*2.35,19+Math.sin(C.t*.67)*8);
  d.inspect.rotation.y=Math.sin(C.t*.43)*4;
  if(d.hold){
   d.hold.core.visible=false;
   const displaced=d.previous&&d.previous.distanceTo(C.p)>10.5;
   if(C.tap('KeyR')||C.p.y<-18||displaced){d.hold.core.visible=true;d.hold=null;C.say('CORE DRIFTED BACK');C.sound(176,.3);}
   else if(d.inspect.position.distanceTo(C.p)<1.65&&d.stun<=0&&C.p.distanceTo(d.pad)>5){
    d.hold.core.visible=true;d.hold=null;d.stun=3;C.say('INSPECTOR RECOVERED THE CORE');C.fx(C.p,0xe3a47f,16);C.sound(122,.45);}
   else {
    const h=Math.hypot(C.v.x,C.v.z);if(h>21){const clip=Math.max(21,h-dt*10)/h;C.v.x*=clip;C.v.z*=clip;}
    if(C.tap('KeyE')&&d.pad.distanceTo(C.p)<2.8){d.hold.taken=true;d.hold=null;d.delivered++;d.left=Math.min(150,d.left+12);C.fx(d.pad,0xb1e2b8,24);C.say('ANCHOR BOLTED · '+d.delivered+'/3');C.sound(650,.52);
     if(d.delivered===3){d.finished=true;C.win('HARBOR SECURED','All three wandering docks are safely anchored. Time remaining: '+Math.max(0,Math.ceil(d.left))+' seconds.');return;}}
   }
  } else {
   let near=null,min=Infinity;
   for(const s of d.docks){if(s.taken)continue;const q=s.g.localToWorld(s.q.clone());const dist=q.distanceTo(C.p);if(dist<min){near=[s,q];min=dist;}}
   if(near&&min<2.85&&C.tap('KeyE')){d.hold=near[0];d.hold.core.visible=false;d.stun=1.25;C.say('CORE LIFTED · RETURN HOME');C.sound(414,.5);C.fx(near[1],0x9ddac1,16);}
  }
  let near=null,dist=Infinity;
  if(!d.hold)for(const s of d.docks){if(s.taken)continue;const q=s.g.localToWorld(s.q.clone()),m=q.distanceTo(C.p);if(m<dist){near=[s,q];dist=m;}}
  if(d.hold)C.target(d.pad,'HOME WINCH');
  else if(near)C.target(near[1],near[0].name+' CORE');
  d.qa={delivered:d.delivered,hold:d.hold?.name??null,docks:d.docks.map(s=>({name:s.name,x:s.g.position.x,y:s.g.position.y,z:s.g.position.z,yaw:s.g.rotation.y,taken:s.taken}))};
  C.hud('ANCHORS',d.delivered+' / 3',Math.ceil(d.left)+'s · '+(d.hold?(d.pad.distanceTo(C.p)<2.8?'E TO BOLT CORE':'RETURN THE CORE TO HOME WINCH'):dist<2.85?'E TO LIFT CORE':'SWING TO A DRIFTING DOCK'));
  if(d.previous)d.previous.copy(C.p);else d.previous=C.p.clone();
 }
});
