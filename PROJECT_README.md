# Portfolio Website

A professional portfolio website showcasing work experience, projects, and skills.

## Project Structure

```
portfolio-website/
├── api/                    # Serverless functions
│   └── contact.js         # Contact form handler
├── public/                # Static assets
│   └── index.html        # Main HTML file
├── src/                   # Source files
│   ├── css/
│   │   └── styles.css    # Main stylesheet with CSS variables
│   └── js/
│       ├── config.js     # Site configuration
│       └── main.js       # Main JavaScript entry point
├── package.json          # Project dependencies
└── vitest.config.js      # Test configuration
```

## Technology Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Serverless functions (Vercel/Netlify/AWS Lambda)
- **Testing**: Vitest, fast-check (property-based testing)
- **Hosting**: Static hosting with CDN

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

This will start a local development server. Open your browser to view the site.

### Testing

```bash
# Run tests once
npm test

# Run tests in watch mode
npm run test:watch
```

## Configuration

Edit `src/js/config.js` to customize:
- Personal information (name, title, bio)
- Work experience and education
- Skills and technologies
- Projects portfolio
- Social media links
- Theme colors
- Navigation structure

## Features

- ✅ Responsive design (mobile-first)
- ✅ Semantic HTML structure
- ✅ Accessible (WCAG AA compliant)
- ✅ Professional typography and color scheme
- ✅ Contact form with email integration
- ✅ Project showcase gallery
- ✅ Smooth scrolling navigation
- ✅ Performance optimized

## Requirements

- Node.js 16+ (for development and testing)
- Modern web browser with ES6+ support

## Deployment

The site can be deployed to:
- Vercel
- Netlify
- GitHub Pages
- AWS S3 + CloudFront

See deployment documentation for your chosen platform.

## License

MIT
