(() => {
'use strict';
const {Engine,Bodies,Body,Composite,Constraint,Query,Sleeping}=Matter;
const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d');
const engine=Engine.create({enableSleeping:true});engine.gravity.y=1;
const colors=['#426b84','#c66b50','#d5aa52','#718574','#b85a4b','#748a9a','#a48868'];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let width,height,scale,floor,letters=[],walls=[],drag=null,selected=0,frame=0,last=0,resetting=null;
// Every visible stroke is also a collision shape. Open counters stay open.
const shapes={
C:[[10,10,65,10],[10,10,10,100],[10,100,65,100]],
U:[[10,10,10,100],[10,100,65,100],[65,10,65,100]],
R:[[10,10,10,100],[10,10,62,10],[62,10,62,52],[10,52,62,52],[35,52,68,100]],
P:[[10,10,10,100],[10,10,64,10],[64,10,64,52],[10,52,64,52]],
H:[[10,10,10,100],[65,10,65,100],[10,55,65,55]],
E:[[10,10,10,100],[10,10,65,10],[10,55,58,55],[10,100,65,100]],
Y:[[8,10,37,53],[67,10,37,53],[37,53,37,100]]};
function home(i){return{x:width/2+(i-3)*98*scale,y:floor-58*scale};}
function release(){if(drag){Composite.remove(engine.world,drag);drag=null;}canvas.classList.remove('dragging');}
function build(){release();Composite.clear(engine.world,false);letters=[];walls=[];
width=canvas.clientWidth;height=canvas.clientHeight;scale=Math.min(1.65,(width-40)/720);floor=height*.72;
const dpr=Math.min(devicePixelRatio||1,2);canvas.width=width*dpr;canvas.height=height*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
walls=[Bodies.rectangle(width/2,floor+60,width+400,120,{isStatic:true}),Bodies.rectangle(-60,height/2,120,height*3,{isStatic:true}),Bodies.rectangle(width+60,height/2,120,height*3,{isStatic:true}),Bodies.rectangle(width/2,-100,width+400,120,{isStatic:true})];Composite.add(engine.world,walls);
Object.entries(shapes).forEach(([name,segments],i)=>{const parts=segments.map(([x1,y1,x2,y2])=>Bodies.rectangle((x1+x2)/2*scale,(y1+y2)/2*scale,Math.hypot(x2-x1,y2-y1)*scale+16*scale,17*scale,{angle:Math.atan2(y2-y1,x2-x1)}));const body=Body.create({parts,friction:.75,frictionStatic:1,restitution:.16,frictionAir:.018,label:name});const offset={x:body.position.x,y:body.position.y};const maxY=body.bounds.max.y-body.position.y;const h=home(i);h.y=floor-maxY-.5;body.home=h;body.color=colors[i];body.offset=offset;Body.setPosition(body,h);letters.push(body);Composite.add(engine.world,body);Sleeping.set(body,true);});resetting=null;render();}
function render(){ctx.clearRect(0,0,width,height);ctx.strokeStyle='#c7c7ba';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(width*.05,floor+1);ctx.lineTo(width*.95,floor+1);ctx.stroke();
for(const [i,b] of letters.entries()){ctx.fillStyle='rgba(35,46,40,.09)';ctx.beginPath();ctx.ellipse(b.position.x,floor+7,35*scale,5*scale,0,0,Math.PI*2);ctx.fill();ctx.fillStyle=b.color;for(const part of b.parts.slice(1)){ctx.beginPath();part.vertices.forEach((v,j)=>j?ctx.lineTo(v.x,v.y):ctx.moveTo(v.x,v.y));ctx.closePath();ctx.fill();}if(document.activeElement?.dataset.index===String(i)){ctx.strokeStyle='#303b38';ctx.setLineDash([3,4]);ctx.strokeRect(b.bounds.min.x-6,b.bounds.min.y-6,b.bounds.max.x-b.bounds.min.x+12,b.bounds.max.y-b.bounds.min.y+12);ctx.setLineDash([]);}}}
function tick(now){frame=requestAnimationFrame(tick);const dt=last?Math.min(now-last,33):16.67;last=now;if(resetting){const t=Math.min(1,(now-resetting.start)/700),ease=1-Math.pow(1-t,3);letters.forEach((b,i)=>{const from=resetting.from[i];Body.setPosition(b,{x:from.x+(b.home.x-from.x)*ease,y:from.y+(b.home.y-from.y)*ease});Body.setAngle(b,from.angle*(1-ease));});if(t===1){letters.forEach(b=>{Body.setStatic(b,false);Body.setVelocity(b,{x:0,y:0});Body.setAngularVelocity(b,0);Sleeping.set(b,true);});resetting=null;}}else Engine.update(engine,dt);render();}
function reset(){if(resetting)return;release();letters.forEach(b=>{Body.setVelocity(b,{x:0,y:0});Body.setAngularVelocity(b,0);});if(reduced.matches){letters.forEach(b=>{Body.setStatic(b,false);Body.setPosition(b,b.home);Body.setAngle(b,0);Sleeping.set(b,true);});resetting=null;render();}else{resetting={start:performance.now(),from:letters.map(b=>({...b.position,angle:b.angle}))};letters.forEach(b=>Body.setStatic(b,true));}document.querySelector('#status').textContent='CURPHEY reassembled.';}
function point(e){const r=canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top};}
canvas.addEventListener('pointerdown',e=>{if(resetting)return;const p=point(e),body=Query.point(letters,p).at(-1);if(!body)return;e.preventDefault();Sleeping.set(body,false);const dx=p.x-body.position.x,dy=p.y-body.position.y;drag=Constraint.create({pointA:p,bodyB:body,pointB:{x:dx,y:dy},stiffness:.18,damping:.12,length:0});Composite.add(engine.world,drag);canvas.setPointerCapture(e.pointerId);canvas.classList.add('dragging');});
canvas.addEventListener('pointermove',e=>{if(drag)drag.pointA=point(e);});canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);canvas.addEventListener('lostpointercapture',release);
document.querySelector('#reset').onclick=reset;
document.querySelector('#mix').onclick=()=>{if(resetting)return;letters.forEach(b=>{Sleeping.set(b,false);Body.setVelocity(b,{x:(Math.random()-.5)*5,y:-5-Math.random()*5});Body.setAngularVelocity(b,(Math.random()-.5)*.13);});};
const lettersContainer=document.querySelector('#letters');
'CURPHEY'.split('').forEach((name,i)=>{const button=document.createElement('button');button.textContent=name;button.dataset.index=i;button.setAttribute('aria-label',`Move letter ${name}`);button.setAttribute('aria-pressed','false');button.addEventListener('focus',()=>{selected=i;lettersContainer.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));});button.addEventListener('keydown',e=>{if(resetting||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(e.key))return;e.preventDefault();const b=letters[selected];Sleeping.set(b,false);const moves={ArrowLeft:[-5,0],ArrowRight:[5,0],ArrowUp:[0,-7],ArrowDown:[0,5],' ':[2,-8]};const [x,y]=moves[e.key];Body.setVelocity(b,{x,y});if(e.key===' ')Body.setAngularVelocity(b,.08);});lettersContainer.append(button);});
let resizeTimer;window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(build,120);});
document.addEventListener('visibilitychange',()=>{cancelAnimationFrame(frame);last=0;if(!document.hidden)frame=requestAnimationFrame(tick);});
build();frame=requestAnimationFrame(tick);
})();
