register({
 id:'wrecking-crew',emergency:false,edition:'SKYWORKS  /  DEMOLITION PERMIT',playerColor:0xd49a49,title:'WRECKING CREW',tagline:'The old skyworks are coming down.',sky:0xe1d6b9,land:0xd2bb85,
 controls:'WASD steer · Mouse aim · LMB / RMB grapple · Space jump/reel · Hold E at the ball to ride it; W/S pumps the swing · R checkpoint',
 build(C){
  const {T,V,scene}=C,d=C.data,steel=0x44565b,ink=0x23333b,brass=0xc6934b,edge=0xe9c985,iron=0x666f68;
  d.stages=[]; d.bits=[];
  const hue=[0xc78361,0xbb7051,0xd38c64], work=['DEPOT 01','FOUNDRY 02','CROWN 03'];
  const mesh=(p,g,c,x,y,z)=>C.mesh(p,g,c,x,y,z), b=(p,x,y,z,w,h,l,c)=>C.box(p,[x,y,z],[w,h,l],c);
  const cyl=(p,x,y,z,r,h,c)=>mesh(p,new T.CylinderGeometry(r,r,h,12),c,x,y,z);
  const beam=(p,a,z,w,col)=>{const dd=z.clone().sub(a),q=a.clone().addScaledVector(dd,.5),o=b(p,q.x,q.y,q.z,w,dd.length(),w,col);o.quaternion.setFromUnitVectors(V(0,1,0),dd.normalize());return o};
  const truss=(g,x,y,z,width,height)=>{const sides=[-1,1];for(const i of sides){for(const j of sides){const xx=x+i*width/2,zz=z+j*width/2;b(g,xx,y+height/2,zz,.22,height,.22,steel);b(g,xx,y+.22,zz,.62,.44,.62,edge);}for(let yy=1.5;yy<height;yy+=2.2){for(const j of sides){
   const xx=x+i*width/2,za=z+j*width/2;
   beam(g,V(xx,y+yy-.9,z-width/2),V(xx,y+yy+.86,z+width/2),.13,j===i?brass:iron);
   beam(g,V(x-width/2,y+yy-.9,za),V(x+width/2,y+yy+.86,za),.13,j===i?brass:steel);
  }}}};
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
   const z=[0,42,86][i], h=0, I=C.island({x:0,y:h,z,rx:17+i*1.4,rz:18.2,theme:'industrial'});
   I.name=work[i];const col=hue[i];
   const pivot=V(0,11.3-i*.7,1),radius=1.35,L=8.35-i*.64;
   const stand=V(0,h,z-10),target=V(0,h+3.45,z+7.08);
   const gg=new T.Group();gg.position.copy(pivot);I.add(gg);
   const ball=new T.Group(); gg.add(ball);ball.position.y=-L;
   mesh(ball,new T.IcosahedronGeometry(radius,2),0x48575d,0,0,0);
   const belt=cyl(ball,0,0,0,radius*1.015,.31,iron);belt.rotation.z=.29;
   const belt2=cyl(ball,0,0,0,radius*1.025,.18,brass);belt2.rotation.x=Math.PI/2;
   for(let k=0;k<8;k++){const a=k*Math.PI/4;
     mesh(ball,new T.SphereGeometry(.122,7,5),edge,Math.cos(a)*radius,0,Math.sin(a)*radius);
   }
   cyl(ball,0,radius+.18,0,.35,.53,0x616968);
   C.anchor(V(0,.53,0),'WRECKING BALL',ball);
   const cable=beam(gg,V(0,-.05,0),V(0,-L+radius+.41,0),.083,ink);
   truss(I,-11,0,1,3.1,pivot.y+.2);truss(I,11,0,1,3.1,pivot.y+.2);
   for(const x of [-11,11]) {
    b(I,x,.43,1,3.95,.86,3.86,iron);
    b(I,x,pivot.y+.42,1,3.3,.52,3.37,brass);
    C.solid(I,x,pivot.y*.5,1,2.9,pivot.y,2.9);
    cyl(I,x,pivot.y+.83,1,.24,.55,0xbd6749);
    C.anchor(V(x,pivot.y+.7,1),'TRUSS UPPER RAIL',I);
   }
   for(const dz of [-.72,.72]){
    b(I,0,pivot.y+.14,1+dz,24.1,.38,.17,brass);
    for(let x=-11;x<11;x+=2.2)beam(I,V(x,pivot.y-.94,1+dz),V(x+2.2,pivot.y+.16,1+dz),.12,steel);
   }
   b(I,0,pivot.y-.94,1,24.2,.36,1.5,steel);
   const block=new T.Group();I.add(block);block.position.set(0,0,7.76);
   const wall=[];
   b(block,-4.52,2.9,0,1.03,5.8,1.3,edge);b(block,4.52,2.9,0,1.03,5.8,1.3,edge);
   b(block,0,5.64,0,9.1,.43,1.32,steel);
   for(let row=0;row<6;row++)for(let j=0;j<9;j++){
     const x=(j-4)*.94, y=.48+row*.86;
     const raised=((row+j*3)%7===0?.08:0);
     const o=b(block,x,y,raised,.91,.819,1.03,(j+row*3)%6===0?0xe8ad74:col);
     wall.push(o);
   }
   const border=C.ring(V(0,3.2,-.58),0xffd57e,1.45,block); if(border)border.scale.z=.3;
   for(let j=0;j<6;j++)b(block,(j-2.5)*1.4,5.63,-.69,.86,.22,.08,j%2?brass:ink);
   const collision=C.solid(block,0,2.67,0,8.86,5.32,1.03);
   // Contractor sheds, floodlights and walkable permit bridge.
   C.house(I,-10.6,-8.72,7.3,5.9,3.6,0xccbaa0,0x666f68);
   C.house(I,10.4,-9.6,5,7.2,4.6,0xb99073,0x526d71);
   for(const x of [-9.8,9.8]){
    cyl(I,x,2.35,-14,.115,4.8,steel);
    b(I,x,4.65,-13.84,.9,.53,.41,ink);b(I,x,4.6,-13.6,.67,.30,.048,0xfbe0a2);
    b(I,x,.18,-14,.63,.37,.62,iron);
    const scaff=new T.Group();I.add(scaff);scaff.position.set(x,0,10);
    truss(scaff,0,0,0,2.22,4.7);b(scaff,0,4.48,0,3.4,.25,3.35,iron);
    for(let k=0;k<4;k++)b(scaff,(k-1.5)*.99,.5,2.6,.87,1,.9,k%2?col:brass);
    C.anchor(V(0,4.57,0),'SERVICE PLATFORM',scaff);
   }
   for(let j=0;j<9;j++){const x=(j-4)*.60;b(I,x,.052,-8, .29,.072,.31,j%2?brass:0xccc28a);}
   for(const x of [-3.47,3.47])for(let j=0;j<5;j++){
    b(I,x,.47,-14+j*1.25,.12,.95,.12,iron);
    b(I,x,.85,-13.64+j*1.25,.15,.102,.97,brass);
   }
   for(const z2 of [-14.6,13.95]){
      const x=z2<0?-7.15:10.7;
      b(I,x,.45,z2,3.2,.86,2.35,0x9c8064);
      for(let k=0;k<5;k++)b(I,x-1.43+k*.70,.47,z2-1.16,.12,.82,.05,0xc49a65);
      const sp=cyl(I,x,.93,z2,.71,.25,steel);sp.rotation.y=.3;
      for(let k=0;k<8;k++){const a=k*Math.PI/4;b(I,x+Math.cos(a)*.58,1.06,z2+Math.sin(a)*.58,.09,.08,.09,edge);}
    }
    const mastX=i===1?-12.0:12.2,mastZ=7.55;
    const mastH=8.0+i*2.3;
    truss(I,mastX,0,mastZ,1.45,mastH);
    const craneDir=i===1?1:-1;
    for(const y2 of [mastH,mastH+.72])b(I,mastX+craneDir*2.3,y2,mastZ,6.6,.22,.48,brass);
    for(let k=0;k<6;k++)beam(I,V(mastX+craneDir*(k-1)*.91,mastH,mastZ),V(mastX+craneDir*k*.91,mastH+.73,mastZ),.075,steel);
    b(I,mastX-craneDir*1.13,mastH-.22,mastZ,.92,.78,1.18,ink);
    const hookX=mastX+craneDir*5.04;
    b(I,hookX,mastH-1.75,mastZ,.055,3.49,.05,ink);
    const hook=cyl(I,hookX,mastH-3.44,mastZ,.26,.42,brass);
    C.anchor(V(hookX,mastH-3.54,mastZ),'SALVAGE CRANE HOOK',I);
    const mark=C.ring(V(0,2.75,-2.1),0xffc476,1.58,I);
   const bridge=new T.Group();scene.add(bridge);
   bridge.position.set(0,h,z+15.5);
   const len=i===0?12.6:i===1?14.8:0;
   const boards=[];
   if(i<2){
     for(let k=0;k<11;k++){
      const q=new T.Group();bridge.add(q);q.position.set(0,0,k*len/10);
      b(q,0,-.147,0,7,.275,len/10+.012,k%2?0x8a7662:0xa18a6c);
      for(const x of [-3.40,3.40]){b(q,x,.54,0,.135,.95,.135,steel);b(q,x,.94,0,.17,.14,len/10+.03,brass);}
      const solid=C.solid(q,0,-.14,0,7,.29,len/10+.014);solid.active=false;
      boards.push({q,solid});
     }
     bridge.visible=false;
   }
   mergeSite(I);
   d.stages.push({I,pivot,gg,ball,cable,radius,L,stand,target,wall,block,collision,border,mark,bridge,boards,theta:0,w:0,open:false}); 
  }
  C.setSpawn(d.stages[0].stand.clone().add(V(0,1,0)));
 },
 start(C){
  const d=C.data;d.active=0;d.ride=false;d.bridges=0;d.fin=false;d.cool=0;d.wtest=0;d.stages.forEach(s=>{s.theta=-.25;s.w=0;});
  C.say('HOLD E NEAR THE BALL, THEN PUMP WITH W');
 },
 step(C,dt){
  const {V,T}=C,d=C.data;
  if(d.fin)return;
  d.cool=Math.max(0,d.cool-dt);
  let active=d.stages[d.active], rideAllowed=C.keys.has('KeyE');
  for(let i=0;i<d.stages.length;i++){
   const s=d.stages[i],world=V();
   s.ball.getWorldPosition(world);
   const orbNear=world.distanceTo(C.p);
   const cable=C.cables?.some(k=>k?.a?.name==='WRECKING BALL'&&k.a.p.distanceTo(world)<3);
   if(i===d.active&&!s.open&&!d.ride&&(rideAllowed&&orbNear<5.25||cable&&rideAllowed&&orbNear<7.4)){d.ride=true;d.cool=.10;C.say('HITCHED · PUMP THE ARC');C.sound(220,.12);}
   const occupied=i===d.active&&d.ride&&!s.open;
   if(occupied&&!rideAllowed&&d.cool===0){d.ride=false;const dz=Math.cos(s.theta)*s.L*s.w,dy=Math.sin(s.theta)*s.L*s.w;C.v.add(V(0,dy+2.8,dz));}
   const pull=cable&&!occupied?Math.sign(C.p.z-world.z)*.31:0;
   const f=(C.keys.has('KeyW')?1:0)-(C.keys.has('KeyS')?1:0);
   let drive=occupied?(f?(Math.sign(f)*2.35):0):pull;
   if(occupied&&f===1&&s.theta<.60)drive+=.72;
   s.w+=dt*(-2.12*Math.sin(s.theta)-s.w*(occupied?.53:.29)+drive);
   s.w=Math.max(-2.2,Math.min(2.2,s.w));s.theta+=s.w*dt;
   if(s.theta>1.13||s.theta< -1.10){s.theta=Math.max(-1.10,Math.min(1.13,s.theta));s.w*=-.31;}
   s.gg.rotation.x=-s.theta;
   s.ball.getWorldPosition(world);
   if(i===d.active&&!s.open&&d.ride){
    C.dragLines=true;
    C.p.lerp(world.clone().add(V(.0,-1.45,-1.4)),Math.min(1,dt*12.5));
    C.v.set(0,Math.sin(s.theta)*s.L*s.w,Math.cos(s.theta)*s.L*s.w);
   }
   if(i===d.active&&!s.open&&world.z+s.radius>=s.target.z+.12&&s.w>.38){
    s.open=true;d.ride=false;d.bridges++;d.qa={demolitions:d.bridges,stage:d.active+1,riding:false};s.collision.active=false;
    if(s.border)s.border.visible=false;
    s.mark.visible=false;s.bridge.visible=true;
    s.boards.forEach((a,j)=>{a.solid.active=true;a.q.userData.deploy=j*.025;});
    for(const o of s.wall){const p=V();o.getWorldPosition(p);C.fx(p,o.material.color.getHex(),2);const fragment=o.clone();fragment.position.copy(p);C.scene.add(fragment);d.bits.push({fragment,v:V((Math.random()-.5)*8,3+Math.random()*5,9+Math.random()*8),age:0});o.visible=false;}
    C.v.set(C.v.x,Math.max(1.9,C.v.y),Math.min(9,Math.max(2,C.v.z)));
    C.sound(78,.35);C.say(i<2?'WALL DOWN · PERMIT BRIDGE OPEN':'CROWN WALL DOWN');
    if(i===2){d.fin=true;C.win('SITE CLEARED','Three certified demolitions. Two new routes. Nothing fell until you made it.');return;}
    d.active++;const next=d.stages[d.active];C.checkpoint(next.stand.clone().add(V(0,1,0)),0);
   }
   for(const a of s.boards){if(!s.open)continue;const time=a.q.userData.deploy;if(time>0)a.q.userData.deploy=time-dt;a.q.rotation.x=time>0?-.47: a.q.rotation.x*(1-dt*7);}
  }
  for(let i=d.bits.length-1;i>=0;i--){const q=d.bits[i];q.age+=dt;q.v.y-=dt*15;q.fragment.position.addScaledVector(q.v,dt);q.fragment.rotation.x+=dt*6;q.fragment.rotation.z+=dt*3.5;if(q.age>2){C.scene.remove(q.fragment);d.bits.splice(i,1);}}
  active=d.stages[d.active];const wp=V();active.ball.getWorldPosition(wp);d.qa={demolitions:d.bridges,stage:d.active+1,riding:d.ride,ball:wp.toArray(),angular:active.theta};
  C.hud('PERMIT',String(d.bridges).padStart(2,'0')+' / 03',d.ride?'PUMP WITH W TO DRIVE THE BALL':'HOLD E BY THE BALL · OR GRAPPLE TO IT');
  C.target(wp,d.ride?'DRIVE THE ARC':'WRECKING BALL');
 }
});
