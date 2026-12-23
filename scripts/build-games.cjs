// Bundles each game in games/<slug>/ into public/games/<slug>/. Run: npm run build:games
// Nothing may load from another host: the live Content-Security-Policy blocks it.
const fs = require('fs'), path = require('path'), esbuild = require('esbuild');
for (const slug of fs.readdirSync('games')) {
  const from = path.join('games', slug), to = path.join('public/games', slug);
  if (!fs.existsSync(path.join(from, 'game.js'))) continue;
  fs.mkdirSync(to, { recursive: true });
  esbuild.buildSync({ entryPoints: [path.join(from, 'game.js')], bundle: true, minify: true, format: 'esm', target: 'es2022', legalComments: 'eof', outfile: path.join(to, 'game.js') });
  fs.copyFileSync(path.join(from, 'index.html'), path.join(to, 'index.html'));
  console.log(slug, Math.round(fs.statSync(path.join(to, 'game.js')).size / 1024) + ' KB');
}
