register({
 id:'big-sweep', title:'BIG SWEEP', tagline:'The storm brought gifts. Race the other pilots to keep them.', sky:0xc0d6cf, land:0xb2a16b,
 edition:'STORM SERVICE / THE GOLDEN CURRENT', horizon:0xe5d0a1, playerColor:0xb45e48,
 menuFocus:[-1,2,26],menuDistance:58,
 goal:'Jump into the marked wind lane. Bank five crates at the gold depot.',
 controls:['WASD to steer · Space to jump / reel · Hold mouse buttons for either cable','Ride the gold wind lanes by jumping into them. The mill sails are moving anchors.','Gather drifting freight. Bounce between lanes or skim rooftops, then fly through the gold depot hoops.','Reach 5 deliveries before the rival pilots or the 95-second horn. Hold Shift with two lines to brace.'],
 build(C){
  const {T,V}=C, d=C.data; const gold=0xffdd85, cream=0xeedbb4, dark=0x526865, clay=0xc7784c, teal=0x527b72, red=0xa85343;
  const group=(p,x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g;};
  const b=(g,x,y,z,w,h,l,c)=>C.box(g,[x,y,z],[w,h,l],c);
  const add=(g,geo,c,x,y,z)=>C.mesh(g,geo,c,x,y,z);
  const beam=(g,a,b2,w,c)=>{const p=V(...a),q=V(...b2),k=q.clone().sub(p),m=b(g,(a[0]+b2[0])/2,(a[1]+b2[1])/2,(a[2]+b2[2])/2,w,k.length(),w,c);m.quaternion.setFromUnitVectors(V(0,1,0),k.normalize());return m;};
  const cyl=(g,x,y,z,r1,r2,h,c,n=14)=>add(g,new T.CylinderGeometry(r1,r2,h,n),c,x,y,z);
  const tree=(g,x,z,s=1)=>{cyl(g,x,1.05*s,z,.11*s,.23*s,2.1*s,0x8a6445,7);for(let i=0;i<4;i++)add(g,new T.IcosahedronGeometry((.95-.06*i)*s,1),[0x8e9a61,0xa3aa64,0x839965,0xb3b47a][i],x+Math.cos(i*2)*.46*s,(2.2+i*.17)*s,z+Math.sin(i*2)*.42*s);};
  const pergola=(g,x,z,n,name)=>{
   for(const side of [-1,1]){b(g,x+side*3.95,4.34,z,.32,8.5,.35,0x685349);b(g,x+side*3.95,.34,z,.76,.66,.76,cream);beam(g,[x+side*3.95,6.74,z],[x+side*2.09,8.62,z],.16,0x745e4e);
     C.anchor(V(x+side*3.25,8.96,z-.35),name,g);}
   b(g,x,8.65,z,8.65,.31,.58,0x624b40);
   for(let i=-4;i<=4;i++)b(g,x+i,8.91,z,.54,.19,.91,dark);
  };
  const mill=(g,x,z,r,lift,dir)=>{
   cyl(g,x,4.28*r,z,2.63*r,3.18*r,8.56*r,cream,18);cyl(g,x,.34*r,z,3.34*r,3.35*r,.68*r,0xc6a475);
   for(let j=1;j<15;j++)cyl(g,x,j*.56*r,z,(3.24-j*.034)*r,(3.25-j*.034)*r,.082*r,[0xb69571,0xe6cda2,0xd5b58b][j%3]);
   cyl(g,x,9.72*r,z,.09*r,2.99*r,2.9*r,clay,14);cyl(g,x,11.23*r,z,.21*r,.23*r,.23*r,dark);
   C.solid(g,x,4.24*r,z,5.32*r,8.56*r,5.22*r);
   for(const s of [-1,1]){
     b(g,x+s*1.36*r,5.36*r,z-2.42*r,.81*r,1.31*r,.26*r,0x735a49);b(g,x+s*1.36*r,5.36*r,z-2.57*r,.62*r,1.01*r,.045*r,teal);
     b(g,x+s*1.36*r,5.36*r,z-2.60*r,.052*r,.96*r,.025*r,cream);b(g,x+s*1.36*r,5.36*r,z-2.60*r,.57*r,.054*r,.025*r,cream);
   }
   const wheel=group(g,x,8.05*r,z-2.98*r), hub=cyl(wheel,0,0,-.22,.62*r,.62*r,1.56*r,dark);hub.rotation.x=Math.PI/2;
   const hub2=cyl(wheel,0,0,-1.04*r,.78*r,.78*r,.14*r,0xe8bb65);hub2.rotation.x=Math.PI/2;
   for(let i=0;i<4;i++){
    const blade=group(wheel,0,0,-.64*r);blade.rotation.z=i*Math.PI/2;
    b(blade,0,3.25*r,0,.24*r,6.47*r,.22*r,0x876044);
    const s=b(blade,.92*r,4.40*r,-.07*r,1.82*r,4.36*r,.092*r,lift?0xd9e5ca:0xf4e1a4);s.rotation.x=.05;
    beam(blade,[0,2.14*r,-.16*r],[1.84*r,6.56*r,-.15*r],.092*r,0xa78154);
    b(blade,1.82*r,4.36*r,-.14*r,.111*r,4.5*r,.14*r,0x9e7751);
    for(let k=0;k<10;k++)b(blade,.93*r,(2.14+k*.48)*r,-.13*r,1.85*r,.062*r,.082*r,0xb08a58);
    C.anchor(V(0,6.48*r,-.3*r),lift?'Gale sail':'Mill sail',blade);
   }
   d.mills.push({wheel,dir});
  };
  function lane(x,y,z,w,length,push,rise){
   const g=group(C.scene,x,y,z);
   const motes=[];
   for(let i=0;i<24;i++){let a=(i*2.39996),r=.33+(i%6)*.13;const stalk=add(g,new T.BoxGeometry(.065,.052,1.3+(i%4)*.52),i%3?0xffe7b1:0xfff5d2,Math.cos(a)*w*r,Math.sin(a)*2,r*length);motes.push({m:stalk,z:(i*.6180339)%1});}
   for(let i=0;i<7;i++){let k=i/(6)*length;for(const side of [-1,1]){
    let q=b(g,side*w,-2.0,k,.075,.075,.72,0xffeec5);q.rotation.y=side*.58;
   }}
   d.lanes.push({x,y,z,w,length,push,rise,motes});
  }
  const fr= C.island({x:0,y:0,z:0,rx:23,rz:19,theme:'meadow'});
  const mi= C.island({x:-2,y:2.5,z:33,rx:21,rz:16,theme:'meadow'});
  const se= C.island({x:3,y:4.5,z:62,rx:23,rz:17,theme:'coast'});
  const lw= C.island({x:-29,y:-2,z:35,rx:13,rz:12,theme:'coast'});
  const rw= C.island({x:31,y:1,z:53,rx:13,rz:13,theme:'coast'});
  d.mills=[];d.lanes=[];d.crates=[];d.pilots=[];
  for(const [g,x,z,w,l,h,c,q] of [[fr,10,-5,8,7,5.4,cream,teal],[fr,-11,-6,8.5,6,4.8,0xe7b88f,clay],[fr,12,8,6,5,4.5,0xb9c3a1,clay],[mi,-12,-5,7,6,4.8,0xdac3a3,teal],[mi,11,8,6,6,4.1,0xe9c4aa,red],[se,10,6,9,7,5.4,0xe5d1a0,teal],[se,-11,7,7,5,4.4,0xceb07d,clay],[lw,-3,-2,7,6,5.7,cream,red],[rw,3,4,8,6,5.7,cream,teal]])C.house(g,x,z,w,l,h,c,q);
  for(const [g,x,z,s] of [[fr,-14,3,1.22],[fr,8,-12,.71],[fr,-11,11,1.02],[mi,-7,-10,1.17],[mi,12,-3,1.15],[mi,13,5,.75],[se,11,-7,.85],[se,-13,6,.8],[lw,-1,7,.90],[rw,-5,5,.88]])tree(g,x,z,s);
  mill(mi,9,-3,1.03,false,1);mill(se,-12,-3,.79,true,-1);
  pergola(fr,0,0,6,'Storm gantry');pergola(fr,0,13,7,'Cliff gantry');pergola(mi,-2,1,6,'Mill yard');pergola(se,1,-7,6,'Depot crane');pergola(lw,1,6,7,'West yard');pergola(rw,-3,-4,6,'East yard');
  for(let s of [-1,1])for(let j=-10;j<16;j+=2.2){b(fr,s*6,.48,j,.10,.95,.10,dark);b(fr,s*6,.71,j+.98,.062,.08,2.04,cream);}
  for(const [g,x,z,sign] of [[fr,0,8,1],[mi,-2,-11,1],[se,1,-11,1],[lw,5,0,-1],[rw,-5,-1,1]]){
   const m=b(g,x,.017,z,3.5,.036,4.4,0xcbb181);
   for(const s of [-1,1]){const chevron=b(g,x+s*.42,.041,z,.162,.018,1.92,cream);chevron.rotation.y=s*.53*sign;}
  }
  d.depot=V(2.1,5.9,66);d.hoop=C.ring(d.depot,gold,4.25);d.hoop.rotation.x=-Math.PI/2;
  d.beams=[8.75,11.55,14.05].map((y,i)=>{const r=C.ring(V(2.1,y,66),i===2?0xfff0be:gold,4.27);r.rotation.x=-Math.PI/2;return r;});
  for(let i=0;i<16;i++){const a=i*Math.PI/8, x=2.1+4.22*Math.cos(a), z=66+4.22*Math.sin(a);for(const y of [7.05,9.52,12.77])b(C.scene,x,y,z,.085,.60,.085,0xf1d59a);}
  for(let j=0;j<12;j++){const a=j*Math.PI/6,side=V(Math.cos(a)*3.3,0,Math.sin(a)*3.3).add(d.depot);b(C.scene,side.x,5.12,side.z,.17,.92,.17,cream);if(j%3===0)add(C.scene,new T.OctahedronGeometry(.3),gold,side.x,5.73,side.z);}
  lane(0,4.8,4,6.65,32,18.5,13.5);
  lane(-3.5,6.5,29,8,33,16.5,16.8);
  lane(5.2,5.05,65,6.6,33,15.5,14.5);
  for(const [i,x,y,z] of [[0,0,4.4,10],[1,-2,6.8,21],[2,-3,8.1,34],[3,1,9.0,47],[4,2.5,7.0,58],[5,-13,6.1,46],[6,12,6.6,55],[7,9,7.4,68],[8,-7,6.7,64],[9,3,5.6,70],[10,-7,5.6,54],[11,10,4.9,7],[12,-4,3.2,5],[13,5.4,7,69],[14,2.2,6.4,63],[15,-4.2,7.3,60],[16,3,7.2,56],[17,-1,6.4,57],[18,6,6.7,64]]){
   const crate=group(C.scene,x,y,z);
   const skin=[0xc47752,0xe4b45e,0x548a76][i%3],str=0xffe0a0;
   b(crate,0,0,0,1.15,.79,.90,skin);b(crate,0,.415,0,1.22,.052,.98,str);
   for(const s of [-1,1]){b(crate,s*.34,0,.466,.087,.78,.055,str);b(crate,s*.34,0,-.466,.087,.78,.055,str);}
   add(crate,new T.SphereGeometry(.54,12,8),0xe3d18f,0,1.54,0);
   beam(crate,[-.36,.4,.16],[-.22,1.12,.13],.036,dark);beam(crate,[.36,.4,-.16],[.22,1.12,-.13],.036,dark);
   d.crates.push({g:crate,base:V(x,y,z),taken:false,rest:0,id:i});
  }
  for(const [name,col] of [['GULL',0xb37b52],['KITE',0x4f7770]]){
    const g=group(C.scene,0,0,0),wings=group(g,0,0,0);
    add(g,new T.IcosahedronGeometry(.55,1),col,0,0,0);add(g,new T.SphereGeometry(.26,10,7),cream,0,.37,.34);
    for(const s of [-1,1]){const fin=b(wings,s*.7,.02,-.05,.72,.12,.59,col);fin.rotation.y=-s*.26;
    b(wings,s*1.09,.03,-.17,.21,.13,.36,cream);}
    b(g,0,.05,-.51,.19,.18,.79,dark);const cargo=b(g,0,-.54,-.15,.72,.51,.60,gold);cargo.visible=false; d.pilots.push({g,name,score:0,cargo,holds:false,next:name==='GULL'?6.8:8.3});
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
   for(const island of [fr,mi,se,lw,rw])compact(island);for(const c of d.crates)compact(c.g);
  C.setSpawn(V(0,1.05,-10));
 },
 start(C){Object.assign(C.data,{done:0,held:0,docked:0,last:null,noticeAt:0});},
 step(C,dt){
  const d=C.data,t=C.t,p=C.p,v=C.v,phase=3*t, gust=.56+.44*Math.sin(t*.68);
  for(const {wheel,dir} of d.mills)wheel.rotation.z=dir*(t*.76-Math.cos(t*.68)*.46);
  let current=null;
  for(const l of d.lanes){
   const last=l.z>64;
   for(const {m,z} of l.motes)m.position.z=((z+t*(.64+gust*.26))%1)*l.length;
   if(Math.abs(p.x-l.x)<l.w&&Math.abs(p.y-l.y)<5.7&&p.z>l.z-(last?0:2)&&p.z<l.z+l.length&&!C.ground){
    const facing=C.flat().z, route=last?-1:(facing<-.36||v.z<-5?-1:1);
    v.z+=route*l.push*(.77+gust*.36)*dt;
    v.y+=l.rise*(p.y>l.y+2.8?.55:1+gust*.34)*dt;
    current=l;
   }
  }
  if(current&&d.last!==current&&t>d.noticeAt){C.say('TAILWIND');C.sound(277,.048);d.noticeAt=t+3;}
  d.last=current;
  for(const c of d.crates){
    if(c.taken&&c.rest>0&&t>c.rest){c.taken=false;c.g.visible=true;}
    if(c.taken)continue;
    c.g.position.copy(c.base);
    c.g.position.x+=Math.sin(t*.91+c.id*1.77)*.83;
    c.g.position.y+=Math.cos(t*1.59+c.id)*.27;
    c.g.rotation.y=.46*Math.sin(t*1.2+c.id);
    c.g.rotation.z=.12*Math.sin(t*1.4+c.id*.92);
    if(d.held<3&&c.g.position.distanceToSquared(p)<3.05**2){
      c.g.visible=false;c.taken=true;c.rest=t+20;d.held++;
      C.fx(c.g.position,0xffd881,12);C.sound(582+d.held*89,.12);
      C.say(d.held===3?'HOLD FULL · FIND DEPOT':'FREIGHT ON BOARD');
    }
  }
  if(d.held&&Math.hypot(p.x-d.depot.x,p.z-d.depot.z)<4.3&&p.y>=4.9&&p.y<14.6){
    d.done+=d.held;d.held=0;d.docked++;
    C.checkpoint(C.V(2.1,5.56,66));C.say('CARGO BANKED');C.fx(d.depot,0xffe48a,24);C.sound(390,.14);
    if(d.done>=5){C.win('Storm runner',`${d.done} crates landed in ${Math.ceil(t)} seconds. ${d.docked} depot approaches completed.`);return;}
  }
  let winner=null;
  d.beams.forEach((r,i)=>{r.scale.setScalar(4.27+.108*Math.sin(t*2.6-i));});
  d.pilots.forEach((bot,i)=>{
   const a=t*(.213+i*.018)+i*2.17,z=31-30*Math.cos(a),x=(i===0?9:-9)+Math.sin(a*(i+1.4))*9;
   const patrol=C.V(x,8+Math.sin(a*2.5+i)*2.75,z);
   let sought=null;
   if(!bot.holds&&bot.next<t){let dist=Infinity;for(const h of d.crates){
     if(h.taken||h.id<4||h.g.position.distanceToSquared(p)<4.4**2)continue;
     const q=bot.g.position.distanceToSquared(h.g.position);if(q<dist){dist=q;sought=h;}
   }}
   const to=(bot.holds?d.depot:sought?.g.position||patrol).clone().sub(bot.g.position),dist=to.length();
   if(t<dt*2)bot.g.position.copy(patrol);
   else if(dist>.05){to.divideScalar(dist);const pace=bot.holds?11.85:sought?9.5:13.7;bot.g.position.addScaledVector(to,Math.min(dist,dt*pace));const yaw=Math.atan2(to.x,to.z),dy=yaw-bot.g.rotation.y;bot.g.rotation.y+=Math.atan2(Math.sin(dy),Math.cos(dy))*Math.min(1,dt*5);}
   bot.g.rotation.z=.34*Math.sin(t*.7+i);
   if(sought&&dist<1.1){sought.taken=true;sought.rest=t+21;sought.g.visible=false;bot.holds=true;bot.cargo.visible=true;C.fx(sought.g.position,0xf7ca83,7);}
   if(bot.holds&&bot.g.position.distanceToSquared(d.depot)<2.45**2){
     bot.holds=false;bot.cargo.visible=false;bot.score++;bot.next=t+7.5+i;C.fx(d.depot,0xe6bd86,9);
     if(!d.held&&t>21)C.say(bot.name+' BANKED A CRATE');if(bot.score>=5)winner=bot;
   }
  });
  if(winner){C.lose(winner.name+' won the run',`You landed ${d.done} crates. Jump into the gold wind current early; you can carry three crates at once.`);return;}
  if(t>=95){C.lose('Storm closed in',`You banked ${d.done} of 5 crates. Use the depot's near-side crates for a quick second load.`);return;}
  if(d.held>=3||d.held>0&&p.z>45){
    C.target(d.depot.clone().setY(Math.min(14,Math.max(5.9,p.y))),'GOLD DEPOT');
  }else{
    let best=null,dist=Infinity;
    const rel=C.flat();
    for(const h of d.crates)if(!h.taken){const w=h.g.position.clone().sub(p);const k=w.lengthSq()*(w.dot(rel)<-1?1.8:1);if(k<dist){dist=k;best=h;}}
    C.target(best?best.g.position:d.depot,best?'DRIFTING FREIGHT':'GOLD DEPOT');
  }
  d.qa={banked:d.done,load:d.held,depots:d.docked,rivals:d.pilots.map(x=>x.score),wind:!!current};
  C.hud('BANKED',`${String(d.done).padStart(2,'0')} / 05`,`HOLD ${d.held}/3  ·  GULL ${d.pilots[0].score} | KITE ${d.pilots[1].score}  ·  ${Math.ceil(95-t)}S`);
 }
});
