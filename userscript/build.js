const esbuild = require('esbuild');
const fs = require('fs');

const userscriptHeader = `// ==UserScript==
// @name         Price Drop Notifier
// @namespace    http://tampermonkey.net/
// @version      1.0.0
// @description  Inject price drop notification widget on Amazon and eBay
// @author       You
// @include      https://www.amazon.tld/*/dp/*
// @include      https://www.ebay.tld/itm/*
// @match        https://localhost:8080/*
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @connect      localhost
// @run-at       document-idle
// ==/UserScript==

`;

async function build() {
  try {
    await esbuild.build({
      entryPoints: ['src/index.ts'],
      bundle: true,
      minify: false,
      target: 'es2020',
      format: 'iife',
      outfile: 'dist/price-drop-injector.user.js',
    });

    // Prepend userscript header
    const code = fs.readFileSync('dist/price-drop-injector.user.js', 'utf8');
    fs.writeFileSync('dist/price-drop-injector.user.js', userscriptHeader + code);

    console.log('✅ Userscript built successfully!');
  } catch (error) {
    console.error('❌ Build failed:', error);
    process.exit(1);
  }
}

build();
