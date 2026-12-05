// SKY HEIST — ashlar rooftops, three gallery scores, one getaway.
register((() => {
  const gold=0xecc976, teal=0x266e67, cream=0xf7dbad, red=0xa45748, stone=0xc5ab83, dark=0x364e4d;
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
    const {T,V}=C,d=C.data;
    const box=(g,x,y,z,w,h,l,color)=>C.box(g,[x,y,z],[w,h,l],color);
    const cyl=(g,x,y,z,r,h,color,n=20)=>C.mesh(g,new T.CylinderGeometry(r,r,h,n),color,x,y,z);
    const orb=(g,x,y,z,r,color)=>C.mesh(g,new T.IcosahedronGeometry(r,1),color,x,y,z);
    const islands=[
      C.island({x:0,y:0,z:0,rx:18,rz:19,theme:'mediterranean'}),
      C.island({x:-22,y:1.8,z:31,rx:17,rz:14,theme:'mediterranean'}),
      C.island({x:22,y:4,z:37,rx:18,rz:15,theme:'mediterranean'})
    ];
    const [quay,gallery,bank]=islands;
    d.islands=islands;
    function tile(g,x,z,w,l,color=stone,y=.032) {
      box(g,x,y,z,w,.06,l,color);
      for(const s of [-1,1])box(g,x+s*w*.49,y+.038,z,.11,.051,l,cream);
    }
    function trim(g,x,y,z,w,h,l,c=cream) {
      const o=box(g,x,y,z,w,h,l,c);
      return o;
    }
    function pot(g,x,y,z) {
      const m=C.mesh(g,new T.CylinderGeometry(.26,.18,.55,12),red,x,y+.275,z);
      cyl(g,x,y+.52,z,.275,.10,stone,12);
      for(let i=0;i<4;i++)orb(g,x+Math.sin(i*2.3)*.24,y+.7+i*.075,z+Math.cos(i*2.3)*.17,.31,0x788654+i*0x050501);
      return m;
    }
    function post(g,x,y,z,h,label) {
      trim(g,x,y+.25,z,.72,.5,.72,stone);
      trim(g,x,y+h*.5,z,.26,h,.26,dark);
      trim(g,x,y+h-.06,z,.56,.19,.54,cream);
      orb(g,x,y+h+.16,z,.23,gold);
      C.anchor(V(x,y+h+.32,z),label,g);
    }
    function lantern(g,x,y,z) {
      trim(g,x,y,z,.25,.55,.25,0xf6cb78);
      trim(g,x,y+.28,z,.39,.08,.39,dark);
      trim(g,x,y-.31,z,.31,.10,.31,dark);
    }
    function facade(g,x,z,w,l,h,name,color,roofColor,y=0){
      C.house(g,x,z,w,l,h,color,roofColor,y);
      const y0=y+h*.52;
      for(let a=-1;a<=1;a++){
        const xx=x+a*w*.26;
        trim(g,xx,y0,z-l*.5-.08,.98,1.55,.22,dark);
        trim(g,xx,y0,z-l*.5-.213,.07,1.51,.04,cream);
        trim(g,xx,y0+.17,z-l*.5-.214,.96,.064,.05,cream);
        for(const s of [-1,1])trim(g,xx+s*.67,y0,z-l*.5-.145,.27,1.62,.12,teal);
        trim(g,xx,y0-.87,z-l*.5-.18,1.62,.16,.45,cream);
      }
      for(const s of [-1,1])trim(g,x+s*(w*.5-.19),y+h*.5,z-l*.5-.15,.26,h,.27,cream);
      trim(g,x,y+.14,z-l*.5-.15,w+.3,.22,.25);
      C.anchor(V(x,y+h+1.75,z-l*.60),name,g);
    }
    function porch(g,x,z,w=8,h=4){
      for(const s of [-1,1]){
        cyl(g,x+s*w*.46,.26,z,.55,.52,stone,16);
        cyl(g,x+s*w*.46,h*.50,z,.29,h,cream,16);
        cyl(g,x+s*w*.46,h,z,.5,.24,stone,16);
      }
      trim(g,x,h+.32,z,w,.5,1.12,cream);
      for(let k=0;k<10;k++)trim(g,x-w*.45+k*w*.10,h+.65,z,.46,.15,1.29,gold);
      C.anchor(V(x,h+.72,z-.1),'Marble Cornice',g);
    }
    function fountain(g,x,z) {
      cyl(g,x,.20,z,2.3,.4,stone,32);cyl(g,x,.41,z,2.07,.05,0x7bab9e,32);
      cyl(g,x,.59,z,.25,1.18,cream);cyl(g,x,1.19,z,.76,.20,cream);
      for(let a=0;a<12;a++){let an=a*Math.PI/6;orb(g,x+Math.sin(an)*.57,1.39+((a%3)*.12),z+Math.cos(an)*.57,.072,0xc0e5d6);}
    }
    tile(quay,0,0,7,32);tile(gallery,0,-3,6,20);tile(bank,0,-1,7,23);
    facade(quay,-9,4,7,5.3,4.7,'Customhouse Eave',0xf0d6a5,red);
    facade(quay,9,6,7.5,6.3,4.9,'Harbor Hotel',0xe7b795,teal);
    fountain(quay,-8,-7);
    C.tower(quay,10,-6,8.4,1.6,stone);
    C.anchor(V(10,9.6,-6),'Customs Spire',quay);
    post(quay,-4.6,0,12.6,7.3,'Harbor Yardarm');post(quay,4.6,0,12.6,7.3,'Harbor Yardarm');
    for(const a of [[-7,-8],[7,-8],[-5,6],[5,6]])pot(quay,a[0],0,a[1]);
    // Gallery: carved marble loggia; sculpture plinths have contrasting oxidized bronze.
    facade(gallery,-7,3.3,8,6.5,5.8,'Picture Gallery',0xeed7ad,teal);
    facade(gallery,7,4.9,5.3,4.5,4.3,'Archivist’s House',0xedc5a5,red);
    porch(gallery,0,2,8,4.8);
    for(const [x,z] of [[-5,-5],[5,-5],[-8,-6],[8,-6]]){
      trim(gallery,x,.31,z,.91,.58,.95);cyl(gallery,x,.79,z,.25,.48,teal,8);orb(gallery,x,1.17,z,.29,gold);
    }
    for(const s of [-1,1])post(gallery,s*5.2,0,-8.0,7.2,'Gallery Reach');
    // Bank: heavy square masonry and a tiled portico, conspicuous in the warm skyline.
    facade(bank,0,6,10,6.5,5.7,'Mint Cornice',0xdca88a,red);
    porch(bank,0,1.9,10,4.4);
    C.tower(bank,7.8,2.8,9.05,1.6,stone);
    C.anchor(V(7.8,10.2,2.8),'Mint Cupola',bank);
    facade(bank,-8,-.2,5,5,4.1,'Assay Office',0xe5d0af,teal);
    for(const s of [-1,1])post(bank,s*5.4,0,-8.2,7.6,'Mint Reach');
    for(const g of islands){for(const x of [-3.2,3.2])for(const z of [-11,7]){trim(g,x,.56,z,.17,1.12,.17,dark);lantern(g,x,1.12,z);}}
    // Ground-course links permit a low-speed heist; elevated anchor lines provide true aerial shortcuts.
    const mkLink=(g,dest,xoff)=>{
      const target=dest.position.clone().sub(g.position), A=V(xoff,0,14), B=target.clone().add(V(0,0,-10));
      const hdist=Math.hypot(B.x-A.x,B.z-A.z), n=Math.ceil(hdist/.59);
      const angle=Math.atan2(B.x-A.x,B.z-A.z);
      for(let j=0;j<=n;j++){
        const p=A.clone().lerp(B,j/n), m=trim(g,p.x,p.y-.25,p.z,4.4,.5,.69,j%2?0xb09268:stone);
        m.rotation.y=angle;
        C.solid(g,p.x,p.y-.25,p.z,.83,.5,3.50);
        if(j%3===0)for(const s of [-1,1]){
          const a=p.clone().add(V(s*Math.cos(angle)*2.08,0,-s*Math.sin(angle)*2.08));
          trim(g,a.x,a.y+.405,a.z,.18,.81,.18,dark);
        }
      }
    };
    mkLink(quay,gallery,-7);mkLink(quay,bank,7);
    const lootSpec=[
      {name:'THE SEAGLASS IDOL',n:2,weight:.14,g:quay,x:-5,z:4,col:0x6ab79e},
      {name:'THE RED PORTRAIT',n:3,weight:.29,g:gallery,x:0,z:-1,col:0xbd694d},
      {name:'THE MINT RESERVE',n:4,weight:.57,g:bank,x:0,z:-2,col:0xf1bd56}
    ];
    d.loot=lootSpec.map((a,j)=>{
      const g=new T.Group();a.g.add(g);g.position.set(a.x,1.39,a.z);
      const p=g.getWorldPosition(V());
      cyl(a.g,a.x,.26,a.z,.71,.52,stone,12);
      cyl(a.g,a.x,.57,a.z,.84,.13,cream,12);
      if(j===0)C.mesh(g,new T.OctahedronGeometry(.68),a.col,0,0,0).scale.set(.75,1.14,.75);
      if(j===1){trim(g,0,0,0,.18,.94,1.29,gold);trim(g,0,0,-.071,.19,.72,1.01,red);orb(g,0,.1,-.18,.23,cream);}
      if(j===2){for(let row=0;row<3;row++)for(let k=-1;k<=1;k++){const bar=trim(g,k*.37,row*.15-.25,0,.35,.14,.52,k%2?gold:a.col);bar.rotation.y=row*.15;}}
      C.ring(V(a.x,.65,a.z),a.col,1.15,a.g).rotation.x=Math.PI/2;
      return {...a,g,p,taken:false};
    });
    d.exit=V(0,1,-10);
    const h=C.ring(d.exit,0xbad9ab,2.2,quay);h.rotation.x=Math.PI/2;h.position.y=.16;
    for(const z of [-9,-11]){trim(quay,-2.3,1.01,z,.16,2.02,.16,teal);trim(quay,2.3,1.01,z,.16,2.02,.16,teal);}
    // Foil rivals: the watch's patrol paths are real, with view cones used for gameplay.
    d.guards=[
      {g:gallery,route:[[-3.4,-5.7],[4.5,-5.7],[4.5,.7],[-3.4,.7]],f:.08,c:0x786568},
      {g:bank,route:[[-4.2,-6],[4.5,-6],[4.5,.8],[-4.2,.8]],f:.39,c:0x5c687d},
      {g:quay,route:[[-6,9],[3.1,10],[3.1,3.7],[-6,2]],f:.69,c:0x556f61}
    ].map(a=>{
      const operator=new T.Group();a.g.add(operator);
      orb(operator,0,.13,0,.39,a.c).scale.set(.82,1.59,.75);
      orb(operator,0,.84,0,.26,cream);
      cyl(operator,0,1.04,0,.29,.14,dark,12);
      box(operator,0,.05,.26,.49,.20,.25,gold);
      for(const s of [-1,1]){box(operator,s*.14,-.47,0,.14,.57,.21,dark);box(operator,s*.14,-.72,.07,.17,.13,.32,dark);}
      const geo=new T.BufferGeometry(),vertices=[0,-.75,0,-3.15,-.75,6.3,3.15,-.75,6.3];
      geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.computeVertexNormals();
      const cone=new T.Mesh(geo,new T.MeshBasicMaterial({color:0xfbc76d,transparent:true,opacity:.28,side:T.DoubleSide,depthWrite:false}));operator.add(cone);
      return {...a,operator,cone,p:V(),dir:V(),v:V()};
    });
    batchDistrict(C,islands);
  C.setSpawn(V(0,1.12,-6));
  }
  function start(C){
    Object.assign(C.data,{value:0,weight:0,heat:0,contact:0,alert:false,tags:0,previous:'',eyeline:0,available:null});
    C.say('Three scores. Five ingots to get out.');
  }
  function step(C,dt) {
    const {V}=C,d=C.data, ready=d.value>=5;
    let seen=false;
    for(const guard of d.guards){
      const {operator,route,g}=guard, a=(C.t*.115+guard.f)%1*route.length, j=Math.floor(a), k=(j+1)%route.length, f=a-j;
      const [x,z]=route[j], [nx,nz]=route[k];
      guard.dir.set(nx-x,0,nz-z).normalize();
      const foot=V(x+(nx-x)*f,1,z+(nz-z)*f);
      if(d.alert&&guard.p.lengthSq()>0){
        const b=C.p.clone().sub(g.position);b.y=1;
        const toward=b.sub(operator.position);
        if(toward.length()<10&&toward.length()>.4){guard.dir.copy(toward.normalize());foot.copy(operator.position).addScaledVector(guard.dir,dt*5.4);}
      }
      operator.position.copy(foot);
      operator.rotation.y=Math.atan2(guard.dir.x,guard.dir.z);
      operator.getWorldPosition(guard.p);
      const del=C.p.clone().sub(guard.p), len=del.length();
      if(len<6.1&&Math.abs(del.y)<2.5&&del.normalize().dot(guard.dir)>.87)seen=true;
      if(len<1.55&&d.value>0&&C.t-d.contact>2.6&&d.alert){
        d.contact=C.t;d.tags++;d.heat=23;d.alert=false;
        const a=[...d.loot].reverse().find(x=>x.taken);
        if(a){a.taken=false;a.g.visible=true;d.value-=a.n;d.weight-=a.weight;}
        C.fx(guard.p,0xffa778,21);C.sound(135,.16);C.say('RIVAL TOOK YOUR LAST SCORE');
        C.v.addScaledVector(C.p.clone().sub(guard.p).normalize(),7);
      }
      guard.cone.material.opacity=d.alert?.46:.27;
      guard.cone.material.color.setHex(d.alert?0xff7a60:0xf7c273);
    }
    d.heat=Math.max(0,Math.min(100,d.heat+dt*(seen?(d.value?62:25):-35)));
    if(d.heat>=100&&!d.alert){d.alert=true;C.fx(C.p,0xf97a56,19);C.sound(177,.18);C.say('SPOTTED · BREAK LINE OF SIGHT');}
    if(d.heat<36)d.alert=false;
    for(const a of d.loot){
      if(a.taken)continue;
      a.g.position.y=1.39+Math.sin(C.t*2.5+a.n)*.11;
      a.g.rotation.y=.53*C.t+a.n;
      const dist=a.p.distanceTo(C.p);
      if(dist<2.02){a.taken=true;a.g.visible=false;d.value+=a.n;d.weight+=a.weight;
        C.fx(a.p,a.col,25);C.sound(a.n===4?417:555,.21);C.say(a.name+'  +'+a.n);}
    }
    if(d.weight>0){C.v.y-=dt*d.weight*2.15;const speed=Math.hypot(C.v.x,C.v.z);
      if(speed>9) {const drag=Math.max(.9,1-dt*d.weight*.29);C.v.x*=drag;C.v.z*=drag;}
    }
    const unl=d.loot.filter(o=>!o.taken).sort((a,b)=>a.p.distanceToSquared(C.p)-b.p.distanceToSquared(C.p));
    if(d.value>=5&&d.exit.distanceTo(C.p)<2.4){
      C.win('LOOT EXTRACTED',d.value+' ingots delivered to the quay. '+(d.tags?d.tags+' interceptions.':'No loot lost to the watch.')+' Run it again for a clean sweep.');
      return;
    }
    const target=ready?d.exit:unl[0]?.p||d.exit;
    C.target(target,ready?'GETAWAY QUAY':unl[0]?.name||'GETAWAY QUAY');
    d.qa={value:d.value,heat:Math.floor(d.heat),alert:d.alert,loot:d.loot.map(a=>({title:a.name,at:a.p.toArray(),taken:a.taken})),exit:d.exit.toArray(),interceptions:d.tags};
    C.hud('LOOT / HEAT',d.value+' / '+Math.floor(d.heat)+'%',ready?'GET TO THE QUAY · '+(d.alert?'LOSE THE WATCH':'EXTRACT'):d.alert?'THE WATCH IS PURSUING':'LIFT LOOT · NEED 5 INGOTS');
  }
  return {id:'sky-heist', title:'SKY HEIST',tagline:'Marble, brass, and a very fast exit.',goal:"Lift five ingots and reach the getaway quay.",sky:0x9bbcb4,land:0xc8b27f, controls:'Take at least five ingots of loot from the quay, gallery and mint by getting close. Carrying heavy loot slows flight. Stay out of illuminated patrol sectors; detected rivals can take your loot. Bring five ingots back to the marked green quay circle. The ground bridges give you a slower route if you miss a grapple.',build,start,step};
})());
