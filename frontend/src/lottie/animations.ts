import { G, anim, ell, fill, path, rect, stroke, trim } from './builder';
import type { Point, Shape } from './builder';

const B='#1976d2', BD='#1565c0', BT='#e3f2fd', BT2='#bbdefb', R='#e53935', INK='#1a2233', W='#ffffff';

/* 1. Logo — check draws once */
export const logo = () => anim(34,34,70,[
  G([ell(17,17,30), fill(W,18)]),
  G([ell(17,17,22), fill(W)], {p:[17,17],a:[17,17],s:{kf:[[0,[0,0]],[18,[115,115]],[28,[100,100]]]}}),
  G([path([[12,17.5],[15.4,20.9],[22.5,13.5]]), trim(0,{kf:[[16,0],[40,100]]}), stroke(B,3)]),
]);

/* 2. Hero — checkboxes fill in sequence, pencil wiggles, dots float */
export function hero(){
  const rows: Shape[]=[];
  for (let i=0;i<4;i++){
    const y=88+i*40, t0=10+i*34, animated=i<3;
    rows.push(G([rect(170,y+4,[70,62,54,40][i],7,3.5), fill(i<3?'#cfd8e3':'#e6ebf1')]));
    if (i<3) rows.push(G([rect(170,y+15,[44,50,36][i],5,2.5), fill('#e6ebf1')]));
    if (!animated){ rows.push(G([rect(138,y,22,22,7), fill('#f1f4f8')])); continue; }
    rows.push(G([rect(138,y,22,22,7), stroke(B,2.5)],{o:{kf:[[t0,100],[t0+12,0],[200,0],[228,100]]}}));
    rows.push(G([rect(138,y,22,22,7), fill(B)],
      {p:[149,y+11],a:[149,y+11],s:{kf:[[t0,[0,0]],[t0+12,[112,112]],[t0+20,[100,100]],[200,[100,100]],[220,[0,0]]]}}));
    rows.push(G([path([[143,y+11],[147,y+15],[155,y+7]]), trim(0,{kf:[[t0+10,0],[t0+26,100],[200,100],[214,0]]}), stroke(W,3)]));
  }
  const board = G([
    G([rect(112,46,156,206,18), fill(B)]),
    G([rect(124,60,132,182,12), fill(W)]),
    G([rect(160,36,60,26,9), fill(BD)]),
    G([ell(190,44,10), fill(BT2)]),
    ...rows
  ], {p:[190,150],a:[190,150],r:-6}, 'board');
  const pencil = G([
    G([rect(286,110,22,96,6), fill(R)]),
    G([rect(286,110,22,16,6), fill('#ffcdd2')]),
    G([path([[286,204],[308,204],[297,228]],true), fill('#ffe0b2')]),
    G([path([[293,219],[301,219],[297,228]],true), fill(INK)]),
  ], {a:[297,228],p:{kf:[[0,[268,216]],[60,[262,206]],[120,[268,216]],[180,[262,206]],[240,[268,216]]]},
      r:{kf:[[0,38],[30,30],[60,40],[90,30],[120,38],[150,30],[180,40],[210,30],[240,38]]}}, 'pencil');
  const floaty = (x: number,y: number,c: string,r: number,ph: number) => G([ell(x,y,r*2), fill(c)],
      {p:{kf:[[0,[0,0]],[60+ph,[0,-10]],[120+ph,[0,0]],[240,[0,0]]]}});
  const plus = (x: number,y: number,c: string,ph: number) => G([path([[x-4,y],[x+4,y]]),path([[x,y-4],[x,y+4]]), stroke(c,3)],
      {p:[x,y],a:[x,y],r:{kf:[[0,0],[240,180]],lin:true},s:{kf:[[0,[100,100]],[60+ph,[140,140]],[120+ph,[100,100]],[240,[100,100]]]}});
  return anim(380,300,240,[
    G([ell(190,278,260,24), fill(B,10)]),
    G([ell(190,150,236), fill(BT2,55)], {p:[190,150],a:[190,150],s:{kf:[[0,[100,100]],[120,[105,105]],[240,[100,100]]]}}),
    floaty(62,70,R,7,0), floaty(326,92,B,5,20),
    plus(321,214,R,10), plus(54,190,B,40),
    G([path([[84,120],[84,142]],false,[[0,0],[-14,-10]],[[-14,10],[0,0]]), stroke(B,3,50)],{o:{kf:[[0,0],[40,100],[100,0],[240,0]]}}),
    G([path([[70,112],[70,150]],false,[[0,0],[-22,-18]],[[-22,18],[0,0]]), stroke(B,3,25)],{o:{kf:[[10,0],[50,100],[110,0],[240,0]]}}),
    board, pencil
  ]);
}

/* 3. Submit icon — plus spins out, check draws in */
export const submit = () => anim(22,22,50,[
  G([ell(11,11,20), fill(W,22)], {p:[11,11],a:[11,11],s:{kf:[[0,[100,100]],[14,[80,80]],[30,[110,110]],[40,[100,100]]]}}),
  G([path([[11,6.5],[11,15.5]]), path([[6.5,11],[15.5,11]]), stroke(W,2.6)],
    {p:[11,11],a:[11,11],r:{kf:[[0,0],[20,180]]},o:{kf:[[0,100],[16,0]]},s:{kf:[[0,[100,100]],[20,[40,40]]]}}),
  G([path([[6.5,11.5],[9.5,14.5],[15.5,8]]), trim(0,{kf:[[16,0],[34,100]]}), stroke(W,2.6)]),
]);
/* Update button: check that bounces */
export const update = () => anim(22,22,50,[
  G([ell(11,11,20), fill(W,22)], {p:[11,11],a:[11,11],s:{kf:[[0,[100,100]],[12,[75,75]],[28,[115,115]],[40,[100,100]]]}}),
  G([path([[6.5,11.5],[9.5,14.5],[15.5,8]]), trim(0,{kf:[[0,100],[1,0],[14,100]]}), stroke(W,2.6)]),
]);

/* 4. Added burst — 8 rays shoot outwards */
export function burst(){
  const rays: Shape[]=[];
  for (let i=0;i<8;i++){
    const a=i*Math.PI/4, c=38, r1=12, r2=30;
    rays.push(G([path([[c+Math.cos(a)*r1,c+Math.sin(a)*r1],[c+Math.cos(a)*r2,c+Math.sin(a)*r2]]),
      trim({kf:[[8,0],[30,100]]},{kf:[[0,0],[18,100]]}), stroke(i%2?R:B,3)]));
  }
  rays.push(G([ell(38,38,10), stroke(B,2)],{p:[38,38],a:[38,38],s:{kf:[[0,[0,0]],[24,[500,500]]]},o:{kf:[[0,80],[24,0]]}}));
  return anim(76,76,34,rays);
}

/* 5a. Trash — lid lifts & tilts on hover */
export const trash = () => anim(24,24,14,[
  G([path([[6,9],[7,20],[17,20],[18,9]]), path([[10,12],[10,17]]), path([[14,12],[14,17]]), stroke('#6b7587',2.2)]),
  G([path([[4,7],[20,7]]), path([[9,7],[9,4],[15,4],[15,7]]), stroke('#6b7587',2.2)],
    {p:{kf:[[0,[4,7]],[12,[4,4.5]]]},a:[4,7],r:{kf:[[0,0],[12,-22]]}}),
]);
/* 5b. Pencil — scribbles on hover */
export const pencil = () => anim(24,24,30,[
  G([path([[4,20],[8,20],[19,9],[15,5],[4,16]],true), path([[13.5,6.5],[17.5,10.5]]), stroke(B,2.2)],
    {p:{kf:[[0,[4,20]],[8,[5,19]],[16,[3,20]],[24,[5,19.5]],[30,[4,20]]]},a:[4,20],r:{kf:[[0,0],[8,-10],[16,6],[24,-6],[30,0]]}}),
]);

/* 6. Toast — circle pops, check draws, rays */
export function toast(){
  const rays=[[22,0,22,5],[22,39,22,44],[0,22,5,22],[39,22,44,22]].map(([a,b,c,d])=>
    G([path([[a,b],[c,d]]), trim(0,{kf:[[14,0],[26,100]]}), stroke(B,2.5,45)],{o:{kf:[[30,100],[50,0]]}}));
  return anim(44,44,60,[
    G([ell(22,22,40), fill(BT)], {p:[22,22],a:[22,22],s:{kf:[[0,[0,0]],[16,[100,100]]]}}),
    G([ell(22,22,26), fill(B)], {p:[22,22],a:[22,22],s:{kf:[[4,[0,0]],[18,[118,118]],[28,[100,100]]]}}),
    G([path([[16,22.5],[20,26.5],[28,18]]), trim(0,{kf:[[16,0],[32,100]]}), stroke(W,3)]),
    ...rays
  ]);
}

/* 7. Writing loop — pencil writes a wave on a note */
export function write(){
  const pts: Point[]=[]; for (let i=0;i<=24;i++){ const x=92+i*(80/24); pts.push([x,136-Math.sin(i/24*Math.PI*2.4)*7]); }
  const end=pts[pts.length-1];
  const tipKf: [number, Point][]=[]; for (let f=0;f<=100;f+=10){ const idx=Math.round(f/100*24); tipKf.push([f,pts[idx]]); }
  tipKf.push([130,[end[0]+6,end[1]-14]], [150,pts[0]]);
  return anim(280,230,150,[
    G([ell(140,214,192,18), fill(B,10)]),
    G([ell(140,110,184), fill(BT2,50)]),
    G([rect(72,40,130,160,16), fill(W), stroke(B,3)]),
    G([rect(92,66,76,8,4), fill(B)]),
    G([rect(92,88,90,6,3), fill('#cfd8e3')]),
    G([rect(92,104,64,6,3), fill('#cfd8e3')]),
    G([rect(92,160,46,18,9), fill(BT)]),
    G([path(pts), trim(0,{kf:[[0,0],[100,100]],lin:true}), stroke(R,3.5)], {o:{kf:[[100,100],[125,0],[150,0]]}}),
    G([ell(44,60,12), fill(R)], {p:{kf:[[0,[0,0]],[75,[0,-8]],[150,[0,0]]]}}),
    G([ell(238,190,10), fill(B)], {p:{kf:[[0,[0,0]],[75,[0,8]],[150,[0,0]]]}}),
    G([
      G([rect(190,60,20,90,6), fill(B)]),
      G([rect(190,60,20,14,6), fill(BT2)]),
      G([path([[190,148],[210,148],[200,170]],true), fill('#ffe0b2')]),
      G([path([[196.5,162],[203.5,162],[200,170]],true), fill(INK)]),
    ], {a:[200,170],p:{kf:tipKf,lin:true},r:40}),
  ]);
}

/* 8. Empty state — box bobs, dotted arc marches */
export const empty = () => anim(170,120,120,[
  G([ell(85,108,116,12), fill(B,10)], {p:[85,108],a:[85,108],s:{kf:[[0,[100,100]],[60,[86,86]],[120,[100,100]]]}}),
  G([
    G([path([[40,60],[85,38],[130,60],[130,98],[85,112],[40,98]],true), fill(BT2), stroke(B,3)]),
    G([path([[40,60],[85,74],[130,60]]), path([[85,74],[85,112]]), stroke(B,3)]),
  ], {p:{kf:[[0,[0,0]],[60,[0,-6]],[120,[0,0]]]}}),
  G([path([[70,26],[100,26]],false,[[0,0],[-6,-14]],[[6,-14],[0,0]]), stroke(R,3,100,[4,6,{kf:[[0,0],[120,-40]],lin:true}])],
    {p:{kf:[[0,[0,0]],[60,[0,-6]],[120,[0,0]]]}}),
  G([ell(104,18,10), fill(R)], {p:{kf:[[0,[0,0]],[30,[4,-6]],[60,[0,-10]],[90,[-3,-5]],[120,[0,0]]]}}),
]);

/* 9. Loading spinner */
export const spin = () => anim(64,64,90,[
  G([ell(32,32,48), stroke(BT,7)]),
  G([ell(32,32,48), trim({kf:[[20,0],[70,100]]},{kf:[[0,0],[50,100]]}), stroke(B,7)],
    {p:[32,32],a:[32,32],r:{kf:[[0,0],[90,360]],lin:true}}),
  G([ell(32,32,12), fill(R)], {p:[32,32],a:[32,32],s:{kf:[[0,[100,100]],[45,[70,70]],[90,[100,100]]]}}),
]);

/* 10. Not found — a magnifier searches an empty note */
export const notFound = () => anim(200,200,180,[
  G([ell(100,188,130,14), fill(B,10)]),
  G([ell(100,98,172), fill(BT2,55)], {p:[100,98],a:[100,98],s:{kf:[[0,[100,100]],[90,[105,105]],[180,[100,100]]]}}),
  G([
    G([rect(52,36,96,128,14), fill(W), stroke(B,3)]),
    G([rect(68,58,44,8,4), fill(B)]),
    G([rect(68,80,64,6,3), fill('#cfd8e3')]),
    G([rect(68,96,50,6,3), fill('#cfd8e3')]),
    G([rect(68,112,58,6,3), fill('#e6ebf1')]),
  ], {p:[100,100],a:[100,100],r:-5}),
  G([
    G([path([[118,130],[140,152]]), stroke(R,10)]),
    G([ell(100,112,52), fill(BT,75), stroke(INK,5)]),
    G([path([[86,106],[94,98]]), stroke(W,4)]),
  ], {p:{kf:[[0,[0,0]],[45,[26,-34]],[90,[-18,-44]],[135,[-22,6]],[180,[0,0]]]}}),
]);
