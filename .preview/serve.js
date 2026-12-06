// Servidor local só para testar a interface com dados de exemplo (não vai para o Apps Script).
const http = require('http'), fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..');
const stub = fs.readFileSync(path.join(__dirname, 'stub.js'), 'utf8');
http.createServer((req, res) => {
  const html = fs.readFileSync(path.join(raiz, 'Index.html'), 'utf8')
    .replace('<script>', '<script>' + stub + '</script>\n<script>');
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(html);
}).listen(5577);
