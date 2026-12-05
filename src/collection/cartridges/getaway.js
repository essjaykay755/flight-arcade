// GETAWAY — one conspicuous case, three rooftops, always someone on your heels.
register((()=>{
 const white=0xf4dfb6, scarlet=0xae594c, spruce=0x426764, gold=0xefbf64, slate=0x526c6d;
 function batchDistrict(C, groups, dynamic=[]){
  const {T}=C, keep=new Set([...dynamic,...C.anchors.map(a=>a.marker)]);
  const p=new T.Vector3(),n=new T.Vector3(),normalsFor=new T.Matrix3();
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.88,side:T.DoubleSide});
  for(const g of groups){
    const items=g.children.filter(m=>m.isMesh&&!m.isInstancedMesh&&!keep.has(m)&&m.geometry.attributes.normal&&!Array.isArray(m.material)&&m.material.isMeshStandardMaterial&&!m.material.map&&!m.material.vertexColors&&!m.material.transparent);
    if(items.length<5)continue;
    const pos=[],nor=[],cols=[];
    for(const m of items){
      const b=m.geometry.attributes,k=m.geometry.index,c=m.material.color;
      m.updateMatrix();normalsFor.getNormalMatrix(m.matrix);
      const count=k?k.count:b.position.count;
      for(let j=0;j<count;j++){
        const i=k?k.getX(j):j;
        p.fromBufferAttribute(b.position,i).applyMatrix4(m.matrix);n.fromBufferAttribute(b.normal,i).applyNormalMatrix(normalsFor);
        pos.push(p.x,p.y,p.z);nor.push(n.x,n.y,n.z);cols.push(c.r,c.g,c.b);
      }
      g.remove(m);
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(nor,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.computeBoundingSphere();
    const m=new T.Mesh(geo,material);m.castShadow=m.receiveShadow=true;g.add(m);
  }
 }
 function build(C) {
   const {T,V}=C,d=C.data, B=(g,x,y,z,w,h,l,c)=>C.box(g,[x,y,z],[w,h,l],c);
   const cyl=(g,x,y,z,r,h,c,n=16)=>C.mesh(g,new T.CylinderGeometry(r,r,h,n),c,x,y,z);
   const anc=(g,x,y,z,name)=>C.anchor(V(x,y,z),name,g);
   const island=(x,y,z,rx,rz)=>C.island({x,y,z,rx,rz,theme:{grass:0xa7aa75,stone:0xba9370}});
   const plazas=[island(0,0,0,17,16),island(0,1.3,35,17,15),island(0,2.6,70,17,15)];
   d.plazas=plazas;
   const stair=(g,x,z,h,len,n=22)=>{
     for(let j=0;j<n;j++){
       const y=(j+1)*h/n, zz=z+j*len/n;
       B(g,x,y*.5,zz,3.36,y,len/n+.08, j%4===0?0xe4c99d:0xc0a17c);
       C.solid(g,x,y*.5,zz,3.36,y,len/n+.08);
       B(g,x-.95,y+.025,zz,.055,.05,len/n,white);
     }
   };
   // Stair-accessible rooftops are strong grapples and chase choke points, not decorative backdrops.
   function rooftop(g,x,z,w,l,h,c,label) {
     B(g,x,h*.48,z,w,h*.96,l,c);B(g,x,h-.10,z,w+.43,.23,l+.43,0xd5b78b);
     C.solid(g,x,h*.5,z,w,h,l);
     for(const s of [-1,1]){
       for(let j=0;j<=3;j++) {
         const p=x-w*.38+j*w*.25;
         B(g,p,h*.52,z+s*(l*.5+.061),.78,.87,.12,slate);
         B(g,p,h*.52,z+s*(l*.5+.132),.064,.86,.05,white);
         B(g,p,h*.15,z+s*(l*.5+.073),.87,.13,.23,0xead2a9);
       }
       B(g,x+s*(w*.5-.09),h+.32,z,.19,.64,l,white);
       B(g,x+s*(w*.5-.09),h+.64,z,.29,.15,l+.17,gold);
     }
     B(g,x+.27*w,h+.25,z+.33*l,w*.38,.48,l*.23,spruce);
     for(let j=0;j<4;j++)C.mesh(g,new T.IcosahedronGeometry(.3,0),0x9da767,x+.16*w+j*w*.069,h+.66,z+.33*l);
     for(let i=0;i<5;i++){B(g,x-w*.4+i*w*.2,h+.035,z,.35,.06,l-.3,i%2?white:0xb88d68);}
     anc(g,x,h+3.35,z+.9,label);
     const post=B(g,x,h+1.55,z+.9,.15,3.1,.14,dark);
     B(g,x,h+3.05,z+.9,.83,.1,.2,gold);
     return V(g.position.x+x,g.position.y+h+1.03,g.position.z+z);
   }
   const dark=0x424e50;
   function balcony(g,x,z,w,h){
     C.house(g,x,z,w,5.2,h,0xe0b693,x>0?scarlet:spruce);
     B(g,x,h*.76,z-2.94,w*.81,.19,.83,0x9f825f);
     for(let j=0;j<9;j++)B(g,x-w*.37+j*w*.092,h*.78+.34,z-3.27,.06,.71,.07,dark);
     B(g,x,h*.78+.7,z-3.27,w*.79,.08,.09,white);
     anc(g,x,h+1.9,z-3.07,'Balcony spire');
   }
   function lantern(g,x,z,color){
     cyl(g,x,1.54,z,.09,3.08,dark,8);B(g,x,3.07,z,.33,.44,.33,color);B(g,x,3.31,z,.49,.13,.49,slate);
   }
   const roofs=[];
   for(let i=0;i<plazas.length;i++){
     const g=plazas[i],side=i%2?-1:1,x=side*5.4;
     B(g,0,.049,0,6.3,.08,27,0xc9b48d);
     for(let j=0;j<12;j++){
       for(const s of [-1,1])B(g,s*3.09,.105,-12+j*2.18,.13,.08,1.93,white);
     }
     roofs.push(rooftop(g,x,2.0,6,6,2.16,[0xcca580,0xdec39a,0xd39b85][i],['Tailor’s roof','Cistern roof','Warden’s terrace'][i]));
     stair(g,x,-6.4,2.16,5.6);
     // Stair top to roof front; use same horizontal cap and collision plane.
     B(g,x,2.06,-1.04,3.36,.22,.63,0xcab08d);
     C.solid(g,x,2.06,-1.04,3.36,.22,.63);
     balcony(g,-side*8.6,5.3,6.3,4.6+i*.35);
     balcony(g,side*9.9,-5,4.6,4.3);
     for(let j=0;j<5;j++){const xx=-side*(4.3+j*.29),zz=-7+j*.49;cyl(g,xx,.33,zz,.31,.66,j%2?scarlet:stone,11);}
     for(const s of [-1,1]){
       lantern(g,s*4.04,10,0xeab45a);lantern(g,s*4.04,-8,0xeab45a);
       anc(g,s*3.3,6.78,12.3,'Streetline');anc(g,s*4.2,7,-10.7,'Signal bracket');
     }
     // Freestanding double-stone gateway with open central lane.
     for(const s of [-1,1]){
       B(g,s*3.28,3,11.9,1.04,6,1.38,stone);
       for(let j=0;j<8;j++)B(g,s*3.28,.32+j*.67,11.9,1.09,.063,1.42,j%2?0xc09b77:white);
       C.solid(g,s*3.28,3,11.9,1.04,6,1.38);
     }
     B(g,0,6.05,11.9,7.67,.54,1.55,spruce);
     anc(g,0,6.56,11.1,'Procession arch');
   }
   function bridge(i,a,b){
     const g=plazas[i], n=24;
     for(let j=0;j<n;j++){
       const f=j/(n-1), z=a+(b-a)*f, y=f*1.3;
       B(g,0,y-.22,z,3.8,.45,.85,j%3===0?0xb99369:0xc5ab82);
       C.solid(g,0,y-.22,z,3.5,.45,.84);
       if(j%2===0)for(const s of [-1,1])B(g,s*1.94,y+.44,z,.14,.89,.14,slate);
     }
     for(const s of [-1,1]){const r=B(g,s*1.94,1.47,(a+b)/2,.12,.13,b-a+.25,slate);r.rotation.x=-Math.atan(1.3/(b-a));}
   }
   bridge(0,11,23);bridge(1,11,23);
   // Roofline wayfinding: tailor's parasols, the raised cistern, and canal signal spire.
   for(let j=0;j<3;j++){
     const xx=-6.0-j*1.49,zz=-4.5+(j%2)*1.69;
     cyl(plazas[0],xx,1.13,zz,.056,2.21,dark,9);
     C.mesh(plazas[0],new T.ConeGeometry(.91,.49,6),j%2?scarlet:gold,xx,2.36,zz);
     C.mesh(plazas[0],new T.CylinderGeometry(.57,.57,.17,10),0xaa7e5a,xx,.89,zz);
   }
   const cistern=plazas[1];for(const x of [6.21,8.24])for(const z of [-2.51,-.55])B(cistern,x,1.8,z,.22,3.6,.22,dark);
   cyl(cistern,7.23,4.58,-1.48,1.44,2.62,spruce,16);
   for(const y of [3.42,4.15,4.93,5.61])cyl(cistern,7.23,y,-1.48,1.489,.09,ivoryWeak,16);
   C.mesh(cistern,new T.ConeGeometry(1.62,.88,16),scarlet,7.23,6.18,-1.48);
   anc(cistern,7.23,6.68,-1.48,'Copper cistern');
   C.tower(plazas[2],-9.1,7.47,9.25,1.42,stone);
   anc(plazas[2],-9.1,11.33,7.47,'Canal signal');

   d.roofs=roofs;
   d.seals=d.roofs.map((p,i)=>{const k=C.ring(p.clone().add(V(0,.40,0)),gold,1.32);k.rotation.x=Math.PI/2;return k;});
   d.exit=V(0,3.65,78);
   const rep=C.ring(d.exit.clone().add(V(0,-.78,0)),0x79b4a1,2.54);rep.rotation.x=Math.PI/2;
   const rival=new T.Group();C.scene.add(rival);
   const torso=C.mesh(rival,new T.IcosahedronGeometry(.39,1),0xc4604e,0,.18,0);torso.scale.set(.84,1.53,.73);
   const head=C.mesh(rival,new T.IcosahedronGeometry(.27,2),0xdcc49d,0,.87,0);
   const helmet=C.mesh(rival,new T.SphereGeometry(.282,14,8,0,Math.PI*2,0,Math.PI/2),spruce,0,.95,0);
   B(rival,0,.82,.23,.48,.10,.06,dark);
   d.legs=[];
   for(const s of [-1,1]){const g=new T.Group();rival.add(g);g.position.set(s*.13,-.19,0);B(g,0,-.26,0,.14,.5,.22,0x72645a);B(g,0,-.53,.11,.19,.23,.37,dark);d.legs.push(g);}
   const luggage=new T.Group();C.scene.add(luggage);
   B(luggage,0,0,0,.86,.56,.42,0x9d6546);
   B(luggage,0,.30,0,.34,.13,.10,gold);
   for(const x of [-.24,.24])B(luggage,x,0,.23,.058,.53,.041,gold);
   C.mesh(luggage,new T.IcosahedronGeometry(.11,0),gold,.0,.03,.245);
   const cable=C.mesh(C.scene,new T.CylinderGeometry(.024,.024,1,5),0xaa8561,0,0,0);cable.visible=false;
   d.rival=rival;d.luggage=luggage;d.cable=cable;
   d.rivalP=V(0,1.03,-2.9);d.velocity=V();d.start=V(0,1.03,-8.9);
   d.escape=[V(-2.7,1.03,-.5),V(-3,1,6.9),V(2.5,1,10.6),V(0,1.4,17.4),V(0,2.34,24.8),V(3.0,2.34,34.5),V(1.8,2.34,44.3),V(0,2.9,51),V(0,3.65,60),V(-2,3.65,71),V(0,3.65,77)];
   batchDistrict(C,plazas);
  C.setSpawn(d.start);
 }
 const stone=0xc5a580,ivoryWeak=0xddc59d;
 function start(C){
   const d=C.data;
   Object.assign(d,{mine:false,tagged:0,stage:0,steals:0,losses:0,waypoint:0,lastSwap:-8,enemyWin:false,gait:0,targetTimer:0});
   d.rival.position.copy(d.rivalP);
   C.say('Catch the courier. Press E when you get close.');
 }
 function step(C,dt){
   const d=C.data,{V}=C,p=C.p,r=d.rivalP, delta=p.clone().sub(r), dist=delta.length();
   if(!d.mine&&C.tap('KeyE')&&dist<4.45){
     d.mine=true;d.lastSwap=C.t;d.steals++;d.velocity.set(0,0,0);
     C.fx(p,0xeab864,24);C.sound(490,.22);C.say('CASE STOLEN · TOUCH THE ROOFTOP SEALS');
   } else if(!d.mine&&C.tap('KeyE')&&dist<12){C.say('GET WITHIN 4 M TO TAG');}
   if(d.mine&&C.t-d.lastSwap>4.2&&dist<1.42&&Math.abs(delta.y)<1.25){
     d.lastSwap=C.t;d.mine=false;d.losses++;d.velocity.set(0,0,0);
     C.fx(r,0xffae80,18);C.sound(162,.18);C.say('INTERCEPTED · TAG THE RIVAL TO TAKE IT BACK');
     // Resume on the next forward stretch instead of teleporting either character.
     let j=0;for(let k=1;k<d.escape.length;k++)if(d.escape[k].distanceToSquared(r)<d.escape[j].distanceToSquared(r))j=k;
     d.waypoint=Math.min(j,d.escape.length-2);
   }
   const active=d.mine?d.roofs[d.stage]||d.exit:r;
   if(d.mine&&d.stage<d.roofs.length&&d.roofs[d.stage].distanceTo(p)<1.83){
     C.fx(active,0xe9c983,22);C.sound(517+d.stage*112,.19);
     d.seals[d.stage].material=d.seals[d.stage].material.clone();d.seals[d.stage].material.color.setHex(0x82ba9f);d.stage++;
     C.say(d.stage===3?'ALL SEALS · TAKE THE CANAL EXIT':'ROOFTOP SEAL  '+d.stage+' / 3');
   }
   if(d.mine&&d.stage===3&&p.distanceTo(d.exit)<2.48){
     C.win('CLEAN GETAWAY','Three rooftop seals and one delivered case. '+d.losses+' interceptions · '+Math.floor(C.t)+' seconds.');return;
   }
   if(C.t>=105){C.lose('THE CASE IS GONE','The rival ran out the clock. Tag early, then keep your altitude to avoid the chase.');return;}
   // Ground rival uses lanes and straight tether arcs when the chase is overhead.
   const runnerGoal=d.mine?p.clone().addScaledVector(C.v,.16):d.escape[Math.min(d.waypoint,d.escape.length-1)];
   const jet=d.mine&&(r.y+1.8<runnerGoal.y||dist>10);
   const run=runnerGoal.clone().sub(r), distance=run.length();
   const pace=d.mine?(jet?6.1:6.6):(C.t<4.2?2.55:4.65);
   const targetV=run.multiplyScalar(pace/Math.max(1.8,distance));
   if(!d.mine&&distance<.85){
     d.waypoint++;
     if(d.waypoint>=d.escape.length){C.lose('COURIER GOT AWAY','Use E inside tagging range, then take the stairs or grapple over the rooftops before the rival closes in.');return;}
   }
   d.velocity.lerp(targetV,Math.min(1,dt*4.8));
   r.addScaledVector(d.velocity,dt);
   d.rival.position.copy(r);
   if(d.velocity.lengthSq()>.04)d.rival.rotation.y=Math.atan2(d.velocity.x,d.velocity.z);
   d.gait+=dt*d.velocity.length()*3.5;
   d.legs.forEach((z,i)=>z.rotation.x=Math.sin(d.gait+i*Math.PI)*.55);
   const dest=d.mine?p:r;
   d.luggage.position.lerp(dest.clone().add(V(0,.30,-.42)),Math.min(1,dt*18));
   d.luggage.rotation.y=Math.atan2((d.mine?C.v:d.velocity).x,(d.mine?C.v:d.velocity).z);
   d.cable.visible=jet;
   if(jet){
     const a=C.nearestAnchor(42);
     if(a){const pos=a.p.clone().sub(r);d.cable.position.copy(r).addScaledVector(pos,.5);d.cable.scale.y=pos.length();d.cable.quaternion.setFromUnitVectors(V(0,1,0),pos.normalize());}else d.cable.visible=false;
   }
   const instruction=d.mine?(d.stage===3?'DELIVER TO CANAL EXIT':'TAG ROOFTOPS IN ORDER'):(dist<4.45?'E · STEAL THE CASE':'CHASE THE RED COURIER');
   C.target(d.mine?(d.roofs[d.stage]||d.exit):r,d.mine?(d.stage===3?'CANAL EXIT':'SEAL '+(d.stage+1)):'COURIER');
   C.hud(d.mine?'SEALS':'DISTANCE',d.mine?d.stage+' / 3':Math.round(dist)+' M',instruction+' · '+Math.ceil(105-C.t)+'S');
   d.qa={mine:d.mine,stage:d.stage,rival:r.toArray(),steals:d.steals,losses:d.losses,waypoint:d.waypoint,roofs:d.roofs.map(r=>r.toArray()),exit:d.exit.toArray()};
 }
 return{ id:'getaway',title:'GETAWAY',tagline:'One case. Every roof has a witness.',goal:"Get close to the courier, then press E.",sky:0xe1ba9f,land:0xb7a277,emergency:false,actionHint:'E · Tag the courier',controls:'Chase the red courier and press E within 4 metres. Take the stolen case over three gold rooftop seals, then cross the green exit. Use stairs as a backup or grapple onto the rooftops. After the four-second grace period, the rival can reclaim the case if it gets close. You have at most 105 seconds; if the rival reaches the exit with the case, it wins.',build,start,step };
})());
