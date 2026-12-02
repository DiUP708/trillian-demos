'use strict';
const byId=id=>document.getElementById(id);
const form=byId('form'), rows=[];
const checks=()=>[...form.querySelectorAll('input:checked')].map(c=>c.value);
function preview(){
 const l=Number(byId('length').value)||1,w=Number(byId('width').value)||1;
 const scale=Math.min(175/l,100/w),el=byId('sample');
 el.style.width=l*scale+'px';el.style.height=w*scale+'px';
 el.style.background={'Natural oak':'#c59f77','Chalk white':'#faf5e8','Charcoal':'#515451'}[byId('finish').value];
 const edges=checks();
 ['L1','W2','L2','W1'].forEach((edge,i)=>el.style['border'+['Top','Right','Bottom','Left'][i]]=edges.includes(edge)?'4px solid #b74925':'1px solid #766e62');
}
function render(){
 const list=byId('list');list.replaceChildren();
 let pieces=0,area=0;
 for(const row of rows){
  pieces+=row.qty;area+=row.qty*row.l*row.w;
  const item=document.createElement('div'),detail=document.createElement('div'),meta=document.createElement('small'),remove=document.createElement('button');
  item.className='part';detail.textContent=row.ref+' · '+row.finish;
  meta.textContent=row.qty+' × '+row.l+' × '+row.w+' mm · Edges: '+(row.edges.join(', ')||'none');
  remove.textContent='Remove';remove.setAttribute('aria-label','Remove '+row.ref);
  remove.onclick=()=>{rows.splice(rows.indexOf(row),1);render()};
  detail.append(meta);item.append(detail,remove);list.append(item);
 }
 byId('total').textContent=pieces?pieces+' panel'+(pieces===1?'':'s')+' · '+(area/1000000).toFixed(2)+' m² finished area':'No panels added yet.';
 byId('download').disabled=!pieces;
}
form.oninput=()=>{byId('ref').setCustomValidity('');preview()};
form.onsubmit=e=>{
 e.preventDefault();const ref=byId('ref').value.trim();
 if(!ref){byId('ref').setCustomValidity('Enter a panel reference.');byId('ref').reportValidity();return}
 rows.push({ref,finish:byId('finish').value,l:+byId('length').value,w:+byId('width').value,qty:+byId('qty').value,edges:checks()});
 render();byId('ref').value='';byId('ref').focus();
};
function cell(value){
 let s=String(value);
 if(/^\s*[=+@-]/.test(s))s="'"+s;
 return '"'+s.replaceAll('"','""')+'"';
}
byId('download').onclick=()=>{
 const table=[['Panel','Finish','Finished length mm','Finished width mm','Quantity','L1 top','L2 bottom','W1 left','W2 right']];
 for(const r of rows)table.push([r.ref,r.finish,r.l,r.w,r.qty,...['L1','L2','W1','W2'].map(e=>r.edges.includes(e)?'Yes':'No')]);
 const url=URL.createObjectURL(new Blob(['\ufeff'+table.map(line=>line.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='finished-panel-schedule.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
};
preview();render();
