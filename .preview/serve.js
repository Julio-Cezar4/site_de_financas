// Servidor local só para testar a interface com dados de exemplo (não vai para o Apps Script).
const http = require('http'), fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..');
http.createServer((req, res) => {
  // /logos/arquivo.png → imagens de origem dos ícones (pasta fora do Git)
  const m = req.url.match(/^\/logos\/([\w-]+\.png)$/);
  if (m) {
    const f = path.join(__dirname, 'logos', m[1]);
    if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': 'image/png' });
    return res.end(fs.readFileSync(f));
  }
  // POST /salvar-icones → grava os ícones gerados no navegador (usado ao preparar os logos)
  if (req.method === 'POST' && req.url === '/salvar-icones') {
    let corpo = ''; req.on('data', d => corpo += d);
    return req.on('end', () => { fs.writeFileSync(path.join(__dirname, 'logos', 'icones.json'), corpo); res.end('ok'); });
  }
  const stub = fs.readFileSync(path.join(__dirname, 'stub.js'), 'utf8');
  const html = fs.readFileSync(path.join(raiz, 'Index.html'), 'utf8')
    .replace('<script>', '<script>' + stub + '</script>\n<script>');
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(html);
}).listen(5577);
