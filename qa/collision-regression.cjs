const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm'), path=require('node:path');
const root=path.resolve(__dirname,'../src/collection'),T=require(path.join(root,'three.min.js'));
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const kernel=fs.readFileSync(path.join(root,'contact.js'),'utf8');
const source=fs.readFileSync(path.join(root,'engine.js'),'utf8');
const testIn=src=>vm.runInNewContext(kernel+'\n'+src,{Math,assert,V});
testIn(`
 const min=V(-1,-1,-.08),max=V(1,1,.08),pad=V(.49,1,.49);
 const h=Contact.sweep(V(0,0,-4),V(0,0,4),min,max,pad);
 assert.equal(h.axis,'z');assert.equal(h.sign,-1);assert.ok(h.t>.4&&h.t<.5);
 assert.equal(Contact.sweep(V(0,2,-2),V(0,2,2),min,max,pad),null);
 assert.equal(Contact.sweep(V(0,0,-.57),V(0,0,-2),min,max,pad),null);
 assert.equal(Contact.sweep(V(0,0,-.57),V(0,0,2),min,max,pad).t,0);
`);
function launch(id,raw=false,baseline=false){
 const elements=new Map(), handlers=new Map();let frame=null;
 const canvas=new Proxy({measureText:()=>({width:174}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})}, {get(t,k){return t[k]??(()=>{});}});
 const element=()=>({classList:{toggle(){},add(){},remove(){}},style:{setProperty(){}},innerHTML:'',textContent:'',children:[],appendChild(){},append(){},removeChild(){},querySelector(){return null;},addEventListener(){},setAttribute(){},click(){return this.onclick?.()},getContext:()=>canvas});
 const get=id=>{if(!elements.has(id))elements.set(id,element());return elements.get(id);};
 class MockRenderer{constructor(){this.domElement=element();this.shadowMap={};this.info={render:{calls:0,triangles:0}};}setPixelRatio(){}setSize(){}render(){}}
 const c={console,Date,Math,performance,matchMedia:()=>({matches:false}),THREE:{...T,WebGLRenderer:MockRenderer},innerWidth:900,innerHeight:540,devicePixelRatio:1,
 document:{getElementById:get,querySelector:s=>get(s.replace(/^#/,'')),addEventListener(){},createElement:element,exitPointerLock(){},pointerLockElement:null},
 localStorage:{getItem(){return JSON.stringify({scale:.62,shade:false,mute:true});},setItem(){}},
 addEventListener:(name,f)=>handlers.set(name,f),requestAnimationFrame:f=>frame=f};
 c.window=c;c.KeyboardEvent=class {constructor(type,opt){Object.assign(this,opt,{type});}preventDefault(){}};
 c.dispatchEvent=e=>handlers.get(e.type)?.(e);
 let now=performance.now();c.rate=(n=1)=>{while(n--){now+=85;frame(now)}};
 vm.createContext(c);
 const wrapped=(baseline?fs.readFileSync(process.env.BASELINE_ENGINE,'utf8'):source).replace('home();let last=performance.now()',`
 window.fixture={p,v,prior,up,C,solids:()=>solids,islands:()=>islands,box:solid,group,updateWorld,trace:${baseline?'null':'trace'},supportAt,
   run(from,to,velocity,grav=V(0,1,0),stand=false){p.copy(to);v.copy(velocity);prior.copy(from);up.copy(grav);ground=stand;support=null;collide();return {p:p.clone(),v:v.clone(),ground,support};},
   predict(from,to){return ${baseline?'null':'findContact(from,to,false)'};},
   physics(n=1){while(n--)physics(DT);},
   key(k,state){if(state){keys.add(k);down.add(k);}else keys.delete(k);},
   clearWorld(){islands.length=0;solids.length=0;},
   getGround:()=>ground,carrier:()=>support};
 home();let last=performance.now()`);
 vm.runInContext(kernel+'\n'+wrapped,c);
 vm.runInContext(raw?id:fs.readFileSync(path.join(root,'cartridges',id+'.js'),'utf8'),c);
 vm.runInContext('mountFlightArcade()',c);get('play').click();return c;
}
const base='register({id:"fixture",title:"Test circuit",build(C){C.setSpawn(C.V(0,1,0));}})';
{
 const orig=process.env.BASELINE_ENGINE?launch(base,true,true).fixture:null, f=launch(base,true).fixture;
 for(const e of [orig,f].filter(Boolean)){e.box(null,0,4,0,4,8,.10);e.updateWorld();}
 const from=V(0,2,-4),to=V(0,2,4),vel=V(0,0,55);
 if(orig)assert.equal(orig.run(from,to,vel).p.z,4);
 assert.ok(f.run(from,to,vel).p.z < -.53);
 console.log('PASS: high-speed thin-wall tunneling');
}
{
 const orig=process.env.BASELINE_ENGINE?launch(base,true,true).fixture:null, f=launch(base,true).fixture;
 for(const e of [orig,f].filter(Boolean)){const g=e.group();g.rotation.y=Math.PI/4;e.box(g,0,3,0,10,6,.12);e.updateWorld();}
 const a=V(2,2,2.55),b=V(2.6,2,3.2);
 if(orig)assert.ok(orig.run(a,b,V(4,0,4)).p.distanceTo(b)>.1);
 assert.ok(f.run(a,b,V(4,0,4)).p.distanceTo(b)<1e-6);
 assert.equal(f.trace(a,b,f.solids()[0],.08),Infinity);
 console.log('PASS: invisible block and camera obstruction next to a rotated wall');
}
{
 const orig=process.env.BASELINE_ENGINE?launch(base,true,true).fixture:null, f=launch(base,true).fixture;
 for(const e of [orig,f].filter(Boolean)){e.C.island({x:0,y:0,z:0,rx:8,rz:8});e.C.island({x:0,y:4,z:0,rx:6,rz:6});e.updateWorld();}
 const test=e=>e.run(V(0,1.1,0),V(0,.94,0),V(0,-4,0));
 if(orig)assert.equal(test(orig).ground,false);assert.ok(test(f).ground);
 console.log('PASS: landing beneath an overlapping upper island');
}
{
 const ctx=launch(base,true), f=ctx.fixture,g=f.group();
 f.box(g,0,.8,0,8,.4,8);f.updateWorld();
 f.run(V(0,2.01,0),V(0,1.97,0),V(0,-4,0));
 assert.ok(f.carrier());g.position.x=1.7;g.rotation.y=.2;f.physics();
 assert.ok(f.p.x>1.69&&f.getGround());
 g.position.y=1.4;f.physics();
 assert.ok(f.p.y>3.39&&f.getGround());
 g.visible=false;f.physics();assert.equal(f.getGround(),false);
 console.log('FIX: moving deck carries rider and releases them when disabled');
}
{
 const f=launch(base,true).fixture,g=f.group();g.rotation.x=Math.PI/7;
 const raft=f.box(g,0,0,0,8,.3,7);f.updateWorld();
 const hit=f.run(V(0,4,1),V(0,-2,1),V(0,-42,0));
 assert.ok(hit.ground&&hit.support===raft&&hit.p.y<3);
 const roof=f.run(V(0,-4,0),V(0,3,0),V(0,50,0));
 assert.ok(!roof.ground&&roof.p.y<0);
 console.log('FIX: oblique deck top and underside are both solid');
}
{
 const f=launch(base,true).fixture;
 f.box(null,0,2,0,2,4,2);f.updateWorld();
 const a=V(1.63,2,-1.27),b=V(1.36,2,-1.54);
 const h=f.run(a,b,b.clone().sub(a).multiplyScalar(120));
 assert.ok(h.p.x>=1.49&&h.p.distanceTo(b)>.1);
 console.log('PASS: grazing collision at ordinary fixed-step travel distance');
}
{
 const f=launch('anchorless').fixture;
 f.physics(22);f.key('KeyW',true);f.physics(42);f.key('KeyW',false);
 assert.ok(f.p.z>5.5&&f.getGround());
 console.log('PASS: walk from Anchorless shore onto actual approach pier');
}
for(const f of fs.readdirSync(path.join(root,'cartridges')).sort()){
 const id=f.slice(0,-3),c=launch(id),h=c.fixture;
 const colliders=h.solids().filter(o=>o.live);
 let rays=0,body=0;
 for(const o of colliders){
  if(!o.live)continue;
  const a=o.p.clone().add(V(0,o.half.y+3,0)).applyMatrix4(o.matrix);
  const b=o.p.clone().applyMatrix4(o.matrix);
  assert.ok(h.trace(a,b,o,0) < 1, id+' local box trace');
  rays++;
 }
 // Isolated body contacts use an actual authored collider, so neighbors cannot
 // hide a bad approach. Full layout and input remain covered by Chromium.
 const sample=colliders.find(o=>o.half.x>.8&&o.half.z>.8&&!o.roof);
 if(sample){
  for(const o of colliders)if(o!==sample)o.active=false;
  const a=sample.p.clone().add(V(0,sample.half.y+4,0)).applyMatrix4(sample.matrix);
  const b=sample.p.clone().applyMatrix4(sample.matrix),direction=b.clone().sub(a).normalize();
  const out=h.run(a,b,direction.multiplyScalar(53));assert.ok(out.ground, id+' falls through authored body');
  sample.active=false;const outOff=h.run(a,b,V(0,-22,0));assert.ok(outOff.support!==sample,id+' disabled collider');
  body++;
 }
 assert.ok(rays>0&&body===1,id+' coverage');
 console.log('PASS',id,rays+' collider ray checks and body landing / disable');
}
