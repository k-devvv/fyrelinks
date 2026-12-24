// Last Light runs on three.js's WebGPU build with two small changes that cut the first start
// from about 17 s to 9 s. Each one stops the build if three.js no longer looks as expected.
const fs = require('fs'), path = require('path'), esbuild = require('esbuild'), T = path.resolve('node_modules/three') + path.sep;
const must = (ok, what) => { if (!ok) throw new Error('three.js changed: check the ' + what + ' patch in games/last-light/build.cjs'); };
function patch(c) {
  c = c.replace(/\r\n/g, '\n');
  // 1. Prepare all shaders side by side; three.js waits for each object's shaders in turn.
  const one = /await Promise\.all\( pipelinePromises \);/, end = 'await yieldToMain();\n\n\t\t}', i = c.indexOf('for ( const item of compilationPromises ) {');
  must(i > 0 && one.test(c.slice(i)) && c.slice(i).includes(end), 'shader');
  c = c.slice(0, i) + 'const allPipes = []; ' + c.slice(i).replace(one, 'allPipes.push( ...pipelinePromises );').replace(end, end + '\n\t\tawait Promise.all( allPipes );');
  // 2. Repeated objects always use vertex buffers, so equal shaders have equal text and are prepared once.
  const A = 'if ( uniformBufferSize <= builder.getUniformBufferLimit() ) {', B = 'if ( uniformBufferSize > builder.getUniformBufferLimit() ) {';
  const j = c.indexOf('function createInstanceMatrixNode('), k = c.search(/const instance = [^\n]*Fn\( \( \[ matrices/), a = c.indexOf(A, j), b = c.indexOf(B, k);
  must(j > 0 && k > 0 && a > 0 && a - j < 2500 && b > 0 && b - k < 3500, 'instancing');
  for (const [at, old, now] of [[a, A, 'if ( false ) {'], [b, B, 'if ( true ) {']].sort((x, y) => y[0] - x[0])) c = c.slice(0, at) + now + c.slice(at + old.length);
  return c;
}
const three = { name: 'three', setup(b) {
  b.onResolve({ filter: /^three($|\/)/ }, a => ({ path: path.join(T, a.path === 'three' || a.path === 'three/webgpu' ? 'build/three.webgpu.js' : a.path === 'three/tsl' ? 'build/three.tsl.js' : a.path.replace('three/addons/', 'examples/jsm/').replace(/^three\//, '')) }));
  b.onLoad({ filter: /three\.webgpu\.js$/ }, a => ({ contents: patch(fs.readFileSync(a.path, 'utf8')), loader: 'js' }));
} };
module.exports = (from, to) => esbuild.build({ entryPoints: [path.join(from, 'main.js')], bundle: true, minify: true, format: 'esm', target: 'es2022', legalComments: 'eof', outfile: path.join(to, 'game.js'), plugins: [three] });
