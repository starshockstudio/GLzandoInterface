const defaults={marca:'GLzando',titulo:'Como você quer apoiar?',descricao:'Escolha o destino do seu Pix.',botaoDoacoes:'Doações',botaoMetas:'Metas Episódios',rodape:'GLzando ♥',fonte:'Segoe UI',fundo:'#ffe9ed',fim:'#f6e7ff',cabecalho:'#fff0f5',caixa:'#fffafd',letra:'#351443',destaque:'#a6008c',borda:'#edb9e9',botao:'#642177',botaoBorda:'#642177',contraste:'#ffffff',botaoMetasFundo:'#ffffff',textoMetas:'#642177',largura:560,topo:80,raio:24,interno:40,tituloTamanho:36,textoTamanho:16,espaco:14,botaoRaio:14,botaoInterno:16,botaoTamanho:18,botaoPeso:800};
const colors=['fundo','fim','cabecalho','caixa','letra','destaque','borda','botao','botaoBorda','contraste','botaoMetasFundo','textoMetas'];
const numbers={largura:[320,1000],topo:[0,250],raio:[0,60],interno:[10,80],tituloTamanho:[20,72],textoTamanho:[12,30],espaco:[0,50],botaoRaio:[0,50],botaoInterno:[4,40],botaoTamanho:[12,40]};
const fonts=['Segoe UI','Arial','Georgia','Verdana','Trebuchet MS','Tahoma'];
function options(raw={}){
  const config={...defaults};
  for(const key of ['marca','titulo','descricao','botaoDoacoes','botaoMetas','rodape'])if(typeof raw[key]==='string')config[key]=raw[key].slice(0,500);
  if(fonts.includes(raw.fonte))config.fonte=raw.fonte;
  for(const key of colors)if(/^#[0-9a-f]{6}$/i.test(raw[key]||''))config[key]=raw[key];
  for(const [key,[min,max]] of Object.entries(numbers))if(Number.isInteger(raw[key]))config[key]=Math.max(min,Math.min(max,raw[key]));
  if([400,500,600,700,800,900].includes(raw.botaoPeso))config.botaoPeso=raw.botaoPeso;
  return config;
}
function render(raw){
  const c=options(raw),root=document.documentElement.style;
  for(const key of colors)root.setProperty('--'+key,c[key]);
  for(const key of Object.keys(numbers))root.setProperty('--'+key,c[key]+'px');
  root.setProperty('--botaoPeso',String(c.botaoPeso));root.setProperty('--fonte',c.fonte);
  for(const [id,key] of [['marca','marca'],['titulo','titulo'],['descricao','descricao'],['doacoes','botaoDoacoes'],['metas','botaoMetas'],['rodape','rodape']])document.getElementById(id).textContent=c[key];
}
render();
fetch('config.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(c=>{if(c)render(c.apoio)}).catch(()=>{});
window.addEventListener('message',event=>{if(event.origin!==location.origin||event.data?.type!=='glz-config')return;render(event.data.config?.apoio)});
