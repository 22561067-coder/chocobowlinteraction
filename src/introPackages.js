import whoppers from './assets/whoppers-gray.svg?raw';
import seokgi from './assets/seokgi-sidae-muted.svg?raw';
import haitai from './assets/haitai-tp-gray.svg?raw';
import sunflower from './assets/sunflower.svg?raw';
import mms from './assets/mms.svg?raw';
import maltesers from './assets/maltesers.svg?raw';
import almond from './assets/almond.svg?raw';

export const INTRO_PACKAGES = [
  {markup:sunflower,candy:'sunflower',titleLines:['SUNFLOWER','CHOCOBALL'],ending:{core:'#eee1a5',wash:'#f2e8c5',edge:'#f4efdf'},scale:1.2,name:'해바라기 초코볼',note:'마트에 갈 체력만 있다면 언제든지 사먹고 싶어'},
  {markup:mms,candy:'mms',titleLines:['MILK CHOCOLATE','M&Ms'],ending:{core:'#bca18d',wash:'#d9c5b5',edge:'#e9ded4'},scale:1.6,name:'M&M’s',note:'제일 자주 사먹는 국밥같은 초코볼이야'},
  {markup:maltesers,candy:'maltesers',titleLines:['MALTESERS'],ending:{core:'#edcdc4',wash:'#f0ded5',edge:'#f3e8e1'},scale:1.6,name:'Maltesers',note:'기존에 먹던 것과는 다른 맛이라 좋아'},
  {markup:almond,candy:'almond',titleLines:['ALMOND','CHOCOBALL'],ending:{core:'#dfc5a5',wash:'#ebdbc7',edge:'#f1e9df'},scale:1.6,name:'아몬드 초코볼',note:'아몬드를 싫어하는 나를 강제로 좋아하게 만들었어'},
];
export function randomIntroPackage(){
  return INTRO_PACKAGES[Math.floor(Math.random()*INTRO_PACKAGES.length)];
}



// Match the visible footprint of the accepted color packets, preserving aspect ratio.
export const MUTED_PACKAGES = {
  melt:{markup:whoppers,scale:1.55,name:'Whoppers',note:'몰티져스에 비해 구하기가 너무 어려워서 잊었어'},
  round:{markup:seokgi,scale:1.2,name:'석기시대',note:'맛있지만 해바라기 초코볼에 비해 평범했어'},
  coco:{markup:haitai,scale:1.15,name:'해태 TP',note:'아몬드 초코볼을 맛 본 이후로 전혀 생각나지 않아'},
};
export function introPackageFor(brand){
  return brand.favorite?randomIntroPackage():MUTED_PACKAGES[brand.id];
}
