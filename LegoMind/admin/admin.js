import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { createStudio } from './page-builder.js';

const $ = (id) => document.getElementById(id);
const CONFIG_KEY = 'legomind-cms-config-v1';
const collections = {
  news: { title: 'Uudised', label: 'NEWS', template: { slug: 'uus-uudis', date: new Date().toISOString().slice(0,10), img: '', title: { et: 'Uudise pealkiri', en: 'News headline', ru: 'Заголовок новости' }, body: { et: ['Uudise tekst.'], en: ['News text.'], ru: ['Текст новости.'] } } },
  team: { title: 'Tiim', label: 'TEAM', template: { name: { et: 'Nimi', en: 'Name', ru: 'Имя' }, img: '', roles: { et: ['Roll'], en: ['Role'], ru: ['Роль'] } } },
  competitions: { title: 'Võistlused', label: 'COMPETITIONS', template: { t: { et: 'Võistluse nimi', en: 'Competition name', ru: 'Название соревнования' }, y: '2026', img: '', tag: 'FLL' } },
  awards: { title: 'Auhinnad', label: 'AWARDS', template: { t: { et: 'Auhinna nimi', en: 'Award name', ru: 'Название награды' }, s: { et: 'Tulemus', en: 'Result', ru: 'Результат' }, y: '2026', img: '' } },
  shirts: { title: 'Särgid', label: 'SHIRTS', template: { y: '2026/2027', season: 'Hooaja nimi', imgs: [] } },
  pages: { title: 'Lehed / FLL', label: 'PAGES', template: { slug: 'uus-leht', navTitle: { et: 'Uus leht', en: 'New page', ru: 'Новая страница' }, eyebrow: { et: 'UUS LEHT', en: 'NEW PAGE', ru: 'НОВАЯ СТРАНИЦА' }, title: { et: 'Lehe pealkiri', en: 'Page title', ru: 'Заголовок страницы' }, lead: { et: 'Lühike sissejuhatus.', en: 'A short introduction.', ru: 'Краткое вступление.' }, cards: {}, sections: { section1: { heading: { et: 'Alapealkiri', en: 'Section heading', ru: 'Подзаголовок' }, text: { et: ['Sisutekst.'], en: ['Page content.'], ru: ['Текст страницы.'] }, image: '' } } } }
};
let supabase, user, currentCollection = 'news', records = [], selected = null;
async function uploadImage(file, folder = currentCollection) {
  const safeName = file.name.toLowerCase().replace(/[^a-z0-9._-]+/g, '-');
  const path = `${folder}/${crypto.randomUUID()}-${safeName}`;
  const { error } = await supabase.storage.from('legomind-media').upload(path, file, { cacheControl: '3600', upsert: false, contentType: file.type });
  if (error) throw error;
  return supabase.storage.from('legomind-media').getPublicUrl(path).data.publicUrl;
}
const studio = createStudio({
  builderMount: $('page-builder'), previewMount: $('page-preview'),
  onChange: () => syncJson(), upload: (file) => uploadImage(file, 'pages'),
  pageSlugs: () => records.map(r => r.record?.slug).filter(Boolean)
});
document.querySelectorAll('.studio-switch button').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('.studio-switch button').forEach(x => x.classList.toggle('on', x === b));
  $('pages-studio').classList.toggle('show-preview', b.dataset.pane === 'preview');
  studio.relayout();
}));
function setPagesMode(on) {
  document.querySelector('.content-grid').classList.toggle('pages-mode', on);
  $('generic-editor').hidden = on; $('pages-studio').hidden = !on; $('image-upload-row').hidden = on;
}

function showOnly(id) { ['setup','login','denied','dashboard'].forEach(x => $(x).hidden = x !== id); }
function config() {
  const file = window.LM_CMS_CONFIG;
  if (file?.url && file?.anonKey) return { url: String(file.url).trim().replace(/\/$/, ''), key: String(file.anonKey).trim(), fromFile: true };
  try { return JSON.parse(localStorage.getItem(CONFIG_KEY) || 'null'); } catch { return null; }
}
function notify(message, bad=false) { const n=$('notice'); n.textContent=message; n.style.background=bad?'#3a2028':'#17352f'; n.style.color=bad?'#ff929a':'#65dfb0'; n.classList.add('show'); setTimeout(()=>n.classList.remove('show'),4500); }
function labelOf(record, collection) {
  const r=record.record||{}; const v=r.navTitle||r.title||r.name||r.t||r.season||r.slug||r.y||'Nimetu kirje';
  if(typeof v==='object') return v.et||v.en||v.ru||'Nimetu kirje';
  return String(v);
}
function escapeHtml(s) { return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

const fieldNames = {et:'Eesti keel',en:'English',ru:'Русский',slug:'URL-i tunnus',date:'Kuupäev',title:'Pealkiri',body:'Sisutekst',name:'Nimi',roles:'Rollid',t:'Nimetus',y:'Aasta / hooaeg',img:'Pilt',imgs:'Pildid',tag:'Märksõna',s:'Tulemus',season:'Hooaja nimi',navTitle:'Menüü nimi',eyebrow:'Ülarida',lead:'Sissejuhatus',cards:'Kaardid',sections:'Sisusektsioonid',description:'Kirjeldus',cta:'Nupu tekst',href:'Lingi aadress',image:'Pilt',heading:'Alapealkiri',text:'Tekst',bullets:'Punktid',section1:'Sektsioon 1',section2:'Sektsioon 2',karl:'Kaevur-Karl kaart',turbo:'Tartu Turbo kaart'};
let visualData = null;
function prettyField(key){return fieldNames[key]||key.replace(/([A-Z])/g,' $1').replace(/^./,s=>s.toUpperCase());}
function syncJson(){ $('record-json').value=JSON.stringify(visualData,null,2); }
function setAtPath(path,value){let target=visualData;for(const part of path.slice(0,-1))target=target[part];target[path[path.length-1]]=value;}
function makeVisualField(key,value,path=[]){
  const wrap=document.createElement('div');wrap.className='visual-field';const p=[...path,key];
  if(value&&typeof value==='object'&&!Array.isArray(value)){
    const group=document.createElement('fieldset');group.className='visual-group';const legend=document.createElement('legend');legend.textContent=prettyField(key);group.appendChild(legend);
    Object.entries(value).forEach(([k,v])=>group.appendChild(makeVisualField(k,v,p)));wrap.appendChild(group);return wrap;
  }
  const label=document.createElement('label');label.className='visual-label';label.textContent=prettyField(key);let control;
  if(Array.isArray(value)&&value.every(v=>typeof v==='string')){
    control=document.createElement('textarea');control.rows=Math.max(3,Math.min(7,value.length+1));control.value=value.join('\n');control.placeholder='Kirjuta iga punkt eraldi reale';
    control.addEventListener('input',()=>{setAtPath(p,control.value.split('\n').map(s=>s.trim()).filter(Boolean));syncJson();});label.appendChild(control);
  }else if(typeof value==='boolean'){
    control=document.createElement('input');control.type='checkbox';control.checked=value;control.addEventListener('change',()=>{setAtPath(p,control.checked);syncJson();});label.classList.add('visual-check');label.appendChild(control);
  }else if(typeof value==='number'){
    control=document.createElement('input');control.type='number';control.value=value;control.addEventListener('input',()=>{setAtPath(p,Number(control.value));syncJson();});label.appendChild(control);
  }else if(typeof value==='string'){
    control=document.createElement(key==='body'?'textarea':'input');if(control.tagName==='TEXTAREA')control.rows=4;else control.type=key==='date'?'date':'text';control.value=value;
    control.placeholder=key==='img'?'Pildi URL (või laadi pilt üles allpool)':prettyField(key);
    control.addEventListener('input',()=>{setAtPath(p,control.value);syncJson();updateImagePreview();});label.appendChild(control);
  }else{
    control=document.createElement('textarea');control.rows=4;control.value=JSON.stringify(value);control.addEventListener('change',()=>{try{setAtPath(p,JSON.parse(control.value));syncJson();renderVisualEditor();}catch{control.classList.add('invalid');}});label.appendChild(control);
  }
  wrap.appendChild(label);
  if((key==='img'||key==='image')&&typeof value==='string'){const img=document.createElement('img');img.className='visual-image-preview';img.alt='Pildi eelvaade';img.dataset.previewPath=JSON.stringify(p);img.hidden=!value;if(value)img.src=value;wrap.appendChild(img);}
  return wrap;
}
function updateImagePreview(){document.querySelectorAll('.visual-image-preview').forEach(img=>{let v=visualData;for(const p of JSON.parse(img.dataset.previewPath))v=v?.[p];img.src=v||'';img.hidden=!v;});}
function renderVisualEditor(){const root=$('visual-editor');root.innerHTML='';if(!visualData||typeof visualData!=='object')return;
  const isPages=currentCollection==='pages';setPagesMode(isPages);
  if(isPages){studio.load(visualData,selected?.record?.slug);syncJson();return;}Object.entries(visualData).forEach(([k,v])=>root.appendChild(makeVisualField(k,v)));syncJson();$('add-page-section').hidden=currentCollection!=='pages';}
function loadVisualFromJson(){try{const parsed=JSON.parse($('record-json').value);if(!parsed||Array.isArray(parsed)||typeof parsed!=='object')throw new Error('Sisu peab olema JSON-objekt.');visualData=parsed;renderVisualEditor();$('json-error').textContent='';}catch(err){$('json-error').textContent='JSON-i viga: '+err.message;}}

function renderList() {
  $('collection-title').textContent=collections[currentCollection].title;
  $('collection-kicker').textContent='KOLLEKTSIOON / '+collections[currentCollection].label;
  $('record-total').textContent=`${records.length} kirjet`;
  $('record-list').innerHTML=records.length?records.map(r=>`<button class="record-item ${selected?.id===r.id?'selected':''}" data-id="${r.id}"><strong>${escapeHtml(labelOf(r,currentCollection))}</strong><small>${r.published?'AVALDATUD':'MUSTAND'} · ${new Date(r.updated_at).toLocaleDateString('et-EE')}</small></button>`).join(''):'<div class="empty">Selles kollektsioonis pole veel kirjeid. Lisa esimene kirje.</div>';
  document.querySelectorAll('.record-item').forEach(b=>b.addEventListener('click',()=>selectRecord(records.find(r=>r.id===b.dataset.id))));
  $('form-heading').textContent=selected?'MUUDA KIRJET':'VALI KIRJE';
}
function selectRecord(record) { selected=record; $('empty-editor').hidden=true; $('record-form').hidden=false; $('record-label').value=labelOf(record,currentCollection); visualData=JSON.parse(JSON.stringify(record.record||{})); $('record-json').value=JSON.stringify(visualData,null,2); $('record-published').checked=record.published; $('json-error').textContent=''; renderVisualEditor(); renderList(); }
function newRecord() { selected=null; $('empty-editor').hidden=true; $('record-form').hidden=false; $('form-heading').textContent='UUS KIRJE'; $('record-label').value=''; visualData=JSON.parse(JSON.stringify(collections[currentCollection].template)); $('record-json').value=JSON.stringify(visualData,null,2); $('record-published').checked=true; $('json-error').textContent=''; renderVisualEditor(); renderList(); }
async function seedOriginalContent() {
  const {data:meta,error:metaError}=await supabase.from('cms_meta').select('value').eq('key','initial_content_seeded').maybeSingle();
  if(metaError) throw metaError;
  if(meta?.value?.done) { await seedDefaultUnearthedPage(); return; }
  const source=window.LM||{};
  const seed=[];
  for(const collection of Object.keys(collections)) {
    const items=Array.isArray(source[collection])?source[collection]:[];
    items.forEach((record,index)=>seed.push({collection,record,position:index,published:true}));
  }
  if(seed.length){const {error}=await supabase.from('cms_records').insert(seed);if(error)throw error;}
  const {error:collectionError}=await supabase.from('cms_collections').upsert(Object.keys(collections).filter(collection=>collection!=='pages').map(collection=>({collection,enabled:true,updated_at:new Date().toISOString()})));
  if(collectionError)throw collectionError;
  const {error:saveError}=await supabase.from('cms_meta').upsert({key:'initial_content_seeded',value:{done:true,seeded_at:new Date().toISOString()}});
  if(saveError)throw saveError;
  await seedDefaultUnearthedPage();
}
async function seedDefaultUnearthedPage() {
  const {data:meta,error:metaError}=await supabase.from('cms_meta').select('value').eq('key','unearthed_page_seeded').maybeSingle();
  if(metaError) throw metaError;
  if(meta?.value?.done) return;
  const {data:existing,error}=await supabase.from('cms_records').select('id').eq('collection','pages').contains('record',{slug:'unearthed'}).limit(1);
  if(error) throw error;
  if(!existing?.length) {
    const source=(window.LM?.pages||[]).find(page=>page.slug==='unearthed');
    if(source) { const {error:insertError}=await supabase.from('cms_records').insert({collection:'pages',record:source,position:0,published:true}); if(insertError) throw insertError; }
  }
  const {error:collectionError}=await supabase.from('cms_collections').upsert({collection:'pages',enabled:true,updated_at:new Date().toISOString()});
  if(collectionError) throw collectionError;
  const {error:saveError}=await supabase.from('cms_meta').upsert({key:'unearthed_page_seeded',value:{done:true,seeded_at:new Date().toISOString()}});
  if(saveError) throw saveError;
}
async function loadRecords() {
  const {data,error}=await supabase.from('cms_records').select('*').eq('collection',currentCollection).order('position',{ascending:true}).order('created_at',{ascending:false});
  if(error) throw error; records=data||[];
  $('count-'+currentCollection).textContent=records.length;
  $('published-count').textContent='…';
  const {count}=await supabase.from('cms_records').select('*',{count:'exact',head:true}).eq('published',true);
  $('published-count').textContent=count??'—'; renderList();
}
async function boot() {
  const cfg=config();
  if(!cfg?.url||!cfg?.key){showOnly('setup');return;}
  try { supabase=createClient(cfg.url,cfg.key); const {data:{session},error}=await supabase.auth.getSession(); if(error)throw error;
    if(!session){showOnly('login');return;} user=session.user;
    const {data:admin,error:adminError}=await supabase.from('cms_admins').select('user_id').eq('user_id',user.id).maybeSingle();
    if(adminError)throw adminError;
    if(!admin){showOnly('denied');$('logout').hidden=false;return;}
    $('user-email').textContent=user.email;$('logout').hidden=false;showOnly('dashboard');await seedOriginalContent();await loadRecords();
  } catch(e){showOnly('setup');$('project-url').value=cfg?.url||'';$('anon-key').value=cfg?.key||'';console.error(e);}
}
$('config-form').addEventListener('submit',e=>{e.preventDefault();const url=$('project-url').value.trim().replace(/\/$/,'');const key=$('anon-key').value.trim();try{new URL(url);if(!url.includes('.supabase.co'))throw new Error('URL peab olema Supabase projekti URL.');localStorage.setItem(CONFIG_KEY,JSON.stringify({url,key}));location.reload();}catch(err){alert(err.message||'Kontrolli URL-i.');}});
$('login-form').addEventListener('submit',async e=>{e.preventDefault();$('login-error').textContent='';const {error}=await supabase.auth.signInWithPassword({email:$('email').value.trim(),password:$('password').value});if(error){$('login-error').textContent='Sisselogimine ebaõnnestus. Kontrolli e-posti ja parooli.';return;}await boot();});
async function logout(){if(supabase)await supabase.auth.signOut();showOnly('login');$('logout').hidden=true;}
$('reset-config').addEventListener('click',()=>{if(config()?.fromFile){alert('Ühendus on määratud failis js/cms-config.js. Muuda seda faili ja lae leht uuesti.');return;}if(confirm('Eemalda selle brauseri Supabase ühendus ja logi välja?')){localStorage.removeItem(CONFIG_KEY);location.reload();}});
$('logout').addEventListener('click',logout);$('denied-logout').addEventListener('click',logout);
document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',async()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x===b));currentCollection=b.dataset.collection;selected=null;$('record-form').hidden=true;$('empty-editor').hidden=false;document.querySelector('.content-grid').classList.toggle('pages-mode',currentCollection==='pages');try{await loadRecords();}catch(e){notify(e.message,true);}}));
$('new-record').addEventListener('click',newRecord);
$('sync-from-json').addEventListener('click',loadVisualFromJson);
$('add-page-section').addEventListener('click',()=>{
  if(currentCollection!=='pages'||!visualData)return;
  visualData.sections=visualData.sections&&typeof visualData.sections==='object'?visualData.sections:{};
  let n=Object.keys(visualData.sections).length+1;while(visualData.sections['section'+n])n++;
  visualData.sections['section'+n]={heading:{et:'Uus alapealkiri',en:'New section heading',ru:'Новый подзаголовок'},text:{et:['Kirjuta siia tekst.'],en:['Write your text here.'],ru:['Напишите здесь текст.']},image:'',bullets:{et:[],en:[],ru:[]}};
  renderVisualEditor();
});
$('record-form').addEventListener('submit',async e=>{e.preventDefault();$('json-error').textContent='';let parsed;try{parsed=JSON.parse($('record-json').value);}catch(err){$('json-error').textContent='JSON-i viga: '+err.message;return;}if(!parsed||Array.isArray(parsed)||typeof parsed!=='object'){$('json-error').textContent='Sisu peab olema JSON-objekt.';return;}
  if(currentCollection==='pages'){
    if(!$('record-label').value.trim()) $('record-label').value=parsed.navTitle?.et||parsed.title?.et||parsed.slug||'Leht';
    if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(parsed.slug||'')){$('json-error').textContent='URL-i tunnus peab sisaldama ainult väiketähti, numbreid ja sidekriipse (nt meie-projekt).';return;}
    const reserved=['tiim','uudised','voistlused','auhinnad','sargid','kontakt',''];
    if(reserved.includes(parsed.slug)){$('json-error').textContent='See URL-i tunnus on juba veebilehe põhimenüü jaoks kasutusel.';return;}
    if(records.some(r=>r.id!==selected?.id && r.record?.slug===parsed.slug)){$('json-error').textContent='Sama URL-i tunnusega leht on juba olemas.';return;}
  }
  const payload={collection:currentCollection,record:parsed,published:$('record-published').checked,updated_at:new Date().toISOString()};
  try{let result;if(selected){result=await supabase.from('cms_records').update(payload).eq('id',selected.id).select().single();}else{const maxPos=records.reduce((m,r)=>Math.max(m,r.position||0),0);result=await supabase.from('cms_records').insert({...payload,position:maxPos+1}).select().single();}if(result.error)throw result.error;notify('Kirje salvestati edukalt.');selected=result.data;await loadRecords();selectRecord(selected);}catch(err){$('json-error').textContent=err.message;}
});
$('image-upload').addEventListener('change',async e=>{
  const file=e.target.files?.[0]; if(!file)return;
  $('upload-status').textContent='Laen pilti üles…';
  try{
    const url=await uploadImage(file);
    const parsed=JSON.parse($('record-json').value||'{}');
    if(currentCollection==='shirts'){parsed.imgs=Array.isArray(parsed.imgs)?parsed.imgs:[];parsed.imgs.push(url);}else{parsed.img=url;}
    visualData=parsed; renderVisualEditor();
    $('upload-status').textContent='Pilt lisati sisuredaktorisse. Salvesta kirje, et muudatused jõustuksid.';
  }catch(err){$('upload-status').textContent='Üleslaadimine ebaõnnestus: '+err.message;}
  e.target.value='';
});
$('delete-record').addEventListener('click',async()=>{if(!selected)return;if(!confirm('Kas oled kindel, et soovid selle kirje kustutada?'))return;const {error}=await supabase.from('cms_records').delete().eq('id',selected.id);if(error){notify(error.message,true);return;}selected=null;$('record-form').hidden=true;$('empty-editor').hidden=false;await loadRecords();notify('Kirje kustutati.');});
boot();
