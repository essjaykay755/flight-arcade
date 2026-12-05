register({
 dynamic:true,menuFocus:[1,5,29],menuDistance:66,horizon:0xebc4a6,playerColor:0xbe614e,id:'last-island',title:'LAST ISLAND',tagline:'When a district falls, leave before the dust does.',sky:0xe2bba7,land:0xb49482,
 controls:'Ride the cable until you have speed, then release and grab the next ring. Space jumps or reels. Reach each signal before the quake clock runs out. R returns to the last safe signal.',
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
  const ink=0x475254,brick=0xb36b51,gold=0xe9a951,cream=0xf1d5af,teal=0x548881,ochre=0x947057;
  const part=(p,g,c,x,y,z)=>C.mesh(p,g,c,x,y,z);
  const disk=(p,c,x,y,z,r,h=.18)=>part(p,new T.CylinderGeometry(r,r,h,24),c,x,y,z);
  const group=(p,x,y,z)=>{const g=new T.Group();p.add(g);g.position.set(x,y,z);return g;};
  const signal=(g,x,z,r=1.22)=>{
   disk(g,0x677271,x,.08,z,r+.20);const base=disk(g,gold,x,.18,z,r,.031);base.material=base.material.clone();
   const ring=part(g,new T.TorusGeometry(r*.81,.052,6,28),cream,x,.212,z);ring.rotation.x=Math.PI/2;
   const crown=group(g,x,2.8,z);
   for(let j=0;j<5;j++){const a=j*Math.PI*2/5;const b=C.box(crown,[Math.cos(a)*.66,-.42,Math.sin(a)*.66],[.089,.45,.089],cream);b.rotation.z=.21;}
   part(crown,new T.OctahedronGeometry(.47),gold,0,0,0);
   return {base,crown};
  };
  const arch=(g,x,y,z,width,height,rotation=0)=>{
   const a=group(g,x,y,z);a.rotation.y=rotation;
   const r=width/2;
   for(const side of [-1,1]){
    C.box(a,[side*(r+.45),height*.28,0],[1.02,height*.58,.78],brick);C.solid(a,side*(r+.45),height*.28,0,1.0,height*.56,.76);
    for(let k=0;k<5;k++)C.box(a,[side*(r+.45),.18+k*height*.108,-.43],[1.14,.09,.10],0xd9a57f);
   }
   for(let j=0;j<11;j++){const t=j*Math.PI/10,xx=Math.cos(t)*r,yy=height*.55+Math.sin(t)*height*.39;
    const b=C.box(a,[xx,yy,0],[.74,.74,1.04],j%2?cream:0xc89674);b.rotation.z=t-Math.PI/2;}
   C.box(a,[0,height+.25,0],[width+1.82,.32,.84],ink);C.solid(a,0,height+.25,0,width+1.78,.3,.82);
   C.anchor(V(0,height+.58,0),'Masonry arch',a);
   return a;
  };
  const steps=(g,x,y,z,len,rise)=>{
   for(let j=0;j<11;j++){const h=(j+1)*rise/11;C.box(g,[x,y+h*.5,z+j*len/11],[2.45,h,len/11+.018],0xc69d77);C.solid(g,x,y+h*.5,z+j*len/11,2.42,h,len/11+.018);C.box(g,[x,y+h,z+j*len/11-.04],[2.5,.065,.18],cream);}
  };
  const cap=(g,x,z,name,h)=>{
   C.box(g,[x,h/2,z],[.46,h,.51],ink);C.box(g,[x,h-.21,z],[1.52,.18,.22],ochre);
   C.box(g,[x,h+.09,z],[.24,.37,.24],cream);C.anchor(V(x,h+.37,z),name,g);
  };
  const config=[
   [0,0,0,12.8,11.7,'PUMP ROW',0x959e70],
   [5,1.5,23,10.9,10.4,'POTTER’S YARD',0xa3a16e],
   [-4,3.3,46,12.2,10.7,'THE AQUEDUCT',0xb1a57c],
   [3,5.7,70,11.7,10.2,'EAST BELL',0x9fa476],
   [-1,8.3,94,13.5,12.7,'LIGHTHOUSE REFUGE',0x9ea884]
  ];
  d.stops=config.map(([x,y,z,rx,rz,name,grass],i)=>{
   const g=C.island({x,y,z,rx,rz,theme:{grass,stone:i===4?0xc1a88e:0xc79979}});
   const frac=[-3.8,-3.1,-2.7,-3.5,-3.45][i];
   C.box(g,[0,.058,0],[4.85,.12,rz*1.65],0xe3ba89);
   for(let k=-4;k<=4;k++)C.box(g,[k*.52,.121,3.75],[.46,.053,.35],cream);
   for(const s of [-1,1]){
    cap(g,s*2.6,-rz+2.55,name+' guide',7.1);
    if(i<4)cap(g,s*3.1,rz-2.4,name+' departure',8.25);
   }
   const rel=signal(g,0,frac);
   const anchorArch=arch(g,0,0,1.47,3.66,5.4,i===2?.14:0);
   if(i===0){
    C.house(g,-6.0,-1.9,5.2,4.5,3.8,0xe3b383,teal);C.house(g,5.9,2.73,4.35,4.6,4.5,0xe2c59b,0x926054);
    const pump=group(g,-5.65,1.7,5.95);
    const wheel=part(pump,new T.TorusGeometry(1.25,.18,7,24),ink,0,0,0);
    for(let j=0;j<8;j++){const a=j*Math.PI/4;const b=C.box(pump,[Math.sin(a)*.70,Math.cos(a)*.70,0],[.09,1.29,.12],ochre);b.rotation.z=-a;}
    part(pump,new T.CylinderGeometry(.24,.24,.45,16),gold,0,0,0).rotation.x=Math.PI/2;
    rel.rotor=pump;
   }else if(i===1){
    C.house(g,5.2,.84,4.65,4.73,3.95,0xefc492,0xa6503c);C.house(g,-5.10,3.1,4.3,4.67,3.6,0xe5caa3,0x617d78);
    part(g,new T.CylinderGeometry(1.15,1.44,2.42,14),brick,-5.25,1.21,-3.9);
    part(g,new T.CylinderGeometry(.47,1.15,.94,14),ochre,-5.25,2.81,-3.9);
    part(g,new T.CylinderGeometry(.45,.51,1.96,12),ink,-5.25,3.83,-3.9);
    C.anchor(V(-5.25,4.82,-3.9),'Kiln chimney',g);
    for(let j=0;j<7;j++){const a=j*Math.PI/6;part(g,new T.SphereGeometry(.16+j%3*.05,9,7),0xc77953,-5.1+Math.cos(a)*1.2,.24,-2.5+Math.sin(a)*1.26);}
   }else if(i===2){
    arch(g,-5.75,1.3,3.7,3.0,6,.14);arch(g,5.8,1.3,3.7,3.0,6,-.14);
    C.box(g,[-4.60,6.54,4.0],[4.11,.52,1.58],ochre);C.box(g,[4.80,6.54,4.0],[3.4,.52,1.58],ochre);
    C.house(g,7.1,-1.6,3.86,4.17,3.95,0xcaa68b,teal);
   }else if(i===3){
    const rot=group(g,-5.5,0,4.0);rel.doom=rot;
    C.tower(rot,0,0,13.2,1.47,0xd6ad7e);C.house(g,5.85,1.65,5.1,4.5,4.8,0xe0c39c,brick);
    part(rot,new T.CylinderGeometry(.83,.83,.10,24),ink,0,9.9,-1.55).rotation.x=Math.PI/2;
    part(rot,new T.CylinderGeometry(.73,.73,.11,24),cream,0,9.9,-1.625).rotation.x=Math.PI/2;
    for(let j=0;j<12;j++){const a=j*Math.PI/6;const b=C.box(rot,[Math.sin(a)*.59,9.9+Math.cos(a)*.59,-1.692],[.08,.12,.05],ink);b.rotation.z=-a;}
    const hand=group(rot,0,9.9,-1.741);C.box(hand,[0,.24,0],[.065,.54,.045],brick);rel.hand=hand;
   }else{
    const x=-5.85,z=2.15;
    part(g,new T.CylinderGeometry(1.63,2.06,10.7,24),cream,x,5.36,z);
    C.solid(g,x,5.37,z,3.43,10.74,3.43);
    for(const y of [3.36,7.42])part(g,new T.CylinderGeometry(1.86-y*.02,1.94-y*.02,1.08,24),brick,x,y,z);
    part(g,new T.CylinderGeometry(1.9,2.1,.39,24),ink,x,10.72,z);
    part(g,new T.CylinderGeometry(1.3,1.4,1.22,18),0x86b2a3,x,11.42,z);
    for(let j=0;j<8;j++){const a=j*Math.PI/4;C.box(g,[x+Math.sin(a)*1.35,11.42,z+Math.cos(a)*1.35],[.12,1.24,.12],ink);}
    part(g,new T.CylinderGeometry(0,1.64,1.14,17),teal,x,12.52,z);C.anchor(V(x,13.28,z),'Refuge lantern',g);
    C.house(g,5.45,2.8,4.5,4.0,4.24,0xd8c5a0,teal);
    steps(g,3.1,0,5.52,3.6,1.15);
   }
   const crumble=[];
   if(i<4)for(let j=0;j<12;j++){
    const k=j%6,side=j<6?-1:1,xx=side*(4.3+k*.42),zz=rz*.78-k*.41,yy=-.19-(k%2)*.39;
    const p=group(g,xx,yy,zz);part(p,new T.DodecahedronGeometry(.65+k%3*.16),j%2?0xb77f62:0xce9970,0,0,0);
    p.userData.home=p.position.clone();p.userData.r=j*.672;crumble.push(p);
   }
   return {x,y,z,g,name,q:V(0,1.25,frac),rel,anchorArch,crumble,fall:-1,seen:false};
  });
  const ferry=group(C.scene,0,-60,0);d.ferry=ferry;
  C.box(ferry,[0,-.13,0],[3.75,.30,6.25],ink);C.solid(ferry,0,-.13,0,3.73,.30,6.23);
  for(let j=-5;j<=5;j++)C.box(ferry,[0,.046,j*.52],[3.68,.081,.47],0xbe8e64);
  for(const s of [-1,1]){C.box(ferry,[s*1.72,.12,0],[.16,.22,6.31],cream);cap(ferry,s*1.57,0,'Rescue skiff',3.60);}
  for(const g of [d.ferry,...d.stops.map(s=>s.g)])batchBoxes(g);
  C.setSpawn(V(0,1.16,-5.6));
 },
 start(C){const d=C.data;d.stage=0;d.left=31;d.life=0;d.total=0;d.warning=false;d.ended=false;d.stops[0].seen=true;d.stops[0].rel.base.material.color.setHex(0x65a78d);},
 step(C,dt){
  const d=C.data,{V}=C;
  if(d.ended)return;d.left-=dt;d.total+=dt;
  if(d.left<0){d.ended=true;const curr=d.stops[d.stage];if(curr.fall<0)curr.fall=0;C.lose('THE DISTRICT GAVE WAY','You lit '+d.stage+' of four transfer signals. Jump, reel toward a high anchor and release once the next district is in reach.');return;}
  if(d.left<9&&!d.warning){d.warning=true;C.say('QUAKE IMMINENT · KEEP MOVING');C.sound(116,.55);}
  for(const s of d.stops){
   s.rel.crown.rotation.y=C.t*.85;if(s.rel.rotor)s.rel.rotor.rotation.z=C.t*.45;if(s.rel.hand)s.rel.hand.rotation.z=C.t*-.6;
   s.rel.crown.position.y=2.75+Math.sin(C.t*2.5+s.z)*.19;
   if(s.fall<0)continue;
   s.fall+=dt;const f=s.fall;
   if(f<2.45){s.g.position.y=s.y+Math.sin(f*31)*.055*f;
    if(Math.floor(C.t*6)!==Math.floor((C.t-dt)*6))C.fx(s.g.position.clone().add(V((Math.sin(f*34)*7.05),-.35,4.7)),0xce9b73,4);
   }else{
    const q=f-2.45;s.g.position.y=s.y-.22*q-2.65*q*q;s.g.rotation.y=Math.sin(q*.3)*.14;
    s.anchorArch.rotation.z=Math.sin(q*.95)*.21;
    if(s.rel.doom)s.rel.doom.rotation.z=Math.min(.48,q*.23);
    for(const b of s.crumble){const u=b.userData;b.position.set(u.home.x+Math.sin(u.r)*q*.4,u.home.y-(q*.68+q*q)*(1.5+u.r*.08),u.home.z+Math.cos(u.r)*q*.6);b.rotation.set(q*.25+u.r,q*.32,q*.29);}
    if(q>4.2)s.g.visible=false;
   }
  }
  const a=d.stops[d.stage],st=d.stops[d.stage+1];
  if(!st)return;
  const alpha=.43+.18*Math.sin(C.t*1.04),midY=a.y-1.30+.38*Math.sin(C.t*2);
  d.ferry.position.set(a.x+(st.x-a.x)*alpha+Math.sin(C.t*1.05)*4,midY,a.z+(st.z-a.z)*alpha);
  d.ferry.rotation.y=.11*Math.sin(C.t*.76);
  const q=st.g.localToWorld(st.q.clone());
  if(C.p.distanceTo(q)<2.35){
   a.fall=0;st.seen=true;st.rel.base.material.color.setHex(0x65a78d);
   d.stage++;d.left=d.stage===3?34:28;d.warning=false;C.checkpoint(q.clone());C.fx(q,0xffdaa9,24);C.sound(498+d.stage*52,.49);
   if(d.stage===4){d.ended=true;C.win('ABOVE THE DUST','Four signals lit. You reached Lighthouse Refuge in '+d.total.toFixed(1)+' seconds.');return;}
   C.say(a.name+' IS COLLAPSING');
  }
  const next=d.stops[d.stage+1];
  if(next)C.target(next.g.localToWorld(next.q.clone()),next.name);
  d.qa={stage:d.stage,left:d.left,stops:d.stops.map(s=>({name:s.name,fall:s.fall,y:s.g.position.y,visible:s.g.visible}))};
  C.hud('SIGNALS',d.stage+' / 4',Math.ceil(d.left)+'s · '+(next?'REACH '+next.name:'REFUGE REACHED'));
 }
});
