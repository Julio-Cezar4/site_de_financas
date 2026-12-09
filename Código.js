const ABA = 'Lançamentos';
const CAB = ['ID', 'Descrição', 'Valor', 'Início', 'Parcelas', 'Pessoa', 'Fim', 'Pagos', 'Meio', 'Banco'];
// Meio: vazio = cartão de crédito; 'vc' = Vale Cultura (fora da fatura).
// Banco: nome do banco/cartão da compra (cadastrado em cfg.bancos).
const USER = () => PropertiesService.getUserProperties(); // separado para cada pessoa

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Finanças')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

// Cada pessoa que abre o app ganha a própria planilha, criada no Drive dela no primeiro acesso.
function ss_() {
  const id = USER().getProperty('ssId');
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (e) { /* planilha apagada: cria outra */ }
  }
  const ss = SpreadsheetApp.create('Finanças (dados do app)');
  USER().setProperty('ssId', ss.getId());
  return ss;
}

function aba_() {
  const ss = ss_();
  let s = ss.getSheetByName(ABA);
  if (!s) {
    const [primeira] = ss.getSheets();
    s = ss.getSheets().length === 1 && primeira.getLastRow() === 0 ? primeira.setName(ABA) : ss.insertSheet(ABA);
  }
  if (s.getRange(1, CAB.length).getValue() !== CAB[CAB.length - 1]) { // cabeçalho ausente ou de versão antiga
    s.getRange('D:D').setNumberFormat('@'); // mantém "2026-06" como texto
    s.getRange('G:H').setNumberFormat('@');
    s.getRange(1, 1, 1, CAB.length).setValues([CAB]).setFontWeight('bold');
    s.setFrozenRows(1);
  }
  return s;
}

function getDados() {
  const s = aba_();
  // O Sheets às vezes converte "2026-06" em data; aqui voltamos para "yyyy-MM".
  const tz = s.getParent().getSpreadsheetTimeZone();
  const mes = v => v instanceof Date ? Utilities.formatDate(v, tz, 'yyyy-MM') : String(v || '');
  const n = s.getLastRow() - 1;
  const itens = n > 0
    ? s.getRange(2, 1, n, CAB.length).getValues().filter(r => r[0]).map(r => ({
        id: r[0], desc: r[1], valor: Number(r[2]), inicio: mes(r[3]),
        parcelas: Number(r[4]), pessoa: r[5], fim: mes(r[6]),
        pagos: r[7] instanceof Date ? [mes(r[7])] : String(r[7] || '').split(',').filter(Boolean),
        meio: String(r[8] || ''), banco: String(r[9] || '')
      }))
    : [];
  const cfg = JSON.parse(USER().getProperty('cfg') || '{"usar":false,"pessoas":[]}');
  // A imagem de cada banco fica numa propriedade própria (cada uma tem limite de 9 KB).
  (cfg.bancos || []).forEach(b => { const img = USER().getProperty('img_' + b.nome); if (img) b.img = img; });
  return { itens, cfg, url: s.getParent().getUrl() };
}

function salvarItem(it) {
  const lock = LockService.getUserLock();
  lock.waitLock(10000);
  try {
    const s = aba_();
    const linha = [it.id || Utilities.getUuid(), it.desc, it.valor, it.inicio, it.parcelas, it.pessoa || '', it.fim || '', (it.pagos || []).join(','), it.meio || '', it.banco || ''];
    const ids = s.getRange(2, 1, Math.max(s.getLastRow() - 1, 1), 1).getValues().flat();
    const i = it.id ? ids.indexOf(it.id) : -1;
    const row = i >= 0 ? i + 2 : s.getLastRow() + 1;
    s.getRange(row, 4).setNumberFormat('@'); // força texto: evita virar data
    s.getRange(row, 7, 1, 2).setNumberFormat('@');
    s.getRange(row, 1, 1, CAB.length).setValues([linha]);
  } finally {
    lock.releaseLock();
  }
}

// Marca/desmarca meses pagos. lista = [{id, pagos: ['2026-12', ...]}]
function salvarPagos(lista) {
  const lock = LockService.getUserLock();
  lock.waitLock(10000);
  try {
    const s = aba_();
    const ids = s.getRange(2, 1, Math.max(s.getLastRow() - 1, 1), 1).getValues().flat();
    lista.forEach(p => {
      const i = ids.indexOf(p.id);
      if (i >= 0) s.getRange(i + 2, 8).setNumberFormat('@').setValue(p.pagos.join(','));
    });
  } finally {
    lock.releaseLock();
  }
}

function excluirItem(id) {
  const s = aba_();
  const ids = s.getRange(2, 1, Math.max(s.getLastRow() - 1, 1), 1).getValues().flat();
  const i = ids.indexOf(id);
  if (i >= 0) s.deleteRow(i + 2);
}

function salvarCfg(cfg) {
  const p = USER(), bancos = cfg.bancos || [];
  bancos.forEach(b => {
    if (b.img) p.setProperty('img_' + b.nome, b.img); else p.deleteProperty('img_' + b.nome);
  });
  // apaga imagens de bancos que foram removidos
  Object.keys(p.getProperties())
    .filter(k => k.indexOf('img_') === 0 && !bancos.some(b => 'img_' + b.nome === k))
    .forEach(k => p.deleteProperty(k));
  const limpo = Object.assign({}, cfg, { bancos: bancos.map(b => ({ nome: b.nome, cor: b.cor })) });
  p.setProperty('cfg', JSON.stringify(limpo));
}
