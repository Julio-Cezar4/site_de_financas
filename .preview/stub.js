// Imita google.script.run com dados de exemplo.
window.google = { script: { get run() {
  let ok = () => {};
  const p = new Proxy({}, { get(_, k) {
    if (k === 'withSuccessHandler') return f => { ok = f; return p; };
    if (k === 'withFailureHandler') return () => p;
    return () => setTimeout(() => ok(k === 'getDados' ? DADOS : undefined), 50);
  } });
  return p;
} } };
const DADOS = {
  url: '#', cfg: { pessoas: ['Mãe', 'Markinhos'], bancos: [{ nome: 'Banco do Brasil', cor: '#fcfc30' }, { nome: 'Bradesco', cor: '#cc092f' }] },
  itens: [
    { id: 'a', desc: 'Pós-Graduação', valor: 262.5, inicio: '2026-09', parcelas: 24, pessoa: '', fim: '', pagos: [], banco: 'Banco do Brasil' },
    { id: 'b', desc: 'Fone JBL', valor: 51.61, inicio: '2026-12', parcelas: 2, pessoa: 'Mãe', fim: '', pagos: [], banco: 'Bradesco' },
    { id: 'c', desc: '200 emprestado', valor: 66.33, inicio: '2027-01', parcelas: 3, pessoa: 'Mãe', fim: '', pagos: [] },
    { id: 'd', desc: 'Colchão Inflável', valor: 55.98, inicio: '2027-01', parcelas: 5, pessoa: 'Mãe', fim: '', pagos: [] },
    { id: 'e', desc: 'Claude', valor: 110, inicio: '2026-12', parcelas: 0, pessoa: '', fim: '', pagos: [] },
    { id: 'f', desc: 'Kindle Unlimited', valor: 24.9, inicio: '2026-11', parcelas: 0, pessoa: '', fim: '', pagos: [], meio: 'vc' }
  ]
};
