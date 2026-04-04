/**
 * Navigation Component
 * Handles navigation functionality including smooth scrolling,
 * active section highlighting, and mobile menu toggle
 */

class Navigation {
  /**
   * Initialize navigation with section links
   * @param {Array<{id: string, label: string}>} sections - Array of section objects
   */
  constructor(sections) {
    this.sections = sections;
    this.navElement = document.getElementById('navigation');
    this.navLinks = document.querySelector('.nav-links');
    this.mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
    this.currentSection = null;
    this.isScrolling = false;
    
    this.init();
  }
  
  /**
   * Initialize navigation component
   */
  init() {
    // Set up scroll listener for active section highlighting
    this.setupScrollListener();
    
    // Set up mobile menu toggle
    this.setupMobileMenu();
    
    // Set up smooth scroll for navigation links
    this.setupSmoothScroll();
    
    // Set initial active section
    this.updateActiveSection();
  }
  
  /**
   * Set up scroll listener to update active section
   */
  setupScrollListener() {
    let scrollTimeout;
    let ticking = false;
    
    window.addEventListener('scroll', () => {
      // Debounce scroll events for performance
      if (scrollTimeout) {
        clearTimeout(scrollTimeout);
      }
      
      // Use requestAnimationFrame for smooth performance
      if (!ticking) {
        requestAnimationFrame(() => {
          this.updateActiveSection();
          ticking = false;
        });
        ticking = true;
      }
      
      // Fallback debounce for final update
      scrollTimeout = setTimeout(() => {
        this.updateActiveSection();
      }, 150);
    }, { passive: true });
  }
  
  /**
   * Update active section based on current scroll position
   * @param {string} [sectionId] - Optional section ID to set as active
   */
  updateActiveSection(sectionId) {
    if (sectionId) {
      this.setActiveLink(sectionId);
      this.currentSection = sectionId;
      return;
    }
    
    // Find which section is currently in view
    const scrollPosition = window.scrollY + 100; // Offset for better UX
    
    for (let i = this.sections.length - 1; i >= 0; i--) {
      const section = document.getElementById(this.sections[i].id);
      if (section && section.offsetTop <= scrollPosition) {
        if (this.currentSection !== this.sections[i].id) {
          this.setActiveLink(this.sections[i].id);
          this.currentSection = this.sections[i].id;
        }
        break;
      }
    }
  }
  
  /**
   * Set active state on navigation link
   * @param {string} sectionId - Section ID to mark as active
   */
  setActiveLink(sectionId) {
    // Remove active class from all links
    const allLinks = this.navLinks.querySelectorAll('.nav-link');
    allLinks.forEach(link => link.classList.remove('active'));
    
    // Add active class to current link
    const activeLink = this.navLinks.querySelector(`a[href="#${sectionId}"]`);
    if (activeLink) {
      activeLink.classList.add('active');
    }
  }
  
  /**
   * Handle smooth scrolling to target section
   * @param {string} sectionId - ID of section to scroll to
   */
  scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (!section) return;
    
    const startTime = performance.now();
    this.isScrolling = true;
    
    // Close mobile menu if open
    if (this.navLinks.classList.contains('active')) {
      this.toggleMobileMenu();
    }
    
    // Smooth scroll to section with optimized behavior
    section.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
    
    // Update active section immediately
    this.updateActiveSection(sectionId);
    
    // Track scroll completion time using requestAnimationFrame
    const checkScrollEnd = () => {
      const currentTime = performance.now();
      const elapsed = currentTime - startTime;
      
      // Ensure navigation completes within 500ms (requirement 7.4)
      if (elapsed < 500) {
        requestAnimationFrame(checkScrollEnd);
      } else {
        this.isScrolling = false;
      }
    };
    
    requestAnimationFrame(checkScrollEnd);
  }
  
  /**
   * Set up smooth scroll behavior for navigation links
   */
  setupSmoothScroll() {
    this.navLinks.addEventListener('click', (e) => {
      const link = e.target.closest('.nav-link');
      if (!link) return;
      
      e.preventDefault();
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        const sectionId = href.substring(1);
        this.scrollToSection(sectionId);
      }
    });
  }
  
  /**
   * Set up mobile menu toggle functionality
   */
  setupMobileMenu() {
    if (!this.mobileMenuToggle) return;
    
    this.mobileMenuToggle.addEventListener('click', () => {
      this.toggleMobileMenu();
    });
    
    // Support keyboard activation (Enter and Space)
    this.mobileMenuToggle.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.toggleMobileMenu();
      }
    });
    
    // Close mobile menu when clicking outside
    document.addEventListener('click', (e) => {
      if (this.navLinks.classList.contains('active') &&
          !this.navElement.contains(e.target)) {
        this.toggleMobileMenu();
      }
    });
    
    // Close mobile menu on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.navLinks.classList.contains('active')) {
        this.toggleMobileMenu();
        this.mobileMenuToggle.focus();
      }
    });
  }
  
  /**
   * Toggle mobile menu visibility
   */
  toggleMobileMenu() {
    const isExpanded = this.mobileMenuToggle.getAttribute('aria-expanded') === 'true';
    
    this.navLinks.classList.toggle('active');
    this.mobileMenuToggle.setAttribute('aria-expanded', !isExpanded);
  }
}

export default Navigation;
