let exact=false;
addEventListener('input',e=>{const r=e.target;if(r.type=='range'&&!exact)r.value=Math.round(r.value/5)*5},true);
function steppers(){$('#m').querySelectorAll('input[type=range]').forEach((r,i)=>{const box=document.createElement('div');box.className='step';box.innerHTML=`<button type="button" aria-label="Restar 1%">−</button><input type="number" min="0" max="100" aria-label="Porcentaje exacto" value="${S.cat[i][1]}">%<button type="button" aria-label="Sumar 1%">+</button>`;r.after(box);
const [less,more]=box.querySelectorAll('button'),n=box.querySelector('input');
const set=v=>{const max=Math.max(0,100-S.cat.reduce((s,c,j)=>s+(j==i?0:c[1]),0)),want=Math.max(0,Math.round(v)||0);if(want>max)toast('Ya repartiste el 100%. Baja otra categoría primero.');exact=true;r.value=Math.min(want,max);r.dispatchEvent(new Event('input',{bubbles:true}));exact=false;n.value=S.cat[i][1];r.onchange?.()};
less.onclick=()=>set(S.cat[i][1]-1);more.onclick=()=>set(S.cat[i][1]+1);n.onchange=()=>set(+n.value);r.addEventListener('input',()=>n.value=r.value)})}
const paint12=draw;draw=()=>{paint12();if(view=='presupuesto')steppers()};
function oweBox(m){const field=D.querySelector('[name=op]');if(!field)return;const holder=field.closest('[data-k]'),who0=m?.owe?.p||'',P=people();
holder.innerHTML=`<label class="switch">Me lo deben<input type="checkbox" name="ow" ${who0?'checked':''}></label><div class="owebox" ${who0?'':'hidden'}><label>¿Quién te lo debe?</label><div class="chips">${P.map((p,i)=>pick('ps',p,p,p==who0,'',COL[i%8])).join('')}</div><input name="op" autocomplete="off" aria-label="Otra persona" placeholder="${P.length?'O escribe otra persona':'Escribe el nombre'}"><label>¿Cuánto te deben? Vacío si es todo<input name="oa" inputmode="decimal" value="${m?.owe&&m.owe.amt<m.amt?nice(String(m.owe.amt)):''}"></label></div>`;
const sw=holder.querySelector('[name=ow]'),box=holder.querySelector('.owebox');sw.onchange=()=>box.hidden=!sw.checked;
holder.addEventListener('change',e=>{if(e.target.name=='ps')holder.querySelector('[name=op]').value=''});
holder.querySelector('[name=op]').oninput=e=>{if(e.target.value)holder.querySelectorAll('[name=ps]').forEach(x=>x.checked=false)}}
D.addEventListener('submit',e=>{const f=e.target,sw=f.querySelector('[name=ow]');if(!sw||f.querySelector('[name=t]:checked')?.value!='gasto')return;const op=f.querySelector('[name=op]');
if(!sw.checked){op.value='';f.querySelector('[name=oa]').value='';return}
const p=op.value.trim()||f.querySelector('[name=ps]:checked')?.value;if(!p){e.preventDefault();e.stopPropagation();return toast('Elige quién te lo debe.')}op.value=p;if(!S.people.includes(p))S.people.push(p)},true);
const form12=form;form=m=>{form12(m);oweBox(m)};
