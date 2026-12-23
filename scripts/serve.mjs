import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';

const files = new Map([
  ['/', ['index.html', 'text/html']],
  ['/index.html', ['index.html', 'text/html']],
  ['/style.css', ['style.css', 'text/css']],
  ['/src/game.js', ['src/game.js', 'text/javascript']],
  ['/src/input.js', ['src/input.js', 'text/javascript']],
  ['/src/main.js', ['src/main.js', 'text/javascript']],
  ['/src/renderer.js', ['src/renderer.js', 'text/javascript']],
  ['/src/storage.js', ['src/storage.js', 'text/javascript']],
]);

const server = createServer(async (request, response) => {
  const [path] = request.url.split('?');
  const asset = files.get(path);
  if (!asset) {
    response.writeHead(404).end();
    return;
  }

  const [file, type] = asset;
  try {
    const content = await readFile(new URL('../' + file, import.meta.url));
    response.writeHead(200, { 'Content-Type': type + '; charset=utf-8' }).end(content);
  } catch (error) {
    console.error(error);
    response.writeHead(500).end();
  }
});

server.listen(8000, '127.0.0.1', () => {
  console.log('Coil Garden: http://127.0.0.1:8000');
});
