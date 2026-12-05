register((()=>{
const axes=[[0,0,-1],[-1,0,0],[0,-1,0],[0,0,1],[1,0,0],[0,1,0]];
const name=['NORTH WALL','EAST WALL','CEILING','SOUTH WALL','WEST WALL','FLOOR'];
const layout=[
 {c:[0,1,24],b:[16,15,1.05],land:[0,1,22.48],color:0xe2ad80},
 {c:[22,1,22.48],b:[1.05,14,14],land:[20.48,1,22.48],color:0x749c91},
 {c:[20.48,22,22.48],b:[15,1.05,15],land:[20.48,20.48,22.48],color:0xd89e92},
 {c:[20.48,20.48,0],b:[14,14,1.05],land:[20.48,20.48,1.53],color:0xc9b27d},
 {c:[0,20.48,1.53],b:[1.05,14,14],land:[1.53,20.48,1.53],color:0x8a9ca3},
 {c:[1.53,5.2,1.53],b:[9,1.05,9],land:[1.53,6.73,1.53],color:0xb6ad78}
];
return {id:'switchback',title:'SWITCHBACK',tagline:'The city has six floors. Only one is beneath you.',sky:0xe2bfa4,horizon:0xf4dcb1,land:0x9baf8b,menuFocus:[8,4,13],menuDistance:53,grapple:true,emergency:false,
 controls:['1 / 2 / 3 flip gravity toward the north wall, east wall, or ceiling.','4 / 5 / 6 flip toward the south wall, west wall, or floor.','Reach the six numbered seals in order. Each seal is a checkpoint in its new frame.','You keep your old velocity when you flip. Use WASD to correct a bad approach or grapple a brass socket for a shortcut.'],
 build(C){
 const {T,V}=C,plat=C.island({x:0,y:0,z:-12.5,rx:13.4,rz:12.8,theme:{grass:0x9eaa83,stone:0xc7a991}});C.path(plat,0,2,3.7,13);C.house(plat,-7,-4,4,5.2,4.7,0xe8bf97,0x7a9992);C.house(plat,7,1,4.8,5.4,5,0xe6c5a2,0xa16651);C.tree(plat,-7,5,1);C.fence(plat,7,-8,8,0);C.setSpawn(V(0,1,-8));
 const marked=[];
 layout.forEach((d,i)=>{
  const g=C.group(),n=V(...axes[i]),half=V(...d.b).multiplyScalar(.5);g.position.set(...d.c);
  C.box(g,[0,0,0],d.b,d.color);C.solid(g,0,0,0,...d.b);
  const face=C.group(g);face.position.copy(n).multiplyScalar(.55);face.quaternion.setFromUnitVectors(V(0,1,0),n);
  const hw=i===5?4.38:6.75;for(let s of [-1,1]){
    C.box(face,[s*hw,.07,0],[.21,.128,hw*2],0xf0d5a3);C.box(face,[0,.07,s*hw],[hw*2,.128,.21],0xf0d5a3);
    for(let j=-hw+.25;j<hw;j+=1.05){C.box(face,[s*(hw-.23),.022,j],[.147,.048,.67],0xd9c68f);C.box(face,[j,.022,s*(hw-.23)],[.67,.048,.147],0xd9c68f);}
  }
  for(let a=0;a<6;a++){const angle=a*Math.PI/3,r=i===5?3.9:5.6;C.box(face,[Math.cos(angle)*r,.10,Math.sin(angle)*r],[.21,.21,.21],0xf8daa3);}
  const sign=document.createElement('canvas');sign.width=384;sign.height=256;const c=sign.getContext('2d');
  c.fillStyle='#fff0cc';c.fillRect(0,0,384,256);c.strokeStyle='#595d4d';c.lineWidth=8;c.strokeRect(14,14,356,228);c.fillStyle='#405751';c.font='900 149px Arial';c.textAlign='center';c.fillText(String(i+1),192,151);c.font='900 27px Arial';c.fillText(name[i],192,204);
  const tex=new T.CanvasTexture(sign);tex.colorSpace=T.SRGBColorSpace;const decal=new T.Mesh(new T.PlaneGeometry(3.95,2.63),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));decal.rotation.x=-Math.PI/2;decal.position.y=.013;face.add(decal);
  const ring=C.ring(V(0,.42,0),0xf8d386,2.95,face);ring.rotation.x=-Math.PI/2;
  const x=i%2?-1:1,z=i%3===0?-1:1;
  C.house(face,x*(i===5?3.35:4.62),z*(i===5?3.52:4.64),i===5?2.1:3.15,i===5?2.0:3.60,2.6+i*.12,0xe9cb9d,i%2?0xa36e58:0x527b70);
  C.box(face,[x*hw,1.53,-z*hw],[.15,2.55,.15],0x675b48);C.box(face,[x*hw,.94,-z*hw+.52],[.08,1.03,.98],d.color);
  C.anchor(V(-x*(hw-.30),1.42,z*(hw-.41)),name[i]+' SOCKET',face);
  const backing=C.group(g);backing.position.copy(n).multiplyScalar(-.69);backing.quaternion.setFromUnitVectors(V(0,1,0),n.clone().negate());
  for(let j=-2;j<=2;j++) {C.box(backing,[j*1.64,.38,0],[.23,.86,hw*1.6],0xa69980);C.box(backing,[j*1.64,.72,0],[.39,.19,hw*1.57],0x6d8179);}
  C.data['face'+i]=face;marked.push(ring);
 });
 C.markBatch(plat);for(let i=0;i<layout.length;i++)C.markBatch(C.data['face'+i].parent,marked);
 C.data.marked=marked;
 },
 start(C){C.data.i=0;C.data.signed=5;C.data.safe=5;C.data.marked.forEach((m,i)=>m.visible=i===0);},
 respawn(C){const i=C.data.safe??5;C.up.set(...axes[i]);C.v.set(0,0,0);C.data.signed=i;},
 step(C,dt){const D=C.data;if(D.i==null)return;
 const i=D.i;if(i>=layout.length)return;
 for(let j=0;j<6;j++)if(C.tap('Digit'+(j+1))||C.tap('Numpad'+(j+1))){if(D.signed===j)continue;
 C.up.set(...axes[j]);D.signed=j;C.sound(258+j*82,.22);C.fx(C.p,layout[j].color,15);C.say(name[j]+' IS DOWN');}
 const pos=C.V(...layout[i].land);
 C.hud('SEALED FACES',(i<10?'0':'')+i+' / 06','PRESS '+(i+1)+'  ·  FALL TO '+name[i]);C.target(pos,(i+1)+' / '+name[i]);
 D.qa={face:i,selected:D.signed,dist:C.p.distanceTo(pos)};
 if(D.signed===i&&C.p.distanceTo(pos)<3.02&&C.ground){
  D.safe=i;D.i++;C.checkpoint(pos,0);C.fx(pos,0xffdb91,26);C.sound(720+i*93,.26);const el=D.marked[i];el.visible=false;if(D.marked[i+1])D.marked[i+1].visible=true;C.say('FACE '+(i+1)+' SEALED');
  D.qa={face:D.i,selected:D.signed};if(D.i>=6)C.win('THE CITY IS RIGHT SIDE UP','You sealed all six surfaces of the gravity circuit.');
 }
 }
};
})());
