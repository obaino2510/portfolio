#!/usr/bin/env node

/**
 * Simple CSS and JS minification script
 * Minifies CSS and JavaScript files for production
 */

const fs = require('fs');
const path = require('path');

/**
 * Minify CSS by removing comments, whitespace, and newlines
 * @param {string} css - CSS content to minify
 * @returns {string} Minified CSS
 */
function minifyCSS(css) {
  return css
    // Remove comments
    .replace(/\/\*[\s\S]*?\*\//g, '')
    // Remove whitespace around selectors and properties
    .replace(/\s*([{}:;,])\s*/g, '$1')
    // Remove newlines
    .replace(/\n/g, '')
    // Remove multiple spaces
    .replace(/\s+/g, ' ')
    // Trim
    .trim();
}

/**
 * Basic JS minification (removes comments and excess whitespace)
 * @param {string} js - JavaScript content to minify
 * @returns {string} Minified JavaScript
 */
function minifyJS(js) {
  return js
    // Remove single-line comments (but preserve URLs)
    .replace(/(?<!:)\/\/.*$/gm, '')
    // Remove multi-line comments
    .replace(/\/\*[\s\S]*?\*\//g, '')
    // Remove excess whitespace
    .replace(/\s+/g, ' ')
    // Trim
    .trim();
}

/**
 * Minify CSS file
 */
function minifyCSSFile() {
  const cssPath = path.join(__dirname, '../src/css/styles.css');
  const outputPath = path.join(__dirname, '../src/css/styles.min.css');
  
  console.log('Minifying CSS...');
  const css = fs.readFileSync(cssPath, 'utf8');
  const minified = minifyCSS(css);
  
  fs.writeFileSync(outputPath, minified);
  
  const originalSize = Buffer.byteLength(css, 'utf8');
  const minifiedSize = Buffer.byteLength(minified, 'utf8');
  const savings = ((1 - minifiedSize / originalSize) * 100).toFixed(2);
  
  console.log(`✓ CSS minified: ${originalSize} bytes → ${minifiedSize} bytes (${savings}% reduction)`);
}

/**
 * Minify all JS files in src/js
 */
function minifyJSFiles() {
  const jsDir = path.join(__dirname, '../src/js');
  const files = fs.readdirSync(jsDir).filter(f => f.endsWith('.js') && !f.endsWith('.test.js') && !f.endsWith('.min.js'));
  
  console.log('Minifying JavaScript files...');
  
  files.forEach(file => {
    const filePath = path.join(jsDir, file);
    const outputPath = path.join(jsDir, file.replace('.js', '.min.js'));
    
    const js = fs.readFileSync(filePath, 'utf8');
    const minified = minifyJS(js);
    
    fs.writeFileSync(outputPath, minified);
    
    const originalSize = Buffer.byteLength(js, 'utf8');
    const minifiedSize = Buffer.byteLength(minified, 'utf8');
    const savings = ((1 - minifiedSize / originalSize) * 100).toFixed(2);
    
    console.log(`  ✓ ${file}: ${originalSize} bytes → ${minifiedSize} bytes (${savings}% reduction)`);
  });
}

// Run minification
try {
  minifyCSSFile();
  minifyJSFiles();
  console.log('\n✓ Minification complete!');
} catch (error) {
  console.error('✗ Minification failed:', error.message);
  process.exit(1);
}
