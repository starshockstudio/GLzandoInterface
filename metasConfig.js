// Os mesmos campos alimentam o editor, a prévia e a versão pública.
export const textos = {
  aba: ['Nome da aba', 'Metas Episódios'],
  saldo: ['Progresso da meta', '{saldo} de {total}'],
  diaUnico: ['Uma meta no dia', '1 meta'],
  diaPlural: ['Várias metas no dia', '{quantidade} metas'],
  voltar: ['Voltar ao sorteio', 'Live Premiada'],
  marca: ['Marca', 'GLzando'],
  titulo: ['Título', 'Mais um episódio?'],
  chamada: ['Convite', 'Escolha o dia da live e a série que você quer apoiar.'],
  vazio: ['Sem metas', 'Nenhuma meta ativa no momento.'],
  offline: ['Pix indisponível', 'As metas estão fechadas no momento. Volte na próxima live!'],
  meta: ['Título da meta', 'Episódio Extra {serie}'],
  apoiar: ['Título do formulário', 'Apoiar {serie}'],
  escolher: ['Botão de escolha', 'Escolher {serie}'],
  selecionada: ['Meta selecionada', '✓ {serie} selecionada'],
  completa: ['Meta atingida', 'Meta atingida!'],
  faltam: ['Quanto falta', 'Faltam {valor}'],
  valor: ['Rótulo do valor', 'Valor em reais'],
  sugestoes: ['Valores rápidos em reais, separados por espaço', '5 10 20'],
  nome: ['Nome', 'Nome ou apelido'],
  anonimo: ['Anonimato', 'Enviar como anônimo'],
  mensagem: ['Mensagem', 'Mensagem (opcional)'],
  privacidade: ['Aviso sobre a live', 'O nome, o valor, a série e a mensagem podem aparecer e ser lidos na live.'],
  email: ['E-mail', 'E-mail de quem paga'],
  dicaEmail: ['Ajuda do e-mail', 'Usado pelo Mercado Pago para gerar o Pix. Não aparece na live.'],
  gerar: ['Botão de pagamento', 'Gerar Pix'],
  copiar: ['Botão de cópia', 'Copiar código Pix'],
  aguarde: ['Pagamento pendente', 'Aguardando confirmação do pagamento.'],
  sucesso: ['Confirmação', 'Obrigada pelo apoio de {valor} para {serie}!'],
  codigo: ['Código para pagamento', 'Pix Copia e Cola'],
  conferir: ['Aviso antes de pagar', 'Confira o valor e o destinatário no aplicativo do banco antes de pagar.'],
  copiado: ['Código copiado', 'Código Pix copiado.'],
  gerando: ['Gerando cobrança', 'Gerando Pix…'],
  encerrada: ['Cobrança encerrada', 'Cobrança encerrada sem pagamento.'],
  erroValor: ['Valor inválido', 'Informe pelo menos R$ 1,00.'],
  erroPix: ['Erro ao gerar Pix', 'Não foi possível gerar o Pix. Confira os dados e a meta.'],
  reconectar: ['Falha de conexão', 'Aguardando reconexão. Não repita um pagamento já feito.'],
  semVoz: ['Voz indisponível', 'Leitura de mensagens indisponível.'],
  rodape: ['Rodapé', 'GLzando ♥']
};
export const cores = {
  centro:['Centro do degradê','#fff7f9'], faixa:['Cor da sombra da marca','#ffc3ef'],
  fundo:['Fundo','#ffe6ea'], fim:['Fim do degradê','#f3e4ff'], caixa:['Caixas','#ffffff'],
  letra:['Texto','#351443'], destaque:['Marca e títulos','#a6008c'], botao:['Botões','#642177'],
  contraste:['Texto do botão','#ffffff'], borda:['Bordas','#e0c4ea'],
  trilha:['Fundo da barra','#efdff4'], barra:['Barra','#d47ce9'], brilho:['Fim da barra','#ff48ac']
};
export const medidas = {
  marcaPx:['Tamanho da marca',34,16,64], avisoPx:['Largura do aviso',600,240,1280],
  tamanho:['Texto',16,14,24], chamadaPx:['Título',48,24,72], seriePx:['Série',24,16,42],
  raio:['Cantos',20,0,48], largura:['Largura do conteúdo',400,320,1280],
  espaco:['Espaçamento',20,8,36], altura:['Altura da barra',16,6,36]
};
export const fontes=['Segoe UI','Arial','Georgia','Verdana','Trebuchet MS','Tahoma'];
export function opcoes(raw={},mobile=false){
  const c={enabled:raw.enabled===true, inicial:raw.inicial===true, api:'', banner:'', fonte:fontes.includes(raw.fonte)?raw.fonte:fontes[0]};
  if(typeof raw.api==='string' && /^https:\/\/[a-z0-9.-]+\.[a-z]{2,}(?:\/[a-z0-9_-]+)*\/?$/i.test(raw.api))c.api=raw.api.replace(/\/$/,'');
  for(const key of ['papel','perfil'])c[key]=typeof raw[key]==='string'&&/^assets\/uploads\/[\w-]+\.(png|jpg|jpeg|webp)$/i.test(raw[key])?raw[key]:'';
  if(typeof raw.banner==='string' && /^assets\/(?:[\w-]+\/)*[\w-]+\.(png|webp|jpg|jpeg)$/i.test(raw.banner))c.banner=raw.banner;
  for(const [k,[,def]] of Object.entries(textos))c[k]=typeof raw[k]==='string'?raw[k].slice(0,600):def;
  for(const [k,[,def]] of Object.entries(cores))c[k]=/^#[a-f0-9]{6}$/i.test(raw[k])?raw[k]:def;
  c.mobile={};
  for(const [k,[,def,min,max]] of Object.entries(medidas)){
    const valor=raw[k],cel=raw.mobile?.[k];
    c[k]=Number.isInteger(valor)?Math.max(min,Math.min(max,valor)):def;
    if(Number.isInteger(cel))c.mobile[k]=Math.max(min,Math.min(max,cel));
    if(mobile)c[k]=c.mobile[k]??c[k];
  }
  return c;
}
export const dias=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
export const agenda=goals=>[1,2,3,4,5,6,0].map(day=>({day,items:goals.filter(g=>g.day!=null&&(g.temporary??g.day)===day)})).filter(d=>d.items.length);
export const reais=centavos=>(centavos/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
export function centavos(s){
  const v=s.trim();
  return /^\d{1,5}([,.]\d{1,2})?$/.test(v)?Math.round(Number(v.replace(',','.'))*100):0;
}

// Mantém as consultas de progresso separadas das de confirmação do Pix.
export function intervaloMetas(pendente,oculta,offline){
  if(oculta)return 30000;
  if(pendente)return 5000;
  return offline?120000:60000;
}
