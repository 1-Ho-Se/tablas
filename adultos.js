/* Constelación ×: Modo adultos. Multiplications with bigger numbers, fewer easy tables (×1, ×2, ×10)
   and a mental-math trick for each one. Progress stays on this device (the server only stores the 2..10 tables). */
(function(){
"use strict";
const key=(a,b)=>'x'+Math.min(a,b)+'_'+Math.max(a,b);
const parts=k=>{const m=k.match(/^x(\d+)_(\d+)$/);return[+m[1],+m[2]]};
const round10=n=>n%10!==0;
function range(a,b,f){const o=[];for(let i=a;i<=b;i++)if(!f||f(i))o.push(i);return o}
function uniq(list){return[...new Set(list.map(([a,b])=>key(a,b)))]}

/* ---------- levels ---------- */
const LEVELS=[
  {id:1,name:'Calentamiento',desc:'Una cifra × dos cifras (hasta 29) y el truco del 11',build(){const o=[];
    range(3,9,n=>n!==5).forEach(a=>range(12,29,round10).forEach(b=>o.push([a,b])));
    range(12,19).forEach(b=>{o.push([11,b]);o.push([5,b*2+1])});return uniq(o)}},
  {id:2,name:'Intermedio',desc:'Del 11 al 19 entre sí, × 11 hasta 99, una cifra × números grandes',build(){const o=[];
    range(11,19).forEach(a=>range(a,19).forEach(b=>o.push([a,b])));
    range(23,99,n=>n%11!==0&&round10(n)).forEach(b=>o.push([11,b]));
    range(6,9).forEach(a=>range(31,99,n=>round10(n)&&n%3===1).forEach(b=>o.push([a,b])));
    [12,16,24,28,32,36].forEach(a=>o.push([25,a]));return uniq(o)}},
  {id:3,name:'Experto',desc:'Dos cifras × dos cifras: cuadrados, cerca de 50 y de 100, y más',build(){const o=[];
    range(21,99,round10).forEach(a=>{if(a%10===5||(a>=41&&a<=59)||a>=91||a%3===0)o.push([a,a])});
    for(let t=2;t<=9;t++)for(let u=1;u<=4;u++)o.push([10*t+u,10*t+10-u]);
    for(let m=30;m<=90;m+=10)for(let d=1;d<=4;d++)o.push([m-d,m+d]);
    range(91,98).forEach(a=>range(a,99).forEach(b=>{if((a+b)%3===0)o.push([a,b])}));
    range(12,48,n=>n%4===0||n%4===2).forEach(b=>o.push([25,b]));
    [[16,35],[18,45],[14,45],[24,15],[22,35],[28,25],[12,65]].forEach(p=>o.push(p));
    [[23,14],[24,36],[32,27],[43,12],[34,26],[48,13],[19,37],[29,42],[39,24],[52,18]].forEach(p=>o.push(p));
    range(21,89,n=>round10(n)&&n%7===3).forEach(a=>{o.push([a,99]);o.push([a,9])});
    return uniq(o)}}
];
LEVELS.forEach(l=>l.pool=l.build());

/* ---------- tricks: the first one that fits wins ---------- */
const fmt=n=>n.toLocaleString('es-DO');
function trick(x,y){let a=Math.min(x,y),b=Math.max(x,y);const p=a*b;
  const ua=a%10,ub=b%10,ta=Math.floor(a/10),tb=Math.floor(b/10);
  /* × 11 */
  if(a===11&&b>=10&&b<=99){const s=tb+ub;
    return{id:'once',title:'Multiplicar por 11',text:s<10
      ?`Separa las cifras de ${b} (${tb} … ${ub}) y en medio pon su suma: ${tb} + ${ub} = ${s}. Queda ${p}.`
      :`Separa las cifras de ${b} (${tb} … ${ub}) y en medio pon su suma: ${tb} + ${ub} = ${s}. Como pasa de 9, se lleva 1 a la izquierda: ${p}.`}}
  if(b===11&&a<10)return{id:'once',title:'Multiplicar por 11',text:`${a} × 11 es ${a} × 10 + ${a} = ${a*10} + ${a} = ${p}.`};
  /* squares ending in 5 */
  if(a===b&&ua===5)return{id:'cinco2',title:'Cuadrados que terminan en 5',text:`Toma la decena (${ta}) y multiplícala por la siguiente: ${ta} × ${ta+1} = ${ta*(ta+1)}. Pon 25 al final: ${p}.`};
  /* same tens, units add up to 10 */
  if(ta===tb&&ta>0&&ua+ub===10){const u=ua*ub;
    return{id:'suma10',title:'Misma decena, unidades que suman 10',text:`Las dos empiezan con ${ta} y ${ua} + ${ub} = 10. Haz ${ta} × ${ta+1} = ${ta*(ta+1)} y pon detrás ${ua} × ${ub} = ${String(u).padStart(2,'0')}. Queda ${p}.`}}
  /* squares near 50 */
  if(a===b&&a>=41&&a<=59&&a!==50){const d=a-50,ad=Math.abs(d);
    return{id:'cerca50',title:'Cuadrados cerca de 50',text:`${a} está a ${ad} de 50. Haz 25 ${d>0?'+':'−'} ${ad} = ${25+d} (centenas), y pon detrás ${ad} × ${ad} = ${String(ad*ad).padStart(2,'0')}. Queda ${fmt(p)}.`}}
  /* both near 100 */
  if(a>=88&&b<=99){const da=100-a,db=100-b;
    return{id:'cerca100',title:'Cerca de 100',text:`A ${a} le faltan ${da} para 100 y a ${b} le faltan ${db}. Resta en cruz: ${a} − ${db} = ${a-db} (centenas). Multiplica lo que falta: ${da} × ${db} = ${String(da*db).padStart(2,'0')}. Queda ${fmt(p)}.`}}
  /* other squares: round to the nearest ten */
  if(a===b&&a>=20){const d=ua<=5?ua:ua-10,lo=a-d,hi=a+d;
    return{id:'cuadrado',title:'Cuadrados: redondea',text:`Sube uno y baja el otro lo mismo hasta tener una decena: ${a} × ${a} = ${Math.min(lo,hi)} × ${Math.max(lo,hi)} + ${Math.abs(d)} × ${Math.abs(d)} = ${fmt(lo*hi)} + ${d*d} = ${fmt(p)}.`}}
  /* symmetric around a round number */
  if(a!==b&&(a+b)%2===0&&((a+b)/2)%5===0&&b-a<=10){const m=(a+b)/2,d=(b-a)/2;
    return{id:'simetria',title:'Alrededor de un número redondo',text:`${a} y ${b} están a ${d} de ${m}. Haz ${m} × ${m} = ${fmt(m*m)} y réstale ${d} × ${d} = ${d*d}. Queda ${fmt(p)}.`}}
  /* teens × teens */
  if(a>=11&&b<=19){const u2=ub;
    return{id:'decenas',title:'Del 11 al 19',text:`Suma ${a} + ${u2} = ${a+u2} y ponle un 0: ${(a+u2)*10}. Luego ${ua} × ${ub} = ${ua*ub}. Súmalos: ${(a+u2)*10} + ${ua*ub} = ${p}.`}}
  /* × 25 */
  if(a===25||b===25){const o=a===25?b:a;
    return{id:'x25',title:'Multiplicar por 25',text:o%4===0
      ?`25 es 100 ÷ 4. Haz ${o} ÷ 4 = ${o/4} y ponle dos ceros: ${fmt(p)}.`
      :`25 es 100 ÷ 4. Haz ${o} × 100 = ${fmt(o*100)} y divide entre 4: mitad ${fmt(o*50)}, mitad otra vez ${fmt(p)}.`}}
  /* × 99 and × 9 */
  if(a===99||b===99){const o=a===99?b:a;return{id:'x99',title:'Multiplicar por 99',text:`99 es 100 − 1. Haz ${o} × 100 = ${fmt(o*100)} y réstale ${o}. Queda ${fmt(p)}.`}}
  if(a===9&&b>=12){return{id:'x9',title:'Multiplicar por 9',text:`9 es 10 − 1. Haz ${b} × 10 = ${b*10} y réstale ${b}. Queda ${p}.`}}
  /* halve one, double the other */
  if(ua===5&&b%2===0&&a>=15||ub===5&&a%2===0&&b>=15){const five=ub===5&&a%2===0?b:a,ev=five===a?b:a;
    return{id:'mitad',title:'Mitad y doble',text:`Haz la mitad de ${ev} (${ev/2}) y el doble de ${five} (${five*2}). ${ev/2} × ${five*2} = ${fmt(p)}, mucho más fácil.`}}
  if(a===5)return{id:'x5',title:'Multiplicar por 5',text:`5 es 10 ÷ 2. Haz ${b} × 10 = ${b*10} y saca la mitad: ${p}.`};
  /* ends in 9 or 1: round it */
  if(a<10&&ub===9)return{id:'redondea',title:'Redondea y corrige',text:`${b} es ${b+1} − 1. Haz ${a} × ${b+1} = ${a*(b+1)} y réstale ${a}. Queda ${p}.`};
  if(a>=12&&ub===9&&b>=19){return{id:'redondea',title:'Redondea y corrige',text:`${b} es ${b+1} − 1. Haz ${a} × ${b+1} = ${fmt(a*(b+1))} y réstale ${a}. Queda ${fmt(p)}.`}}
  /* × 4 and × 8: doubling */
  if(a===4)return{id:'doble',title:'Doble del doble',text:`${b} × 2 = ${b*2}, y otra vez × 2 = ${p}.`};
  if(a===8)return{id:'doble',title:'Doble, doble, doble',text:`${b} → ${b*2} → ${b*4} → ${p}.`};
  /* one digit × two digits: split */
  if(a<10){const t=b-ub;return{id:'partir',title:'Parte el número grande',text:`${b} = ${t} + ${ub}. Haz ${a} × ${t} = ${a*t} y ${a} × ${ub} = ${a*ub}. Suma: ${p}.`}}
  /* two digits × two digits: split the one with smaller units */
  let s=ua<=ub?a:b,o=s===a?b:a;const st=s-s%10,su=s%10;
  return{id:'partir2',title:'Parte uno de los dos',text:`${s} = ${st} + ${su}. Haz ${o} × ${st} = ${fmt(o*st)} y ${o} × ${su} = ${o*su}. Suma: ${fmt(p)}.`}}

/* the "💡 Truco" button: the idea of the trick, without giving the answer away */
const RULES={once:'separa las cifras y en medio pon su suma. Si pasa de 9, lleva 1.',
  cinco2:'multiplica la decena por la siguiente y pon 25 al final.',
  suma10:'decena × (decena + 1), y detrás unidad × unidad con dos cifras.',
  cerca50:'25 más o menos la distancia a 50 son las centenas; detrás va la distancia al cuadrado.',
  cerca100:'resta en cruz lo que le falta al otro para 100 (centenas) y detrás multiplica lo que les falta.',
  cuadrado:'sube uno y baja el otro hasta una decena, multiplica, y suma la distancia al cuadrado.',
  simetria:'están a la misma distancia de un número redondo: redondo × redondo menos distancia × distancia.',
  decenas:'suma el primero con las unidades del segundo, ponle un 0, y suma unidad × unidad.',
  x25:'25 es 100 ÷ 4: divide entre 4 y pon dos ceros.',
  x99:'99 es 100 − 1: multiplica por 100 y resta el número.',
  x9:'9 es 10 − 1: multiplica por 10 y resta el número.',
  mitad:'saca la mitad del par y el doble del que termina en 5.',
  x5:'5 es 10 ÷ 2: multiplica por 10 y saca la mitad.',
  redondea:'redondea el que termina en 9 hacia arriba y luego quita lo que sobra.',
  doble:'duplica varias veces seguidas.',
  partir:'parte el número grande en decenas y unidades, multiplica cada parte y suma.',
  partir2:'parte uno en decenas y unidades, multiplica cada parte por el otro y suma.'};
/* pick the next question: missed ones first, then new or shaky ones, never one of the last few */
function pick(lvl,stats,recent){const pool=LEVELS[lvl-1].pool.filter(k=>!recent.includes(k));
  const w=pool.map(k=>{const r=stats[k];return!r?3:r.w&&!r.ok?6:r.ok>=3?1:2});
  let tot=w.reduce((a,b)=>a+b,0),x=Math.random()*tot;for(let i=0;i<pool.length;i++){x-=w[i];if(x<=0)return pool[i]}return pool[0]}

window.ADU={LEVELS,RULES,key,parts,trick,pick};
})();
