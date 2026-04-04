/**
 * Main JavaScript Entry Point
 * Initializes all components and sets up the portfolio website
 * 
 * Requirements: All (integration), 10.1, 10.2, 10.3 (error handling)
 */

import { siteConfig } from './config.js';
import ResponsiveLayoutManager from './ResponsiveLayoutManager.js';
import Navigation from './Navigation.js';
import ProfessionalInfoDisplay from './ProfessionalInfoDisplay.js';
import ProjectGallery from './ProjectGallery.js';
import ContactForm from './ContactForm.js';

// Global responsive layout manager instance
let layoutManager;

// Global navigation instance
let navigation;

// Global professional info display instance
let professionalInfoDisplay;

// Global project gallery instance
let projectGallery;

// Global contact form instance
let contactForm;

/**
 * Global error handler for unhandled JavaScript errors
 * Logs errors and prevents page crashes
 */
function setupGlobalErrorHandler() {
  window.addEventListener('error', (event) => {
    console.error('Global error caught:', {
      message: event.message,
      filename: event.filename,
      lineno: event.lineno,
      colno: event.colno,
      error: event.error
    });
    
    // Prevent default error handling that might break the page
    event.preventDefault();
    
    // Show user-friendly message if critical component fails
    showErrorNotification('An error occurred. Some features may not work as expected.');
  });
  
  // Handle unhandled promise rejections
  window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', {
      reason: event.reason,
      promise: event.promise
    });
    
    event.preventDefault();
  });
}

/**
 * Shows a user-friendly error notification
 * @param {string} message - Error message to display
 */
function showErrorNotification(message) {
  // Check if notification already exists
  if (document.querySelector('.error-notification')) return;
  
  const notification = document.createElement('div');
  notification.className = 'error-notification';
  notification.setAttribute('role', 'alert');
  notification.textContent = message;
  
  document.body.appendChild(notification);
  
  // Auto-remove after 5 seconds
  setTimeout(() => {
    notification.remove();
  }, 5000);
}

/**
 * Logs debug information for troubleshooting
 * @param {string} component - Component name
 * @param {string} action - Action being performed
 * @param {Object} data - Additional data to log
 */
function logDebug(component, action, data = {}) {
  // Only log in development (localhost or when explicitly enabled)
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    console.log(`[${component}] ${action}`, data);
  }
}

/**
 * Initialize the portfolio website
 */
function init() {
  try {
    logDebug('Main', 'Initialization started', { config: siteConfig });
    
    // Set up global error handling first
    setupGlobalErrorHandler();
    
    // Initialize responsive layout manager
    layoutManager = new ResponsiveLayoutManager();
    logDebug('Main', 'ResponsiveLayoutManager initialized', { 
      currentBreakpoint: layoutManager.getCurrentBreakpoint() 
    });
    
    // Log breakpoint changes
    layoutManager.onBreakpointChange((newBreakpoint, oldBreakpoint) => {
      logDebug('ResponsiveLayoutManager', 'Breakpoint changed', { 
        from: oldBreakpoint, 
        to: newBreakpoint 
      });
    });
    
    // Set current year in footer
    const currentYearElement = document.getElementById('current-year');
    if (currentYearElement) {
      currentYearElement.textContent = new Date().getFullYear();
    }
    
    // Set footer name
    const footerNameElement = document.getElementById('footer-name');
    if (footerNameElement) {
      footerNameElement.textContent = siteConfig.professionalInfo.name;
    }
    
    // Set portfolio name and title
    const portfolioNameElement = document.getElementById('portfolio-name');
    if (portfolioNameElement) {
      portfolioNameElement.textContent = siteConfig.professionalInfo.name;
    }
    
    const portfolioTitleElement = document.getElementById('portfolio-title');
    if (portfolioTitleElement) {
      portfolioTitleElement.textContent = siteConfig.professionalInfo.title;
    }
    
    // Initialize all components with error handling
    initNavigation();
    initProfessionalInfo();
    initProjectGallery();
    initContactForm();
    
    // Set up component communication
    setupComponentCommunication();
    
    logDebug('Main', 'Initialization completed successfully');
  } catch (error) {
    console.error('Failed to initialize portfolio website:', error);
    showErrorNotification('Failed to load website. Please refresh the page.');
  }
}

/**
 * Set up communication between components
 * Ensures components can interact and respond to each other's events
 */
function setupComponentCommunication() {
  try {
    // Connect responsive layout manager to navigation
    if (layoutManager && navigation) {
      layoutManager.onBreakpointChange((newBreakpoint) => {
        logDebug('ComponentCommunication', 'Notifying navigation of breakpoint change', { 
          breakpoint: newBreakpoint 
        });
      });
    }
    
    // Connect navigation to other components for scroll events
    if (navigation) {
      // Navigation already handles scroll events internally
      logDebug('ComponentCommunication', 'Navigation scroll handling active');
    }
    
    // Set up image error handling for graceful degradation
    setupImageErrorHandling();
    
    logDebug('ComponentCommunication', 'Component communication established');
  } catch (error) {
    console.error('Error setting up component communication:', error);
  }
}

/**
 * Set up graceful degradation for missing images
 * Replaces broken images with placeholder
 */
function setupImageErrorHandling() {
  document.addEventListener('error', (event) => {
    if (event.target.tagName === 'IMG') {
      const img = event.target;
      
      // Prevent infinite loop if placeholder also fails
      if (img.dataset.errorHandled) return;
      img.dataset.errorHandled = 'true';
      
      logDebug('ImageErrorHandling', 'Image failed to load', { 
        src: img.src,
        alt: img.alt 
      });
      
      // Set a placeholder or hide the image gracefully
      img.style.display = 'none';
      
      // Optionally add a placeholder div
      const placeholder = document.createElement('div');
      placeholder.className = 'image-placeholder';
      placeholder.textContent = img.alt || 'Image unavailable';
      img.parentNode?.insertBefore(placeholder, img);
    }
  }, true); // Use capture phase to catch all image errors
}

/**
 * Initialize navigation component
 */
function initNavigation() {
  try {
    const navLinks = document.querySelector('.nav-links');
    if (!navLinks) {
      console.warn('Navigation container not found');
      return;
    }
    
    // Sort navigation items by order
    const sortedNav = [...siteConfig.navigation].sort((a, b) => a.order - b.order);
    
    // Create navigation links
    sortedNav.forEach(item => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = `#${item.id}`;
      a.textContent = item.label;
      a.className = 'nav-link';
      li.appendChild(a);
      navLinks.appendChild(li);
    });
    
    // Initialize Navigation class
    navigation = new Navigation(sortedNav);
    logDebug('Navigation', 'Initialized successfully', { sections: sortedNav.length });
  } catch (error) {
    console.error('Failed to initialize navigation:', error);
    showErrorNotification('Navigation may not work properly.');
  }
}

/**
 * Initialize professional info display component
 */
function initProfessionalInfo() {
  try {
    const professionalInfoContainer = document.getElementById('professional-info');
    if (!professionalInfoContainer) {
      console.warn('Professional info container not found');
      return;
    }
    
    // Create and render professional info display
    professionalInfoDisplay = new ProfessionalInfoDisplay(siteConfig.professionalInfo);
    const professionalInfoElement = professionalInfoDisplay.render();
    
    // Clear container and append rendered element
    professionalInfoContainer.innerHTML = '';
    professionalInfoContainer.appendChild(professionalInfoElement);
    
    logDebug('ProfessionalInfo', 'Initialized successfully');
  } catch (error) {
    console.error('Failed to initialize professional info:', error);
    showErrorNotification('Professional information may not display properly.');
  }
}

/**
 * Initialize project gallery component
 */
function initProjectGallery() {
  try {
    const projectGalleryContainer = document.getElementById('project-gallery');
    if (!projectGalleryContainer) {
      console.warn('Project gallery container not found');
      return;
    }
    
    // Create and render project gallery
    projectGallery = new ProjectGallery(siteConfig.projects);
    const projectGalleryElement = projectGallery.render();
    
    // Clear container and append rendered element
    projectGalleryContainer.innerHTML = '';
    projectGalleryContainer.appendChild(projectGalleryElement);
    
    logDebug('ProjectGallery', 'Initialized successfully', { 
      projects: siteConfig.projects.length 
    });
  } catch (error) {
    console.error('Failed to initialize project gallery:', error);
    showErrorNotification('Projects may not display properly.');
  }
}

/**
 * Initialize contact form component
 */
function initContactForm() {
  try {
    const contactFormContainer = document.getElementById('contact-form-container');
    if (!contactFormContainer) {
      console.warn('Contact form container not found');
      return;
    }
    
    // Create and render contact form
    contactForm = new ContactForm(siteConfig.contactFormEndpoint);
    const contactFormElement = contactForm.render();
    
    // Append the rendered form to the container
    contactFormContainer.innerHTML = '';
    contactFormContainer.appendChild(contactFormElement);
    
    // Populate contact info section
    const contactInfoContainer = document.getElementById('contact-info');
    if (contactInfoContainer) {
      const contactInfoHTML = `
        <h3>Get in Touch</h3>
        <p>Feel free to reach out through the contact form or via the following methods:</p>
        <div class="contact-methods">
          <p><strong>Email:</strong> <a href="mailto:${siteConfig.professionalInfo.email}" aria-label="Send email to ${siteConfig.professionalInfo.email}">${siteConfig.professionalInfo.email}</a></p>
          ${siteConfig.professionalInfo.socialLinks.linkedin ? `<p><strong>LinkedIn:</strong> <a href="${siteConfig.professionalInfo.socialLinks.linkedin}" target="_blank" rel="noopener noreferrer" aria-label="Visit LinkedIn profile (opens in new tab)">View Profile</a></p>` : ''}
          ${siteConfig.professionalInfo.socialLinks.github ? `<p><strong>GitHub:</strong> <a href="${siteConfig.professionalInfo.socialLinks.github}" target="_blank" rel="noopener noreferrer" aria-label="Visit GitHub profile (opens in new tab)">View Profile</a></p>` : ''}
        </div>
      `;
      contactInfoContainer.innerHTML = contactInfoHTML;
    }
    
    logDebug('ContactForm', 'Initialized successfully', { 
      endpoint: siteConfig.contactFormEndpoint 
    });
  } catch (error) {
    console.error('Failed to initialize contact form:', error);
    showErrorNotification('Contact form may not work properly. Please use alternative contact methods.');
  }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

// Export for testing
export { 
  init, 
  initNavigation, 
  initProfessionalInfo, 
  initProjectGallery, 
  initContactForm, 
  setupComponentCommunication,
  setupGlobalErrorHandler,
  layoutManager, 
  navigation, 
  professionalInfoDisplay, 
  projectGallery, 
  contactForm 
};

// Export components for external use
export { default as ResponsiveLayoutManager } from './ResponsiveLayoutManager.js';
export { default as Navigation } from './Navigation.js';
export { default as ProfessionalInfoDisplay } from './ProfessionalInfoDisplay.js';
export { default as ProjectGallery } from './ProjectGallery.js';
export { default as ContactForm } from './ContactForm.js';
