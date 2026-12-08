export const BOWL={cx:500,rimY:416,rx:224,ry:64,bottom:568};
export function insideBowl(x,y,r=0){
  const dx=Math.abs(x-BOWL.cx)+r;
  if(dx>BOWL.rx-9||y-r<351||y+r>558)return false;
  const floor=558-128*Math.pow(dx/215,2);
  return y+r<=floor;
}
