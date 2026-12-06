# Site de Finanças

App web do Google Apps Script para acompanhar a fatura do cartão: compras à vista e parceladas, assinaturas, meses pagos e pessoas que dividem o cartão. Cada pessoa que abre o app ganha a própria planilha no Drive.

- `Código.js`: servidor, que lê e grava na planilha (no editor do Apps Script aparece como `Código.gs`).
- `appsscript.json`: manifesto do projeto (fuso horário, permissões do app web).
- `Index.html`: interface.
- `.clasp.json`: liga esta pasta ao projeto do Apps Script.

## Sincronizar com o Apps Script

Requer [Node.js](https://nodejs.org) e o [clasp](https://github.com/google/clasp):

```powershell
npm install -g @google/clasp
clasp login
clasp pull   # baixa o que está no Apps Script (inclui appsscript.json)
clasp push   # envia as alterações locais para o Apps Script
```

Depois do `clasp push`, crie uma nova versão da implantação no editor (Implantar → Gerenciar implantações) para o link público passar a usar o código novo.
