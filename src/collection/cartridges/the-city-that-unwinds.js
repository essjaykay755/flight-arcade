register((()=>{
const plate=0xd3b681,iron=0x3b5550,red=0x9d5c49,cream=0xf1dfb5,blue=0x668c7d,brass=0xd2a957;
function gate(C,g,x,z,w,h,label){
 for(const s of [-1,1]){C.box(g,[x+s*w/2,h/2,z],[.36,h,.39],iron);C.box(g,[x+s*w/2,.24,z],[.71,.48,.72],plate);C.bar(g,C.V(x+s*w/2,h-1.8,z),C.V(x+s*(w/2-1.5),h,z),.16,iron);}
 C.box(g,[x,h,z],[w+.75,.31,.51],brass);
 C.anchor(C.V(x-w*.5,h-.15,z-.38),label+' WEST',g);C.anchor(C.V(x+w*.5,h-.15,z-.38),label+' EAST',g);
}
function gear(C,g,x,y,z,r,col,side=0){
 const p=C.group(g);p.position.set(x,y,z);p.rotation.y=side;
 const disc=C.cylinder(p,[0,0,0],r,.31,col,20);disc.rotation.x=Math.PI/2;
 const l=C.cylinder(p,[0,0,.21],r*.77,.13,iron,20);l.rotation.x=Math.PI/2;
 const inner=C.cylinder(p,[0,0,.32],r*.29,.17,brass,14);inner.rotation.x=Math.PI/2;
 for(let j=0;j<14;j++){const a=j*Math.PI/7;C.box(p,[Math.sin(a)*r,Math.cos(a)*r,0],[r*.17,r*.26,.39],col).rotation.z=-a;}
 return p;
}
return {id:'the-city-that-unwinds',title:'THE CITY THAT UNWINDS',tagline:'Wind the district. Put its time back.',sky:0xc9cfaa,horizon:0xe8d1a0,land:0x9ca66d,menuDistance:76,menuFocus:[0,0,35],dynamic:true,emergency:false,actionHint:'E · wind / transfer',
 controls:['Hold either mouse button to grapple a brass ring; Space reels the cable.','Land by the winding plate and hold E. You can also hold E while orbiting close to the gearshaft.','When a district has wound, its tower lifts or swings and releases a time core. Collect it and use the illuminated transfer arm, or swing onward yourself.','Collect all three cores and return to the main clock to restart the city. R returns to your last active plate.'],
 build(C){
 const locations=[[0,0,0],[26,3,35],[-17,6,65]],targets=[];
 for(let n=0;n<3;n++){const [X,Y,Z]=locations[n],g=C.island({x:X,y:Y,z:Z,rx:16.5-n,rz:17-n*.2,theme:{stone:0xb39879,grass:0xa4ae72}});C.path(g,0,0,4.6,24);C.house(g,-8,-3,6,6,4.7,0xe6c9a3,n%2?red:blue);C.house(g,8,-1,6.4,5,5.1,0xe4ba90,red);C.tree(g,9,6,1);C.fence(g,-7,-10,7,0);gate(C,g,0,-7,7.7,7.4,'DISTRICT '+(n+1));gate(C,g,0,8.5,7.1,9.6,'TRANSFER '+(n+1));
 const base=C.group(g);base.position.set(0,0,4.4);
 C.box(base,[0,.45,0],[7.4,.9,5.3],plate);C.solid(base,0,.45,0,7.4,.9,5.3);
 for(const s of [-1,1]){C.box(base,[s*3.02,3.2,0],[.68,5.6,.68],iron);C.bar(base,C.V(s*3.01,.7,-2.3),C.V(s*3.01,5.45,1.2),.22,brass);C.box(base,[s*3.12,3.15,2.03],[.58,5.4,.43],brass);}
 const rising=C.group(base);rising.position.y=.45;
 if(n===0){
  C.tower(rising,0,0,8.4,2.2,0xb97c57);
  for(let d=0;d<4;d++){const a=d*Math.PI/2,k=C.group(rising);k.position.set(Math.sin(a)*2.22,6.5,Math.cos(a)*2.22);k.rotation.y=a;const face=C.cylinder(k,[0,0,0],1.38,.21,cream);face.rotation.x=Math.PI/2;for(let j=0;j<12;j++){let b=j*Math.PI/6;C.box(k,[Math.sin(b)*1.11,Math.cos(b)*1.11,.13],[j%3===0?.10:.049,.12,.044],iron).rotation.z=-b;}const m=C.group(k);m.position.z=.155;C.box(m,[0,.46,0],[.071,1.04,.06],red);targets.push({clock:m});}
 }else if(n===1){
  C.tower(rising,0,0,6.4,2.6,plate);
  const fan=C.group(rising);fan.position.set(0,6.4,-2.87);
  for(let s=0;s<4;s++){const arm=C.group(fan);arm.rotation.z=s*Math.PI/2;C.box(arm,[0,2.5,0],[.21,5.1,.21],iron);C.box(arm,[.57,3.39,-.03],[1.08,3.22,.106],cream);for(let j=0;j<7;j++)C.box(arm,[.56,2.02+j*.45,-.096],[1.06,.072,.105],brass);C.anchor(C.V(0,4.96,-.30),'MILL TIP',arm);}
  targets.push({fan});
 }else{
  const jib=C.group(rising);jib.position.y=8.8;
  for(let j=0;j<8;j++){const y=j*1.1;for(const s of [-1,1]){C.box(rising,[s*.7,y+.52,0],[.15,1.1,.15],iron);C.bar(rising,C.V(s*.72,y,-.72),C.V(s*.72,y+1.1,.72),.10,brass);}C.box(rising,[0,y,.68],[1.58,.15,.19],iron);C.box(rising,[0,y,-.68],[1.58,.15,.19],iron);}
  C.solid(rising,0,4.3,0,1.55,8.6,1.55);
  C.bar(jib,C.V(-2,0,0),C.V(8.9,0,0),.32,iron);C.bar(jib,C.V(-2,0,0),C.V(0,1.65,0),.20,brass);C.bar(jib,C.V(0,1.65,0),C.V(8.9,0,0),.24,brass);
  for(let j=0;j<8;j++)C.bar(jib,C.V(j,0,0),C.V(j+1,1.55*(1-j/8),0),.105,iron);
  C.bar(jib,C.V(7,0,0),C.V(7,-4.5,0),.073,iron);C.box(jib,[7,-4.5,0],[1.12,.29,.72],brass);C.anchor(C.V(7,-4.7,0),'TRANSFER HOOK',jib);targets.push({jib});
 }
 C.anchor(C.V(0,9.45,-2.75),'MAIN SHAFT',rising);
 const drive=gear(C,base,-2,.93,-2.89,1.5,brass),output=gear(C,base,.25,1.79,-2.90,1.01,red);
 const plateG=C.group(g);plateG.position.set(0,.06,-2.95);const lit=C.ring(C.V(),0xffd279,2.05,plateG);lit.rotation.x=-Math.PI/2;
 const core=C.mesh(g,new C.T.OctahedronGeometry(.67),0xefd888,0,3.17,-3.4);core.visible=false;
 const arm=C.group(g);arm.position.set(3,1,1);const actual=C.group(arm);const next=n===2?locations[0]:locations[n+1],a=C.V(next[0]-X,0,next[2]-Z);arm.rotation.y=Math.atan2(a.x,a.z);
 for(const s of [-1,1])C.bar(actual,C.V(s*.64,0,0),C.V(s*.64,0,7.3),.14,iron);
 for(let j=0;j<11;j++){C.box(actual,[0,0,j*.661],[1.55,.14,.49],plate);if(j%3===0)C.box(actual,[0,-.25,j*.66],[1.68,.22,.17],brass);}
 C.solid(actual,0,-.1,3.55,1.58,.32,7.18);actual.rotation.x=-1.11;
 C.data['i'+n]={g,base,rising,drive,output,core,arm:actual,plate:C.V(X,Y+1,Z-2.95),origin:C.V(X,Y,Z),wind:0,coreTaken:false,lit};
 }
 for(let i=0;i<3;i++){const d=C.data['i'+i];C.markBatch(d.g,[d.core,d.lit]);}
 C.data.models=targets;
 C.setSpawn(C.V(0,1,-10.5));C.data.stage=0;C.data.got=0;C.data.returned=false;C.data.flight=null;
 },
 start(C){C.data.began=C.t;C.hud('TIME CORES','00 / 03','Wind the first district');},
 step(C,dt){
 const d=C.data,i=d.stage,names=['BELL WARD','NORTH MILL','SKY DOCK'];if(i==null)return;
 for(let j=0;j<3;j++){const a=d['i'+j],q=a.wind;const f=q*q*(3-2*q);a.rising.position.y=.45+f*(j===2?3.4:j===1?2.6:1.7);a.arm.rotation.x=-1.11*(1-f);a.drive.rotation.z=-q*10+(a.coreTaken?C.t*1.5:0);a.output.rotation.z=q*15+(a.coreTaken?-C.t*2.1:0);a.lit.visible=j===Math.min(i,2)||i===3&&j===0;const v=a.core;v.rotation.y=C.t*2.0;v.position.y=2.05+.35*Math.sin(C.t*3+j);}
 for(const m of d.models){if(m.clock)m.clock.rotation.z=-C.t*.13-d.i0.wind*6;if(m.fan)m.fan.rotation.z=C.t*(d.i1.wind*.86)+d.i1.wind*8;if(m.jib)m.jib.rotation.y=Math.sin(C.t*.75)*d.i2.wind*.99;}
 if(d.flight){const f=d.flight;f.t+=dt;const u=Math.min(1,f.t/f.duration),pos=f.start.clone().lerp(f.end,u);pos.y+=Math.sin(u*Math.PI)*8;
 C.p.copy(pos);C.v.set(0,0,0);if(u>=1){C.p.copy(f.end);C.v.set(0,0,0);d.flight=null;C.checkpoint(f.end,0);C.say('ARRIVED · '+(i===3?'BELL WARD':names[i]));}return;}
 if(i===3&&C.p.distanceTo(d.i0.plate)<2.48){C.win('EVERY CLOCK RUNS AGAIN','Three time cores returned in '+C.t.toFixed(1)+' seconds.');return;}
 const active=d['i'+Math.min(i,2)];
 if(i<3){
  const near=C.p.distanceTo(active.plate)<2.65,orbit=!C.ground&&C.speed>5&&Math.hypot(C.p.x-active.origin.x,C.p.z-(active.origin.z+4.4))<12.5;
  if(active.wind<1&&C.keys.has('KeyE')&&(near||orbit)){active.wind=Math.min(1,active.wind+dt*(near?.68:.53));if(active.wind===1){active.core.visible=true;C.sound(560,.25);C.fx(active.plate,0xffc97c,25);C.say('CORE RELEASED');}}
  const cp=active.g.localToWorld(active.core.position.clone());
  if(active.wind===1&&C.p.distanceTo(cp)<2.2&&!active.coreTaken){active.coreTaken=true;active.core.visible=false;d.got++;d.stage++;C.fx(cp,0xffd487,26);C.sound(744,.26);C.say('TIME CORE SECURED');}
  if(active.wind<1){C.target(active.plate,'WINDING PLATE');C.hud('TIME CORES','0'+d.got+' / 03',(near||orbit?'HOLD E  ·  ':'REACH PLATE  ·  ')+names[i]+'  '+Math.round(active.wind*100)+'%');}
  else if(!active.coreTaken){C.target(cp,'TIME CORE');C.hud('TIME CORES','0'+d.got+' / 03','TAKE THE RELEASED CORE');}
 }
 const curr=d.stage;
 if(curr>0){const prev=d['i'+(curr-1)],next=d['i'+(curr%3)],nearPrev=C.p.distanceTo(prev.plate)<4.3;
  if(nearPrev){C.target(next.plate,'TRANSFER');C.hud('TIME CORES','0'+d.got+' / 03','PRESS E  ·  RIDE THE TRANSFER ARM');
    if(C.tap('KeyE')){d.flight={start:C.p.clone(),end:next.plate.clone(),t:0,duration:1.67};C.say('TRANSFER IN MOTION');C.sound(327,.2);}}
  else if(curr===3){C.target(next.plate,'MAIN CLOCK');C.hud('TIME CORES','03 / 03','RETURN TO BELL WARD');}
 }
 d.qa={stage:d.stage,winds:[d.i0.wind,d.i1.wind,d.i2.wind],flight:!!d.flight};
 }
};
})());
