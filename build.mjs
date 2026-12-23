// Bundles everything, fonts included, into one HTML file that also works offline.
import { build } from 'esbuild'; import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const js = (await build({ entryPoints: ['src/ui/app.js'], bundle: true, minify: true, format: 'iife', target: 'es2022', write: false })).outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const font = (family, pkg, w) => `@font-face{font-family:"${family}";font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${readFileSync(`node_modules/@fontsource/${pkg}/files/${pkg}-latin-${w}-normal.woff2`).toString('base64')}) format("woff2")}`;
const css = [font('Marcellus', 'marcellus', 400), ...[400, 500, 700].map(w => font('Alegreya Sans', 'alegreya-sans', w)), (await build({ entryPoints: ['src/ui/style.css'], minify: true, write: false })).outputFiles[0].text].join('');
const sign = readFileSync('src/signature.js', 'utf8').replace(/^\/\*[\s\S]*?\*\/\n/, ''); // the marks every project shares, copied from the home page repo
const html = readFileSync('src/index.html', 'utf8').replace('/*CSS*/', () => css).replace('/*SIGN*/', () => sign).replace('/*JS*/', () => js);
mkdirSync('docs', { recursive: true }); writeFileSync('docs/index.html', html); writeFileSync('docs/.nojekyll', ''); console.log('docs/index.html', Math.round(html.length / 1024) + ' KB');
