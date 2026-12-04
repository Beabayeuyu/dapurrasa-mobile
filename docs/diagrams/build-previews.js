// Builds simple browser preview pages (viewer.diagrams.net) for the two diagrams.
const fs = require('fs');
const path = require('path');

const dir = __dirname;
const pages = [
  ['dapurrasa-business-flow.drawio', 'preview-business-flow.html', 'DapurRasa Business Flow'],
  ['dapurrasa-erd.drawio', 'preview-erd.html', 'DapurRasa ERD']
];

for (const [src, out, title] of pages) {
  const xml = fs.readFileSync(path.join(dir, src), 'utf8');
  const cfg = JSON.stringify({ xml, nav: true, resize: true, toolbar: 'zoom layers lightbox', 'toolbar-nohide': false });
  const html = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${title}</title>
<style>
  html, body { margin: 0; height: 100%; background: #fbf9f5; font-family: system-ui, sans-serif; }
  .bar { padding: 10px 16px; background: #2c1e16; color: #fff; font-size: 13px; }
  .bar b { color: #ffb595; }
  #graph { width: 100%; height: calc(100% - 40px); }
</style>
</head>
<body>
<div class="bar"><b>${title}</b> — preview. Buka file <code>dapurrasa-business-flow-and-erd.drawio</code> di app.diagrams.net untuk mengedit / export.</div>
<div id="graph" class="mxgraph"></div>
<script id="cfg" type="application/json">${cfg.replace(/</g, '\\u003c')}</script>
<script>
  (function () {
    var el = document.getElementById('graph');
    el.setAttribute('data-mxgraph', document.getElementById('cfg').textContent);
  })();
</script>
<script src="https://viewer.diagrams.net/js/viewer-static.min.js"></script>
</body>
</html>
`;
  fs.writeFileSync(path.join(dir, out), html, 'utf8');
  console.log('Wrote ' + out);
}
