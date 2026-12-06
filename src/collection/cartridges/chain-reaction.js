register({
 id:'chain-reaction',emergency:false,edition:'CASCADE WORKS  /  IMPACT COURSE',playerColor:0xa95e46,title:'CHAIN REACTION',tagline:'You hit the first wall. The rest is physics.',sky:0xaccec5,land:0xb5b583,
 controls:'WASD steer · Mouse aim · LMB / RMB grapple · Space jump/reel · E dive while airborne · Build speed and hit the striped walls squarely',
 build(C){
  const {T,V,scene}=C,d=C.data;
  const dark=0x38463e,grey=0x6d8177,lime=0xe9cc69,fire=0xcf7550,red=0xa65b47;
  const b=(o,x,y,z,sx,sy,sz,c)=>C.box(o,[x,y,z],[sx,sy,sz],c);
  const cylinder=(g,x,y,z,r,h,c)=>C.mesh(g,new T.CylinderGeometry(r,r,h,10),c,x,y,z);
  const stringer=(g,a,z,w,col)=>{const delta=z.clone().sub(a),q=a.clone().addScaledVector(delta,.5),o=b(g,q.x,q.y,q.z,w,delta.length(),w,col);o.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize());return o;};
  const path=(g,z,length,width=.9)=>{for(let c=0;c<7;c++)b(g,0,.026,z+(c-3)*length/7,width,.05,length/10,c%2?lime:0x9f8052);};
  function scaffold(g,x,z,h){
   for(const a of [-1,1])for(const c of [-1,1]){
    b(g,x+a*1.2,h*.5,z+c*1.25,.12,h,.12,dark);
    b(g,x+a*1.2,.12,z+c*1.25,.55,.24,.54,grey);
   }
   for(let y=1.5;y<h;y+=2.3){
    b(g,x,y,z,2.64,.16,2.78,grey);
    for(const a of [-1,1]){
     stringer(g,V(x+a*1.22,y-1.35,z-1.28),V(x+a*1.22,y+.74,z+1.28),.11,lime);
     stringer(g,V(x-1.2,y-1.35,z+a*1.28),V(x+1.2,y+.74,z+a*1.28),.11,grey);
    }
   }
   b(g,x,h,z,3.14,.2,3.16,lime);C.anchor(V(x,h+.22,z),'SCAFFOLD HEAD',g);
   C.solid(g,x,h-.09,z,3.1,.2,3.1);
  }
  d.decks=[];d.debris=[];d.fuses=[];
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
   const y=0,z=i*37,targetZ=z+3;
   const g=C.island({x:0,y,z,rx:18+i*1.1,rz:15.75,theme:'construction'});
   const poster=new T.Group();g.add(poster);poster.position.set(0,0,3);
   const strip=[];
   for(let r=0;r<5;r++)for(let j=0;j<9;j++){
    const x=(j-4)*.85,yy=.48+r*.79;
    strip.push(b(poster,x,yy,0,.823,.753,.55,(r+j)%5===0?0xe4b376:(r+j)%9===0?0xb57453:fire));
   }
   for(const s of [-1,1]){
     b(g,s*4.59,2.22,3,1,4.44,1.13,grey);
     C.solid(g,s*4.59,2.22,3,1,4.44,1.13);
     b(g,s*4.58,.13,3,1.42,.26,1.58,dark);
     for(let j=0;j<6;j++)b(g,s*4.57,1.0+j*.48,2.386,.53,.24,.09,j%2?lime:dark);
   }
   b(g,0,4.20,3,10.2,.46,1.11,dark);
   for(let x=-4;x<=4;x+=1)b(g,x,4.18,2.39,.66,.22,.1,lime);
   const fuses=[];
   for(let j=0;j<5+i;j++){
    const m=new T.Group();g.add(m);m.position.set(j%2?7.3:-7.3,0,5.8+j*1.69);
    b(m,0,.16,0,2.22,.31,1.87,dark);
    const hinge=new T.Group();m.add(hinge);hinge.position.y=.34;
    b(hinge,0,1.16,0,1.68,2.30,.48,j%2?lime:grey);
    b(hinge,0,1.81,-.27,.86,.32,.07,0xf1d8a3);
    for(let k=0;k<4;k++)b(hinge,(k-1.5)*.30,.59,-.269,.16,.11,.07,red);
    fuses.push({m,hinge,ang:0,omega:0,fired:false});
   }
   scaffold(g,-8.5,-4.75,8.9+i*1.5);scaffold(g,8.5,-6,7.9+i*1.7);
   C.house(g,-12.4,4,6,7.8,7.9,0xbe8970,0x72867e);
   C.house(g,12.5,2,7.1,5.25,5.4,0xc5a788,0x687873);
   for(const x of [-12.25,12.26]){
    cylinder(g,x,3.56,-9.14,1.28,7.13,red);
    cylinder(g,x,7.3,-9.14,1.49,.38,grey);
    for(let k=0;k<4;k++)cylinder(g,x,1.3+k*1.54,-9.14,1.31,.12,0xb28d68);
    C.anchor(V(x,7.73,-9.14),'SILO RIM',g);
    const tank=cylinder(g,x*.81,1.66,8.1,.68,4.8,grey);tank.rotation.x=Math.PI/2;
   }
   for(let k=0;k<4;k++){const x=(k-1.5)*1.57;
    b(g,x,.092,-1.92,1.45,.17,2.53,dark);
    b(g,x,.199,-1.90,1.19,.044,2.29,lime);
    for(let j=0;j<3;j++){const mark=b(g,x, .232,-2.48+j*.57,.72,.031,.14,dark);mark.rotation.y=j%2?.20:-.20;}
   }
   path(g,-12.7,4.4);
   // Concrete mixer trucks and patterned inspection pavilions make the site read at a distance.
   for(const side of [-1,1]){
    const x=side*7.6,q=-11.65;
    b(g,x,.6,q,1.49,.34,3.12,dark);
    for(const sx of [-1,1])for(const z2 of [-.97,.99]){
     const tire=cylinder(g,x+sx*.77,.40,q+z2,.37,.14,dark);tire.rotation.z=Math.PI/2;
     const hub=cylinder(g,x+sx*.86,.40,q+z2,.17,.08,grey);hub.rotation.z=Math.PI/2;
    }
    b(g,x,1.26,q+1.0,1.43,1,.95,lime);b(g,x,1.48,q+1.482,1.18,.45,.06,0x495e5c);
    const tank=cylinder(g,x,1.24,q-.47,.67,1.86,0x78897d);tank.rotation.x=Math.PI/2+.22;
    for(const z2 of [-.98,-.42,.21]){
     const seam=cylinder(g,x,1.22-(z2+.47)*.18,q+z2,.697,.11,z2<-.6?fire:0xdcc4a0);seam.rotation.x=Math.PI/2+.22;
    }
   }
   const bridge=new T.Group();scene.add(bridge);bridge.position.set(0,y,z+13.85);
   const planks=[];
   if(i<2)for(let k=0;k<9;k++){
    const obj=new T.Group();bridge.add(obj);obj.position.set(0,0,k*1.15);
    b(obj,0,-.12,0,6.13,.23,1.16,k%2?grey:0x6d7366);
    for(const s of [-1,1])b(obj,s*2.91,.025,0,.18,.26,1.184,k%2?lime:dark);
    const col=C.solid(obj,0,-.10,0,6.13,.22,1.17);col.active=false;
    planks.push({obj,col});
   }
   bridge.visible=false;
   mergeSite(g);
   d.decks.push({y,z,targetZ,g,poster,strip,fuses,bridge,planks,done:false,time:-1,wall:C.solid(poster,0,1.89,0,7.68,3.7,.55),need:12+i*3});
  }
  C.setSpawn(V(0,1,-12.8));
 },
 start(C){const d=C.data;d.n=0;d.falls=0;d.top=0;d.end=false;d.cool=0;d.flash=0;d.prev=C.p.clone();d.pl=0;C.say('SWING OR SPRINT THROUGH THE STRIPED GATE');},
 step(C,dt){
  const {V}=C,d=C.data;if(d.end)return;
  d.cool=Math.max(0,d.cool-dt);d.top=Math.max(d.top,Math.hypot(C.v.x,C.v.z));d.flash=Math.max(0,d.flash-dt);
  const s=d.decks[d.n];
  const p=C.p,v=C.v;
  // A small launch belt makes every mandatory gate learnable on foot. Swinging is faster.
  if(d.cool===0&&!s.done&&Math.abs(p.x)<3.1&&p.z>s.z-3.20&&p.z<s.z-.58&&Math.abs(p.y-(s.y+1))<1.6&&v.z>5.0){
   v.z=Math.max(v.z,s.need+10);v.y=Math.max(v.y,1.65);d.cool=1;
   C.fx(V(p.x,s.y+.25,p.z),0xe4bd76,8);C.sound(164,.13);C.say('BELT BOOST');
  }
  if(C.tap('KeyE')&&!C.ground&&d.flash===0){v.y=Math.min(v.y,-12);v.addScaledVector(C.flat(),8);d.flash=.55;}
  // The spring route hits the face rather than allowing a low-speed hop around it.
  const front=s.targetZ-.275,reach=.49+Math.max(0,v.z*dt)+.018;
  if(!s.done&&p.z<=front&&p.z+reach>=front&&Math.abs(p.x)<4.32&&p.y<s.y+4.74&&p.y>s.y-.96){
   const approach=v.z; // Do not treat a recall/teleport as impact speed.
   if(approach>=s.need){
    s.done=true;s.time=0;s.wall.active=false;
    for(let i=0;i<s.strip.length;i++){
     const o=s.strip[i],wp=V();o.getWorldPosition(wp);o.visible=false;
     const chunk=o.clone();chunk.visible=true;chunk.position.copy(wp);C.scene.add(chunk);
     d.debris.push({chunk,v:V((i%9-4)*1.55,2+(i%5)*.88,8+(i%4)),age:0});
    }
    v.z*=.84;C.fx(V(0,s.y+2,s.targetZ),0xd6a06b,20);C.sound(67,.35);C.say('WALL SHATTERED · CHAIN IGNITED');
   }else if(p.z>front-1&&v.z>0&&d.flash===0){C.say('TOO SLOW · NEED '+s.need+' M/S');d.flash=.65;}
  }
  for(const a of d.decks){
   if(!a.done)continue;a.time+=dt;
   for(let j=0;j<a.fuses.length;j++){
    const f=a.fuses[j];
    if(a.time>.10+j*.14&&!f.fired){f.fired=true;f.omega=3.8;const pt=V();f.m.getWorldPosition(pt);C.fx(pt.add(V(0,1.1,0)),0xe9c275,11);C.sound(115+j*21,.12);}
    if(f.fired&&f.ang<1.40){f.ang=Math.min(1.42,f.ang+f.omega*dt);f.omega+=4.8*dt;f.hinge.rotation.x=f.ang;}
   }
  }
  if(s.done&&s.time>(d.n===2?1.26:.89)){
   if(d.n===2){d.end=true;d.qa={destroyed:3,maxSpeed:d.top};C.win('FULL CASCADE','All three starter walls down. Peak swing speed: '+Math.round(d.top)+' m/s.');return;}
   s.bridge.visible=true;
   s.planks.forEach(({col})=>col.active=true);
   d.n++;const n=d.decks[d.n];C.checkpoint(V(0,n.y+1,n.z-11.8),0);C.say('BRIDGE DEPLOYED · NEXT GATE');
  }
  for(let i=d.debris.length-1;i>=0;i--){
   const q=d.debris[i];q.age+=dt;q.v.y-=dt*17;q.chunk.position.addScaledVector(q.v,dt);
   if(q.chunk.position.y< s.y+.13&&q.age<1){q.chunk.position.y=s.y+.13;q.v.y=Math.abs(q.v.y)*.26;q.v.x*=.66;q.v.z*=.64;}
   q.chunk.rotation.x+=dt*(1+q.v.z*.35);q.chunk.rotation.z+=dt*(q.v.x*.5);if(q.age>1.65){C.scene.remove(q.chunk);d.debris.splice(i,1);}
  }
  d.prev.copy(p);d.qa={destroyed:d.decks.filter(q=>q.done).length,maxSpeed:d.top,current:d.n+1};
  C.hud('WALLS',String(d.n).padStart(2,'0')+' / 03',s.done?'CASCADE IN PROGRESS':'HIT THE WALL AT '+s.need+' M/S OR FASTER');
  C.target(V(0,s.y+2.1,s.targetZ),s.done?'CLEARING':'STRIKE FACE');
 }
});
