const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s))
const frame=$('iframe')
const detail=$('#detail')
function inspect(i){
 const {name,items}=kit[i]
 detail.querySelector('img').src=$('[data-shot="'+i+'"]').src
 $('#pouchTitle').textContent=name
 detail.querySelector('ul').innerHTML=items.map(x=>'<li>'+x+'</li>').join('')
 if(document.fullscreenElement)document.exitFullscreen()
 detail.showModal();detail.scrollTop=0
}
$('#open').onclick=()=>{frame.contentWindow.postMessage({mode:1},location.origin);frame.scrollIntoView({block:'center'})}
kit.forEach(({name},i)=>{
 let b=document.createElement('button')
 b.innerHTML='<img width="512" height="512" style="height:auto" alt="" data-shot="'+i+'"><strong>'+name+'</strong><span>+</span>'
 b.onclick=()=>inspect(i)
 $('#gear').append(b)
})
addEventListener('message',e=>{
 if(e.source!==frame.contentWindow||e.origin!==location.origin)return
 let {detail:i,shot,src}=e.data
 if(Number.isInteger(i)&&kit[i])inspect(i)
 if(Number.isInteger(shot)&&src?.startsWith('data:image/png')){
 $('[data-shot="'+shot+'"]').src=src
 if(detail.open&&kit[shot]?.name===$('#pouchTitle').textContent)detail.querySelector('img').src=src
 }
})
$('#expand').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('.stage').requestFullscreen()
if(!document.fullscreenEnabled)$('#expand').hidden=true
$('#menu').onclick=()=>$('#links').showModal()
all('dialog a,.close').forEach(b=>b.onclick=()=>b.closest('dialog').close())
all('dialog').forEach(d=>d.onclick=e=>{if(e.target===d&&(e.clientX<d.offsetLeft||e.clientX>d.offsetLeft+d.offsetWidth))d.close()})
all('.shop').forEach(b=>b.onclick=()=>{$('#bag').close();detail.close();$('#choose').scrollIntoView()})
let qty=0
try{qty=Number(localStorage.MackPackEveryday)||0}catch{}
function update(){
 try{localStorage.MackPackEveryday=qty}catch{}
 $('#cart span').hidden=!qty;$('#cart span').textContent=qty
 $('#lines').innerHTML=qty?'<div class=line><strong>Everyday Kit</strong><button aria-label="Decrease quantity">−</button>'+qty+'<button aria-label="Increase quantity">+</button>$79.99 ea.</div><h3>Subtotal &nbsp; $'+(qty*79.99).toFixed(2)+'</h3><p>Preview only. Orders aren’t open yet.</p>':'<p>Your bag is empty.</p>'
 all('.line button').forEach((b,j)=>b.onclick=()=>{qty+=j?1:-1;update()})
}
$('#add').onclick=()=>{qty++;update();$('#bag').showModal()}
$('#cart').onclick=()=>$('#bag').showModal()
update()
