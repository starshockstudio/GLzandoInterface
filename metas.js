import {opcoes,cores,medidas,agenda,dias,centavos,reais,intervaloMetas} from './metasConfig.js';
const $=id=>document.getElementById(id);
const editor=window.parent!==window&&new URLSearchParams(location.search).get('editor')==='1';
const mobile=matchMedia('(max-width:600px)');
let config,style,online=false,busy=false,pending='',goals=[],previous='',voice=false,device;
let day=dias.indexOf(new Intl.DateTimeFormat('pt-BR',{weekday:'long',timeZone:'America/Sao_Paulo'}).format().split('-')[0].replace(/^./,x=>x.toUpperCase()));
let selected;
const node=(tag,text,cls)=>{
  const el=document.createElement(tag);
  if(text!=null)el.textContent=text;
  if(cls)el.className=cls;
  return el;
};
const format=(key,g,n)=>style[key].replace(/\{(serie|valor)\}/g,(_,k)=>k==='serie'?g.name:reais(n));
function paint(){
  style=opcoes(config,device?device==='mobile':mobile.matches);
  const css=document.body.style;
  for(const key of Object.keys(cores))css.setProperty('--'+key,style[key]);
  for(const key of Object.keys(medidas))css.setProperty('--'+key,style[key]+'px');
  css.setProperty('--fonte',style.fonte);
  document.title=style.aba+' · '+style.marca;
  document.querySelectorAll('[data-t]').forEach(el=>el.textContent=style[el.dataset.t]);
  css.backgroundImage=style.papel?'url("'+style.papel+'")':'';
  $('perfil').hidden=!style.perfil;
  if(style.perfil)$('perfil').src=style.perfil;
  $('banner').hidden=!style.banner;
  if(style.banner)$('banner').src=style.banner;
  $('demo').hidden=!editor;
  $('atalhos').replaceChildren();
  for(const v of style.sugestoes.split(/\s+/).filter(s=>centavos(s)>=100).slice(0,6)){
    const b=node('button',reais(centavos(v)));b.type='button';
    b.onclick=()=>{$('valor').value=v.replace('.',',')};$('atalhos').append(b);
  }
  $('atalhos').append(valorInput);
  render();
}
const valorInput=$('valor');
function render(){
  const week=agenda(goals);
  const today=week.find(d=>d.day===day)||week[0];
  if(today)day=today.day;
  const items=today?.items||[];
  let g=items.find(x=>x.id===selected);
  if(!g)g=items.find(x=>x.balance<x.target)||items[0];
  selected=g?.id;
  $('dias').replaceChildren();
  $('cards').replaceChildren();
  $('status').textContent=online?(items.length?'':style.vazio):style.offline;
  $('intro').hidden=!online;
  for(const d of week){
    const b=node('button',dias[d.day]);
    b.title=(d.items.length===1?style.diaUnico:style.diaPlural).replaceAll('{quantidade}',String(d.items.length));
    b.setAttribute('aria-pressed',String(d.day===day));b.disabled=!!pending||busy;
    b.onclick=()=>{day=d.day;selected=null;render()};
    $('dias').append(b);
  }
  $('series').replaceChildren();
  $('series').hidden=items.length<2;
  document.querySelector('h1').hidden=!items.length||!!pending;
  for(const item of items){
    const active=item.id===selected,done=item.balance>=item.target;
    const pct=Math.min(100,Math.floor(item.balance*100/item.target));
    const card=node('article',null,active?'active':''),row=node('div',null,'linha');
    if(items.length>1){
      const choice=node('button',item.name);
      choice.type='button';choice.disabled=busy||!!pending;
      choice.setAttribute('aria-pressed',String(active));
      choice.onclick=()=>{selected=item.id;render()};
      $('series').append(choice);
    }
    if(!active||pending)continue;
    if(item.cover?.startsWith('data:image/webp;base64,'))card.style.setProperty('--capa','url("'+item.cover+'")');
    row.append(node('h2',format('meta',item)),node('b',pct+'%'));
    const track=node('div',null,'track'),bar=node('div');
    track.setAttribute('role','progressbar');track.setAttribute('aria-label',item.name);
    track.setAttribute('aria-valuenow',String(pct));bar.style.width=pct+'%';track.append(bar);
    const sum=node('div',null,'linha');
    sum.append(node('strong',style.saldo.replaceAll('{saldo}',reais(item.balance)).replaceAll('{total}',reais(item.target))));
    card.append(row,sum,track,node('small',done?'✓ '+style.completa:format('faltam',item,item.target-item.balance)));
    $('cards').append(card);
  }
  $('destino').textContent=g?format('apoiar',g):'';
  $('apoio').hidden=!online||!g||g.balance>=g.target||!!pending;
  $('gerar').hidden=$('destino').hidden=$('apoio').hidden;
  for(const id of ['nome','mensagem','email','valor'])$(id).readOnly=busy||editor;
  $('gerar').disabled=busy||editor||!online||!!pending;
  $('anonimo').disabled=$('mensagem').disabled=!voice;
  $('nome').disabled=!voice||$('anonimo').checked;
  $('nome').required=!$('nome').disabled;
  if(!voice)$('privacidade').textContent=style.semVoz;
  else $('privacidade').textContent=style.privacidade;
}
$('mensagem').oninput=()=>$('contador').textContent=$('mensagem').value.length+'/200';
$('anonimo').onchange=()=>{if($('anonimo').checked)$('nome').value='';render()};
const storage='glzando.metas.pendente';
function remember(ref){
  pending=ref;
  try{if(ref)sessionStorage.setItem(storage,ref);else sessionStorage.removeItem(storage)}catch{}
}
async function api(route,body){
  const response=await fetch(style.api+'/'+route,{method:body?'POST':'GET',credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(20000),
    headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined});
  if(!response.ok)throw Error();
  return response.json();
}
async function checkPayment(){
  const p=await api('payment/'+pending);
  if(p.state==='paid'||p.state==='failed'){
    $('aviso').textContent=p.state==='paid'?format('sucesso',p,p.cents):style.encerrada;
    remember('');$('pix').hidden=true;$('codigo').value='';$('qr').removeAttribute('src');$('qr').hidden=true;
    previous='';render();return;
  }
  $('aviso').textContent=style.aguarde;
  if(!p.code)return;
  $('resumo').textContent=p.name+' · '+reais(p.cents);
  $('codigo').value=p.code;$('pix').hidden=false;
  if(p.image&&$('qr').hidden){$('qr').src='data:image/png;base64,'+p.image;$('qr').hidden=false}
}
let timer,consultando=false;
function agendar(ms=intervaloMetas(!!pending,document.hidden,!online)){
  clearTimeout(timer);
  timer=setTimeout(poll,ms);
}
async function poll(){
  if(consultando)return;
  consultando=true;
  try{
    if(busy||document.hidden)return;
    if(pending){
      await checkPayment();
      if(pending)return;
    }
    const s=await api('state');
    if(busy)return;
    const snapshot=JSON.stringify(s);
    if(previous===snapshot)return;
    online=s.online===true;voice=s.voice===true;
    goals=s.goals.filter(g=>typeof g.name==='string'&&g.target>0&&Number.isSafeInteger(g.balance));
    previous=snapshot;render();
  }catch{
    online=false;previous='';render();
    if(pending)$('aviso').textContent=style.reconectar;
  }finally{consultando=false;agendar()}
}
$('apoio').onsubmit=async e=>{
  e.preventDefault();
  if(!online||editor||busy||pending||!selected)return;
  const cents=centavos($('valor').value);
  if(cents<100){$('aviso').textContent=style.erroValor;return}
  busy=true;render();$('aviso').textContent=style.gerando;
  try{
    const anonymous=$('anonimo').checked||!voice;
    const p=await api('pix',{id:selected,cents,email:$('email').value.trim(),anonymous,nickname:anonymous?'':$('nome').value.trim(),message:voice?$('mensagem').value.trim():''});
    if(!/^[a-f0-9]{32}$/.test(p.ref))throw Error();
    remember(p.ref);$('apoio').reset();$('mensagem').oninput();await checkPayment();
  }catch{$('aviso').textContent=pending?style.reconectar:style.erroPix}
  finally{busy=false;render();agendar(pending?5000:1000)}
};
$('copiar').onclick=async()=>{try{await navigator.clipboard.writeText($('codigo').value);$('aviso').textContent=style.copiado}catch{$('codigo').select()}};
mobile.onchange=()=>{if(config)paint()};
if(editor){
  document.querySelector('header a').onclick=e=>e.preventDefault();
  const exemplos=[{id:'a',name:'ClaireBell',day:1,target:5000,balance:1250},{id:'b',name:'GAP',day:1,target:5000,balance:3500},{id:'c',name:'TLP',day:5,target:5000,balance:900}];
  goals=exemplos;online=voice=true;day=1;
  window.addEventListener('message',e=>{
    if(e.source!==parent||e.origin!==location.origin||e.data?.type!=='glz-config')return;
    online=e.data.metasPreview!=='fechadas';
    goals=online&&e.data.metasPreview!=='vazias'?exemplos:[];
    config=e.data.config.metas||{};device=e.data.device;paint();
  });
  config={};paint();
}else{
  try{
    const r=await fetch('config.json',{cache:'no-store'});
    if(!r.ok)throw Error();
    config=(await r.json()).metas||{};
    if(location.hostname.endsWith('.workers.dev')){document.querySelector('[data-t=aba]').href='episodio-extra';document.querySelector('[data-t=voltar]').href='live-premiada'}
    if(!config.enabled||(/^#g-/.test(location.hash)&&!location.pathname.endsWith('/metas.html'))){
      location.replace((location.hostname.endsWith('.workers.dev')?'live-premiada':'sorteio.html')+location.hash);
    }else paint();
    if(style.enabled&&style.api){
      try{const ref=sessionStorage.getItem(storage);if(/^[a-f0-9]{32}$/.test(ref))remember(ref)}catch{}
      document.addEventListener('visibilitychange',()=>{if(!document.hidden)agendar(300)});
      poll();
    }
  }catch{$('status').textContent='Metas indisponíveis no momento.'}
}
