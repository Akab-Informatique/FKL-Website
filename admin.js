// Local site manager: edit texts and photos, rebuild, publish to GitHub.
// Run:  node admin.js   then open http://127.0.0.1:8095
// It only listens on this computer. Do not expose it to a network: it has no login.
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFile } = require('child_process');
const build = require('./build');

const root = __dirname;
const port = Number(process.env.PORT || process.argv[2] || 8095);
const contentFile = path.join(root, 'content', 'content.json');
const photoDir = path.join(root, 'content', 'photos');
const backupDir = path.join(root, 'content', 'backups');
const MAX_BODY = 20 * 1024 * 1024;

const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif',
};

function send(res, status, body, type = 'application/json; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}

function serveFile(res, base, name) {
  const file = path.resolve(base, name);
  if (file !== base && !file.startsWith(base + path.sep)) return send(res, 403, { error: 'Interdit' });
  fs.readFile(file, (err, data) => {
    if (err) return send(res, 404, { error: 'Introuvable' });
    send(res, 200, data, types[path.extname(file).toLowerCase()] || 'application/octet-stream');
  });
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', chunk => {
      size += chunk.length;
      if (size > MAX_BODY) { reject(new Error('Fichier trop gros (20 Mo maximum).')); req.destroy(); return; }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

// Writes the new content, then builds. If the build fails, the previous content comes back.
function save(text) {
  const data = JSON.parse(text);
  if (!data || typeof data !== 'object' || !data.entreprise) throw new Error('Contenu invalide.');
  const previous = fs.readFileSync(contentFile, 'utf8');
  fs.mkdirSync(backupDir, { recursive: true });
  fs.writeFileSync(path.join(backupDir, new Date().toISOString().replace(/[:.]/g, '-') + '.json'), previous);
  fs.readdirSync(backupDir).sort().slice(0, -30).forEach(f => fs.rmSync(path.join(backupDir, f)));
  fs.writeFileSync(contentFile, JSON.stringify(data, null, 2) + '\n');
  try {
    return build();
  } catch (err) {
    fs.writeFileSync(contentFile, previous);
    build();
    throw err;
  }
}

function imageExtension(b) {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return '.jpg';
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return '.png';
  if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') return '.webp';
  return null;
}

const git = args => new Promise((resolve, reject) => {
  execFile('git', args, { cwd: root, timeout: 90000, env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } }, (err, stdout, stderr) => {
    if (err) reject(new Error((stderr || stdout || err.message).trim()));
    else resolve(stdout.trim());
  });
});

async function publish() {
  build();
  await git(['add', '--all', '--', 'content', 'site']);
  const changed = await git(['diff', '--cached', '--name-only', '--', 'content', 'site']);
  if (changed) await git(['commit', '-m', 'Mise à jour du contenu du site', '--', 'content', 'site']);
  await git(['push']);
  return changed ? 'Modifications envoyées sur GitHub.' : 'Rien de nouveau à envoyer. GitHub est à jour.';
}

const server = http.createServer(async (req, res) => {
  // Refuse requests addressed to another name (DNS rebinding) and writes coming from other sites.
  const hosts = [`127.0.0.1:${port}`, `localhost:${port}`];
  if (!hosts.includes(req.headers.host)) return send(res, 403, { error: 'Interdit' });
  let url;
  try { url = decodeURIComponent(req.url.split('?')[0]); } catch { return send(res, 400, { error: 'Adresse invalide' }); }

  if (req.method === 'GET') {
    if (url === '/') return serveFile(res, path.join(root, 'admin'), 'index.html');
    if (url === '/admin.js' || url === '/admin.css') return serveFile(res, path.join(root, 'admin'), url.slice(1));
    if (url === '/api/content') return send(res, 200, fs.readFileSync(contentFile, 'utf8'));
    if (url.startsWith('/photos/')) return serveFile(res, photoDir, url.slice(8));
    if (url.startsWith('/site/')) return serveFile(res, path.join(root, 'site'), url.slice(6) || 'index.html');
    return send(res, 404, { error: 'Introuvable' });
  }

  const ownPage = req.headers['x-fkl-admin'] === '1' && hosts.some(h => req.headers.origin === 'http://' + h);
  if (req.method !== 'POST' || !ownPage) return send(res, 403, { error: 'Interdit' });
  try {
    if (url === '/api/content') {
      const result = save((await readBody(req)).toString('utf8'));
      return send(res, 200, result);
    }
    if (url === '/api/photo') {
      const body = await readBody(req);
      const ext = imageExtension(body);
      if (!ext) return send(res, 400, { error: 'Format refusé : utilisez une photo JPG, PNG ou WebP.' });
      const name = crypto.createHash('sha256').update(body).digest('hex').slice(0, 32) + ext;
      fs.mkdirSync(photoDir, { recursive: true });
      fs.writeFileSync(path.join(photoDir, name), body);
      return send(res, 200, { name });
    }
    if (url === '/api/publish') return send(res, 200, { message: await publish() });
    return send(res, 404, { error: 'Introuvable' });
  } catch (err) {
    send(res, 500, { error: err.message });
  }
});

server.listen(port, '127.0.0.1', () => console.log(`Gestion du site : http://127.0.0.1:${port}`));
