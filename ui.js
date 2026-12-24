const $=s=>document.querySelector(s), esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const modes={auto:'Авто · демо',human:'Оператор',stop:'Отказ'}
const kinds={reg:'Регистрация',ftd:'FTD',repeat:'Повторный депозит',join:'Подписка',click:'Клик',in:'Клиент',out:'Сотрудник',start:'Старт',bot:'Сценарий',system:'Система'}
kinds.transfer='Передача'
kinds.leave='Выход из канала'
kinds.reminder='Напоминание'
let d,id=1,tab=0,query='',filters={},busy=false
const btn=(a,t,cl='')=>`<button class="${cl}" data-a="${a}">${esc(t)}</button>`
const field=(key,label,val='')=>`<label>${label}<input name="${key}" value="${esc(val)}"></label>`
function fail(e){$('#error').hidden=false;$('#error').textContent=e.message}
async function refresh(){
 try{d=await api('/state')}
 catch(e){if(e.message!='Войдите заново')throw e;d={}}
 if(!d.name){document.body.classList.remove('crm-mode');$('#botpick')?.remove();currentProject=0;resetWorkspace()}
 else {if(currentProject!==d.project){currentProject=d.project;recall()}}
 if(d.pilot&&!filters.kind)filters.kind='telegram'
 if(d.pilot&&!reportFilters.kind)reportFilters.kind='telegram'
 if(tab===7&&d.ownerAccess){
  if(reportFilters.since===undefined)Object.assign(reportFilters,periodDates(30))
  portfolio=await api('/projects/report',reportFilters)
  resetReport()
 }
 showSession()
}
function showSession(){
 if(d.pilot)$('header b').textContent='ТЕСТ · Реальный Telegram · Только привязанные чаты'

 $('#account').innerHTML=d.name?esc(d.name)+' · '+roles[d.level]+' '+btn('theme','◐')+' '+btn('logout','Сбросить демо'):''
 $('#scope').innerHTML=d.name?(d.ownerAccess?'<label>Проект '+choice('workspace',d.projects.map(p=>[p.id,p.name]),currentProject).replace('<select ','<select id="workspace" ')+'</label>':esc(d.projects[0].name)):''
 $('#nav').innerHTML=''
 render()
}
function render(){
 if(d.level==='sales'||(onlyView()||d.restricted)&&tab>1)tab=0
 if(botScope&&!d.bots.some(b=>String(b.id)===botScope))botScope=''
 if(!d.clients.some(c=>c.id===id&&scoped(c)))id=d.clients.find(scoped)?.id||0
 $('#nav').innerHTML=['CRM','Аналитика','Публикации','Очередь','Команда','ИИ-продавец','Боты','Дашборд'].slice(0,d.level==='sales'?1:onlyView()||d.restricted?2:d.ownerAccess?8:6).map((t,i)=>btn('tab'+i,t,i===tab?'primary':'')).join('')+'<span id="notice"></span>'
 crmChrome()
 $('#screen').innerHTML=[crm,stats,posts,queueView,staff,sellerView,botPanel,projectView][tab]()
 updateBadge()
 if([1,7].includes(tab))reportUpdated=Date.now()
 if(!tab){list();if($('.log'))$('.log').scrollTop=999999}
}
function crm(){
 const c=d.clients.find(x=>x.id===id),ev=d.events.filter(x=>x.client===id)
 if(!c)return '<div class="desk">'+sidebar()+'<article class="blank">Нет доступных чатов</article></div>'
 const bot=d.bots.find(b=>b.id===c.bot_id),live=d.pilot&&bot.polling,can=!onlyView()&&bot.active&&(d.level!=='sales'||c.owner===d.name)
 return `<div class="desk ${crmCollapsed?'folded':''}">${sidebar()}${chatHeader(c,bot,can)}
 <article class="conversation">
 <div class="log">${timeline(ev)}</div>
 <div class="composer">
  ${can&&!c.blocked&&c.mode==='human'?live?'<form data-op="send_test"><textarea required name="body" placeholder="Ответ в тестовый Telegram"></textarea><button class="primary">Отправить в Telegram</button></form>':'<form data-op="out"><textarea name="body" required placeholder="Ответ сотрудника"></textarea><button class="primary">Записать ответ</button> <button type="button" data-a="link">Ссылка на регистрацию</button></form>':''}
 ${can&&c.mode!=='stop'?btn('stop','Отказ клиента','quiet'):''}
 ${!onlyView()&&!c.blocked&&bot.active&&bot.kind==='demo'&&d.level!=='sales'?`<details id="sim"><summary>Симулятор клиента и событий</summary>
 <form data-op="in"><input name="body" placeholder="Сообщение клиента" required><button>Добавить сообщение</button></form><br>
 <div class="line">${['click','join','reg','ftd','repeat'].map(k=>btn(k,kinds[k])).join('')}</div>
 <input id="amount" placeholder="Сумма следующего депозита в USD"></details>`:''}</div></article>
 ${profile(c,ev,can)}</div>`
}
const states={pending:'Ожидает',retry:'Повтор',review:'Нужна сверка',done:'Записано',cancelled:'Отменено',failed:'Ошибка',closed:'Закрыто'}
const stamp=t=>new Date(t*1000).toISOString().slice(5,19).replace('T',' ')
function queueView(){
 const alerts=d.jobs.filter(j=>['failed','review'].includes(j.state)).length
 return `<article><h1>Очередь напоминаний</h1>
 <p>Локальная симуляция · время UTC · без фактической доставки</p>
 ${alerts?`<p role="status" style="color:#a0390d">Ошибки или неизвестный результат · ${alerts}</p>`:''}
 ${d.jobs.length?d.jobs.map(j=>`<div class="box">
 <div class="line"><b style="font-size:18px">#${j.id} · ${esc(j.name)} · ${esc(botName(d.clients.find(c=>c.id===j.client)?.bot_id))}</b> ${states[j.state]} · Попыток ${j.attempts}
 ${['pending','retry'].includes(j.state)?' · План '+stamp(j.due):''}</div>
 <p>${esc(j.body)}</p><div class="line">${btn('open'+j.client,'Открыть чат')}
 ${['pending','retry','review'].includes(j.state)?btn('close'+j.id,j.state==='review'?'Закрыть без повтора':'Отменить'):''}</div></div>`).join(''):'В демо нет активных напоминаний.'}
 </article><br><article><h2>Журнал · последние 100 записей</h2>
 ${d.journal.map(r=>`<p><small>${stamp(r.stamp)} · Задача #${r.job}</small>${esc(r.note)}</p>`).join('')}</article>`
}
async function handle(op,values={}){
 if(busy)return
 busy=true;$('#error').hidden=true
 const opened=$('#sim')?.open
 const restore=op==='stageChange'
 if(restore)op='card'
 const drafts=restore?['[data-op=card] [name=notes]','[data-op=card] [name=tags]','.composer textarea'].map(key=>[key,$(key)?.value]):[]
 try{
 if(op.startsWith('seller-')){await sellerAction(op.slice(7),values);return}
 if(sellerDirty&&tab===5&&op!=='logout'&&op!=='theme'&&!confirm('Выйти из редактора без сохранения черновика?'))return
 if(op==='logout'){sessionStorage.removeItem(memoryKey('inbox'));location.reload();return}
 if(op.startsWith('workspace-')){await switchWorkspace(Number(op.slice(10)));return}
 if(op==='createProject'){const project=await api('/projects/create',values);await switchWorkspace(project.id);tab=7;await refresh();return}
 if(op==='settings'){await api('/projects/settings',values);await refresh();$('#notice').textContent='Настройки сохранены';return}
 if(op==='portfolio'){
  if(values.since&&values.until&&values.since>values.until)throw Error('Начало периода позже окончания')
  reportFilters={...reportFilters,...values}
  await refresh();return
 }
 if(op==='send_test'&&!confirm('Отправить этот ответ в выбранный тестовый чат Telegram?'))return
 if(op==='profileToggle'){
  crmCollapsed=!crmCollapsed;remember()
  $('.desk').classList.toggle('folded',crmCollapsed)
  $('[data-a=profileToggle]').setAttribute('aria-expanded',!crmCollapsed)
  if(!crmCollapsed&&matchMedia('(max-width:980px)').matches)$('.profile').scrollIntoView()
  return
 }
 if(op==='tagsPanel'){
  $('.find-options').open=true
  $('#inbox-form [name=tag]').focus()
  return
 }
 if(op==='theme'&&!tab){
  sessionStorage.setItem('crmLight',document.body.classList.toggle('crm-light'))
  return
 }
 if(op==='theme'){document.body.classList.toggle('dark');sessionStorage.setItem('dark',document.body.classList.contains('dark'));return}
 if(op==='copy'){await navigator.clipboard.writeText($('.log').innerText);$('#notice').textContent='Диалог скопирован';return}
 if(op==='update'){await refresh();return}
 if(op==='inbox'&&values.since&&values.until&&values.since>values.until)throw Error('Проверьте даты')
 if(op==='clearInbox'){query='';group='all';inbox={};remember();render();return}
 if(op==='inbox'){inbox=values;remember();render();return}
 if(op.startsWith('group-')){group=op.slice(6);remember();render();return}
 if(op.startsWith('chart-')){analyticsAction(op.slice(6));return}
 if(['repeat','ftd'].includes(op))values.amount=$('#amount')?.value
 if(op.startsWith('section-')){section=op.slice(8);render();return}
 if(op.startsWith('tab')){tab=+op.slice(3);await refresh();return}
 if(op.startsWith('open')){tab=0;botScope='';id=+op.slice(4);await refresh();return}
 if(op.startsWith('close')){values.job=+op.slice(5);op='close_job'}
 if(op.startsWith('chat')){id=+op.slice(4);await markRead();await refresh();if(matchMedia('(max-width:980px)').matches)$('.chat-head')?.scrollIntoView();return}
 if(op==='filter'){if(values.since&&values.until&&values.since>values.until)throw Error('Проверьте даты');filters=values;selected.clear();only=false}
 else if(op==='upload')throw Error("Загрузка отключена")
 else if(op==='login')await api('/login',values)
 else {
  const result=await api('/action',{op,id:id||d.clients[0]?.id,uid:crypto.randomUUID(),...values})
  if(op.startsWith('bot_'))botResult=result.status==='duplicate'?'Повтор пропущен':result.client?'Записано в чат #'+result.client:'Настройки сохранены'
 }
 if(op==='schedule')tab=3
 if(op==='simulate')section='inbox'
 if(op==='logout'){tab=0;botScope='';botResult='';query='';inbox={};filters={};selected.clear();only=false;group='all'}
 await refresh()
 for(const [key,value] of drafts)if(value!==undefined&&$(key))$(key).value=value
 if(opened&&$('#sim'))$('#sim').open=true
 }catch(e){fail(e)}finally{busy=false}
}
document.onclick=e=>{const a=e.target.closest('[data-a]');if(a){e.preventDefault();handle(a.dataset.a)}}
document.oninput=e=>{if(e.target.id==='search'){query=e.target.value;list()}}
document.onsubmit=e=>{
 e.preventDefault()
 const f=e.target,v=Object.fromEntries(new FormData(f))
 if(f.dataset.index!==undefined){
  const {origin,mid,dest,revision}=d.posts[f.dataset.index]
  Object.assign(v,{origin,mid,dest,revision})
 }
 if(f.dataset.op==='scope'){
  v.ids=v.allBots?null:new FormData(f).getAll('allowedBot').map(Number)
  if(!confirm('Сохранить доступ? Чаты исключённых ботов станут свободными.'))return
 }
 if(f.dataset.op==='inbox')v.tags=new FormData(f).getAll('tag').filter(Boolean)
 if(f.dataset.op==='assign'&&v.previous&&v.target&&v.previous!==v.target){handle('offer',v);return}
 handle(f.dataset.op,v)
}
document.body.classList.toggle('crm-light',sessionStorage.getItem('crmLight')==='true')
document.body.classList.toggle('dark',sessionStorage.getItem('dark')==='true')
if(location.hash==='#dashboard')tab=7
refresh().catch(fail)
