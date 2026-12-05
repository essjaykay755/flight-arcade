register({
 id:'highline',title:'HIGHLINE',tagline:'The city is your skatepark. Never land before the music stops.',sky:0xd6c7bc,land:0xa5a97a,
 edition:'ROOFTOP CIRCUIT / CLUB 04', horizon:0xf0ccb4, playerColor:0x6a5b78,
 menuFocus:[-3,4,32],menuDistance:62,
 goal:'Jump or reel through the gold air gates. Four gates and 1,400 points win.',
 controls:['WASD to steer · Space to jump / reel · Hold a mouse button to swing','Thread gold gates to bank points. Each successive air trick grows your multiplier.','Pass close to towers, keep up speed, or circle a mast. Touching down ends your combo.','Complete 4 unique gates and bank 1,400 points before 100 seconds.'],
 build(C){
   const {T,V}=C,d=C.data, stone=0xd4ae97, slate=0x525b65, apricot=0xd98665, cream=0xffe3bc, gold=0xfed17e, ink=0x53526a, petrol=0x477473;
   const g=(p,x,y,z)=>{const n=new T.Group();n.position.set(x,y,z);p.add(n);return n;};
   const b=(p,x,y,z,w,h,l,col)=>C.box(p,[x,y,z],[w,h,l],col);
   const mesh=(p,geom,col,x,y,z)=>C.mesh(p,geom,col,x,y,z),tube=(p,x,y,z,a,b,h,col,n=12)=>mesh(p,new T.CylinderGeometry(a,b,h,n),col,x,y,z);
   const bar=(p,a,b2,r,col)=>{let v=V(...b2).sub(V(...a));let n=b(p,(a[0]+b2[0])/2,(a[1]+b2[1])/2,(a[2]+b2[2])/2,r,v.length(),r,col);n.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());};
   const fence=(p,z,x0,x1,y)=>{for(let x=x0;x<=x1;x+=1.45)b(p,x,y+.49,z,.095,.97,.1,slate);for(const h of [.43,.91])b(p,(x0+x1)/2,y+h,z,x1-x0,.059,.1,cream);};
   const facade=(island,x,z,w,h,c)=>{for(let j=.85;j<h-.4;j+=1.44){for(let i=-w/2+.64;i<w/2-.28;i+=1.25){b(island,x+i,j,z,.77,.95,.17,cream);b(island,x+i,j,z-.095,.59,.75,.069,c);b(island,x+i,j,z-.137,.043,.74,.025,cream);b(island,x+i,j-.027,z-.137,.55,.046,.025,cream);}
      b(island,x,j-.49,z,w+.21,.076,.24,0xb48b74);}};
   function tower(i,x,z,h,r,color,name){
    const base=b(i,x,h*.47,z,r*1.92,h*.94,r*1.76,color);
    C.solid(i,x,h*.47,z,r*1.92,h*.94,r*1.76);
    b(i,x,h*.94,z,r*2.12,.29,r*1.98,cream);
    for(const s of [-1,1]){b(i,x+s*(r-.03),h*.49,z-r*.88,.34,h*.94,.20,cream);b(i,x+s*(r-.03),h*.49,z+r*.88,.34,h*.94,.20,cream);}
    facade(i,x,z-r*.895,r*1.65,h*.93,slate);
    for(let j=0;j<4;j++)b(i,x,h*.75+j*.24,z+r*.9,1.6,.14,.075,slate);
    tube(i,x,h*1.008,z,r*.75,r*1.03,h*.115,petrol,8);tube(i,x,h*1.103,z,.067,.095,h*.12,ink,7);
    for(const side of [-1,1])for(const front of [-1,1]){
      const a=V(x+side*(r+.22),h*.83,z+front*(r*.92+.20));
      bar(i,[x+side*r,h*.83,z+front*r*.86],a.toArray(),.13,slate);
      C.anchor(a,name,i);}
    const a=i.position.clone().add(V(x,h*.72,z));d.orbits.push({p:a,r:Math.max(6.4,r*5),theta:null,turn:0});
   }
   function gantry(i,z,w,h,color=ink,x=0){
    for(const s of [-1,1]){
      const at=x+s*w/2;b(i,at,h/2,z,.24,h,.28,color);b(i,at,.22,z,.71,.44,.68,stone);
      bar(i,[at,h-2.8,z],[at-s*2.6,h,z],.16,color);
      C.anchor(V(at-s*.34,h+.29,z-.25),'Air rail',i);
    }
    b(i,x,h,z,w+.62,.26,.55,color);b(i,x,h+.19,z,w+.68,.12,.42,cream);
   }
   function bridge(i,x,y,z,w,l){
     b(i,x,y-.15,z,w,.30,l,0xbe9575);C.solid(i,x,y-.15,z,w,.30,l);
     for(let j=-l*.5+.4;j<l*.5;j+=.64)b(i,x,y+.029,z+j,w,.055,.59,0xd8b58f);
     for(const s of [-1,1]){const xx=x+s*w*.485;for(let j=-l*.5+.3;j<l*.5;j+=1.8)b(i,xx,y+.44,z+j,.09,.88,.09,slate);b(i,xx,y+.84,z,.085,.10,l,cream);b(i,xx,y+.16,z,.07,.09,l,petrol);}
   }
   function numerals(p,word,x,y,z,w){
    const cv=document.createElement('canvas');cv.width=512;cv.height=120;
    const q=cv.getContext('2d');q.fillStyle='#434655';q.fillRect(0,0,512,120);
    q.strokeStyle='#f2c789';q.lineWidth=4;q.strokeRect(13,12,486,96);
    q.fillStyle='#fff0d5';q.font='900 45px Arial';q.textAlign='center';q.textBaseline='middle';q.fillText(word,256,61,452);
    const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
    const face=new T.Mesh(new T.PlaneGeometry(w,w*.234),new T.MeshStandardMaterial({map:tex,side:T.DoubleSide,roughness:1}));face.position.set(x,y,z);p.add(face);
   }
   const L=C.island({x:0,y:0,z:0,rx:20,rz:18,theme:'city'}),A=C.island({x:0,y:1,z:29,rx:16,rz:15,theme:'city'}),R=C.island({x:1,y:3,z:54,rx:17,rz:16,theme:'city'}),west=C.island({x:-31,y:5,z:36,rx:13,rz:18,theme:'city'}),east=C.island({x:29,y:4,z:39,rx:12.5,rz:19,theme:'city'}),K=C.island({x:4,y:8,z:84,rx:13,rz:12,theme:'city'});
   d.orbits=[];d.pilots=[];d.gates=[];
   for(const [g2,x,z,h,r,c,n] of [[L,10,6,16,2.9,apricot,'Launch Mast'],[L,-10,7,12.6,2.3,0xa9ad97,'Slip Tower'],[A,-8,-2,21,2.8,stone,'Thread Tower'],[A,8,7,16,2.6,0xcd8f74,'Knuckle Mast'],[R,-8,0,18,2.9,0xd2b397,'Switchback Mast'],[R,10,2,24,3.2,stone,'Apex Tower'],[west,2,-6,19,3.2,0xc88f78,'Coachhouse Mast'],[east,-2,4,17,3.1,0xc4998a,'Overlook Pin'],[K,3,3,19,3.1,0xcf9c75,'Finish Tower']])tower(g2,x,z,h,r,c,n);
   gantry(L,0,9.4,8.9,ink);gantry(L,11,9.8,11.9,petrol);gantry(A,-8,8.9,11.9);gantry(A,4,10.4,12.8);gantry(R,-7,9.9,11.8);gantry(R,6,10,13.2,petrol);gantry(K,-4,9.8,11.6);
   for(const [is,x,z,w,h] of [[L,-12,-8,6.2,5.8],[L,11,-10,5.5,5.6],[A,-10,8,6.4,5.3],[A,9,-8,6.5,4.9],[R,-9,-8,6.4,5.5],[R,10,-9,6,6],[R,-10,8,6.7,5.9],[west,-6,-7,6,5.6],[east,3,-7,6.8,5.3],[K,-5,5,5.8,5.0]])
    C.house(is,x,z,w,4.9,h,0xe8cbb0,petrol);
   numerals(L,'THE HIGHLINE CLUB',0,8.07,-.43,6.2);numerals(A,'2 / THREAD',0,11.05,-8.49,4.1);numerals(R,'3 / APEX',0,10.99,-7.47,4.2);numerals(K,'4 / NORTH LINE',0,10.83,-4.40,4.6);
   for(const [g2,x,y,z,w,l] of [[L,-5,4.25,9,2,5.8],[A,-3,6.9,2,3,11.4],[R,6,8,4,3,10.8],[west,1,7,4,3,13],[east,-5,7,-6,3,9],[K,-5,4.1,-1,2.1,6.4]])bridge(g2,x,y,z,w,l);
   for(let j=-10;j<=11;j+=1.15)for(const x of [-3.3,3.3])b(L,x,.029,j,.15,.042,.73,cream);
   fence(L,-14,-8,-4,0);fence(L,-14,4,8,0);fence(A,13,2,9,0);fence(R,13,-7.3,-3.5,0);
   const defs=[[0,3.3,3,2.6,0,'START GATE'],[0,5.7,16,3.8,0,'THE FIRST GAP'],[-.5,5.15,30,3.65,0,'THREAD TOWER'],[1.7,8,45,3.8,0,'SKY RAIL'],[1,10,61,3.8,0,'APEX GATE'],[4,13.5,81,4.4,0,'NORTH LINE'],[-18,10.5,36,4.3,Math.PI/2,'WEST CUT'],[18,9.2,46,4,Math.PI/2,'EAST CUT'],[1,10.8,37,4.2,0,'GALLERY']];
   for(const [index,a] of defs.entries()){
    const [x,y,z,r,q,name]=a, pos=V(x,y,z),m=C.ring(pos,index===0?0xffdc83:0xf5ca77,r);
    m.rotation.set(0,q,0);
    const rims=g(C.scene,x,y,z);rims.rotation.y=q;
    for(let j=0;j<16;j++){const a=j*Math.PI/8,k=b(rims,Math.cos(a)*r,Math.sin(a)*r,0,.098,.244,.092,j%4===0?cream:gold);k.rotation.z=a;}
    d.gates.push({p:pos,base:pos.clone(),mesh:m,r,name,index,theta:q,rims,seen:false,rest:0});
   }
   for(const [i,col] of [0x485a76,0xa46455].entries()){
    const n=g(C.scene,0,0,0);mesh(n,new T.CapsuleGeometry(.29,.63,4,8),col,0,0,0);mesh(n,new T.SphereGeometry(.21,8,6),cream,0,.59,.03);
    for(const s of [-1,1]){const a=b(n,s*.35,.13,-.04,.15,.59,.19,col);a.rotation.z=s*.57;b(n,s*.16,-.48,0,.17,.32,.24,slate);}
    d.pilots.push({g:n,id:i,lock:0});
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
   for(const island of [L,A,R,west,east,K])compact(island);for(const c of d.gates)compact(c.rims);
   C.setSpawn(V(0,1.05,-5.8));
 },
 start(C){Object.assign(C.data,{points:0,unique:0,chain:1,peak:1,noFloor:0,hangAt:0,hotAt:0,momentumAt:0,badAt:0,sawAir:false});},
 step(C,dt){
   const d=C.data,p=C.p,v=C.v,t=C.t, speed=C.speed;
   const trick=(name,value)=>{
    d.points+=d.chain*value;d.peak=Math.max(d.peak,d.chain);C.say(name+' ×'+d.chain);d.chain=Math.min(d.chain+1,6);C.sound(350+d.chain*83,.085);
   };
   if(C.ground){
     if(d.sawAir&&d.noFloor>.29){if(d.chain>1)C.say('COMBO ENDED');d.chain=1;}
     d.sawAir=false;d.noFloor=0;for(const o of d.orbits){o.turn=0;o.theta=null;}
   }else{
    d.noFloor+=dt;d.sawAir=true;
    if(d.noFloor>2.5&&speed>13&&t>d.hangAt){d.hangAt=t+3;trick('AIRTIME',62);}
    for(const o of d.orbits){
     const dx=p.x-o.p.x,dz=p.z-o.p.z,d2=dx*dx+dz*dz;
     if(d2>o.r*o.r||d2<3.2**2||Math.abs(p.y-o.p.y)>10.5||speed<8){o.theta=null;continue;}
     const a=Math.atan2(dx,dz);
     if(o.theta!==null){const da=a-o.theta;o.turn+=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(o.turn)>Math.PI*1.28){o.turn=0;trick('FULL SEND',194);}
       else if(t>d.hotAt&&d2<24&&speed>17){d.hotAt=t+4.5;trick('NEAR MISS',85);}}
     o.theta=a;
    }
   }
   for(const h of d.gates){
    h.rims.rotation.z=Math.sin(t*1.12+h.index)*.04;
    if(h.index>=5){const a=t*.65+h.index;h.p.copy(h.base).add(C.V(h.theta?Math.sin(a)*.75:Math.sin(a)*1.5,Math.cos(a*1.3)*.75,h.theta?Math.cos(a)*1.4:0));h.mesh.position.copy(h.p);h.rims.position.copy(h.p);}
    h.mesh.visible=!h.seen||h.rest<t;
    if(t<h.rest||speed<5.7||p.distanceToSquared(h.p)>h.r*h.r*1.16)continue;
    if(!h.seen){d.unique++;h.seen=true;trick('GATE '+String(d.unique).padStart(2,'0'),245);}
    else trick('RETHREAD',105);
    h.rest=t+7.5;C.fx(h.p,0xffd489,18);
    if(h.index<6&&h.index>0){const y=h.p.z>74?8:h.p.z>42?3:h.p.z>23?1:0;C.checkpoint(C.V(h.p.x,y+1.05,h.p.z-2.4));}
    const ahead=h.theta?Math.sign(Math.abs(v.x)>.5?v.x:p.x)||1:Math.sign(Math.abs(v.z)>.5?v.z:C.flat().z)||1;
    if(h.theta)v.x+=ahead*5.5;else v.z+=ahead*5.8;
    if(h.index===2){v.y=Math.max(v.y,10.50);C.fx(h.p,0xffe7a9,9);}
    else if(!C.ground)v.y+=1.17;
   }
   for(const o of d.pilots){
    const a=t*(.43+o.id*.045)+1.8*o.id+2.4;
    o.g.position.set(Math.sin(a*1.7)*(6.5+o.id*5),6.9+3.25*Math.sin(a*2.1+o.id),39+33*Math.cos(a));
    o.g.rotation.y=a*.93;o.g.rotation.z=.28*Math.sin(a);
    if(!C.ground&&t>o.lock&&o.g.position.distanceToSquared(p)<1.95**2){
      o.lock=t+4.1;if(speed>24){trick('OVERTAKE',115);v.z+=Math.sign(v.z)*1.1;}
      else{d.chain=1;C.say('RIVAL CLIPPED YOUR LINE');v.x+=(p.x<o.g.position.x?-1:1)*3.35;}
      C.fx(p,0xffd08e,10);
    }
   }
   if(d.unique>=4&&d.points>=1400){C.win('King of the Highline',`${d.points.toLocaleString()} points · ${d.unique} unique gates · best multiplier ×${d.peak}.`);return;}
   if(t>=100){C.lose('The horn blew',`${d.points.toLocaleString()} points and ${d.unique} of four unique gates. The early air rail feeds speed directly into the second gate.`);return;}
   let goal=null,best=Infinity;
   const z=C.flat();
   for(const h of d.gates){if(h.seen&&d.unique<4)continue;if(h.rest>t)continue;const v=h.p.clone().sub(p),n=v.lengthSq()*(v.dot(z)<-1?1.7:1);
   if(n<best){best=n;goal=h;}}
   d.qa={score:d.points,gates:d.unique,combo:d.chain,peak:d.peak};
   C.target(goal?.p||null,goal?.name||'');C.hud('STYLE',String(d.points).padStart(4,'0'),`GATES ${d.unique}/4 · ×${d.chain} · ${Math.ceil(100-t)}S`);
 }
});
