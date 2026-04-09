const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;

const mimeTypes = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.wav': 'audio/wav',
  '.mp4': 'video/mp4',
  '.woff': 'application/font-woff',
  '.ttf': 'application/font-ttf',
  '.eot': 'application/vnd.ms-fontobject',
  '.otf': 'application/font-otf',
  '.wasm': 'application/wasm'
};

const server = http.createServer((request, response) => {
  console.log(`Petición entrante: ${request.url}`);

  const urlBase = request.url.split('?')[0];
  let filePath = '.' + urlBase;
  if (filePath === './') {
    filePath = './index.html';
  }

  const extname = String(path.extname(filePath)).toLowerCase();
  const contentType = mimeTypes[extname] || 'application/octet-stream';

  fs.readFile(filePath, (error, content) => {
    if (error) {
      if (error.code === 'ENOENT') {
        response.writeHead(404, { 'Content-Type': 'text/html' });
        response.end('<h1>404 Not Found</h1><p>Archivo no encontrado en VibeWear.</p>', 'utf-8');
      } else {
        response.writeHead(500);
        response.end('Error interno del servidor: ' + error.code + ' ..\n');
      }
    } else {
      response.writeHead(200, { 'Content-Type': contentType });
      response.end(content, 'utf-8');
    }
  });
});

server.listen(PORT, (error) => {
  if (error) {
    console.log('Hubo un error levantando el servidor:', error);
  } else {
    console.log('\n=======================================');
    console.log(`🚀 VIBEWEAR ESTA CORRIENDO EN VIVO`);
    console.log(`👉 Entra a: http://localhost:${PORT}`);
    console.log('=======================================\n');
  }
});
