const http = require('http');
const fs = require('fs');
const path = require('path');

const root = __dirname;
const port = 8765;
const types = { '.html': 'text/html; charset=utf-8', '.drawio': 'application/xml; charset=utf-8', '.svg': 'image/svg+xml' };

http.createServer((req, res) => {
  const file = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); res.end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'text/plain; charset=utf-8' });
    res.end(data);
  });
}).listen(port, '127.0.0.1', () => console.log('Serving ' + root + ' on http://127.0.0.1:' + port));
