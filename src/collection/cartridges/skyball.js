/* SKYBALL: aerial football cartridge. All geometry and club branding generated locally. */
(() => {
const CREAM=0xf0dbb7, CINDER=0x263c46, INDIGO=0x285877, HOME=0x4bdfdd, AWAY=0xff8a57, PITCH=0x77a788, SAND=0xa78f70, WIRE=0x577781;
const TAU=Math.PI*2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function group(C,parent,x=0,y=0,z=0){const g=new C.T.Group(); g.position.set(x,y,z); (parent||C.scene).add(g);return g}
function pipe(C,p,a,b,r,mat,sides=7){const d=b.clone().sub(a);const o=C.mesh(p,new C.T.CylinderGeometry(r,r,d.length(),sides),mat,...a.clone().lerp(b,.5).toArray());o.quaternion.setFromUnitVectors(C.V(0,1,0),d.normalize());return o}
function block(C,p,x,y,z,w,h,d,c){return C.box(p,[x,y,z],[w,h,d],c)}
function text(C,p,words,color,sx,x,y,z,rev=false){const ca=document.createElement('canvas');ca.width=512;ca.height=96;const ctx=ca.getContext('2d');ctx.fillStyle='#263c46';ctx.fillRect(0,0,512,96);ctx.strokeStyle='#d9ddc3';ctx.lineWidth=3;ctx.strokeRect(8,8,496,80);ctx.font='900 47px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(words,256,51,462);const m=new C.T.Mesh(new C.T.PlaneGeometry(sx,sx*96/512),new C.T.MeshBasicMaterial({map:new C.T.CanvasTexture(ca),side:C.T.DoubleSide}));m.position.set(x,y,z);if(rev)m.rotation.y=Math.PI;p.add(m)}
function playerBot(C,team,name,side){
 const c=team===0?HOME:AWAY;const o=group(C,C.scene);const torso=C.mesh(o,new C.T.IcosahedronGeometry(.54,0),c,0,.16,0);torso.scale.set(.95,1.25,.68);
 C.mesh(o,new C.T.SphereGeometry(.29,10,6),CREAM,0,.69,0);const visor=C.mesh(o,new C.T.BoxGeometry(.38,.13,.16),CINDER,0,.71,.24);visor.rotation.x=.14;
 const legs=[];for(const s of [-1,1]){const g=group(C,o,s*.23,-.15,0); C.mesh(g,new C.T.IcosahedronGeometry(.22,0),CINDER,0,-.2,0).scale.set(.74,1.65,.66);C.mesh(g,new C.T.BoxGeometry(.29,.19,.46),c,0,-.52,.07);C.mesh(o,new C.T.IcosahedronGeometry(.22,0),CREAM,s*.45,.15,0).scale.set(.66,1.25,.66);legs.push(g)}
 const wing=C.mesh(o,new C.T.BoxGeometry(.45,.24,.13),SAND,0,.16,-.33);wing.rotation.z=.12;
 const cable=C.mesh(C.scene,new C.T.CylinderGeometry(.045,.045,1,5),c,0,0,0);cable.visible=false;
 return {team,name,side,o,legs,p:C.V(),v:C.V(),cable,launch:.6+Math.abs(side)*.1,hit:0};
}
function batchBuildings(C,root,exclude=[]){
 const T=C.T,keep=new Set([...exclude,...(C.anchors||[]).map(a=>a.marker)]),objects=root.children.filter(o=>o.isMesh&&!o.isInstancedMesh&&!keep.has(o)&&o.material?.color&&!o.material.vertexColors&&!o.material.map&&o.geometry.attributes.normal);
 if(objects.length<15)return;
 const positions=[],normals=[],colors=[],nm=new T.Matrix3(),p=new T.Vector3(),n=new T.Vector3();
 for(const o of objects){
   o.updateMatrix();nm.getNormalMatrix(o.matrix);const g=o.geometry,pp=g.attributes.position,nn=g.attributes.normal,ii=g.index,col=o.material.color;
   const len=ii?ii.count:pp.count;
   for(let k=0;k<len;k++){const j=ii?ii.getX(k):k;p.fromBufferAttribute(pp,j).applyMatrix4(o.matrix);n.fromBufferAttribute(nn,j).applyNormalMatrix(nm);
     positions.push(p.x,p.y,p.z);normals.push(n.x,n.y,n.z);colors.push(col.r,col.g,col.b);}
   root.remove(o);
 }
 const geom=new T.BufferGeometry();for(const [key,v] of [['position',positions],['normal',normals],['color',colors]])geom.setAttribute(key,new T.Float32BufferAttribute(v,3));
 geom.computeBoundingSphere();const m=new T.Mesh(geom,new T.MeshStandardMaterial({vertexColors:true,roughness:.85,side:T.DoubleSide}));m.castShadow=m.receiveShadow=true;root.add(m);
}

function build(C){
 const T=C.T,V=C.V;const D=C.data;
 C.setSpawn(V(0,1,-17));
 const main=C.island({x:0,y:0,z:0,rx:32,rz:47,theme:'coastal'});D.main=main;
 // Turf mosaic and flush inlaid lines (not painted onto a sky-sized rectangular landscape).
 const tints=[0x81ac8c,0x7ba587,0x76a185,0x80a689];
 for(let z=-34;z<34;z+=3.4)block(C,main,0,.013,z+1.68,29,.035,3.38,tints[(Math.round((z+34)/3.4))%4]);
 for(const x of [-14.7,14.7])block(C,main,x,.047,0,.115,.015,68,CREAM);
 for(const z of [-34,0,34])block(C,main,0,.049,z,29.4,.018,.113,CREAM);
 const circle=C.mesh(main,new T.TorusGeometry(6,.078,5,52),CREAM,0,.073,0);circle.rotation.x=Math.PI/2;
 const circle2=C.mesh(main,new T.TorusGeometry(1.47,.07,5,22),CREAM,0,.071,0);circle2.rotation.x=Math.PI/2;
 for(const side of [-1,1]){
   const out=side*19;
   for(let s=0;s<5;s++){let width=1.55;block(C,main,out+side*s*width,.34+s*.54,0,width,.69+s*1.07,31,s%2?0xcab18d:CREAM);
     C.solid(main,out+side*s*width,.34+s*.54,0,width,.69+s*1.07,31);
     for(let z=-14;z<=14;z+=2)block(C,main,out+side*s*width,.76+s*1.075,z,.75,.24,1.7,[0xb95f4a,0xd9af73,0x267685,0x3b5368][((z+14)/2+s)%4]);}
   for(const z of [-17.4,17.4]){
      const x=side*23.5,h=13.8;
      for(const dx of [-.63,.63])for(const dz of [-.62,.62])pipe(C,main,V(x+dx,.3,z+dz),V(x+dx,h,z+dz),.102,CINDER);
      for(let y=1;y<h;y+=1.72)for(const s of [-1,1]){
        pipe(C,main,V(x+s*.63,y,z-.63),V(x+s*.63,y+1.72,z+.63),.067,WIRE);
        pipe(C,main,V(x-.63,y,z+s*.63),V(x+.63,y,z+s*.63),.066,WIRE);
      }
      block(C,main,x,h,z,2.52,.54,2.38,CREAM); block(C,main,x,h+.47,z,1.86,.56,1.67,INDIGO);
      C.anchor(V(x,h+.86,z),'Floodlight pylon',main);
      for(const i of [-1,1])block(C,main,x-i*.49,h-.08,z-Math.sign(z)*1.23,.57,.38,.12,0xf6ddaa);
      C.solid(main,x,6.8,z,1.25,13.6,1.25);
   }
   for(let z=-12;z<=12;z+=4){
      const pole=side*27.45;block(C,main,pole,5.23,z,.16,6.7,.14,INDIGO);
      block(C,main,pole-side*1.22,8.38,z,2.75,.14,3.2,z%8?CREAM:(side<0?INDIGO:0xa45542)).rotation.z=side*-.23;
   }
   const stage=group(C,main,side*22.9,3.65,0);
   stage.rotation.y=side*Math.PI/2;text(C,stage,side<0?'TIDELINE ATHLETIC':'EMBER UNION','#fff6d8',11,0,1.8,0,true);
 }
 // Three small surrounding service islets; arena scenery is distinct from traversal games.
 for(const [x,y,z,rx,rz,roof,h] of [[-39,2.6,-22,11,13,0x9d5849,7],[43,1.5,25,12,13,0x527d84,6],[-35,-1.8,30,10,11,0xa16c55,5]]){
   const i=C.island({x,y,z,rx,rz,theme:{grass:0x8ba988,stone:0xb48f74}});C.house(i,-1.7,-1.4,7,5.7,h,0xd9b896,roof);C.tower(i,5,5.8,10,1.7,0xa99c84);C.anchor(V(5,11,5.8),'Clubhouse cupola',i);
   for(const o of [-1,1]){block(C,i,o*4,1.16,-6,.15,2.3,.15,INDIGO);block(C,i,o*4+.55,1.92,-6,1.1,.7,.05,o===1?AWAY:HOME);}
   batchBuildings(C,i);
 }
 const goals=[];
 for(const side of [-1,1]){
    const col=side===1?AWAY:HOME;const g=group(C,main,0,5.75,30.4*side);
    const ring=C.mesh(g,new T.TorusGeometry(5.15,.22,9,64),col,0,0,0);
    const rim=C.mesh(g,new T.TorusGeometry(5.49,.076,6,58),CREAM,0,0,-side*.27);
    for(let k=0;k<18;k++){const a=k*TAU/18,b=(k+1)*TAU/18;
      pipe(C,g,V(Math.cos(a)*5.35,Math.sin(a)*5.35,side*.18),V(Math.cos(b)*5.15,Math.sin(b)*5.15,side*1.55),.036,WIRE);
      if(k%3===0)C.mesh(g,new T.BoxGeometry(.37,.37,.38),CREAM,Math.cos(a)*5.23,Math.sin(a)*5.23,0).rotation.z=a;
    }
    const gbox=group(C,g,0,6.35,0);text(C,gbox,side===1?'EMBER GOAL':'TIDELINE GOAL','#fff4cf',7,0,0,0,side===-1);
    for(const s of [-1,1]){
      block(C,main,s*9.2,4.7,side*30.4,1.05,9.4,1.4,side===1?0xad6556:INDIGO);
      block(C,main,s*9.2,9.42,side*30.4,1.53,.25,1.55,CREAM);
      C.anchor(V(s*9.2,9.65,side*30.4),'Goal mast',main);
      pipe(C,main,V(s*9.2,1.4,side*31.07),V(s*9.2,9.2,side*25.6),.17,INDIGO);
    }
    pipe(C,main,V(-9.2,12.55,side*30.4),V(9.2,12.55,side*30.4),.12,WIRE);
    goals.push({g,side,center:V(),flash:0,ring});
 }
 D.goals=goals;
 const b=group(C,C.scene); const radius=2.05;
 const ballGeo=new T.IcosahedronGeometry(radius,2); const base=C.mesh(b,ballGeo,0xfbe4ad,0,0,0);
 // Indented ornamental panels; individually selected gold/cyan panels make spin visible.
 const panel=new T.CircleGeometry(.55,5);for(let k=0;k<14;k++){let y=1-(k+.5)/14*2,t=k*2.39996,x=Math.sqrt(1-y*y)*Math.cos(t),z=Math.sqrt(1-y*y)*Math.sin(t),v=V(x,y,z); const m=C.mesh(b,panel,k%3===0?0xa55540:INDIGO,...v.clone().multiplyScalar(radius+.015).toArray());m.quaternion.setFromUnitVectors(V(0,0,1),v);m.rotateZ(k*.64);}
 D.ball={g:b,p:V(),v:V(),prev:V(),radius,C};D.ball.anchor=C.anchor(V(0,0,0),'Match ball',b);
 const disc=C.mesh(main,new T.CircleGeometry(2.22,32),0x5c876e,0,.053,0);disc.rotation.x=-Math.PI/2;D.shadow=disc;batchBuildings(C,main,[disc]);
 D.bots=[playerBot(C,0,'HERON',-1),playerBot(C,1,'EMBER 01',-1),playerBot(C,1,'EMBER 02',1)];kickoff(C);
}
const START_CLOCK=105, MATCH_SCORE=4;
function kickoff(C){
 const D=C.data;const b=D.ball;b.p.set(0,3.45,0);b.prev.copy(b.p);b.v.set(0,0,0);b.g.position.copy(b.p);b.anchor.p.copy(b.p);b.g.rotation.set(0,0,0);
 for(const [i,m] of D.bots.entries()){m.p.set(i===0?-9:i===1?-8:9,1.25,i===0?-13:i===1?13:22);m.v.set(0,0,0);m.launch=i===0?3.2:3.8+i*.72;m.hit=0;m.o.position.copy(m.p)}
 D.restart=0;
}
function start(C){
 const D=C.data;D.home=0;D.away=0;D.anim=0;D.kick=0;D.grace=3.6;D.restart=0;D.lastTouch='NONE';D.intercepts=0;D.tick=0;D.playerHits=0;D.elapsed=0;D.overtime=false;
 kickoff(C);C.say('TIDELINE vs EMBER');
}
function pathGoal(C,team){return C.data.goals[team===0?1:0]}
function impulse(C,b,vel,strength,perp=.24){
  b.v.multiplyScalar(perp).addScaledVector(vel,strength);b.v.clampLength(0,39);
}
function volley(C){
 const D=C.data,b=D.ball,p=C.p;const distance=p.distanceTo(b.p);
 if(D.kick>0||distance>6.9)return;
 const g=pathGoal(C,0), gap=g.center.clone().sub(b.p);
 const shot=C.dir().clone();const gdir=gap.clone().normalize();const align=gdir.dot(shot);
 if(align>.77)shot.lerp(gdir,.37);
 shot.normalize();if(Math.abs(shot.y)<.34){shot.y=clamp((gap.y+b.v.y*.09)/Math.max(gap.length(),5)+.16,-.02,.27);shot.normalize()}
 impulse(C,b,shot,18.8+Math.min(14,C.speed*.28),.30);
 D.kick=.63;D.lastTouch='YOU';D.playerHits++;C.fx(b.p,HOME,19);C.sound(192,.18);C.say('VOLLEY  ·  '+Math.round(b.v.length())+' M/S');
}
function botStep(C,b,m,dt,i){
 const D=C.data, g=pathGoal(C,m.team), gt=g.center.clone().sub(b.p), dir=gt.clone().normalize();
 const contest=m.team===0 || i===1 || b.p.z>8;
 const to=contest?b.p.clone().addScaledVector(dir,-2.4).addScaledVector(b.v,.22):C.V(b.p.x*.34,3.7,21);
 if(m.team===0&&C.p.distanceTo(b.p)<6&&D.lastTouch!=='EMBER 01'&&D.lastTouch!=='EMBER 02')to.set(b.p.x-8,3.4,b.p.z-4);
 if(m.launch>0){m.launch-=dt;to.y=1.12;to.x=m.team===0?-8:m.side*8;to.z=m.team===0?-11:15;}
 const delta=to.clone().sub(m.p),d=delta.length();const desired=delta.normalize().multiplyScalar(Math.min(m.team===0?13.2:12.9,d*1.8));
 m.v.lerp(desired,Math.min(1,dt*(3+i*.33)));m.p.addScaledVector(m.v,dt);
 m.p.y=clamp(m.p.y,.98,19);m.p.x=clamp(m.p.x,-26,26);m.p.z=clamp(m.p.z,-34,34);
 m.o.position.copy(m.p);if(m.v.length()>1)m.o.rotation.y=Math.atan2(m.v.x,m.v.z);
 for(const [j,leg] of m.legs.entries())leg.rotation.x=Math.sin(C.t*(3+.55*m.v.length())+j*Math.PI)*(m.p.y<1.8?.68:.22);
 if(m.p.y>3.15){const a=C.V(Math.sign(m.p.x||1)*23.5,14.9,Math.sign(m.p.z||1)*17.4);const v=a.clone().sub(m.p);m.cable.visible=v.length()<35;m.cable.position.copy(m.p).lerp(a,.5);m.cable.scale.y=v.length();m.cable.quaternion.setFromUnitVectors(C.V(0,1,0),v.normalize());}else m.cable.visible=false;
 m.hit=Math.max(0,m.hit-dt);
 if(m.launch>0||m.hit>0||D.grace>0||b.p.distanceTo(m.p)>b.radius+.92)return;
 if(D.playerHits<1&&D.elapsed<12&&m.team===0)return;
 const rivalRecent=(D.kick>.30||D.anim>.05);
 if(rivalRecent)return;
 m.hit=1.5+i*.18;D.anim=.28;D.lastTouch=m.name;
 gt.y=Math.min(gt.length()*.19,6)+g.center.y-b.p.y;
 impulse(C,b,gt.normalize(),m.team===0?21:17.2,.19);C.fx(b.p,m.team===0?HOME:AWAY,10);C.sound(142,.09);
}
function score(C,b,prev){
 const D=C.data;
 for(const goal of D.goals){
   const side=goal.side,z=goal.center.z;if((prev.z-z)*side>=0||(b.p.z-z)*side<0)continue;
   const f=(z-prev.z)/(b.p.z-prev.z),x=prev.x+(b.p.x-prev.x)*f,y=prev.y+(b.p.y-prev.y)*f;
   if(Math.hypot(x-goal.center.x,y-goal.center.y)>3.9){b.v.z*=-.60;b.p.z=z-side*.15;C.fx(b.p,CREAM,9);C.sound(112,.11);continue}
   if(side>0)D.home++;else D.away++;
   D.restart=1.5;D.grace=4.5;goal.flash=1.5;
   C.fx(goal.center,side>0?HOME:AWAY,58);C.sound(side>0?512:136,.23);
   C.say(side>0?'TIDELINE SCORES!':'EMBER SCORES!');
   if(D.home===MATCH_SCORE||D.away===MATCH_SCORE||D.overtime){finish(C);return}
   return;
 }
}
function finish(C){
 const D=C.data,out=D.home+' : '+D.away+'  |  '+D.playerHits+' player volleys';
 if(D.home>D.away)C.win('TIDELINE WINS',out);else C.lose(D.home===D.away?'MATCH DRAWN':'EMBER WINS',out);
}
function step(C,dt){
 const D=C.data,b=D.ball;
 D.qa={home:D.home,away:D.away,t:D.elapsed,ball:b.p.toArray(),goal:D.goals[1].center.toArray(),playerHits:D.playerHits,phase:D.restart>0?'kickoff':'live',botPositions:D.bots.map(m=>m.p.toArray())};
 D.elapsed+=dt;D.grace=Math.max(0,D.grace-dt);D.kick=Math.max(0,D.kick-dt);D.anim=Math.max(0,D.anim-dt);
 for(const [i,g] of D.goals.entries()){
   g.g.position.x=Math.sin(C.t*.42+i*2.47)*2.65;g.g.position.y=5.6+Math.sin(C.t*.58+i*.81)*1.25;
   g.center.copy(g.g.position);g.flash=Math.max(0,g.flash-dt);g.ring.scale.setScalar(1+Math.sin(C.t*24)*g.flash*.085);
 }
 if(D.restart>0){D.restart-=dt;if(D.restart<=0)kickoff(C)}
 else {
    if(C.tap('KeyE')||C.tap('KeyF'))volley(C);
    const touch=b.p.distanceTo(C.p)<b.radius+.83;const v=C.v.clone().sub(b.v);
    if(touch&&C.speed>4&&D.kick<.05&&D.anim<=0&&v.length()>4){
      const d=b.p.clone().sub(C.p).normalize();if(v.dot(d)>1){b.v.addScaledVector(d,Math.min(28,v.dot(d)*.97));b.v.y+=1.5;D.anim=.22;D.lastTouch='YOU';D.playerHits++;C.fx(b.p,HOME,10);C.sound(164,.12);}
    }
    if(C.cables?.some(l=>l&&l.a===b.anchor)){
      const d=C.p.clone().sub(b.p);if(d.length()>4)b.v.addScaledVector(d.normalize(),dt*18.7);
    }
    for(const [i,m] of D.bots.entries())botStep(C,b,m,dt,i);
    b.prev.copy(b.p); const floor=b.radius+.11;
    // Low-gravity ball + spring at turf, equal momentum response from either team.
    b.v.y-=4.75*dt;b.v.multiplyScalar(Math.max(0,1-dt*.29));b.v.clampLength(0,40);b.p.addScaledVector(b.v,dt);
    if(b.p.y<floor){b.p.y=floor;b.v.y=Math.max(0,-b.v.y*.64)}
    if(Math.abs(b.p.x)>22.5){b.p.x=Math.sign(b.p.x)*22.5;b.v.x*=-.75;}
    if(b.p.y>25){b.p.y=25;b.v.y=-Math.abs(b.v.y)*.55;}
    b.g.rotateOnWorldAxis(C.V(b.v.z,0,-b.v.x).normalize(),Math.hypot(b.v.x,b.v.z)*dt/b.radius);b.g.position.copy(b.p);b.anchor.p.copy(b.p);
    D.shadow.position.x=b.p.x;D.shadow.position.z=b.p.z;D.shadow.scale.setScalar(1+.018*(b.p.y-floor));
    score(C,b,b.prev);
 }
 const left=(D.overtime?START_CLOCK+25:START_CLOCK)-D.elapsed;
 if(left<=0){if(D.overtime||D.home!==D.away){finish(C);return}D.overtime=true;C.say('GOLDEN GOAL');}
 const secs=Math.max(0,Math.ceil(left)),clock=(Math.floor(secs/60))+':'+String(secs%60).padStart(2,'0');
 C.hud('TIDELINE : EMBER',D.home+' : '+D.away,(D.overtime?'GOLDEN GOAL  /  ':'')+clock+(D.restart>0?'  /  KICKOFF':'  /  '+(C.p.distanceTo(b.p)<6.9?'E  VOLLEY':'SWING TO THE BALL')));
 C.target(D.lastTouch==='YOU'&&b.p.distanceTo(C.p)<9?pathGoal(C,0).center:b.p,D.lastTouch==='YOU'&&b.p.distanceTo(C.p)<9?'EMBER GOAL':'MATCH BALL');
}
register({id:'skyball',title:'Skyball',tagline:'Aerial football from the terraces of Tideglass Stadium.',goal:'VOLLEY INTO THE ORANGE RING',controls:['Grapple the match ball or floodlights and hit the ball with your momentum.','Get close to the ball and press E to volley in your aim direction.','First to 4 goals or ahead at the horn wins. A tie goes to golden goal.'],playerColor:0x387d84,emergency:false,sky:0xb8dcd9,horizon:0xdec4a7,land:0x8ca77f,build,start,step});
})();
