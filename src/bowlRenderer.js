import {BOWL} from './bowlGeometry.js';
function shell(c){c.beginPath();c.moveTo(276,416);c.bezierCurveTo(299,510,382,568,500,568);c.bezierCurveTo(618,568,701,510,724,416);c.bezierCurveTo(718,331,282,331,276,416);c.closePath();}
function front(c){c.beginPath();c.moveTo(276,416);c.bezierCurveTo(300,500,700,500,724,416);c.bezierCurveTo(701,510,618,568,500,568);c.bezierCurveTo(382,568,299,510,276,416);c.closePath();}
export function drawPour(c,w,h,world){
  c.clearRect(0,0,w,h);const s=Math.min(w/1000,h/700);c.save();c.translate(w/2-500*s,h/2-350*s);c.scale(s,s);
  const shadow=c.createRadialGradient(500,569,12,500,569,225);shadow.addColorStop(0,'#39392c21');shadow.addColorStop(.7,'#39392c0c');shadow.addColorStop(1,'#39392c00');c.save();c.translate(500,575);c.scale(1,.105);c.fillStyle=shadow;c.translate(-500,-569);c.beginPath();c.arc(500,569,225,0,Math.PI*2);c.fill();c.restore();
  // Clear glass: cool inner shading, a fine neutral rim, without curved reflection streaks.
  const glass=c.createLinearGradient(320,350,650,570);glass.addColorStop(0,'#ffffff80');glass.addColorStop(.35,'#d9e2e329');glass.addColorStop(.7,'#ffffff25');glass.addColorStop(1,'#a1ada63b');
  shell(c);c.fillStyle=glass;c.fill();c.strokeStyle='#707d7870';c.lineWidth=1.5;c.stroke();
  c.beginPath();c.ellipse(500,416,222,63,0,Math.PI,Math.PI*2);c.strokeStyle='#59696399';c.lineWidth=2.2;c.stroke();
  c.save();shell(c);c.clip();
  const sorted=world.balls.filter(b=>b.y>=BOWL.rimY).sort((a,b)=>a.y-b.y);
  const ball=b=>{
    const rx=b.r*(b.rx??1.65),ry=b.r*(b.ry??1.6);
    c.save();c.translate(b.x,b.y);c.rotate(b.angle);
    c.fillStyle=b.color??'#70452e';c.beginPath();
    if(b.shape==='seed'){
      c.moveTo(0,-ry);c.bezierCurveTo(rx*.85,-ry*.65,rx*1.2,ry*.42,rx*.5,ry*.82);
      c.bezierCurveTo(0,ry*1.14,-rx*.9,ry*.8,-rx*.92,ry*.18);c.bezierCurveTo(-rx,-ry*.25,-rx*.4,-ry*.85,0,-ry);
    }else if(b.shape==='almond'){
      c.moveTo(0,-ry);c.bezierCurveTo(rx*.65,-ry*.96,rx*1.08,-ry*.1,rx*.88,ry*.48);
      c.bezierCurveTo(rx*.6,ry*1.1,-rx*.6,ry*1.1,-rx*.88,ry*.48);c.bezierCurveTo(-rx*1.08,-ry*.1,-rx*.65,-ry*.96,0,-ry);
    }else c.ellipse(0,0,rx,ry,0,0,Math.PI*2);
    c.closePath();c.fill();c.restore();
  };
  sorted.forEach(ball);c.restore();

  // Transparent foreground overlays the chocolates instead of hiding them.
  const frontGlass=c.createLinearGradient(280,438,700,565);frontGlass.addColorStop(0,'#faffff36');frontGlass.addColorStop(.15,'#ffffff09');frontGlass.addColorStop(.5,'#cad8d00c');frontGlass.addColorStop(.85,'#ffffff24');frontGlass.addColorStop(1,'#707f7626');
  front(c);c.fillStyle=frontGlass;c.fill();c.strokeStyle='#77867d45';c.lineWidth=1.1;c.stroke();
  c.beginPath();c.ellipse(500,416,224,64,0,0,Math.PI*2);c.strokeStyle='#6e7a737a';c.lineWidth=2.3;c.stroke();
  c.beginPath();c.ellipse(500,416,224,64,0,.12,Math.PI-.12);c.strokeStyle='#6a78728c';c.lineWidth=1.8;c.stroke();
  // The incoming stream passes in front of the rear rim, without being clipped
  // at its top edge. Only chocolates inside the bowl receive the glass overlay.
  world.balls.filter(b=>b.y<BOWL.rimY).forEach(ball);
  c.restore();
}
