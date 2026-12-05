register({
 id:'orbit',emergency:false,title:'ORBIT',tagline:'No blasters. Become the force that clears the arena.',sky:0xb7cfc9,land:0x9f9c67,
 edition:'APHELION OBSERVATORY / RING SPORT', horizon:0xe4d4a8, playerColor:0x4a776e,
 menuFocus:[0,4,8],menuDistance:53,
 goal:'Hold E inside the copper lane to build momentum. F launches at 60%.',
 controls:['WASD to steer · Space to jump / reel · Mouse buttons swing.','The copper ring around the observatory is a live field. Jump into it and HOLD E to bank an orbit.','When your momentum bank reaches 60%, tap F for a shoulder check toward the marked rival.','Break 7 rival shields before losing 3 hull plates. Q air-brakes into a defensive sidestep.'],
 build(C){
  const {T,V}=C,d=C.data, gold=0xe4a563, steel=0x4a6667, cream=0xffe7c3, terra=0xc98257, blue=0x6b8a86, black=0x364747, copper=0xa2674a;
  const group=(p,x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g;};
  const b=(p,x,y,z,w,h,l,c)=>C.box(p,[x,y,z],[w,h,l],c);
  const cyl=(p,x,y,z,r,r2,h,c,n=20)=>C.mesh(p,new T.CylinderGeometry(r,r2,h,n),c,x,y,z);
  const mesh=(p,g,c,x,y,z)=>C.mesh(p,g,c,x,y,z);
  function bar(p,a,b2,w,c){
   const v=V(...b2).sub(V(...a)),m=b(p,(a[0]+b2[0])/2,(a[1]+b2[1])/2,(a[2]+b2[2])/2,w,v.length(),w,c);
   m.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());
  }
  const main=C.island({x:0,y:0,z:7,rx:36,rz:34,theme:'observatory'});
  const east=C.island({x:-48,y:4,z:20,rx:14,rz:15,theme:'observatory'});
  const west=C.island({x:48,y:3,z:12,rx:14,rz:13,theme:'observatory'});
  const sun=C.island({x:-12,y:8,z:58,rx:15,rz:12,theme:'observatory'});
  const ch=group(main,0,0,0);d.pivot=V(0,0,7);d.rivals=[];d.decor=[];
  for(const [rid,h,c] of [[6.28,.51,0xc49c77],[5.85,.21,cream],[4.72,.45,copper]])cyl(ch,0,h*.5,0,rid,rid+.24,h,c,24);
  cyl(ch,0,5.12,0,3.88,4.72,10.24,0xe6cca8,16);C.solid(main,0,5.1,0,7.25,10.30,7.25);
  cyl(ch,0,10.36,0,5.25,5.25,.47,cream,24);
  cyl(ch,0,10.69,0,4.61,4.73,.24,steel,24);
  for(let j=0;j<12;j++){
   const a=j*Math.PI/6,s=Math.sin(a),c=Math.cos(a);
   const beam=b(ch,4.08*s,5.61,4.08*c,.36,8.81,.45,terra);beam.rotation.y=a;
   const shell=b(ch,4.29*s,7.2,4.29*c,1.08,1.82,.22,copper);shell.rotation.y=a;
   const win=b(ch,4.43*s,7.2,4.43*c,.82,1.59,.075,black);win.rotation.y=a;
   const glass=b(ch,4.48*s,7.2,4.48*c,.68,1.42,.036,blue);glass.rotation.y=a;
   const glint=b(ch,4.51*s,7.2,4.51*c,.09,1.42,.055,cream);glint.rotation.y=a;
   if(j%2===0){const a2=V(s*6.15,11.45,c*6.15);bar(ch,[s*4,10.75,c*4],a2.toArray(),.24,steel);C.anchor(a2,'Observatory arm',ch);}
   const foot=b(ch,5.94*s,1.39,5.94*c,.81,.23,.56,gold);foot.rotation.y=a;
  }
  const dome=group(ch,0,10.8,0);
  mesh(dome,new T.SphereGeometry(4.9,24,12,0,Math.PI*2,0,Math.PI/2),0x70918a,0,0,0).scale.y=.70;
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6;for(let j=0;j<8;j++){const k=j*Math.PI/16,l=k+Math.PI/16;const p=r=>[Math.cos(a)*4.94*Math.cos(r),3.45*Math.sin(r),Math.sin(a)*4.94*Math.cos(r)];bar(dome,p(k),p(l),.11,0xb4b19a);}
  }
  let telescope=group(dome,0,3.42,0);telescope.rotation.x=-.69;
  cyl(telescope,0,.7,0,.52,.51,5.2,black).rotation.x=Math.PI/2;
  for(const z of [-2.3,-.45,1.97,2.6])cyl(telescope,0,.7,z,.68,.64,.33,gold).rotation.x=Math.PI/2;
  cyl(telescope,0,.7,2.79,.58,.58,.07,0xa7c6a0).rotation.x=Math.PI/2;
  const radar=C.ring(V(0,1.95,0),gold,13.2,ch);radar.rotation.x=-Math.PI/2;
  for(let i=0;i<24;i++){
   let a=Math.PI*2*i/24,si=Math.sin(a),co=Math.cos(a),rad=13.2;
   const m=b(ch,rad*si,2.04,rad*co,.16,.16,i%3===0?1.3:.58,i%3===0?gold:cream);m.rotation.y=a;
   if(i%3===0){const rt=13.85;cyl(ch,si*rt,.7,co*rt,.20,.25,1.4,copper,8);
   mesh(ch,new T.OctahedronGeometry(.31),gold,si*rt,1.49,co*rt);}
  }
  const projector=group(ch,0,3.6,0);
  for(let i=0;i<14;i++){const a=i*Math.PI/7,dst=13.2-.47*(i%2),p=V(dst*Math.cos(a),i%2?.26:-.26,dst*Math.sin(a));
   const m=mesh(projector,new T.OctahedronGeometry(.21),i%3===0?gold:cream,p.x,p.y,p.z);m.scale.set(.7,1,1.4);}
  d.decor=[dome,projector];
  for(const [g,x,z,w,l,h,c] of [[main,-21,-8,7,8,5.6,0xe3bf99],[main,20,-9,8.4,7,6.1,0xd7ac84],[main,-18,14,7.3,6.2,5.4,0xb1b18d],[main,21,13,7,6,5.8,0xeac2a2],[east,-5,2,7.4,6,5.1,0xd6ba96],[west,4,-3,5.9,6,5.3,0xd8ba93],[sun,4,1,8.4,6.4,5.6,0xc7a981]]){
    C.house(g,x,z,w,l,h,c,steel);
  }
  for(const [s,x,z] of [[east,4,6],[west,-4,5],[sun,-6,-3]]){
   const obj=C.tower(s,x,z,13.2,2.35,copper);
   C.anchor(V(x,10.45,z-2.68),'Signal perch',s);
   C.anchor(V(x+2.76,11.15,z),'Signal perch',s);
  }
  for(const [x,z] of [[-11,-17],[11,-17],[0,18],[-16,10],[17,5]]){
   const beacon=group(main,x,0,z);
   cyl(beacon,0,1.78,0,.14,.45,3.56,copper,9);cyl(beacon,0,3.70,0,.43,.4,.25,gold,12);mesh(beacon,new T.OctahedronGeometry(.37),cream,0,4,0);
   for(const s of [-1,1])bar(beacon,[0,0,0],[s*.87,3.7,0],.092,steel);
  }
  for(let i=-8;i<=8;i++){if(i%2===0)b(main,i*.44,.025,-18.7,.22,.032,6,cream);}
  for(const [i,name,color] of [[0,'NOVA',0xaa664a],[1,'VIA',0x4d7983],[2,'JEDE',0xa58359]]){
   const g=group(C.scene,0,0,0);mesh(g,new T.CapsuleGeometry(.32,.74,4,9),color,0,0,0);
   mesh(g,new T.IcosahedronGeometry(.31,1),cream,0,.68,.06);b(g,0,.67,.24,.49,.18,.11,steel);
   b(g,0,.08,-.26,.38,.66,.24,steel);
   for(const s of [-1,1]){const aa=b(g,s*.45,.12,0,.18,.64,.19,color);aa.rotation.z=s*.45;const foot=b(g,s*.16,-.55,.04,.19,.43,.22,black);foot.rotation.x=-.35;}
   const shield=mesh(g,new T.TorusGeometry(.72,.056,6,16),gold,0,0,0);shield.rotation.y=Math.PI/2;
   d.rivals.push({id:i,name,g,shield,live:true,hard:3,safe:0,stagger:0,last:V(),vel:V(),shove:V()});
  }
   // Batch rigid miniature architecture, keeping individually animated targets intact.
   function compact(root,skip=new Set()){
     const bound=new Set(C.anchors.map(a=>a.marker)),normal=new T.Matrix3(),pv=V(),nv=V();
     function visit(parent){
       for(const node of [...parent.children])if(node.isGroup&&!skip.has(node))visit(node);
       const list=parent.children.filter(o=>o.isMesh&&!o.isInstancedMesh&&!skip.has(o)&&!bound.has(o)&&o.material?.isMeshStandardMaterial&&!o.material.map&&!o.material.transparent&&!o.material.vertexColors&&o.geometry.attributes.normal);
       if(list.length<6)return;
       const pp=[],nn=[],cc=[];
       for(const o of list){
         o.updateMatrix();normal.getNormalMatrix(o.matrix);
         const g=o.geometry, p=g.attributes.position,n=g.attributes.normal,index=g.index,c=o.material.color;
         for(let k=0;k<(index?index.count:p.count);k++){
           const j=index?index.getX(k):k;pv.fromBufferAttribute(p,j).applyMatrix4(o.matrix);nv.fromBufferAttribute(n,j).applyNormalMatrix(normal);
           pp.push(pv.x,pv.y,pv.z);nn.push(nv.x,nv.y,nv.z);cc.push(c.r,c.g,c.b);
         }
         parent.remove(o);
       }
       const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pp,3));g.setAttribute('normal',new T.Float32BufferAttribute(nn,3));g.setAttribute('color',new T.Float32BufferAttribute(cc,3));g.computeBoundingSphere();
       const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.88,side:T.DoubleSide}));m.castShadow=true;m.receiveShadow=true;parent.add(m);
     }
     visit(root);
   }
   for(const island of [main,east,west,sun])compact(island);
  C.setSpawn(V(0,1.05,-14.8));
 },
 start(C){Object.assign(C.data,{bank:0,score:0,hull:3,theta:null,turn:0,spin:1,lastHit:-3,checked:0,boost:null,defend:0,stance:0,grace:0,peak:0,current:null,attackAt:0});},
 step(C,dt){
  const d=C.data,p=C.p,v=C.v,t=C.t;
  d.decor[0].rotation.y=t*.19;d.decor[1].rotation.y=t*(.68+d.bank*.003);
  const tx=p.x-d.pivot.x,tz=p.z-d.pivot.z, rad=Math.hypot(tx,tz), e=C.keys.has('KeyE');
  if(C.ground&&e&&rad<27&&rad>7.2&&t>d.stance){v.y=Math.max(v.y,7.7);d.stance=t+.62;}
  const field=rad<27&&rad>6.2&&p.y<18&&(!C.ground||e);
  if(field){
    const a=Math.atan2(tz,tx);
    let da=0;
    if(d.theta!=null){const q=a-d.theta;da=Math.atan2(Math.sin(q),Math.cos(q));}
    d.theta=a;
    const side=rad>0?C.V(-tz/rad,0,tx/rad):C.V(1,0,0), rate=v.dot(side);
    if(Math.abs(rate)>2.7)d.spin=Math.sign(rate);
    if(e&&!d.boost){
      v.addScaledVector(side,(d.spin*19.5-rate)*2.0*dt);
      const radial=(v.x*tx+v.z*tz)/rad, pull=(13.5-rad)*3.55-radial*3.15-rate*rate/rad*.83;
      v.x+=tx/rad*pull*dt;
      v.z+=tz/rad*pull*dt;
      v.y+=(20.1+(4.8-p.y)*6.2-v.y*3.5)*dt;
    }
    if(C.speed>6){
      d.turn+=Math.abs(da);d.bank=Math.min(100,d.bank+Math.abs(da)*(e?48:33)+dt*(e?7.5:2.8));
      if(d.turn>6.0){d.turn=0;C.say('ORBIT COMPLETE');C.fx(p,0xffda8a,15);C.sound(585,.10);}
    }
  }else{d.theta=null;d.bank=Math.max(0,d.bank-dt*(C.ground?3.9:1.8));}
  d.peak=Math.max(d.peak,d.bank);
  const live=d.rivals.filter(x=>x.live);
  d.current=live.sort((a,b)=>a.g.position.distanceToSquared(p)-b.g.position.distanceToSquared(p))[0];
  if(C.tap('KeyQ')&&t>d.defend+.70){
    d.defend=t+.65;v.multiplyScalar(.57);v.y+=2.65;C.say('AIR BRAKE');C.sound(240,.09);
  }
  if(C.tap('KeyF')&&d.bank>=60&&d.current&&!d.boost&&t>=d.attackAt){
    const r=d.current, toward=r.g.position.clone().sub(p), dist=toward.length();
    if(dist<53){d.bank-=60;d.checked++;d.attackAt=t+1.05;d.boost={target:r,end:t+Math.min(1.35,.48+dist/36)};
      toward.addScaledVector(r.vel,Math.min(.40,dist*.012)).normalize();
      v.multiplyScalar(.31).addScaledVector(toward,35.5);v.y+=3.2;d.defend=t+.52;
      C.say('SHOULDER CHECK');C.fx(p,0xf7d489,24);C.sound(130,.22);}
  }
  if(d.boost){
   const b=d.boost;if(t>b.end||!b.target.live)d.boost=null;
   else{
    const dir=b.target.g.position.clone().sub(p),len=dir.length();
    if(len>.01){dir.addScaledVector(b.target.vel,Math.min(.17,len*.011));dir.normalize();
      const steer=1-Math.exp(-5.6*dt);v.lerp(dir.multiplyScalar(Math.max(29,C.speed)),steer);}
   }
  }
  for(const rival of d.rivals){
    if(!rival.live)continue;
    const q=rival.g, a=t*(.70+rival.id*.062)+rival.id*Math.PI*2/3+.35, radius=13.4+2.65*Math.sin(t*.89+rival.id);
    rival.last.copy(q.position);
    rival.shove.multiplyScalar(Math.exp(-dt*4.2));q.position.set(d.pivot.x+Math.cos(a)*radius,4.1+Math.sin(a*2.7+rival.id)*1.9,d.pivot.z+Math.sin(a)*radius).add(rival.shove);
    rival.vel.copy(q.position).sub(rival.last).divideScalar(dt);
    if(rival.vel.length()>80)rival.vel.set(0,0,0);
    q.rotation.y=-a; q.rotation.z=.26*Math.sin(a);
    rival.shield.visible=t>rival.safe; rival.shield.rotation.z=t*2.4;
    if(t<rival.safe||p.distanceToSquared(q.position)>2.38**2)continue;
    if(d.boost?.target===rival||C.speed>23&&p.y>1.55){
     d.score++;rival.hard--;rival.safe=t+1.15;rival.stagger=t+.55;rival.shove.copy(v).multiplyScalar(.16);
     v.multiplyScalar(.75);v.y+=1.5;d.boost=null;d.bank=Math.min(100,d.bank+14);d.grace=t+.67;
     C.fx(q.position,0xffcc71,25);C.sound(455,.18);C.say(rival.hard===0?rival.name+' ELIMINATED':'SHIELD BROKEN');if(rival.hard<=0){rival.live=false;q.visible=false;}
     if(d.score>=7){C.win('Ruler of the ring',`Seven shields broken in ${Math.ceil(t)} seconds. ${d.hull} hull plates remained.`);return;}
    }else if(t>=1.9&&t>d.lastHit+1.65&&t>d.grace&&t>d.defend&&!C.ground){
     d.lastHit=t;d.hull--;d.bank=Math.max(0,d.bank-21);v.add(C.V(p.x-q.position.x,1,p.z-q.position.z).normalize().multiplyScalar(8));
     C.fx(p,0xf9a772,18);C.sound(73,.23);C.say('HULL HIT · Q TO EVADE');
     if(d.hull<=0){C.lose('Orbit interrupted',`You broke ${d.score} of 7 shields. Use a launch or Q when a rival closes in.`);return;}
    }
  }
  if(t>=105){C.lose('Final bell',`You broke ${d.score} of 7 shields. Keep E held around the copper circle, then spend 60% with F.`);return;}
  d.qa={bank:d.bank,score:d.score,hull:d.hull,checked:d.checked};
  if(d.bank>=60&&d.current){C.target(d.current.g.position,d.current.name+' · F TO CHECK');}
  else C.target(C.V(0,2,-6.2),'COPPER ORBIT · HOLD E');
  C.hud('SHIELDS BROKEN',`${d.score} / 7`,`BANK ${Math.floor(d.bank)}% · HULL ${d.hull}/3 · ${Math.ceil(105-t)}S`);
 }
});
