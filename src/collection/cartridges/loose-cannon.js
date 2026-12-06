register({
 id:'loose-cannon',emergency:false,edition:'COPPER DISTRICT  /  RELAY TRIAL',playerColor:0x598779,title:'LOOSE CANNON',tagline:'Your counterweight refuses to stay put.',sky:0xc5cfad,land:0x9da97c,
 controls:'WASD steer · Mouse aim · LMB / RMB grapple · Q throw/recall sphere · Hold E to pay out the tether · Space jump/reel · F use the sphere as counterweight · R checkpoint',
 build(C){
  const {T,V,scene}=C,d=C.data,iron=0x4d625c,brass=0xdbad65,cream=0xd2b992,brick=0xb97a64,ink=0x354b44;
  const b=(o,x,y,z,sx,sy,sz,c)=>C.box(o,[x,y,z],[sx,sy,sz],c);
  const cyl=(g,x,y,z,r,h,c)=>C.mesh(g,new T.CylinderGeometry(r,r,h,14),c,x,y,z);
  const rot=(g,x,y,z,w,h,l,c,angle)=>{const m=b(g,x,y,z,w,h,l,c);m.rotation.z=angle;return m;};
  const shaft=(o,a,c,w,color)=>{const z=c.clone().sub(a),mid=a.clone().addScaledVector(z,.5),m=b(o,mid.x,mid.y,mid.z,w,z.length(),w,color);m.quaternion.setFromUnitVectors(V(0,1,0),z.normalize());return m;};
  const sites=['COPPER ROW','CISTERN YARD','HIGH FURNACE'];
  d.stages=[];d.segments=[];d.smoke=[];d.poles=[];d.c = V();d.cv=V();d.bearing=V(0,0,1);d.activeTargets=[];
  function mergeSite(g){
    // Reduce draw calls without flattening animated mechanisms, glints or part colliders.
    const objects=g.children.filter(o=>o.isMesh&&!o.isInstancedMesh&&!o.userData.dynamic&&!o.material.vertexColors&&o.geometry.type!=='TorusGeometry'&&o.geometry.attributes.normal);
    if(objects.length<3)return;
    const pos=[],norm=[],colors=[],v=V(),n=V(),nm=new T.Matrix3();
    for(const o of objects){
     o.updateMatrix();nm.getNormalMatrix(o.matrix);
     const a=o.geometry.attributes.position,b=o.geometry.attributes.normal,index=o.geometry.index,paint=o.material.color;
     for(let i=0;i<(index?index.count:a.count);i++){
      const j=index?index.getX(i):i;v.fromBufferAttribute(a,j).applyMatrix4(o.matrix);n.fromBufferAttribute(b,j).applyNormalMatrix(nm);
      pos.push(v.x,v.y,v.z);norm.push(n.x,n.y,n.z);colors.push(paint.r,paint.g,paint.b);
     }
     g.remove(o);
    }
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geometry.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));geometry.computeBoundingSphere();
    const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.84,side:T.DoubleSide}));
    mesh.castShadow=true;mesh.receiveShadow=true;g.add(mesh);
  }
  for(let i=0;i<3;i++){
   const y=0,z=i*39,iG=C.island({x:0,y,z,rx:15+i*2,rz:17,theme:'industrial'});
   C.house(iG,-9.15,-3.2,6.26,10.1,6.1+i*1.24,brick,0x77745b);
   C.house(iG,10.2,2.8,7.12,8.4,5.8+i*.9,0xbf9477,0x77837a);
   for(const x of [-11.0,11.4]){
    const height=x<0?8.4+i*1.2:7.8+i*.9;
    for(let j=0;j<2;j++){
     const xx=x+(j?1.24:-1.24),zz=x<0?-5.7:4.72;
     cyl(iG,xx,height*.58,zz,.48,height*.85,0xaf7956);
     cyl(iG,xx,height*1.01,zz,.68,.31,ink);
     for(let k=0;k<4;k++)cyl(iG,xx,height*.31+k*1.34,zz,.53,.064,brass);
     C.anchor(V(xx,height*1.03,zz),'CHIMNEY',iG);
     if(j===0){for(let k=0;k<3;k++){
      const puff=C.mesh(iG,new T.IcosahedronGeometry(1,0),0xaabab0,xx,height*1.06,zz);
      puff.castShadow=false;puff.userData.dynamic=true;d.smoke.push({puff,x:xx,y:height*1.04,z:zz,phase:k/3+i*.19});
     }}
    }
   }
   for(const z0 of [-8.1,5.5]){
    for(const x of [-4.95,4.95]){b(iG,x,3.15,z0,.23,6.3,.24,iron);b(iG,x,.23,z0,.66,.45,.63,cream);b(iG,x,6.32,z0,.72,.34,.61,brass);d.poles.push({x,z:z+z0,y,h:6.3});}
    b(iG,0,6.24,z0,10.24,.42,.68,iron);
    for(let k=0;k<12;k++)rot(iG,(k-5.5)*.83,6.36,z0-.39,.41,.21,.03,k%2?brass:cream,.25);
    C.anchor(V(-4.9,6.6,z0),'PIPE RAIL LEFT',iG);C.anchor(V(4.9,6.6,z0),'PIPE RAIL RIGHT',iG);
   }
   for(let x=-6.8;x<=6.8;x+=1.36){b(iG,x,.032,-10.65,.94,.06,.52,(Math.floor(x*100)%2===0)?brass:cream);}
   const targets=[];
   for(let j=0;j<2;j++){
    const p=V(j===0?0:0,[2.00,2.13,2.33][i],j===0?-2.5:7.86);
    const g=new T.Group();iG.add(g);g.position.copy(p);
    const hitRadius=1.57;
    const dish=cyl(g,0,0,.17,1.32,.45,iron);dish.rotation.x=Math.PI/2;
    const outer=C.ring(V(0,0,-.072),brass,1.18,g);
    const center=cyl(g,0,0,-.095,.56,.15,0xffd58a);center.rotation.x=Math.PI/2;
    for(let k=0;k<8;k++){const a=k*Math.PI/4;rot(g,Math.cos(a)*.90,Math.sin(a)*.90,-.16,.24,.12,.08,k%2?brass:cream,a);}
    for(const x of [-1.23,1.23]){
     b(iG,x,p.y*.42,p.z+.4,.25,p.y*.83,.29,iron);
     shaft(iG,V(x,.19,p.z+.98),V(x,p.y-.24,p.z+.22),.13,brass);
    }
    C.anchor(V(p.x,p.y+1.55,p.z),'STRIKE RELAY BEAM',iG);
    targets.push({g,p:V(0,y+p.y,z+p.z),hitRadius,center,outer,marked:false,angle:0});
   }
   const bridge=new T.Group();scene.add(bridge);bridge.position.set(0,y,z+14.3);
   const planks=[];
   if(i<2)for(let k=0;k<8;k++){
    const q=new T.Group();bridge.add(q);q.position.set(0,0,k*1.24);
    b(q,0,-.1,0,6.5,.22,1.244,k%2?0x85948a:0x6d8173);
    for(const x of [-3.12,3.12]){b(q,x,.54,0,.16,1.16,.15,iron);b(q,x,1.1,0,.14,.15,1.25,brass);}
    const col=C.solid(q,0,-.10,0,6.49,.23,1.25);col.active=false;
    planks.push({q,col});
   }
   bridge.visible=false;
   mergeSite(iG);
   d.stages.push({iG,y,z,name:sites[i],targets,bridge,planks});
  }
  d.orb=new T.Group();scene.add(d.orb);
  C.mesh(d.orb,new T.IcosahedronGeometry(1.04,2),0x536662,0,0,0);
  const band=cyl(d.orb,0,0,0,1.068,.36,brass);band.rotation.z=.56;
  const band2=cyl(d.orb,0,0,0,1.046,.18,0xaf9b74);band2.rotation.x=Math.PI/2;band2.rotation.y=-.36;
  for(let k=0;k<12;k++){
   const a=k*Math.PI/6;C.mesh(d.orb,new T.SphereGeometry(.10,6,4),cream,Math.cos(a)*1.035,0,Math.sin(a)*1.035);
  }
  d.anchor=C.anchor(V(0,.43,0),'COUNTERWEIGHT',d.orb);d.anchor.active=false;
  for(let k=0;k<2;k++)d.segments.push(b(scene,0,0,0,.075,1,.075,ink));
  C.setSpawn(V(0,1,-11.5));
 },
 start(C){const d=C.data;d.index=0;d.stage=0;d.lastThrow=0;d.flight=false;d.resetting=false;d.end=false;d.wrap=false;d.guide=null;d.length=10;d.swing=0;d.best=0;d.pullDelay=0;d.c.copy(C.p);d.cv.set(0,0,0);C.say('THROW THE COUNTERWEIGHT AT THE AMBER RELAY');},
 step(C,dt){
  const {V}=C,d=C.data,p=C.p,v=C.v, orb=d.orb;
  if(d.end)return;
  d.smoke.forEach(q=>{const t=(C.t*.41+q.phase)%1;q.puff.position.set(q.x+t*2.05,q.y+t*3.8,q.z+t*.39);q.puff.scale.setScalar(.18+.60*Math.sin(t*Math.PI));q.puff.rotation.y=t*1.6;});
  d.lastThrow=Math.max(0,d.lastThrow-dt);d.pullDelay=Math.max(0,d.pullDelay-dt);d.swing=Math.max(0,d.swing-dt);
  const gate=d.stages[d.stage],goal=gate.targets[d.index%2], dir=C.dir(), aiming=C.flat(),carry=p.clone().addScaledVector(aiming,-.57).addScaledVector(C.right(),-1.43).add(V(0,.38,0));
  const to=d.c.clone().sub(p);
  if(C.tap('KeyQ')&&d.lastThrow===0){
   d.lastThrow=.24;
   if(d.flight||d.wrap){d.flight=false;d.wrap=false;d.resetting=true;d.anchor.active=false;C.say('REELING IN');C.sound(184,.12);}
   else{
    d.flight=true;d.resetting=false;d.length=16;d.c.copy(p).add(V(0,.82,0)).addScaledVector(dir,1.18);
    d.cv.copy(v).multiplyScalar(.46).addScaledVector(dir,26).add(V(0,1.9,0));
    v.addScaledVector(aiming,-2.3);d.anchor.active=true;C.say('COUNTERWEIGHT AWAY');C.sound(97,.18);
   }
  }
  if(C.keys.has('KeyE')&&!d.flight&&!d.resetting){
   if(!d.wrap){d.wrap=true;d.c.copy(carry).addScaledVector(aiming,1.8);d.cv.copy(v).addScaledVector(aiming,5);d.length=3.7;}
   d.length=Math.min(11.5,d.length+dt*5);d.anchor.active=true;
  }
  if(C.tap('KeyF')&&(d.flight||d.wrap)&&d.pullDelay===0){
   const length=to.length();if(length>2.4&&length<34){const vect=to.normalize();
    v.addScaledVector(vect,Math.min(15,7+length*.66));v.y+=4.2;d.cv.addScaledVector(vect,-3.4);
    d.pullDelay=.68;d.swing=.85;C.say('COUNTERWEIGHT VAULT');C.fx(p,0xe6c78a,11);C.sound(147,.15);}
  }
  if(d.resetting){
   d.guide=null;d.c.lerp(carry,1-Math.exp(-dt*12));if(d.c.distanceToSquared(carry)<.26){d.resetting=false;d.c.copy(carry);d.cv.set(0,0,0);}
  }else if(d.flight||d.wrap){
   const a=p.clone().add(V(0,.67,0)), diff=d.c.clone().sub(a), dd=diff.x*diff.x+diff.z*diff.z;
   let pok=null,best=Infinity;
   if(dd>1)for(const pole of d.poles){
    const k=((pole.x-a.x)*diff.x+(pole.z-a.z)*diff.z)/dd;
    if(k<.13||k>.89)continue;
    const x=a.x+k*diff.x,z=a.z+k*diff.z,y=a.y+k*diff.y;
    if(y<pole.y+.10||y>pole.y+pole.h-.25)continue;
    const cost=Math.hypot(x-pole.x,z-pole.z);
    if(cost<(d.guide?.pole === pole ? .38 : .231)&&cost<best){
     best=cost;const side=Math.sign((x-pole.x)*diff.z-(z-pole.z)*diff.x)||1;
     const scale=.20/Math.sqrt(dd);
     pok={pole,anchor:V(pole.x+diff.z*scale*side,y,pole.z-diff.x*scale*side)};
    }
   }
   if(pok&&!d.guide&&d.lastThrow===0){C.say('TETHER WRAPPED · LEVERAGE');C.sound(235,.11);}
   d.guide=pok;
   const pivot=pok?pok.anchor:a, chord=d.c.clone().sub(pivot), length=chord.length(), l=length+(pok?a.distanceTo(pivot):0);
   const lmax=d.wrap?d.length:d.length+5;
   if(l>lmax&&length>.01){chord.divideScalar(length);const stretch=l-lmax,relative=d.cv.clone().sub(v).dot(chord);
    const torque=Math.max(0,stretch*15+relative*2.8);d.cv.addScaledVector(chord,-dt*torque);
    v.addScaledVector(pok?pivot.clone().sub(a).normalize():chord,dt*torque*(d.flight?.245:.32));
   }
   if(d.wrap&&!C.keys.has('KeyE'))d.length=Math.max(3.6,d.length-dt*7.4);
   d.cv.y-=dt*(d.flight?13.5:19);d.cv.multiplyScalar(1-dt*(d.flight?.22:.42));
   const previous=d.c.clone();
   d.c.addScaledVector(d.cv,dt);d.best=Math.max(d.best,d.cv.length());
   const foot=C.floorAt(d.c.x,d.c.z,previous.y-1.04+.12);
   if(d.c.y<foot+1.04&&d.cv.y<0){
     const impact=-d.cv.y;d.c.y=foot+1.04;d.cv.y=impact*(d.flight?.43:.22);d.cv.x*=.965;d.cv.z*=.965;
     if(impact>6)C.fx(d.c.clone().add(V(0,-.85,0)),0xd4bd8d,5);
   }
   const speed=d.cv.length(),dStep=d.c.clone().sub(previous);
   const point=previous.clone().addScaledVector(dStep,Math.max(0,Math.min(1,goal.p.clone().sub(previous).dot(dStep)/Math.max(dStep.lengthSq(),1e-8))));
   if(!goal.marked&&speed>8.2&&goal.p.distanceToSquared(point)<(goal.hitRadius+1.05)**2){
    goal.marked=true;d.index++;d.cv.multiplyScalar(.50);d.cv.y+=4.1;d.flight=false;d.wrap=false;d.resetting=true;d.anchor.active=false;
    C.fx(goal.p,0xffc977,26);C.sound(81,.36);C.sound(395,.13);C.say('RELAY '+d.index+' OF SIX');
    if(d.index%2===0){
     gate.bridge.visible=true;gate.planks.forEach(({col})=>{col.active=true;});
     if(d.index===6){goal.center.material=goal.center.material.clone();goal.center.material.color.setHex(0x87bc96);d.end=true;d.qa={relays:d.index,peak:d.best};C.win('LINE OPEN','Six relays connected. Maximum counterweight speed: '+Math.round(d.best)+' m/s.');return;}
     d.stage++;const n=d.stages[d.stage];C.checkpoint(V(0,n.y+1,n.z-11.5),0);C.say('BRIDGE ONLINE · '+n.name);
    }
   }
   if(d.c.y<-15||d.c.distanceToSquared(p)>2600){d.wrap=false;d.flight=false;d.resetting=true;d.anchor.active=false;C.say('COUNTERWEIGHT AUTO-RECALL');}
  }else{d.c.lerp(carry,1-Math.exp(-dt*18));}
  if(d.c.distanceToSquared(p)>3600){d.c.copy(carry);d.cv.set(0,0,0);d.flight=false;d.wrap=false;d.resetting=false;d.anchor.active=false;}
  orb.position.copy(d.c);orb.rotation.x+=dt*d.cv.z*.35;orb.rotation.z-=dt*d.cv.x*.35;
  const from=p.clone().add(V(.31,.41,0)),tip=d.c,mid=d.guide?.anchor??from.clone().lerp(tip,.5);
  if(!d.guide)mid.y-=d.flight?.45:.25;
  const lines=[[from,mid],[mid,tip]];
  lines.forEach(([a,b],i)=>{const dx=b.clone().sub(a),o=d.segments[i];o.position.copy(a).addScaledVector(dx,.5);o.scale.y=dx.length();o.quaternion.setFromUnitVectors(V(0,1,0),dx.normalize());o.visible=d.flight||d.wrap||d.resetting;});
  for(const stage of d.stages)for(const a of stage.targets)if(a.marked){a.angle+=(.99-a.angle)*dt*7;a.g.rotation.x=a.angle;if(!a.green){a.center.material=a.center.material.clone();a.center.material.color.setHex(0x8bbf91);a.green=true;}}
  const stage=d.stages[d.stage], next=stage.targets[d.index%2];d.qa={relays:d.index,stage:d.stage+1,flight:d.flight,wrapping:d.wrap,postWrap:!!d.guide,recalling:d.resetting,ball:d.c.toArray(),target:next.p.toArray()};
  C.hud('RELAYS',String(d.index).padStart(2,'0')+' / 06',d.swing?'VAULT · TETHER PULL':d.flight?'F VAULT ON THE BALL · Q RECALL':'Q THROW · E PAY OUT · '+stage.name);
  C.target(next.p,'STRIKE RELAY');
 }
});
