const fs = require('fs');
const path = require('path');

const dir = __dirname;
const read = (f) => fs.readFileSync(path.join(dir, f), 'utf8');
const pages = [
  read('dapurrasa-business-flow.drawio'),
  read('dapurrasa-erd.drawio')
].map((xml) => {
  const m = xml.match(/<diagram[\s\S]*?<\/diagram>/);
  if (!m) throw new Error('No <diagram> found');
  return m[0];
});

const out = `<mxfile host="app.diagrams.net" modified="2026-12-02T00:00:00.000Z" agent="DapurRasa diagram generator" version="24.7.17" type="device">
${pages.join('\n')}
</mxfile>
`;

fs.writeFileSync(path.join(dir, 'dapurrasa-business-flow-and-erd.drawio'), out, 'utf8');
console.log('Wrote dapurrasa-business-flow-and-erd.drawio (2 pages)');
