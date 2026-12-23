const collections = {
  news: { title: 'Uudised', label: 'NEWS', template: { slug: 'uus-uudis', date: new Date().toISOString().slice(0,10), img: '', title: { et: 'Uudise pealkiri', en: 'News headline', ru: 'Заголовок новости' }, body: { et: ['Uudise tekst.'], en: ['News text.'], ru: ['Текст новости.'] } } },
  team: { title: 'Tiim', label: 'TEAM', template: { name: { et: 'Nimi', en: 'Name', ru: 'Имя' }, img: '', roles: { et: ['Roll'], en: ['Role'], ru: ['Роль'] } } },
  competitions: { title: 'Võistlused', label: 'COMPETITIONS', template: { t: { et: 'Võistluse nimi', en: 'Competition name', ru: 'Название соревнования' }, y: '2026', img: '', tag: 'FLL' } },
  awards: { title: 'Auhinnad', label: 'AWARDS', template: { t: { et: 'Auhinna nimi', en: 'Award name', ru: 'Название награды' }, s: { et: 'Tulemus', en: 'Result', ru: 'Результат' }, y: '2026', img: '' } },
  shirts: { title: 'Särgid', label: 'SHIRTS', template: { y: '2026/2027', season: 'Hooaja nimi', imgs: [] } },
  pages: { title: 'Lehed / FLL', label: 'PAGES', template: { slug: 'uus-leht', navTitle: { et: 'Uus leht', en: 'New page', ru: 'Новая страница' }, eyebrow: { et: 'UUS LEHT', en: 'NEW PAGE', ru: 'НОВАЯ СТРАНИЦА' }, title: { et: 'Lehe pealkiri', en: 'Page title', ru: 'Заголовок страницы' }, lead: { et: 'Lühike sissejuhatus.', en: 'A short introduction.', ru: 'Краткое вступление.' }, cards: {}, sections: { section1: { heading: { et: 'Alapealkiri', en: 'Section heading', ru: 'Подзаголовок' }, text: { et: ['Sisutekst.'], en: ['Page content.'], ru: ['Текст страницы.'] }, image: '' } } } }
};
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
    control.placeholder=key==='img'?'Failinimi kaustas img/':prettyField(key);
    control.addEventListener('input',()=>{setAtPath(p,control.value);syncJson();updateImagePreview();});label.appendChild(control);
  }else{
    control=document.createElement('textarea');control.rows=4;control.value=JSON.stringify(value);control.addEventListener('change',()=>{try{setAtPath(p,JSON.parse(control.value));syncJson();renderVisualEditor();}catch{control.classList.add('invalid');}});label.appendChild(control);
  }
  wrap.appendChild(label);
  if((key==='img'||key==='image')&&typeof value==='string'){const img=document.createElement('img');img.className='visual-image-preview';img.alt='Pildi eelvaade';img.dataset.previewPath=JSON.stringify(p);img.hidden=!value;if(value)img.src=src(value);wrap.appendChild(img);wrap.appendChild(uploadButton(name=>{setAtPath(p,name);renderForm();}));}
  if(key==='imgs')wrap.appendChild(uploadButton(name=>{value.push(name);renderForm();}));
  return wrap;
}

const $ = (id) => document.getElementById(id);
const src = (v) => /^(https?:|data:)/.test(v) ? v : '../img/' + v;
const extra = { about: 'Meist', values: 'Väärtused' };
let data = window.LM, tab = 'news', index = -1, dir = null, dirty = false;
const studio = createStudio({ builderMount: $('page-builder'), previewMount: $('page-preview'),
  onChange: () => markDirty(), upload: (f) => saveImage(f), pageSlugs: () => data.pages.map(p => p.slug) });

function markDirty(on = true) { dirty = on; $('state').textContent = on ? '● Salvestamata muudatused' : 'Kõik salvestatud'; }
function syncJson() { markDirty(); }
function updateImagePreview() { document.querySelectorAll('.visual-image-preview').forEach(img => { let v = visualData; for (const p of JSON.parse(img.dataset.previewPath)) v = v?.[p]; img.hidden = !v; if (v) img.src = src(v); }); }

async function saveImage(file) {
  if (!dir) throw new Error('Vali enne veebilehe kaust.');
  const name = Date.now().toString(36) + '-' + file.name.toLowerCase().replace(/[^a-z0-9._-]+/g, '-');
  const img = await dir.getDirectoryHandle('img');
  const out = await (await img.getFileHandle(name, { create: true })).createWritable();
  await out.write(file); await out.close();
  return name;
}
function uploadButton(done) {
  const input = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*' });
  input.onchange = async () => { try { done(await saveImage(input.files[0])); markDirty(); } catch (e) { alert(e.message); } };
  return input;
}

const label = (r) => { const v = r.navTitle || r.title || r.name || r.t || r.season || r.h || r.slug || r.y || 'Kirje'; return typeof v === 'object' ? v.et || v.en || 'Kirje' : String(v).replace(/<[^>]*>/g, ''); };
const single = () => !Array.isArray(data[tab]);

function renderForm() {
  const item = single() ? data[tab] : data[tab][index];
  $('record-form').hidden = !item; $('empty-editor').hidden = !!item;
  if (!item) return;
  visualData = item;
  const isPage = tab === 'pages';
  $('generic-editor').hidden = isPage; $('pages-studio').hidden = !isPage;
  if (isPage) return studio.load(item, item.slug);
  $('visual-editor').replaceChildren(...Object.entries(item).map(([k, v]) => makeVisualField(k, v)));
}
const renderVisualEditor = renderForm;

function renderList() {
  document.querySelector('.content-grid').classList.toggle('pages-mode', tab === 'pages');
  document.querySelectorAll('.tab').forEach(b => b.classList.toggle('active', b.dataset.collection === tab));
  $('collection-title').textContent = collections[tab]?.title || extra[tab] || 'Kontaktid';
  $('new-record').hidden = single();
  $('item-actions').hidden = single();
  $('record-list').replaceChildren(...(single() ? [] : data[tab]).map((r, i) => Object.assign(document.createElement('button'), {
    type: 'button', className: 'record-item' + (i === index ? ' selected' : ''), textContent: label(r),
    onclick: () => { index = i; renderList(); renderForm(); } })));
}
function move(step) {
  const list = data[tab], to = index + step;
  if (index < 0 || to < 0 || to >= list.length) return;
  [list[index], list[to]] = [list[to], list[index]]; index = to; markDirty(); renderList();
}

function output() {
  const slugs = data.pages.map(p => p.slug);
  const bad = data.pages.find((p, i) => slugs.indexOf(p.slug) !== i || (!p.template && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug)) || ['tiim','uudised','voistlused','auhinnad','sargid','kontakt'].includes(p.slug));
  if (bad) throw new Error('Vigane või korduv URL-i tunnus: ' + bad.slug);
  return 'window.LM = ' + JSON.stringify(data, null, 2) + ';\n';
}
const parse = (text) => JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
async function write(folder, name, text) { const out = await (await folder.getFileHandle(name, { create: true })).createWritable(); await out.write(text); await out.close(); }

async function connect() {
  try {
    const picked = await window.showDirectoryPicker({ mode: 'readwrite' });
    const js = await picked.getDirectoryHandle('js');
    const loaded = parse(await (await (await js.getFileHandle('data.js')).getFile()).text());
    if (dirty && !confirm('Salvestamata muudatused lähevad kaduma. Jätkan?')) return;
    dir = picked; data = loaded; index = -1; markDirty(false); renderList(); renderForm();
    $('folder').textContent = 'Kaust: ' + dir.name;
  } catch (e) { if (e.name !== 'AbortError') alert('See pole LegoMind kaust (js/data.js puudub või on vigane). ' + e.message); }
}
async function save() {
  try {
    const text = output();
    if (!dir) {
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([text], { type: 'text/javascript' })), download: 'data.js' });
      a.click(); markDirty(false); return alert('Aseta allalaaditud data.js kausta js/ (asenda vana).');
    }
    const js = await dir.getDirectoryHandle('js');
    const previous = await (await (await js.getFileHandle('data.js')).getFile()).text();
    await write(js, 'data.backup.js', previous);
    await write(js, 'data.js', text);
    markDirty(false);
  } catch (e) { alert('Salvestamine ebaõnnestus: ' + e.message); }
}

document.querySelectorAll('.tab').forEach(b => b.onclick = () => { tab = b.dataset.collection; index = -1; renderList(); renderForm(); });
$('new-record').onclick = () => {
  const item = JSON.parse(JSON.stringify(collections[tab]?.template || data[tab][0]));
  if (tab === 'pages') { let n = 1; while (data.pages.some(p => p.slug === item.slug)) item.slug = 'uus-leht-' + ++n; }
  data[tab].push(item); index = data[tab].length - 1; markDirty(); renderList(); renderForm();
};
$('up').onclick = () => move(-1); $('down').onclick = () => move(1);
$('delete-record').onclick = () => { if (index < 0 || !confirm('Kustutan selle kirje?')) return; data[tab].splice(index, 1); index = -1; markDirty(); renderList(); renderForm(); };
$('connect').onclick = connect; $('save').onclick = save;
if (!window.showDirectoryPicker) { $('connect').hidden = true; $('folder').textContent = 'See brauser ei saa faile otse salvestada. Kasuta Chrome’i või Edge’i (piltide lisamiseks vajalik).'; }
document.querySelectorAll('.studio-switch button').forEach(b => b.onclick = () => { document.querySelectorAll('.studio-switch button').forEach(x => x.classList.toggle('on', x === b)); $('pages-studio').classList.toggle('show-preview', b.dataset.pane === 'preview'); studio.relayout(); });
onbeforeunload = (e) => { if (dirty) e.preventDefault(); };
renderList(); renderForm();
