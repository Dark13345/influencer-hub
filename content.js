let section='inbox'
const mediaNames={photo:'Фото',video:'Видео',voice:'Голосовое',unsupported:'Неподдерживаемое вложение'}
const modesText={manual:'С проверкой',auto:'Авто · демо',off:'Выключен'}
function choice(name,pairs,selected){
 return '<select name="'+name+'">'+pairs.map(([v,t])=>'<option value="'+esc(v)+'" '+(String(v)===String(selected)?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select>'
}
function preview(){return ""}
function card(p,i){
 const title={review:'Нужна проверка',ready:'Черновик готов',done:'Записано в тестовый канал',deleted:'Удалён у источника'}[p.state]
 const media=p.media?choice('asset',[['','Выберите замену'],...d.assets.filter(a=>a.kind===p.media).map(a=>[a.id,a.label])],p.asset):''
 const live=p.live!==null
 return `<article><small>Версия ${p.revision} · ${title}</small><h2>${esc(p.origin)} #${p.mid} → ${esc(p.dest)} ${esc(d.destinations[p.dest]||'')}</h2>
 ${p.reason&&p.state!=='done'?'<p class="warn">'+esc(p.reason)+'</p>':''}
 <div class="pair"><div><small>Исходный пост · ${mediaNames[p.media]||'Текст'} ${esc(p.token||'')}</small><div class="original">${esc(p.body)}</div></div>
 <div><small>Наша версия</small>${['done','deleted'].includes(p.state)?
 (live?'<div class="original">'+esc(p.live)+'</div>'+preview(p.live_asset):'Копии в канале нет')+
 (live&&p.state==='deleted'?'<form data-op="withdraw" data-index="'+i+'"><button>Снять тестовую копию</button></form>':''):
 `<form data-op="publish" data-index="${i}"><textarea name="body" rows="3">${esc(p.draft)}</textarea>${media}<div class="replacement">${preview(p.asset)}</div>
 <button class="primary" ${p.media?"disabled":""}>Одобрить в симуляторе</button></form>`}
 </div></div>${live&&p.state==='review'?'<details><summary>Предыдущая копия в канале</summary>'+esc(p.live)+preview(p.live_asset)+'</details>':''}</article><br>`
}
function posts(){
 const sections={inbox:'Посты',history:'История'}
 const views={inbox:()=>d.posts.map(card).join(''),
 history:()=>'<article><h2>Последние 100 действий</h2>'+d.history.map(r=>'<p><small>'+r.stamp+' UTC · '+esc(r.actor)+'</small>'+esc(r.note)+'</p>').join('')+'</article>'}
 return '<h1>Публикации</h1><div class="tools">'+Object.entries(sections).map(([v,t])=>btn('section-'+v,t,section===v?'selected':'')).join('')+'</div>'+views[section]()
}
document.addEventListener('change',e=>{
 if(e.target.name==='asset')e.target.form.querySelector('.replacement').innerHTML=preview(e.target.value)
})
