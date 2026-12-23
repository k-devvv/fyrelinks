import {makeTrack,robotRun,pack,unpack,rng} from './sim.js';
const N=+process.argv[2]||1000,by={};let bad=[];let gmax=0;
for(const sk of[.9,.55,.3]){let t=[],f=0,h=0,clean=0;for(let i=0;i<N;i++){const T=makeTrack(20261223+i*7);const r=robotRun(T,sk);if(!r.done)bad.push([T.seed,sk]);t.push(r.time);f+=r.falls;h+=r.hits;clean+=r.falls===0;if(sk==.9){const p=pack(T.seed,r.time,'Asha',r.ghost);gmax=Math.max(gmax,p.length);const q=unpack('https://x.y/#'+p);if(!q||q.seed!==T.seed||q.name!=='Asha'||q.ghost.length!==r.ghost.length)bad.push('pack')}}t.sort((a,b)=>a-b);by[sk]={fast:t[0].toFixed(1),median:t[N>>1].toFixed(1),slow:t[N-1].toFixed(1),falls:(f/N).toFixed(2),hits:(h/N).toFixed(2),clean:(100*clean/N).toFixed(0)+'%'}}
console.table(by);console.log('unfinished or broken:',bad.length,bad.slice(0,4),'longest code',gmax);
console.log('bad codes rejected:',[ '', 'abc','#','%%%',pack(1,20,'x',[[1,1,1]])].every(x=>unpack(x)===null));
