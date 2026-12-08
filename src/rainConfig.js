export const RAIN={fallSpeed:98,hoverSpeed:12,clickSpeed:850,spawnInterval:1.9,maxPackets:10};
// 오른쪽에 한정하지 않고 표시 폭 전체에 봉지를 분산합니다.
export function packetX(width,packetWidth,fraction=Math.random()){
  const margin=Math.min(20,width*.04);
  return margin+Math.max(0,width-packetWidth-margin*2)*Math.max(0,Math.min(1,fraction));
}
