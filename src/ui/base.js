const paths = {
  library:'M3 4h7v7H3z M14 4h7v7h-7z M3 15h7v6H3z M14 15h7v6h-7z',
  dumbbell:'M3 8v8m3-11v14m12-14v14m3-11v8M6 12h12M1 12h2m18 0h2',
  body:'M9.5 4a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M5 13l1-4 4-1h4l4 1 1 4m-11-2 1.2 4-.5 6m7.3-10-1.2 4 .5 6M12 16v5',
  bookmark:'M6 3h12a1 1 0 0 1 1 1v17l-7-4.7L5 21V4a1 1 0 0 1 1-1Z',
  search:'M18.2 10.3a7.6 7.6 0 1 1-15.2 0a7.6 7.6 0 1 1 15.2 0ZM16 16l5.6 5.6',
  info:'M21.5 12a9.5 9.5 0 1 1-19 0a9.5 9.5 0 1 1 19 0M12 11v5.5M12 7.4v.15',
  share:'M12 15V2.8M7.6 7.3 12 2.8l4.4 4.5M5.5 10H4v10.5h16V10h-1.5',
  image:'M3 4h18v16H3zM3 17l5-6 3.5 4 2.5-2 7 7M17.6 8.8a1.5 1.5 0 1 1-3 0a1.5 1.5 0 0 1 3 0',
  link:'M10 13.8a4.6 4.6 0 0 0 6.6 0l3-3a4.6 4.6 0 0 0-6.6-6.6l-1.8 1.9M14 10.2a4.6 4.6 0 0 0-6.6 0l-3 3a4.6 4.6 0 0 0 6.6 6.6l1.8-1.9',
  compare:'M9 5H3v14h6M15 5h6v14h-6M12 3v18',
  swap:'M3 7h17l-4-4M21 17H4l4 4',
  prev:'m14.5 5-7 7 7 7',next:'m9.5 5 7 7-7 7',down:'m5 9 7 7 7-7',close:'M6 6l12 12M18 6 6 18',
  plus:'M5 12h14M12 5v14',minus:'M5 12h14',check:'m4 12 5 5L20 6',
  play:'M7 4v16l13-8Z',pause:'M6 5h4v14H6zM14 5h4v14h-4z',
  label:'M3 3h9l9.5 9.5-9 9L3 12ZM8.4 7.2a1.2 1.2 0 1 1-2.4 0a1.2 1.2 0 0 1 2.4 0',
  layers:'m2 7 10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
  eye:'M1.5 12c5.5-10 15.5-10 21 0-5.5 10-15.5 10-21 0ZM15.2 12a3.2 3.2 0 1 1-6.4 0a3.2 3.2 0 0 1 6.4 0',
  frame:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6M15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0',
  reset:'M3 4v6h6M3.6 9a9 9 0 1 1 .7 7',
  expand:'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
  shrink:'M10 4v6H4m16 0h-6V4M4 14h6v6m4 0v-6h6',
  rotate:'M5 17c-5-2-5-7 0-9 4-2 10-2 14 0s5 6 0 9M7 13l-1 5-5-1M12 3v2m0 5v11',
  motion:'m5 18 9-14M5 18h16M10 10a8 8 0 0 1 6 8',
  out:'M6 18 19 5M8 5h11v11',
  book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
  arrow:'M4 12h16m-6-6 6 6-6 6',
  back:'M20 12H4m6-6-6 6 6 6',
  filter:'M3 7h5m4 0h9M10 5a2 2 0 1 0 0 4 2 2 0 1 0 0-4M3 17h10m4 0h4m-6-2a2 2 0 1 0 0 4 2 2 0 1 0 0-4',
  pin:'m8 3 8 .1-1 7 4 4H5l4-4-1-7m4 12v6',
  download:'M12 2v13m5-5-5 5-5-5M4 16v5h16v-5',
}
export function icon(key,w=18) {
  const fill=['pause','play'].includes(key)
  return '<svg aria-hidden="true" width="'+w+'" height="'+w+'" viewBox="0 0 24 24" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(fill?1:1.8)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[key]+'"/></svg>'
}
export const $=id=>document.getElementById(id)
export const icons=(root=document)=>root.querySelectorAll('[data-ico]').forEach(el=>{
  el.innerHTML=icon(el.dataset.ico,el.dataset.size||18)
})
export function escape(s){
  return String(s).replace(/[&<>"']/g,x=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[x]))
}
export function text(el,value) {
  if(el.textContent!==value)el.textContent=value
}
export function pressed(el,on){
  const state=String(!!on)
  if(el.getAttribute('aria-pressed')!==state)el.setAttribute('aria-pressed',state)
}
export function storeItem(key,data) {
  try{localStorage.setItem('rep.v1.'+key,JSON.stringify(data));return true}catch{return false}
}
export function readItem(key,defaultValue) {
  try{return JSON.parse(localStorage.getItem('rep.v1.'+key))??defaultValue}catch{return defaultValue}
}
let timer
export function tell(message) {
  text($('toast'),message)
  $('toast').hidden=false
  clearTimeout(timer)
  timer=setTimeout(()=>$('toast').hidden=true,2900)
}

