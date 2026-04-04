/**
 * Tests for main.js integration and error handling
 * Requirements: All (integration), 10.1, 10.2, 10.3 (error handling)
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { JSDOM } from 'jsdom';

describe('Main Integration', () => {
  let dom;
  let document;
  let window;

  beforeEach(() => {
    // Create a fresh DOM for each test
    dom = new JSDOM(`
      <!DOCTYPE html>
      <html>
        <body>
          <nav id="navigation">
            <ul class="nav-links"></ul>
            <button class="mobile-menu-toggle"></button>
          </nav>
          <div id="portfolio-name"></div>
          <div id="portfolio-title"></div>
          <div id="professional-info"></div>
          <div id="project-gallery"></div>
          <div id="contact-form-container"></div>
          <div id="contact-info"></div>
          <div id="current-year"></div>
          <div id="footer-name"></div>
        </body>
      </html>
    `, {
      url: 'http://localhost',
      pretendToBeVisual: true
    });

    document = dom.window.document;
    window = dom.window;
    global.document = document;
    global.window = window;
    global.HTMLElement = window.HTMLElement;
    global.Element = window.Element;
    global.Node = window.Node;
  });

  it('initializes all components successfully', async () => {
    const { init } = await import('./main.js');
    
    // Should not throw
    expect(() => init()).not.toThrow();
    
    // Verify components are initialized
    expect(document.getElementById('current-year').textContent).toBeTruthy();
    expect(document.querySelector('.nav-links').children.length).toBeGreaterThan(0);
  });

  it('sets up global error handler', async () => {
    const { setupGlobalErrorHandler } = await import('./main.js');
    
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    
    setupGlobalErrorHandler();
    
    // Trigger an error event
    const errorEvent = new window.ErrorEvent('error', {
      message: 'Test error',
      filename: 'test.js',
      lineno: 1,
      colno: 1
    });
    
    window.dispatchEvent(errorEvent);
    
    expect(errorSpy).toHaveBeenCalled();
    errorSpy.mockRestore();
  });

  it('handles component initialization errors gracefully', async () => {
    // Remove a required element to trigger error
    document.getElementById('professional-info').remove();
    
    const { initProfessionalInfo } = await import('./main.js');
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    
    // Should not throw, just warn
    expect(() => initProfessionalInfo()).not.toThrow();
    expect(warnSpy).toHaveBeenCalled();
    
    warnSpy.mockRestore();
  });

  it('sets up component communication', async () => {
    const { init, setupComponentCommunication } = await import('./main.js');
    
    init();
    
    // Should not throw
    expect(() => setupComponentCommunication()).not.toThrow();
  });

  it('handles image errors gracefully', async () => {
    const { init } = await import('./main.js');
    
    init();
    
    // Create an image element
    const img = document.createElement('img');
    img.src = 'nonexistent.jpg';
    img.alt = 'Test image';
    document.body.appendChild(img);
    
    // Trigger error event
    const errorEvent = new window.Event('error');
    Object.defineProperty(errorEvent, 'target', { value: img, enumerable: true });
    
    document.dispatchEvent(errorEvent);
    
    // Image should be hidden
    expect(img.style.display).toBe('none');
  });

  it('populates footer with current year', async () => {
    const { init } = await import('./main.js');
    
    init();
    
    const currentYear = new Date().getFullYear().toString();
    expect(document.getElementById('current-year').textContent).toBe(currentYear);
  });

  it('initializes navigation with correct sections', async () => {
    const { init } = await import('./main.js');
    
    init();
    
    const navLinks = document.querySelectorAll('.nav-link');
    expect(navLinks.length).toBeGreaterThan(0);
    
    // Check that navigation links are created
    const aboutLink = Array.from(navLinks).find(link => link.textContent === 'About');
    expect(aboutLink).toBeTruthy();
  });

  it('initializes contact form with endpoint', async () => {
    const { init } = await import('./main.js');
    
    init();
    
    const contactForm = document.querySelector('.contact-form');
    expect(contactForm).toBeTruthy();
  });

  it('handles missing containers gracefully', async () => {
    // Remove all containers
    document.body.innerHTML = '';
    
    const { init } = await import('./main.js');
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    
    // Should not throw
    expect(() => init()).not.toThrow();
    
    warnSpy.mockRestore();
  });
});
