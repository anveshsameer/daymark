const { createServer } = require('node:http');
const { readFile } = require('node:fs/promises');
const { join } = require('node:path');

const files = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/index.html': ['index.html', 'text/html; charset=utf-8'],
  '/styles.css': ['styles.css', 'text/css; charset=utf-8'],
  '/app.js': ['app.js', 'text/javascript; charset=utf-8'],
  '/task-store.js': ['task-store.js', 'text/javascript; charset=utf-8'],
};
async function serveFile(request, response) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' });
    response.end();
    return;
  }
  const path = request.url.split('?', 1)[0];
  if (!Object.hasOwn(files, path)) {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Not found');
    return;
  }

  try {
    const [file, type] = files[path];
    const content = await readFile(join(__dirname, file));
    response.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' });
    response.end(content);
  } catch {
    response.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Could not read the local app file.');
  }
}

function startServer(port) {
  return createServer(serveFile).listen(port, '127.0.0.1');
}

if (require.main === module) {
  const server = startServer(Number(process.env.PORT ?? 4173));
  server.once('listening', () => {
    console.log(`Daymark is running locally at http://127.0.0.1:${server.address().port}`);
  });
}

module.exports = { startServer };
