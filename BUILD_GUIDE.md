# Build & Deployment Guide

## Quick Start

### Development Mode
```bash
npm run dev
```
- Uses unminified assets
- Easier debugging
- Hot reload with serve

### Production Build
```bash
npm run build
```
- Creates minified CSS and JS files
- Reduces file sizes by 25-45%
- Optimizes for production deployment

## Build Output

After running `npm run build`, you'll have:

```
src/css/
  ├── styles.css           (34KB - development)
  └── styles.min.css       (26KB - production) ✨

src/js/
  ├── ContactForm.js       (10KB - development)
  ├── ContactForm.min.js   (7KB - production) ✨
  ├── Navigation.js        (6KB - development)
  ├── Navigation.min.js    (3KB - production) ✨
  └── ... (other minified files)

public/
  ├── index.html           (development version)
  └── index.prod.html      (production version) ✨
```

## Deployment Steps

### 1. Build Production Assets
```bash
npm run build
```

### 2. Verify Build
```bash
# Check minified files exist
ls -lh src/css/*.min.css src/js/*.min.js

# Run tests
npm test
```

### 3. Deploy Files

**Option A: Deploy Everything**
```bash
# Copy all files to your web server
rsync -av public/ user@server:/var/www/html/
rsync -av src/ user@server:/var/www/html/src/
```

**Option B: Deploy Production Only**
```bash
# Rename production HTML
cp public/index.prod.html public/index.html

# Deploy
rsync -av public/ user@server:/var/www/html/
rsync -av src/css/*.min.css user@server:/var/www/html/src/css/
rsync -av src/js/*.min.js user@server:/var/www/html/src/js/
```

## Performance Checklist

Before deploying, verify:

- [ ] Run `npm run build` successfully
- [ ] All tests pass (`npm test`)
- [ ] Minified files exist in `src/css/` and `src/js/`
- [ ] Production HTML uses `.min.css` and `.min.js` files
- [ ] Critical CSS is inlined in HTML `<head>`
- [ ] No external CDN resources
- [ ] Images are optimized and use lazy loading

## Testing Production Build

### Local Testing
```bash
# Serve production files
npx serve public

# Open in browser
open http://localhost:3000/index.prod.html
```

### Performance Testing
1. Open Chrome DevTools
2. Go to Lighthouse tab
3. Run performance audit
4. Verify:
   - Performance score > 90
   - FCP < 1.5s
   - LCP < 2.5s
   - TTI < 3.0s

### Network Testing
1. Open Chrome DevTools Network tab
2. Reload page
3. Verify:
   - Total size < 100KB
   - Load time < 3s
   - 0 external requests

## File Size Comparison

| File | Development | Production | Savings |
|------|-------------|------------|---------|
| CSS | 34KB | 26KB | 25% |
| JavaScript | 47KB | 31KB | 34% |
| **Total** | **81KB** | **57KB** | **30%** |

With gzip compression:
- Development: ~25KB
- Production: ~21KB
- **Savings: 16%**

## Troubleshooting

### Build Fails
```bash
# Check Node.js version
node --version  # Should be >= 14

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Try build again
npm run build
```

### Tests Fail
```bash
# Run tests with verbose output
npm test -- --reporter=verbose

# Run specific test file
npm test -- performance.test.js
```

### Minified Files Missing
```bash
# Ensure scripts directory exists
mkdir -p scripts

# Check minify script is executable
chmod +x scripts/minify.js

# Run build
npm run build
```

## Continuous Integration

### GitHub Actions Example
```yaml
name: Build and Test

on: [push, pull_request]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: npm install
      - run: npm test
      - run: npm run build
      - run: ls -lh src/css/*.min.css src/js/*.min.js
```

## Production Checklist

Before going live:

- [ ] Run `npm run build`
- [ ] All tests pass
- [ ] Lighthouse score > 90
- [ ] Load time < 3 seconds
- [ ] Navigation < 500ms
- [ ] No console errors
- [ ] Mobile responsive
- [ ] Accessibility compliant
- [ ] Cross-browser tested
- [ ] HTTPS enabled
- [ ] Compression enabled (gzip/brotli)

## Monitoring

After deployment, monitor:

1. **Performance Metrics**
   - Use Google Analytics
   - Track page load times
   - Monitor Core Web Vitals

2. **Error Tracking**
   - Set up error logging
   - Monitor console errors
   - Track failed requests

3. **User Experience**
   - Collect user feedback
   - Monitor bounce rates
   - Track conversion rates

## Optimization Tips

1. **Enable Server Compression**
   ```nginx
   # Nginx example
   gzip on;
   gzip_types text/css application/javascript;
   ```

2. **Set Cache Headers**
   ```nginx
   # Cache static assets for 1 year
   location ~* \.(css|js)$ {
     expires 1y;
     add_header Cache-Control "public, immutable";
   }
   ```

3. **Use HTTP/2**
   - Enables multiplexing
   - Reduces latency
   - Better performance

## Support

For issues or questions:
- Check `PERFORMANCE.md` for detailed documentation
- Review `TASK_13_SUMMARY.md` for implementation details
- Run `npm test` to verify functionality
