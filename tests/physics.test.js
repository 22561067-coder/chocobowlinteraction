import {insideBowl} from '../src/bowlGeometry.js';
import test from 'node:test';import assert from 'node:assert/strict';
import {CAPACITY,MAX_RATE,BASE_RATE,createPour,advancePour} from '../src/physics.js';
function seeded(seed=7){return ()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};}
function fill(holding=true,seed=7){const w=createPour(),random=seeded(seed);let info;for(let i=0;i<2400;i++){info=advancePour(w,holding,1/60,random);if(info.reveal)break;}return {w,info};}
test('정확히 200개를 담고 속도 제한을 지키며 안정된 후 엔딩이 열린다',()=>{assert.equal(CAPACITY,200);const {w,info}=fill();assert.equal(w.spawned,200);assert.equal(w.balls.length,200);assert(w.complete);assert(info.reveal);assert(info.rate<=MAX_RATE);assert(w.balls.every(b=>insideBowl(b.x,b.y,b.r)));});
test('공중에서는 중력으로 가속되며 미리 정한 좌표로 끌리지 않는다',()=>{const w=createPour();w.accumulator=1;advancePour(w,false,0,seeded());const b=w.balls[0],x=b.x,y=b.y,vy=b.vy;b.vx=0;advancePour(w,false,.04,seeded());assert(b.y>y);assert(b.vy>vy);assert.equal(b.x,x);assert(!('slot' in b));});
test('완성된 더미에서 초코볼이 약간 겹치며 고립되어 떠 있지 않는다',()=>{for(const seed of [3,19,41]){const {w}=fill(true,seed);assert(w.complete);for(let i=0;i<w.balls.length;i++){const a=w.balls[i];let support=false;const floor=558-128*Math.pow((Math.abs(a.x-500)+a.r)/215,2);if(floor-(a.y+a.r)<1.2)support=true;for(let j=0;j<w.balls.length;j++){if(i===j)continue;const b=w.balls[j],d=Math.hypot(a.x-b.x,a.y-b.y);assert(a.r+b.r-d<3.6);if(b.y>a.y&&d<a.r+b.r+1.2)support=true;}assert(support,`떠 있는 초코볼 ${i}`);}}});
test('누르기를 멈추면 압력이 낮아지고 기본 속도로 돌아간다',()=>{const w=createPour(),random=seeded();for(let i=0;i<40;i++)advancePour(w,true,.02,random);const pressure=w.pressure;let info;for(let i=0;i<100;i++)info=advancePour(w,false,.02,random);assert(w.pressure<pressure*.01);assert(info.rate<BASE_RATE+.01);});
test('누르지 않아도 200개를 담고 종료할 수 있다',()=>{const {w,info}=fill(false);assert(w.complete);assert(info.reveal);assert.equal(w.balls.length,CAPACITY);});
test('비활성 탭 복귀 시 큰 시간 차이에도 한 번에 과도하게 생성하지 않는다',()=>{const w=createPour();advancePour(w,true,100,seeded());assert(w.time<=.04);assert(w.spawned<=2);});
test('좁고 높은 더미는 옆으로 무너져 낮고 넓게 퍼진다',()=>{
  const w=createPour();w.spawned=CAPACITY;
  w.balls=Array.from({length:20},(_,i)=>({x:500+(i%2?2:-2),y:550-i*12.5,r:7,vx:0,vy:0,contact:true,resting:0,settled:false,angle:0,shade:0}));
  for(let i=0;i<180;i++)advancePour(w,false,1/60);
  const xs=w.balls.map(b=>b.x);
  assert(Math.max(...xs)-Math.min(...xs)>80);
  assert(Math.min(...w.balls.map(b=>b.y))>480);
  assert(w.balls.every(b=>insideBowl(b.x,b.y,b.r)));
});
