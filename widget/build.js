const esbuild = require('esbuild');
const fs = require('fs');
const zlib = require('zlib');

const isWatch = process.argv.includes('--watch');

const buildOptions = {
  entryPoints: ['src/index.ts'],
  bundle: true,
  minify: true,
  target: 'es2020',
  format: 'iife',
  globalName: 'PriceDropWidget',
  outfile: 'dist/price-drop-widget.min.js',
  logLevel: 'info',
};

async function build() {
  try {
    if (isWatch) {
      const ctx = await esbuild.context(buildOptions);
      await ctx.watch();
      console.log('👀 Watching for changes...');
    } else {
      await esbuild.build(buildOptions);
      
      // Calculate gzipped size
      const file = fs.readFileSync('dist/price-drop-widget.min.js');
      const gzipped = zlib.gzipSync(file);
      const sizeKB = (gzipped.length / 1024).toFixed(2);
      
      console.log(`\n✅ Build complete!`);
      console.log(`📦 Bundle size: ${(file.length / 1024).toFixed(2)} KB`);
      console.log(`🗜️  Gzipped size: ${sizeKB} KB`);
      
      if (parseFloat(sizeKB) > 12) {
        console.warn('⚠️  Warning: Gzipped size exceeds 12 KB limit!');
      }
    }
  } catch (error) {
    console.error('❌ Build failed:', error);
    process.exit(1);
  }
}

build();
