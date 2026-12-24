let botScope='',botResult=''
function botName(id){return d.bots.find(b=>b.id===id)?.label||'Бот #'+id}
function botOptions(demoOnly=false){return d.bots.filter(b=>!demoOnly||b.kind==='demo').map(b=>[b.id,b.label])}
function scoped(c){return !botScope||String(c.bot_id)===botScope}
function botPanel(){
 return `<div class="bots-panel"><div class="line"><h1>Telegram-боты</h1>${badge(d.pilot?'Тест · Telegram подключён':'Исходящие отключены')}</div>
 <p>Один клиент может иметь отдельный диалог с каждым ботом. Токены и секреты в CRM не вводятся.</p>
 <div class="pair">${d.bots.map(b=>`<article><h2>${esc(b.label)} · #${b.id}</h2><p>${b.kind==='demo'?'Демобот':b.polling?esc(b.polling):b.configured?'Секрет настроен · приём требует проверки':'Нет уникального секрета'} · Чаты в CRM — ${d.clients.filter(c=>c.bot_id===b.id).length}</p>
 <small>Последнее событие · ${b.last_seen?b.last_seen+' UTC':'нет данных'}</small>
 ${b.kind==='telegram'?'<p>Путь приёма <code>/telegram/'+b.id+'</code></p>':''}
 <form class="line" data-op="bot_mode"><input type="hidden" name="bid" value="${b.id}">
 <label>Приём ${choice('active',[[1,'Включён'],[0,'Пауза']],b.active)}</label>
 <label>Новые чаты ${choice('initial',[['human','Оператор'],['auto','Авто · демо']],b.initial)}</label>
 <button>Сохранить</button></form></article>`).join('')}</div>
 </div>`
}
document.addEventListener('change',e=>{
 if(e.target.name==='kind'&&e.target.form?.id==='period'){
  const el=e.target.form.elements.bot
  el.replaceChildren(new Option('Все боты',''),...d.bots.filter(b=>b.kind===e.target.value).map(b=>new Option(b.label,b.label)))
 }
 if(e.target.name==='botScope'){
  botScope=e.target.value
  query='';inbox={};group='all'
  id=d.clients.find(scoped)?.id||0
  render()
 }
})
