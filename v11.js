let sweeping=false,sig='',lastView='';
function sweep(){cancelAnimationFrame(spin);sweeping=true;const t0=performance.now();const step=t=>{const svg=$('.donut');if(!svg){sweeping=false;return}const k=Math.max(0,Math.min((t-t0)/900,1)),vis=(1-(1-k)**3)*100;let at=0;[...svg.querySelectorAll('circle')].slice(1).forEach((c,i)=>{const p=Math.max(0,Math.min(S.cat[i]?.[1]||0,100-at)),len=Math.max(0,Math.min(vis-at,p));c.style.strokeDasharray=len+' '+(100-len);c.style.strokeDashoffset=-at;shown[i]=p;at+=p});if(k<1)spin=requestAnimationFrame(step);else sweeping=false};step(t0)}
ring=()=>{if(sweeping)return;cancelAnimationFrame(spin);tick()};
let warned=0;document.addEventListener('input',e=>{const r=e.target;if(r.type!='range')return;sweeping=false;const i=[...$('#m').querySelectorAll('input[type=range]')].indexOf(r),max=Math.max(0,100-S.cat.reduce((s,c,j)=>s+(j==i?0:c[1]),0));if(+r.value>max){r.value=max;if(Date.now()-warned>3000){warned=Date.now();toast('Ya repartiste el 100%. Baja otra categoría primero.')}}},true);
document.addEventListener('change',e=>{if(e.target.type=='range')setTimeout(sweep)});
const ask=(title,msg,ok)=>new Promise(res=>{sheet(`<h2>${esc(title)}</h2><p>${esc(msg)}</p><div class="act"><button id="no">Cancelar</button><button class="cta" id="si">${esc(ok)}</button></div>`);$('#no').onclick=()=>{D.close();res(false)};$('#si').onclick=()=>{D.close();res(true)}});
window.alert=t=>toast(t);
imp=async f=>{try{const x=JSON.parse(await f.text());if(!Array.isArray(x.acc)||!Array.isArray(x.mov))throw 0;if(await ask('Restaurar copia','Se reemplazarán todos los datos actuales por los de esta copia.','Restaurar')){S=x;save();draw();toast('Copia restaurada')}}catch{toast('Ese archivo no es una copia de Libreta.')}};
const focusAmt=()=>{const i=D.querySelector('[name=amt]');if(i){i.focus({preventScroll:true});D.scrollTop=0}};
function setup(m){if(m?.id)return;const f=D.querySelector('#f');let picked=!!m?.acc;const def=()=>{if(picked)return;const t=f.querySelector('[name=t]:checked')?.value||'gasto',a=(t=='gasto'&&S.acc.find(a=>a.id=='tc'))||S.acc.find(a=>a.type!='credito'),r=a&&f.querySelector(`[name=acc][value="${a.id}"]`);if(r)r.checked=true};def();
f.addEventListener('change',e=>{if(e.target.name=='acc')picked=true;if(e.target.name=='t'){def();focusAmt()}});setTimeout(focusAmt,480)}
const form11=form;form=m=>{form11(m);if(D.querySelector('[name=t]'))setup(m)};
const debt11=debtForm;debtForm=()=>{debt11();setup()};
BRAND.neq=['#210049','#fff'];
async function rate(){try{const r=await fetch('https://www.datos.gov.co/resource/32sa-8pi3.json?$limit=1&$order=vigenciadesde%20DESC');const [x]=await r.json(),v=+x.valor;if(v>0){S.rate=v;S.rateAt=x.vigenciadesde.slice(0,10);save();if(view=='inicio'||view=='ajustes')draw()}}catch{}}
addEventListener('online',rate);
const aj=V.ajustes;V.ajustes=()=>aj().replace('<h2>Copia',`<small>${S.rateAt?'TRM oficial del '+S.rateAt+', de datos.gov.co':'Se actualizará cuando haya internet'}</small><h2>Copia`);
let ready=false;const paint11=draw;draw=()=>{if(!S.v11){if(!S.acc.some(a=>a.id=='neq'))S.acc.splice(2,0,A('neq','Nequi'));bk().every=1;S.v11=true;save()}
paint11();const now=view=='presupuesto'?JSON.stringify(S.cat.map(c=>c[1])):'';if(now&&(view!=lastView||now!=sig))sweep();sig=now;lastView=view;if(!ready){ready=true;rate()}};
