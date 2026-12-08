export const CANDY_STYLES={
  sunflower:{shape:'seed',rx:.68,ry:1.04,colors:['#241610']},
  maltesers:{shape:'round',rx:1.65,ry:1.60,colors:['#70452e']},
  almond:{shape:'almond',rx:1.58,ry:2.05,colors:['#694632']},
  mms:{shape:'disc',rx:1.18,ry:.87,colors:['#159acc','#55a937','#e88224','#e7cd13','#d9362e']},
};
export function candyAppearance(kind,random=Math.random){
  const style=CANDY_STYLES[kind]??CANDY_STYLES.maltesers;
  return {shape:style.shape,rx:style.rx,ry:style.ry,color:style.colors[Math.min(style.colors.length-1,Math.floor(random()*style.colors.length))]};
}
