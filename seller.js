const scriptNames={hello:'Знакомство',offer:'Что предлагаем',signup:'Регистрация',registered:'После регистрации',first:'Первое пополнение',after:'После FTD',repeat:'Повторное пополнение',doubt:'Сомнения',budget:'Нет свободных средств'}
const phases={new:'До регистрации',reg:'Регистрация',ftd:'После FTD',repeat:'После повтора'}
let trial=[],sellerDirty=false
function faqRow(item={}){
 return `<div class="question box"><div class="line">${choice('scope',Object.entries({any:'Все этапы',...phases}),item.stage||'any')}${btn('seller-remove','Убрать','quiet')}</div>
 <label>Вопрос<input name="question" maxlength="160" placeholder="Например, что такое FTD?" value="${esc(item.question||'')}"></label>
 <label>Ответ<textarea name="answer" rows="2" maxlength="800">${esc(item.answer||'')}</textarea></label></div>`
}
function sellerView(){
 trial=[];sellerDirty=false
 const {version,config,history}=d.seller
 const template=key=>`<label>${scriptNames[key]}<textarea name="${key}" maxlength="800" rows="2">${esc(config.templates[key])}</textarea></label>`
 return `<div class="line"><h1>ИИ-продавец</h1>${badge('Локальные правила · без API')}</div>
 <div class="seller-layout"><article id="seller-form">
 <div class="line"><h2>Редактор · версия ${version}</h2><span id="save-status" role="status">${d.level==='admin'?'Изменения применяются после сохранения':'Проверка черновика без сохранения'}</span></div>
 <div class="line"><label>Приветствие ${choice('style',[['neutral','Нейтральное'],['warm','Дружелюбное'],['brief','Деловое']],config.style)}</label>
 <label><input type="checkbox" name="emoji" ${config.emoji?'checked':''}> Эмодзи в приветствии</label></div>
 <div class="pair">${template('hello')}${template('offer')}</div>
 <details><summary>Регистрация и первое пополнение</summary>${['signup','registered','first'].map(template).join('')}<small>Учебную ссылку можно создать в диалоге.</small></details>
 <details><summary>Сопровождение после FTD</summary>${template('after')}${template('repeat')}</details>
 <details><summary>Сомнения и нехватка средств</summary>${template('doubt')}${template('budget')}</details>
 <details><summary>Передача сотруднику по этапам</summary><p>На отмеченных этапах следующее сообщение клиента переводит диалог к сотруднику. Возврат в авторежим выполняется в чате.</p>
 ${Object.entries(phases).map(([v,t])=>`<label><input type="checkbox" name="manual" value="${v}" ${config.manual?.includes(v)?'checked':''}> ${t}</label>`).join('')}</details>
 <hr><h2>База знаний</h2><p>Ответ выбирается по совпадению вопроса. Правило этапа приоритетнее общего. Для другой формулировки добавьте вопрос.</p>
 <div id="knowledge">${config.faq.map(faqRow).join('')}</div>
 ${btn('seller-add','+ Добавить вопрос')}
 <hr><small>Проверяйте условия вручную. Не вставляйте числа, контакты, ссылки, обещания дохода и подтверждения платежей. Отказ и передача оператору имеют приоритет.</small>
 <div class="line actions">${d.level==='admin'?btn('seller-save','Сохранить для демо','primary'):''}${btn('seller-reset','Сбросить черновик')}</div>
 <details><summary>История сохранений</summary>${history.map(r=>'<p>Версия '+r.version+' · '+esc(r.actor)+' · '+r.stamp+' UTC</p>').join('')||'Используются начальные настройки'}</details>
 </article>
 <article class="play"><h2>Проверка черновика</h2>
 <p>Пробный диалог не попадает в CRM и статистику. Смена этапа начинает новый разговор.</p>
 <div class="line">${choice('phase',Object.entries(phases),'new')}${btn('seller-clear','Новый диалог','quiet')}</div>
 <div class="log" id="trial" aria-live="polite"><small>Введите вопрос или выберите пример ниже.</small></div>
 <div class="groups">${['Привет','Что такое FTD?','Как пополнить?','Я оплатил','Стоп'].map((s,i)=>btn('seller-example'+i,s)).join('')}</div>
 <form data-op="seller-run"><input name="message" placeholder="Сообщение клиента" required maxlength="4000" autocomplete="off"><button class="primary">Проверить ответ</button></form>
 <small>Упрощённые правила демо без подключения к модели.</small></article></div>`
}
function sellerConfig(){
 const value=k=>$('#seller-form [name='+k+']').value
 return {style:value('style'),emoji:$('#seller-form [name=emoji]').checked,
 manual:[...document.querySelectorAll('#seller-form [name=manual]:checked')].map(e=>e.value),
 templates:Object.fromEntries(Object.keys(scriptNames).map(k=>[k,value(k)])),
 faq:[...document.querySelectorAll('.question')].map(row=>({stage:row.querySelector('select').value,question:row.querySelector('input').value,answer:row.querySelector('textarea').value}))}
}
function clearTrial(){
 trial=[]
 $('#trial').innerHTML='<small>Начните новый диалог.</small>'
}
function dirtyDraft(){
 sellerDirty=true
 $('#save-status').textContent='Черновик изменён'
 clearTrial()
}
document.addEventListener('input',e=>{
 if(e.target.closest('#seller-form'))dirtyDraft()
 if(e.target.name==='phase')clearTrial()
})
document.addEventListener('click',e=>{
 if(e.target.dataset.a==='seller-remove'&&!busy){e.target.closest('.question').remove();dirtyDraft()}
},true)
async function sellerAction(op,v){
 if(op==='remove')return
 if(op==='add'){
  $('#knowledge').insertAdjacentHTML('beforeend',faqRow())
  $('#knowledge .question:last-child input').focus()
  dirtyDraft();return
 }
 if(op==='clear'){clearTrial();return}
 if(op==='reset'){await refresh();return}
 const config=sellerConfig()
 if(op==='save'){
  const updated=await api('/seller/save',{config,version:d.seller.version})
  d.seller=updated
  render()
  $('#save-status').textContent='Сохранено до обновления страницы'
  return
 }
 const text=op==='run'?v.message:$('[data-a="seller-'+op+'"]').textContent
 const messages=trial.concat(text)
 const replies=await api('/seller/preview',{config,phase:$('[name=phase]').value,messages})
 if(!$('#trial'))return
 trial=messages
 $('#trial').innerHTML=replies.map((r,i)=>`<div class="msg"><small>Клиент</small>${esc(trial[i])}</div><div class="msg me"><small>${esc(scriptNames[r.topic]||r.reason)}</small>${esc(r.reply|| (r.mode==='stop'?'Автоответы отключены':'Диалог у сотрудника'))}</div>`).join('')
 $('#trial').scrollTop=$('#trial').scrollHeight
 $('[name=message]').value=''
}
