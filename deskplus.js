
const fieldsProfile={goal:'Цели',experience:'Опыт торговли',robots:'Опыт с роботами',budget:'Бюджет со слов клиента',device:'Устройство',demo:'Демосчёт',vps:'VPS',contact:'Контакт для связи',account:'ID кабинета',registration:'Регистрация со слов клиента',deposit:'Депозит со слов клиента'}
const onlyView=()=>d.level==='viewer'
const isDemoPage=()=>typeof sample!=='undefined'
const memoryKey=k=>'contact:'+JSON.stringify([d.name,currentProject,k])
function remember(){
 if(!d?.name)return
 try{sessionStorage.setItem(memoryKey('inbox'),JSON.stringify({inbox,group,botScope,crmCollapsed}))}catch{}
}
function recall(){
 if(!d.name)return
 try{
  const prefs=JSON.parse(sessionStorage.getItem(memoryKey('inbox'))||'{}')
  inbox=prefs.inbox||{};group=prefs.group||'all';botScope=prefs.botScope||'';crmCollapsed=!!prefs.crmCollapsed
 }catch{}
}
function dossier(c,can){
 const info=c.info||{},draft=c.suggestions||{}
 const edit=can&&!onlyView()
 return `<details class="dossier"><summary>Анкета · ${Object.keys(info).length} из ${Object.keys(fieldsProfile).length}</summary>
 <small>Заметки сотрудника и слова клиента. Не подтверждают операции у брокера.</small>
 ${edit?`<form data-op="dossier">${Object.entries(fieldsProfile).map(([k,label])=>field(k,label,info[k]||'')).join('')}
 <button class="primary">Сохранить анкету</button></form>`:Object.entries(fieldsProfile).map(([k,label])=>`<div class="fact"><span>${label}</span><b>${esc(info[k]||'—')}</b></div>`).join('')}</details>
 ${Object.keys(draft).length?`<details class="suggestions"><summary>Проверить цитаты · ${Object.keys(draft).length}</summary><small>${isDemoPage()?'Учебный пример':'Черновик ИИ'} · сверить с перепиской</small>
 ${Object.entries(draft).map(([k,v])=>`<p>${esc(fieldsProfile[k])} — ${esc(v)} ${edit?`<button data-quote="${esc(k)}">В анкету</button>`:''}</p>`).join('')}${edit?btn('dismiss','Убрать черновик'):''}</details>`:''}
 ${c.profileState==='error'&&edit&&d.level!=='sales'?btn('profile_retry','Повторить анализ'):''}
 ${c.blocked?`<small>Блокировка CRM · ${esc(c.blocked)}</small>`:''}
 ${edit?btn(c.blocked?'unblock':'block',c.blocked?'Снять блокировку CRM':'В чёрный список','quiet'):''}`
}
function transferPanel(){
 const offers=d.offers||[]
 const active=offers.filter(o=>o.target===d.name||o.actor===d.name)
 return active.length?`<div class="handoffs">${active.map(o=>{
 const incoming=o.target===d.name
 const action=(key,label)=>`<button data-decision="${key}" data-ref="${esc(o.ref)}">${label}</button>`
 return `<div>Чат #${o.client} · ${esc(o.actor)} → ${esc(o.target)}<br>${incoming?action('accept','Принять')+action('reject','Отклонить'):action('cancel','Отменить передачу')}${!incoming&&isDemoPage()?action('accept','Демо · принять за получателя'):''}</div>`
 }).join('')}</div>`:''
}
function scopeForm(t){
 if(t.role==='admin'||d.level!=='admin')return ''
 return `<details class="scope-settings"><summary>Доступ к ботам · ${t.ids?.length??'все'}</summary>
 <form data-op="scope"><input type="hidden" name="employee" value="${esc(t.name)}">
 <label><input type="checkbox" name="allBots" ${t.ids==null?'checked':''}> Все, включая будущих</label>
 ${d.bots.map(b=>`<label><input type="checkbox" name="allowedBot" value="${b.id}" ${t.ids?.includes(b.id)?'checked':''}> ${esc(b.label)}</label>`).join('')}
 <small>Если убрать доступ, диалоги этого бота станут свободными. Без отметок доступ закрыт.</small>
 <button>Сохранить доступ</button></form></details>`
}
function mediaMarkup(e){
 if(!e.attachment)return ''
 const media=e.attachment
 if(isDemoPage())return `<button type="button" data-preview="demo">Учебное фото</button>`
 const path=scopedUrl('/customer-file/'+e.client+'/'+e.seq)
 return media.kind==='photo'?`<button type="button" data-preview="${esc(path)}">Открыть фото</button>`:`<a download href="${esc(path)}">Скачать · ${esc(media.filename)} (BIN)</a>`
}
function avatarAction(c){
 if(d.bots.find(b=>b.id===c.bot_id)?.kind!=='telegram')return ''
 return `<button type="button" data-preview="${esc(scopedUrl('/customer-file/'+c.id+'/0'))}">Фото</button>`
}
function showPhoto(path){
 const box=document.createElement('dialog')
 box.className='photo-preview'
 box.innerHTML='<form method="dialog"><button>Закрыть</button></form><p>Загрузка…</p>'
 document.body.append(box)
 box.addEventListener('close',()=>box.remove())
 const img=new Image()
 img.alt='Фото'
 img.onload=()=>box.querySelector('p').replaceWith(img)
 img.onerror=()=>box.querySelector('p').textContent='Фото недоступно. Проверьте права или подключение бота.'
 img.src=path==='demo'?'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="520" height="320"><rect width="100%" height="100%" fill="#103b40"/><circle cx="260" cy="120" r="52" fill="#61cfa7"/><text x="260" y="235" text-anchor="middle" fill="white" font-size="24">Демо · вложение</text></svg>'):path
 box.showModal()
}
function canNotify(){return 'Notification' in window&&Notification.permission==='granted'&&localStorage.getItem(memoryKey('notify'))==='yes'}
function updateBadge(){
 if(!d?.name)return
 const n=d.clients.reduce((s,c)=>s+unread(c),0)
 const t=(d.offers||[]).filter(o=>o.target===d.name).length
 document.title=((n+t)?'('+ (n+t)+') ':'')+'Контакт · CRM'
 const el=$('#badgeCount')
 if(el)el.textContent=`Непрочитанные · ${n}  /  Передачи · ${t}`
}
document.addEventListener('change',e=>{
 const k=e.target.name
 if(k==='allowedBot')e.target.form.elements.allBots.checked=false
 if(k==='allBots'&&e.target.checked)e.target.form.querySelectorAll('[name=allowedBot]').forEach(x=>x.checked=false)
 if(k==='botScope')remember()
 if(e.target.id==='utmSize'){
  document.documentElement.style.setProperty('--utm-width',e.target.value+'px')
  localStorage.setItem('contact:utmWidth',e.target.value)
 }
})
document.addEventListener('click',async e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.dataset.quote){
  const k=b.dataset.quote,c=d.clients.find(x=>x.id===id)
  const el=$('.dossier form').elements[k]
  if(el.value&&!confirm('Заменить текущее поле цитатой?'))return
  el.value=c.suggestions[k];$('.dossier').open=true;el.focus()
 }
 if(b.dataset.decision)handle('resolve',{ref:b.dataset.ref,decision:b.dataset.decision})
 if(b.dataset.preview)showPhoto(b.dataset.preview)
 if(b.id==='notifyToggle'){
  if(!('Notification' in window)){fail(Error('Системные уведомления здесь недоступны'));return}
  const enabled=canNotify()
  if(!enabled&&await Notification.requestPermission()!=='granted'){fail(Error('Браузер не разрешил уведомления'));return}
  localStorage.setItem(memoryKey('notify'),enabled?'no':'yes')
  b.textContent=enabled?'Включить уведомления':'Отключить уведомления'
 }
})
function ordered(ev,a,b){
 const first=k=>ev.filter(e=>e.kind===k).sort((x,y)=>Date.parse(x.day)-Date.parse(y.day)||x.seq-y.seq)[0]
 const x=first(a),y=first(b)
 return !!(x&&y&&(Date.parse(x.day)<Date.parse(y.day)||(Date.parse(x.day)===Date.parse(y.day)&&x.seq<y.seq)))
}
function restoreDrafts(){
 const inputs=[...document.querySelectorAll('.desk input:not([type=hidden]),.desk textarea')].filter(el=>el.value!==el.defaultValue)
 const saves=inputs.map(el=>[el.id?'#'+el.id:el.form?.dataset.op?'[data-op="'+el.form.dataset.op+'"] [name="'+el.name+'"]':null,el.value,el.defaultValue,el===document.activeElement,el.selectionStart])
 const panels=['.log','.sidebar','.list','.profile','.conversation'].map(s=>[s,$(s)?.scrollTop])
 const log=$('.log'),bottom=!log||log.scrollHeight-log.scrollTop-log.clientHeight<45
 const open=[...document.querySelectorAll('.desk details')].map(x=>x.open)
 return ()=>{
  document.querySelectorAll('.desk details').forEach((el,i)=>{if(open[i])el.open=true})
  for(const [key,value,initial,focus,pos] of saves){
   const el=key&&$(key)
   if(!el||el.defaultValue!==initial)continue
   el.value=value
   if(focus){el.focus({preventScroll:true});if(pos!=null)el.setSelectionRange(pos,pos)}
  }
  for(const [s,y] of panels)if($(s)&&y!=null)$(s).scrollTop=s==='.log'&&bottom?$(s).scrollHeight:y
 }
}
let inboxLoading=false
async function syncInbox(){
 if(busy||inboxLoading||!d?.name)return
 const old=d,chat=id,page=tab
 inboxLoading=true
 try{
  const next=await api('/state')
  if(d!==old||busy||id!==chat||page!==tab)return
  if(next.name&&next.name!==old.name){location.reload();return}
  if(!next.name||next.level!==d.level||next.restricted!==d.restricted){await refresh();return}
  const incoming=next.events.filter(e=>e.seq>(old.events.at(-1)?.seq||0)&&['in','transfer','start'].includes(e.kind))
  const offers=next.offers.filter(o=>o.target===next.name&&!old.offers.some(x=>x.ref===o.ref))
  if((incoming.length||offers.length)&&canNotify()&&document.hidden){
   try{new Notification('Контакт · CRM',{body:offers.length?'Новый запрос на передачу':'Есть новые сообщения',tag:memoryKey('alerts')})}catch{}
  }
  if(tab!==0){
   if(next.restricted&&JSON.stringify(next.bots)!==JSON.stringify(old.bots)){await refresh();return}
   if(incoming.length||offers.length)$('#notice').innerHTML=btn('tab0','Открыть новые события','selected')
   d.events=next.events;d.clients=next.clients;d.offers=next.offers
   updateBadge()
   return
  }
  const changed=['clients','events','offers','team','bots'].some(k=>JSON.stringify(next[k])!==JSON.stringify(old[k]))
  if(changed){
   const restore=restoreDrafts()
   d=next;render()
   if(chat===id)restore()
   if(incoming.length||offers.length)$('#notice').innerHTML=btn('update','Обновлено · '+(incoming.length+offers.length),'selected')
  }
  const current=d.clients.find(c=>c.id===id)
  const pane=$('.log')
  if(current&&unread(current)&&!document.hidden&&document.hasFocus()&&pane&&pane.getBoundingClientRect().top<innerHeight&&pane.getBoundingClientRect().bottom>0&&pane.scrollHeight-pane.scrollTop-pane.clientHeight<45){
   await markRead()
   if(d===next||d===old){list();updateBadge()}
  }
 }catch(err){
  if(old===d&&err.message==='Войдите заново')await refresh()
  else if(old===d&&$('#notice'))$('#notice').textContent='Обновление недоступно · повтор через 4 с'
 }finally{inboxLoading=false}
}
function startNotifications(){
 clearInterval(noticeTimer)
 if(d.name&&!isDemoPage())noticeTimer=setInterval(syncInbox,4000)
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!isDemoPage())syncInbox()})
let reportUpdated=0
async function tickReport(){
 if(busy||!d?.name||document.hidden||![1,7].includes(tab)||Date.now()-reportUpdated<3600000)return
 if(document.querySelector('.dashboard input:focus,.partner input:focus,[data-op=settings]:focus-within,[data-op=createProject]:focus-within'))return
 const before=d,page=tab
 try{
  const next=await api('/state')
  const rows=page===7?await api('/projects/report',reportFilters):null
  if(busy||d!==before||tab!==page||!next.name)return
  if(rows){
   portfolio=rows
   const keys=new Set(dashboardRows().map(r=>r.key))
   checks=new Set([...checks].filter(x=>keys.has(x)))
   if(!checks.size)isolated=false
   redrawReport()
   const temp=document.createElement('div')
   temp.innerHTML=projectView()
   $('.finance').replaceWith(temp.querySelector('.finance'))
  }else{
   d=next
   if(!$('#period')?.matches(':focus-within'))render()
  }
  reportUpdated=Date.now()
 }catch(err){fail(err)}
}
setInterval(tickReport,60000)
document.documentElement.style.setProperty('--utm-width',Number(localStorage.getItem('contact:utmWidth')||300)+'px')
