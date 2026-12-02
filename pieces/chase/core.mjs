export const MAP=[
'###################',
'#o.......#.......o#',
'#.##.###.#.###.##.#',
'#.................#',
'#.##.#.#####.#.##.#',
'#....#...#...#....#',
'####.###.#.###.####',
'#....#.......#....#',
'#.##.#.##.##.#.##.#',
'#.................#',
'#.##.#.#####.#.##.#',
'#....#...#...#....#',
'#.######.#.######.#',
'#.................#',
'#.##.###.#.###.##.#',
'#o...#.......#...o#',
'#.##.#.#####.#.##.#',
'#.................#',
'###################'];
export const DIRS={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]};
export const walk=(x,y)=>!!MAP[y]?.[x]&&MAP[y][x]!=='#';
export const position=e=>({x:e.x+(e.next?e.next.x-e.x:0)*e.progress,y:e.y+(e.next?e.next.y-e.y:0)*e.progress});
export function distances(x,y){const d=new Map([[`${x},${y}`,0]]),queue=[[x,y]];for(let i=0;i<queue.length;i++){const [a,b]=queue[i];for(const [dx,dy]of Object.values(DIRS)){const nx=a+dx,ny=b+dy,key=`${nx},${ny}`;if(walk(nx,ny)&&!d.has(key)){d.set(key,d.get(`${a},${b}`)+1);queue.push([nx,ny]);}}}return d;}
const entity=(x,y)=>({x,y,progress:0,next:null,dir:'left',started:false});
export class Game{
 constructor(random=Math.random){this.random=random;this.reset();}
 reset(){this.score=0;this.lives=3;this.level=1;this.over=false;this.time=0;this.delay=0;this.power=0;this.combo=0;this.clear=false;this.newMaze();}
 newMaze(){this.dots=new Map();MAP.forEach((row,y)=>[...row].forEach((c,x)=>{if(c==='.'||c==='o')this.dots.set(`${x},${y}`,c);}));this.dots.delete('9,15');this.spawn();}
 spawn(){this.player=entity(9,15);this.ghosts=[[8,7],[9,7],[10,7],[9,9]].map(([x,y],i)=>({...entity(x,y),id:i,home:[x,y],rest:i*.65+1}));this.queued=null;this.moving=false;this.power=0;this.combo=0;}
 command(dir){if(!DIRS[dir])return;this.queued=dir;this.moving=true;const e=this.player,reverse={left:'right',right:'left',up:'down',down:'up'};if(e.next&&reverse[e.dir]===dir){const from={x:e.x,y:e.y};e.x=e.next.x;e.y=e.next.y;e.next=from;e.progress=1-e.progress;e.dir=dir;}}
 choices(e){return Object.entries(DIRS).filter(([,v])=>walk(e.x+v[0],e.y+v[1]));}
 choosePlayer(e){if(!this.moving)return null;const options=this.choices(e);return options.find(([d])=>d===this.queued)||(e.started?options.find(([d])=>d===e.dir):null)||null;}
 chooseGhost(e){let options=this.choices(e);const reverse={left:'right',right:'left',up:'down',down:'up'};if(options.length>1)options=options.filter(([dir])=>dir!==reverse[e.dir]);let target={x:this.player.x,y:this.player.y};if(e.id===1){const [dx,dy]=DIRS[this.player.dir];if(walk(target.x+dx*3,target.y+dy*3))target={x:target.x+dx*3,y:target.y+dy*3};}if(e.id===2&&this.random()<.35)return options[Math.floor(this.random()*options.length)];if(e.id===3&&Math.hypot(e.x-target.x,e.y-target.y)<5)target={x:1,y:17};const d=distances(target.x,target.y);options.sort((a,b)=>{const da=d.get(`${e.x+a[1][0]},${e.y+a[1][1]}`)??999,db=d.get(`${e.x+b[1][0]},${e.y+b[1][1]}`)??999;return this.power>0?db-da:da-db;});return options[0];}
 move(e,dt,speed,choose,onArrive){let remaining=dt*speed;while(remaining>0){if(!e.next){const choice=choose(e);if(!choice)return;e.started=true;e.dir=choice[0];e.next={x:e.x+choice[1][0],y:e.y+choice[1][1]};}const step=Math.min(remaining,1-e.progress);e.progress+=step;remaining-=step;if(e.progress>=.999999){e.x=e.next.x;e.y=e.next.y;e.next=null;e.progress=0;if(onArrive)onArrive();}}}
 collect(){const key=`${this.player.x},${this.player.y}`,dot=this.dots.get(key);if(!dot)return;this.dots.delete(key);this.score+=dot==='o'?50:10;if(dot==='o'){this.power=7;this.combo=0;}if(!this.dots.size){this.clear=true;this.delay=1.5;this.score+=500;}}
 update(dt){if(this.over)return;dt=Math.min(dt,.04);this.time+=dt;if(this.delay>0){this.delay-=dt;if(this.delay<=0&&this.clear){this.clear=false;this.level++;this.newMaze();}return;}if(!this.moving)return;this.power=Math.max(0,this.power-dt);this.move(this.player,dt,5.3,e=>this.choosePlayer(e),()=>this.collect());if(this.clear)return;for(const ghost of this.ghosts){if(ghost.rest>0){ghost.rest-=dt;continue;}this.move(ghost,dt,this.power>0?2.5:Math.min(4.8,3.6+this.level*.12),e=>this.chooseGhost(e));const p=position(this.player),g=position(ghost);if(Math.hypot(p.x-g.x,p.y-g.y)<.68){if(this.power>0){this.score+=200*2**Math.min(this.combo++,3);Object.assign(ghost,entity(...ghost.home),{rest:2});}else{this.lives--;if(!this.lives)this.over=true;else{this.spawn();this.delay=1;}return;}}}}
}
