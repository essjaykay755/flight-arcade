// PARCEL PANIC — every delivery changes the way you swing.
register((()=>{
 const deep=0x314c4d, red=0xb65443, varnish=0xe5bd77, ivory=0xf2dfbd, brass=0xe2ad56, blue=0x508993;
 const orders=[
  {name:'BIRTHDAY BALLOONS',tag:'BUOYANT',from:[0,0,1,-7],to:[1,1,1,-8],color:0xd8785a,time:10,brief:'Balloon lift softens falls.'},
  {name:'THE GRAND PIANO',tag:'HEAVY',from:[1,-1.6,1,-7],to:[2,1.9,1,-3],color:0x604a48,time:10,brief:'The piano pulls you down and resists steering.'},
  {name:'BOX OF GLASS',tag:'FRAGILE',from:[2,-1.8,1,-3],to:[3,0,1,-4],color:0x80b7bd,time:11,brief:'Avoid hard landings and high-speed wall hits.'},
  {name:'SUN DIAL',tag:'LOPSIDED',from:[3,-2.9,1,-4],to:[3,3.25,1,4],color:0xcb9c52,time:5,brief:'Countersteer when the dial tips.'},
  {name:'A LIVE GOOSE',tag:'RESTLESS',from:[3,-3.2,1,4],to:[4,0,1,0],color:0xe9d3a4,time:10,brief:'Brace when it flaps. Do not open the lid.'}
 ];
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
 function build(C){
  const {T,V}=C, d=C.data;
  const B=(p,x,y,z,w,h,l,c)=>C.box(p,[x,y,z],[w,h,l],c);
  const cyl=(p,x,y,z,r,h,c,n=12)=>C.mesh(p,new T.CylinderGeometry(r,r,h,n),c,x,y,z);
  const ico=(p,x,y,z,r,c,l=0)=>C.mesh(p,new T.IcosahedronGeometry(r,l),c,x,y,z);
  const terrain=[
    [0,0,0,17,17,0x9ca97a,0xc4a97b,'MAIN POST'],
    [0,1.05,31,15,14,0xb6ac76,0xb99772,'PARTY ROW'],
    [0,2.1,61,15,13,0xa5aa70,0xc69e78,'CONCERT BANK'],
    [0,3.05,90,16,12,0xa9a073,0xbc9473,'SUN COURT'],
    [0,4.15,117,14,13,0xa5b077,0xc5a779,'GOOSE GREEN']
  ];
  const islands=terrain.map(a=>C.island({x:a[0],y:a[1],z:a[2],rx:a[3],rz:a[4],theme:{grass:a[5],stone:a[6]}}));
  const textCanvas=new Map();
  function sign(parent,msg,x,y,z,w,h,color=deep){
   if(!textCanvas.has(msg)){
     const c=document.createElement('canvas');c.width=512;c.height=96;const ctx=c.getContext('2d');
     ctx.fillStyle='#'+color.toString(16).padStart(6,'0');ctx.fillRect(0,0,512,96);
     ctx.strokeStyle='#dfbc7e';ctx.lineWidth=3;ctx.strokeRect(7,7,498,82);
     ctx.fillStyle='#f8e4b9';ctx.font='900 49px sans-serif';ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillText(msg,256,50,474);
     const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;textCanvas.set(msg,tex);
   }
   const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:textCanvas.get(msg),roughness:.97,side:T.DoubleSide}));m.position.set(x,y,z);m.rotation.y=Math.PI;parent.add(m);
  }
  function letterbox(g,x,z){
    cyl(g,x,.78,z,.34,1.54,red,14);
    cyl(g,x,1.56,z,.43,.18,varnish,14);
    cyl(g,x,.08,z,.51,.17,deep,14);
    B(g,x,1.29,z-.335,.44,.11,.045,deep);
    B(g,x,1.02,z-.36,.43,.25,.043,ivory);
    B(g,x,1.065,z-.389,.24,.044,.026,deep);
  }
  function gantry(g,z,height,title,x=0){
    const wind=new T.Group();wind.position.set(x,height+.25,z);g.add(wind);
    for(const s of [-1,1]){
      B(g,x+s*4.05,.22,z,.8,.44,.81,varnish);
      B(g,x+s*4.05,height*.52,z,.34,height,.34,deep);
      C.solid(g,x+s*4.05,height*.51,z,.34,height,.34);
      B(wind,s*4.05,0,0,.53,.44,.52,brass);
      C.anchor(V(s*3.95,.55,.03),title,wind);
    }
    B(wind,0,.02,0,8.5,.28,.36,0xa27654);
    for(let j=0;j<11;j++){
      const k=j*.76-3.81;
      B(wind,k,.22,0,.57,.18,.51,ivory);
      B(wind,k,-.40,0,.11,.70,.1,brass).rotation.z=(j%2?-.55:.55);
    }
    sign(g,title,x,height-.11,z-.235,5.8,1.01);
  }
  function stand(g,x,y,z,typ,color,pickup){
    const root=new T.Group();g.add(root);root.position.set(x,y,z);
    B(root,0,-.85,0,1.49,.25,1.45,varnish);B(root,0,-.62,0,1.03,.31,1.04,pickup?deep:red);
    B(root,0,-.43,0,1.38,.16,1.44,ivory);
    for(const s of [-1,1]){B(root,s*.71,-.29,0,.054,.26,1.4,brass);B(root,s*.76,-.34,-.66,.11,.28,.12,deep);}
    const ring=C.ring(V(0,-.84,0),color,1.22,root);ring.rotation.x=Math.PI/2;
    if(!pickup){B(root,0,.30,.59,1.28,.84,.18,red);sign(root,'DROP',0,.30,.482,1.04,.35,deep);}
    return {root,ring,p:root.getWorldPosition(V())};
  }
  function cargo(type,g,color){
    const root=new T.Group();g.add(root);
    d.cargoGeo=root;
    const ribbons=[0xe3af60,0xbc674d,0x72a798];
    const crate=(w,h,l,cl)=>{
      B(root,0,0,0,w,h,l,cl);
      for(const x of [-w*.32,w*.32])B(root,x,0,-l*.51,.065,h,.042,brass);
      for(const y of [-h*.41,h*.41])B(root,0,y,-l*.51,w,.064,.041,varnish);
      B(root,0,0,-l*.536,.23,.21,.048,ivory);
    };
    if(type===0){
      crate(.63,.32,.54,red);
      for(let k=0;k<3;k++){
        const a=(k-1)*.32,z=k%2?.15:-.13;
        B(root,a*.46,.46,z,.025,.78,.021,varnish).rotation.z=(k-1)*.15;
        ico(root,a,.95+k*.12,z,.34,ribbons[k],1).scale.y=1.32;
      }
    }else if(type===1){
      crate(.89,.49,.55,0x513d3b);
      B(root,.13,.27,0,.68,.085,.67,0x6c4c3c);
      for(let k=0;k<7;k++){B(root,-.34+k*.11,-.075,-.303,.098,.093,.082,ivory);if(k%3<2)B(root,-.296+k*.11,-.033,-.345,.042,.047,.045,deep);}
    }else if(type===2){
      crate(.72,.45,.49,0x61969b);
      for(let k=-1;k<=1;k++){const m=ico(root,k*.15,.26,0,.11,0xa2d5d1,1);m.scale.set(.9,1.73,.9);}
      B(root,0,-.034,-.29,.46,.16,.055,red);sign(root,'GLASS',0,-.026,-.323,.4,.105,red);
    }else if(type===3){
      cyl(root,0,-.145,0,.35,.1,deep,20);
      const dial=cyl(root,0,.02,0,.44,.105,color,30);dial.rotation.x=.28;
      B(root,0,.16,0,.087,.31,.39,0xe9d1a4).rotation.x=.66;
      B(root,0,-.162,0,.87,.09,.09,brass);
    }else{
      crate(.81,.52,.56,0x977153);
      for(let k=0;k<5;k++)B(root,-.34+k*.16,.29,.02,.043,.078,.52,varnish);
      ico(root,.05,.31,0,.26,0xf5e9c6,1).scale.set(1.2,.65,.88);
      ico(root,.26,.47,.054,.14,0xffefd1,1);B(root,.33,.45,.114,.174,.065,.096,0xc99b4f);
    }
    return root;
  }
  for(let i=0;i<islands.length;i++){
    const g=islands[i], row=terrain[i];
    B(g,0,.038,0,7,.074,row[4]*1.82,0xc6b086);
    for(const s of [-1,1]){
      for(let j=0;j<13;j++)B(g,s*3.44,.085,-row[4]*.77+j*row[4]*.124,.15,.07,1.65,j%3===0?varnish:ivory);
      letterbox(g,s*4.12,-6+i*.6);
      C.house(g,s*(8.1-i*.13),s>0?3:-4.3,6.2,5.7,4+(.27*i),[0xe8c99e,0xe2ab8f,0xd1bc8d,0xe8c599,0xcac598][i],s>0?red:blue);
      C.anchor(V(s*8.3,6.45,s>0?3:-4.3),'Post roof',g);
      const poles=[-10.9,8.7];
      for(let j=0;j<poles.length;j++){
        const zz=poles[j];
        cyl(g,s*4.6,2.6,zz,.13,5.15,deep,10);cyl(g,s*4.6,5.15,zz,.28,.15,brass,12);
        C.anchor(V(s*4.6,5.48,zz),'Postal line',g);
      }
    }
    gantry(g,9.1,6.25,row[7]);
  }
  // Landmark tool shed with dispatch shutters and flag.
  const g=islands[0];
  const mast=cyl(g,-6.4,4.1,10.1,.095,8.2,deep,10);
  const flag=B(g,-5.51,8.0,10.1,1.78,.68,.09,red);
  cyl(g,-6.4,8.35,10.1,.16,.19,brass,10);
  B(g,6.45,1.1,9.2,3.38,2.18,2.23,red);
  B(g,6.45,1.2,7.98,2.88,.78,.13,deep);
  sign(g,'DISPATCH',6.45,2.36,8.02,3.19,.62,deep);
  const balloonAnchor=C.anchor(V(-6.4,8.28,10.1),'Dispatch flag',g);
  const party=islands[1];
  // Bunting defines Party Row's skyline without blocking its center runway.
  for(let j=0;j<9;j++){
    const t=j/8,x=-5.2+10.4*t,h=4.2-1.08*Math.sin(Math.PI*t), k=(j-4)*.08;
    const banner=C.mesh(party,new T.ConeGeometry(.34,.77,3),[0xcb745b,brass,0x739f98][j%3],x,h,.8);
    banner.rotation.set(0,0,Math.PI+k);
    if(j<8){const t2=(j+1)/8,q=V(-5.2+10.4*t2,4.55-1.08*Math.sin(Math.PI*t2),.8),r=V(x,h+.35,.8),dd=q.clone().sub(r);
      B(party,r.x+dd.x*.5,r.y+dd.y*.5,.8,dd.length(),.035,.035,deep).rotation.z=Math.atan2(dd.y,dd.x);}
  }
  for(const x of [-5.2,5.2]){cyl(party,x,2.25,.8,.09,4.5,deep,9);ico(party,x,4.56,.8,.15,brass);}
  const hub=islands[2];
  // An outdoor pipe organ and fluted risers give the concert island its own silhouette.
  for(let i=0;i<7;i++){
    const x=-5.34-i*.49,y=2.25+Math.sin(i*.50)*1.45,z=6.65;
    cyl(hub,x,(y+1)*.5,z,.19,y+1,i%2?0xb78d59:0x86795e,10);
    cyl(hub,x,y+1.01,z,.222,.089,varnish,10);
    B(hub,x,y*.67,z-.19,.19,.14,.075,deep);
  }
  B(hub,-7.29,.31,6.65,4.58,.62,2.2,0xbe9f73);
  B(hub,-7.29,.73,6.48,4.32,.22,1.85,deep);
  C.tower(hub,7.18,5.22,8.74,1.7,0xb79279);C.anchor(V(7.2,11.4,5.0),'Concert Bell',hub);
  const sundial=islands[3];
  cyl(sundial,7.1,.46,5,2,.92,0xb38f71,24);cyl(sundial,7.1,.96,5,1.77,.11,0xe4c28c,28);
  B(sundial,7.1,1.5,5,.15,1.18,.82,deep).rotation.x=.53;
  for(let k=0;k<12;k++){
    const a=k*Math.PI/6;
    B(sundial,7.1+Math.sin(a)*1.47,1.037,5+Math.cos(a)*1.47,.065,.034,.24,deep).rotation.y=a;
  }
  C.anchor(V(7.6,6.96,4.6),'Sundial Terrace',sundial);
  const green=islands[4];
  cyl(green,-7.07,.13,3.3,2.75,.24,0xb9a889,28);
  cyl(green,-7.07,.269,3.3,2.51,.038,0x739e9d,32);
  for(let i=0;i<13;i++){const a=i*2.399,r=1.97+(i%3)*.14,h=.37+(i%4)*.15;
    let x=-7.07+Math.sin(a)*r,z=3.3+Math.cos(a)*r;
    cyl(green,x,h*.5+.26,z,.035,h,0x778858,6);
    ico(green,x,h+.27,z,.091,0x9c825b,0).scale.y=1.68;
  }
  const ripple=C.ring(V(-7.1,.30,3.4),0xa9cac0,.58,green);ripple.rotation.x=Math.PI/2;d.ripple=ripple;
  sign(green,'GOOSE POND',-6.8,1.1,.24,2.56,.60,deep);B(green,-6.8,.38,.31,.2,.77,.13,deep);

  for(let i=0;i<islands.length-1;i++){
    const g=islands[i], dy=terrain[i+1][1]-terrain[i][1], dz=terrain[i+1][2]-terrain[i][2];
    const a=terrain[i][4]*.62,b=dz-terrain[i+1][4]*.65, n=Math.ceil((b-a)/.64);
    for(let k=0;k<=n;k++){
      const f=k/n,z=a+(b-a)*f, y=dy*f;
      B(g,0,y-.22,z,3.09,.44,.72,i%2?0xb5946f:0xc2a478);C.solid(g,0,y-.22,z,3,.44,.72);
      if(k%4===0)for(const s of [-1,1]){B(g,s*1.55,y+.43,z,.13,.86,.13,deep);B(g,s*1.55,y+.865,z,.18,.09,.19,brass);}
    }
  }
  d.legs=orders.map((o,i)=>{
    const [fromI,fx,fy,fz]=o.from,[toI,tx,ty,tz]=o.to;
    const from=stand(islands[fromI],fx,fy,fz,o.tag,o.color,true),to=stand(islands[toI],tx,ty,tz,o.tag,o.color,false);
    const art=cargo(i,from.root,o.color);art.position.y=.066;
    return {...o,from,to,art};
  });
  d.spill=new T.Group();C.scene.add(d.spill);
  d.carry=orders.map((o,i)=>{const m=cargo(i,d.spill,o.color);m.visible=false;return m});
  d.flag=flag;d.mast=mast;
  batchDistrict(C,islands,[flag,d.ripple]);
  C.setSpawn(V(0,1.03,-11.5));
 }
 function start(C){
  const d=C.data;
  Object.assign(d,{stage:0,holding:false,damaged:0,drops:0,clean:0,depot:false,clock:0,bonus:0,airLetters:0,flyTime:0,heavyTicks:0,lastPos:null,lastV:C.V(),turbulence:0,seenInAir:false,slack:0});
  C.say('Press E at the dispatch stand to load a parcel.');
 }
 function step(C,dt){
  const {V}=C,d=C.data,o=d.legs[d.stage];
  d.flag.rotation.z=.10+.11*Math.sin(C.t*2.14);d.ripple.scale.setScalar(.45+.34*(1+Math.sin(C.t*1.82)));
  d.legs.forEach(({from,to,art},j)=>{
    from.root.visible=j===d.stage&&!d.holding;
    to.root.visible=j===d.stage;
    from.ring.scale.setScalar(1+.08*Math.sin(C.t*3.1));
    to.ring.scale.setScalar(1+.08*Math.sin(C.t*3.1+1));
    art.rotation.y=.57*Math.sin(C.t*1.4);
    d.carry[j].visible=j===d.stage&&d.holding;
  });
  if(!o)return;
  const prev=d.lastPos,dist=prev?prev.distanceTo(C.p):0;
  if(d.holding&&dist>11.2){
    d.holding=false;d.drops++;d.damaged=0;
    C.say('PARCEL RETURNED TO DISPATCH');
  }
  if(d.holding&&d.stage===2){
   const hit=Math.abs(d.lastV.length()-C.speed)>14.5;
   const slam=C.ground&&d.seenInAir&&d.lastV.y<-11.3;
   if((slam||hit)&&d.slack<=0){d.damaged++;d.slack=.83;C.fx(C.p,0xcce6cc,20);C.sound(230,.14);C.say(d.damaged>1?'GLASS BROKE · RELOAD AT DISPATCH':'GLASS CRACKED · LAND SOFTLY');
    if(d.damaged>1){d.holding=false;d.drops++;d.damaged=0;}
   }
  }
  const dest=d.holding?o.to:o.from, reach=C.p.distanceTo(dest.p)<2.04;
  if(reach&&C.tap('KeyE')){
    if(d.holding){
      const clean=d.damaged===0;
      d.clean+=clean?1:0;d.bonus+=d.clock<=o.time?1:0;if(d.flyTime>.64)d.airLetters++;d.damaged=0;d.stage++;d.holding=false;d.clock=0;
      C.fx(dest.p,o.color,27);C.sound(510+d.stage*84,.20);
      if(d.stage>=d.legs.length){
       const rating=d.clean>=5&&d.bonus>=4&&d.airLetters>=3&&d.drops===0?'GOLD SHIFT':d.clean>=4?'SILVER SHIFT':'SHIFT COMPLETE';
       C.win(rating,d.clean+'/5 parcels clean · '+d.bonus+'/5 on schedule · '+d.drops+' returned · '+d.airLetters+'/5 aerial · '+Math.round(C.t)+'s total.');return;
      }
      C.say('DELIVERED  '+d.stage+' / 5');
      C.checkpoint(C.p.clone());
    }else{
      d.holding=true;d.clock=0;d.flyTime=0;d.seenInAir=false;d.damaged=0;d.slack=.30;
      C.sound(360,.15);C.say(o.name+' · '+o.brief);
    }
  }
  if(d.holding){
    d.clock+=dt;
    const s=C.speed;
    if(!C.ground&&s>11.3) d.flyTime+=dt;
    if(d.stage===0&&!C.ground){C.v.y+=dt*8.35;if(C.keys.has('ShiftLeft'))C.v.y+=dt*3.7;}
    if(d.stage===1){C.v.y-=dt*4.3;const drag=1-dt*(s>8?.63:.17);C.v.x*=drag;C.v.z*=drag;}
    if(d.stage===2&&s>20&&C.keys.has('ShiftLeft')){const m=1-dt*.77;C.v.multiplyScalar(m);}
    if(d.stage===3&&!C.ground){const spin=C.flat();C.v.addScaledVector(V(spin.z,0,-spin.x),dt*Math.sin(d.clock*6.1)*8.3);}
    if(d.stage===4){
      const wobble=Math.sin(d.clock*4.8);if(wobble>.89&&!C.ground&&!C.keys.has('ShiftLeft')){C.v.y+=dt*15.5;const q=C.flat();C.v.addScaledVector(V(q.z,0,-q.x),dt*8.8*Math.sin(d.clock*1.27));}
    }
    const model=d.carry[d.stage],heading=C.flat();
    d.spill.position.copy(C.p).addScaledVector(heading,-.45).add(V(0,.33,0));d.spill.rotation.y=Math.atan2(heading.x,heading.z);
    model.rotation.z=d.stage>2?Math.sin(d.clock*6.1)*.29:Math.sin(d.clock*3.45)*.055;
  }
  d.slack=Math.max(0,d.slack-dt);d.seenInAir=!C.ground;d.lastV.copy(C.v);d.lastPos=C.p.clone();
  const order=d.legs[d.stage];
  if(order){
    const goal=d.holding?order.to:order.from;
    C.target(goal.p,d.holding?'DROP · '+order.tag:'LOAD · '+order.tag);
    if(C.p.distanceTo(goal.p)<2.04)C.hud('DELIVERED',d.stage+' / 5','E · '+(d.holding?'DROP ':'LOAD ')+order.name);
    else if(d.holding)C.hud('DELIVERED',d.stage+' / 5',order.tag+' · '+(order.time-d.clock>0?'ON TIME '+Math.ceil(order.time-d.clock)+'S':'LATE · KEEP GOING')+(d.damaged?' · CRACKED':''));
    else C.hud('DELIVERED',d.stage+' / 5','PICK UP '+order.name);
  }
  d.qa={stage:d.stage,holding:d.holding,parcel:order?.tag,damaged:d.damaged,drops:d.drops,clean:d.clean,airLetters:d.airLetters,goal:(d.holding?order?.to:order?.from)?.p.toArray()};
 }
 return{id:'parcel-panic',title:'PARCEL PANIC',tagline:'Neither rain nor shine nor a very angry goose.',goal:"Press E at the marked stand to load your first parcel.",sky:0xe4d49e,land:0xb9a56d,emergency:false,actionHint:'E · Handle the parcel',controls:'Approach the marked stand and press E to load or deliver. Five parcels change flight: balloons lift, the piano is heavy, glass cracks on impacts, the sundial tips, and the goose flaps. Hold Shift to brace with the goose or bleed speed with the glass. Take a bridge for a safe route or grapple to make the delivery faster. Deliver all five. Gold requires three aerial deliveries, clean parcels and four on time. The clock awards medals rather than ending the run.',build,start,step};
})());
