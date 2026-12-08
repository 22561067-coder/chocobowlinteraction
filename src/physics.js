import {candyAppearance} from './candyStyles.js';
import {BOWL} from './bowlGeometry.js';
export const CAPACITY=200,MAX_RATE=42,BASE_RATE=7;
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const STEP=1/120,GRAVITY=1050,CELL=20;
export function createPour(candy='maltesers'){return {candy,balls:[],pressure:0,accumulator:0,spawned:0,settled:0,complete:false,finishedAt:null,time:0,physicsTime:0,quiet:0};}
function wall(b){
  if(b.y<395)return;
  const dx=b.x-BOWL.cx;
  const slope=256*(Math.abs(dx)+b.r)*Math.sign(dx)/(215*215);
  const penetration=b.y+b.r+128*Math.pow((Math.abs(dx)+b.r)/215,2)-558;
  if(penetration>0){
    const length=Math.hypot(slope,1),nx=-slope/length,ny=-1/length;
    b.x+=nx*penetration/length;b.y+=ny*penetration/length;
    b.y=Math.min(b.y,558-128*Math.pow((Math.abs(b.x-BOWL.cx)+b.r)/215,2)-b.r-1e-6);
    const vn=b.vx*nx+b.vy*ny;
    if(vn<0){const rebound=vn < -70?.13:0;b.vx-=(1+rebound)*vn*nx;b.vy-=(1+rebound)*vn*ny;}
    // Rolling friction removes energy at the glass instead of hovering in midair.
    const tx=-ny,ty=nx,vt=b.vx*tx+b.vy*ty;
    b.vx-=vt*.035*tx;b.vy-=vt*.035*ty;b.contact=true;
  }
}
function collide(a,b){
  const dx=b.x-a.x,dy=b.y-a.y,min=(a.r+b.r)*.89,d2=dx*dx+dy*dy;
  if(d2>=min*min)return;
  const distance=Math.sqrt(d2),nx=distance>1e-6?dx/distance:1,ny=distance>1e-6?dy/distance:0;
  const overlap=min-distance;
  a.x-=nx*overlap*.5;a.y-=ny*overlap*.5;b.x+=nx*overlap*.5;b.y+=ny*overlap*.5;
  const relative=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;
  if(relative<0){const impulse=-(1+(relative < -90?.12:0))*relative*.5;a.vx-=impulse*nx;a.vy-=impulse*ny;b.vx+=impulse*nx;b.vy+=impulse*ny;}
  // Small contact friction, enough for a stable irregular pile.
  const tx=-ny,ty=nx,slide=((b.vx-a.vx)*tx+(b.vy-a.vy)*ty)*.025;
  a.vx+=slide*tx;a.vy+=slide*ty;b.vx-=slide*tx;b.vy-=slide*ty;
  if(ny>.25)a.contact=true;if(ny<-.25)b.contact=true;
}
function avalanche(world){
  const width=24,count=18,left=284,surface=Array.from({length:count},(_,i)=>558-128*Math.pow((Math.abs(left+(i+.5)*width-500))/215,2));
  const index=b=>clamp(Math.floor((b.x-left)/width),0,count-1);
  for(const b of world.balls)if(b.contact&&b.y>350)surface[index(b)]=Math.min(surface[index(b)],b.y-b.r);
  let rolling=false;
  for(const b of world.balls){
    if(!b.contact||b.y<350)continue;
    const i=index(b);if(b.y-b.r>surface[i]+b.r*1.8)continue;
    const l=Math.max(0,i-2),r=Math.min(count-1,i+2);
    const leftSlope=(surface[l]-surface[i])/Math.max(width,(i-l)*width);
    const rightSlope=(surface[r]-surface[i])/Math.max(width,(r-i)*width);
    const slope=Math.max(leftSlope,rightSlope);
    if(slope>.7){
      const direction=rightSlope>leftSlope?1:-1;
      b.vx+=direction*Math.min(220,(slope-.7)*360)*STEP;
      b.resting=0;rolling=true;
    }
  }
  world.avalanching=rolling;
}
function step(world){
  avalanche(world);
  for(const b of world.balls){b.contact=false;b.vy+=GRAVITY*STEP;b.vx*=.999;b.x+=b.vx*STEP;b.y+=b.vy*STEP;b.angle+=b.vx*STEP/(b.r*2);wall(b);}
  // A spatial grid keeps the 200-body solver local instead of comparing every pair.
  for(let iteration=0;iteration<7;iteration++){
    const grid=new Map();
    for(let i=0;i<world.balls.length;i++){
      const b=world.balls[i],gx=Math.floor(b.x/CELL),gy=Math.floor(b.y/CELL);
      for(let ox=-1;ox<=1;ox++)for(let oy=-1;oy<=1;oy++){
        const bucket=grid.get(`${gx+ox},${gy+oy}`);
        if(bucket)for(const j of bucket)collide(world.balls[j],b);
      }
      const key=`${gx},${gy}`;if(!grid.has(key))grid.set(key,[]);grid.get(key).push(i);
    }
    for(const b of world.balls)wall(b);
  }
  world.settled=0;
  for(const b of world.balls){
    if(b.contact){b.vx*=.985;b.vy*=.3;}
    const resting=b.contact&&Math.hypot(b.vx,b.vy)<12;
    b.resting=resting?b.resting+STEP:0;b.settled=b.resting>.35;
    if(b.settled)world.settled++;
  }
}
export function advancePour(world,holding,seconds,random=Math.random){
  const dt=clamp(seconds,0,.04);world.time+=dt;
  const target=holding&&!world.complete?1:0;
  world.pressure+=(target-world.pressure)*(1-Math.exp(-dt*(holding?2.4:7)));
  const rate=BASE_RATE+(MAX_RATE-BASE_RATE)*world.pressure;
  if(!world.complete)world.accumulator+=dt*rate;
  while(world.accumulator>=1&&world.spawned<CAPACITY){
    world.balls.push({...candyAppearance(world.candy,random),x:500+(random()-.5)*38+Math.sin(world.spawned*2.399)*2,y:160,vx:(random()-.5)*70+Math.sin(world.spawned*1.71)*9,vy:65+random()*45,r:6.3+random()*1.4,resting:0,contact:false,settled:false,shade:Math.floor(random()*4),angle:random()*6});world.spawned++;world.accumulator--;
  }
  if(!world.complete){world.physicsTime+=dt;while(world.physicsTime>=STEP){step(world);world.physicsTime-=STEP;}}
  if(world.spawned===CAPACITY&&world.balls.every(b=>b.y>300&&Math.hypot(b.vx,b.vy)<12))world.quiet+=dt;else world.quiet=0;
  if(!world.complete&&world.quiet>.7){world.complete=true;world.finishedAt=world.time;world.settled=CAPACITY;}
  return {rate,fill:world.spawned/CAPACITY,reveal:world.complete&&world.time-world.finishedAt>.85};
}
