const $=s=>document.querySelector(s)
const menu=$('.menu'),nav=$('nav')
function toggle(on){
 menu.setAttribute('aria-expanded',String(on))
 nav.classList.toggle('open',on)
 if(on)nav.querySelector('a').focus()
}
menu.onclick=e=>{e.preventDefault();toggle(!nav.classList.contains('open'))}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&nav.classList.contains('open')){toggle(false);menu.focus()}
})
$('header').onfocusout=e=>{if(e.relatedTarget&&!$('header').contains(e.relatedTarget))toggle(false)}
document.addEventListener('click',e=>{if(!e.target.closest('.menu'))toggle(false)})
document.documentElement.classList.add('interactive')
const search=$('.finder input')
const panels=[...document.querySelectorAll('#rows details')]
const normalize=value=>value.toLowerCase().replaceAll('ё','е').replace(/[^а-яa-z0-9]/g,'')
function filterPrices(){
 const query=normalize(search.value)
 let any=false
 for(const block of panels){
  const matches=normalize(block.querySelector('summary').textContent).includes(query)
  let found=false
  for(const row of block.querySelectorAll('.row')){
   row.hidden=!matches&&!normalize(row.querySelector('span').textContent).includes(query)
   if(!row.hidden)found=true
  }
  block.hidden=!found
  if(found)any=true
  block.open=query?found:(location.hash.match(/^#price[0-4]$/)?'#'+block.id===location.hash:block===panels[0])
 }
 $('#nothing').hidden=any
}
function route(){
 if(search){
  search.value=''
  filterPrices()
  const dest=panels.find(p=>'#'+p.id===location.hash)
  if(dest)requestAnimationFrame(()=>dest.scrollIntoView())
 }
}
if(search)search.addEventListener('input',filterPrices)
window.addEventListener('hashchange',route)
route()
const schedule=$('.schedule')
if(schedule){
 const service=$('#service'),day=$('#day'),dates=$('.dates'),err=$('.err')
 const times=[...document.querySelectorAll('.hours input')]
 const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow'}).format(new Date())
 const iso=d=>d.toISOString().slice(0,10)
 const format=(s,opts)=>new Date(s+'T12:00:00Z').toLocaleDateString('ru-RU',{...opts,timeZone:'UTC'})
 const add=(s,n)=>iso(new Date(Date.parse(s+'T12:00:00Z')+n*86400000))
 const past=(d,t)=>Date.parse(d+'T'+t+':00+03:00')<=Date.now()
 const first=()=>past(today(),times.at(-1).value)?add(today(),1):today()
 function refresh(){
  err.textContent=''
  const option=service.selectedOptions[0]
  $('#quote').textContent=option.dataset.price?'По прайсу · '+option.dataset.price:''
  $('#pick').textContent=option.textContent
  for(const t of times){
   t.disabled=!day.value||past(day.value,t.value)
   if(t.disabled)t.checked=false
  }
  const time=times.find(t=>t.checked)
  $('#stamp').textContent=day.value?format(day.value,{day:'numeric',month:'long',year:'numeric'})+(time?' · '+time.value:''):'Выберите дату'
  for(const b of dates.children)b.setAttribute('aria-pressed',String(day.value===b.dataset.day))
 }
 function draw(){
  day.min=first()
  const start=day.value>=day.min&&day.value>add(day.min,6)?day.value:day.min
  dates.replaceChildren()
  for(let n=0;n<7;n++){
   const d=add(start,n),btn=document.createElement('button')
   btn.type='button'
   btn.dataset.day=d
   btn.setAttribute('aria-label',format(d,{dateStyle:'full'}))
   btn.innerHTML=format(d,{weekday:'short'})+'<strong>'+Number(d.slice(-2))+'</strong>'
   btn.onclick=()=>{day.value=d;refresh()}
   dates.append(btn)
  }
  refresh()
 }
 function edit(){
  schedule.classList.remove('reviewing')
  draw()
 }
 function enter(){
  const match=location.hash.match(/^#choose-([0-4])$/)
  if(match||location.hash==='#booking'||!day.value){
   service.value=match?'group'+match[1]:''
   day.value=first()
   times.forEach(t=>t.checked=false)
   edit()
   if(match)$('#booking').scrollIntoView()
  }
 }
 day.onchange=draw
 service.onchange=refresh
 times.forEach(t=>t.onchange=refresh)
 $('.review').onclick=()=>{
  refresh()
  if(!day.value||day.value<first()){err.textContent='Выберите дату, на которую ещё можно запланировать визит.';day.focus();return}
  if(!times.some(t=>t.checked)){err.textContent='Выберите желаемое время.';times.find(t=>!t.disabled)?.focus();return}
  schedule.classList.add('reviewing')
  $('.ticket h3').focus()
  $('#booking').scrollIntoView()
 }
 $('.change').onclick=()=>{edit();service.focus()}
 window.addEventListener('hashchange',enter)
 enter()
}
