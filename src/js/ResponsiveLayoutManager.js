/**
 * ResponsiveLayoutManager
 * Manages responsive behavior across breakpoints
 * Detects current breakpoint and notifies listeners of changes
 */

class ResponsiveLayoutManager {
  /**
   * Breakpoint definitions matching CSS media queries
   */
  static BREAKPOINTS = {
    mobile: { min: 320, max: 767 },
    tablet: { min: 768, max: 1023 },
    desktop: { min: 1024, max: 1919 },
    large: { min: 1920, max: Infinity }
  };

  constructor() {
    this.callbacks = [];
    this.currentBreakpoint = this.getCurrentBreakpoint();
    this.initListeners();
  }

  /**
   * Returns the current breakpoint based on window width
   * @returns {'mobile' | 'tablet' | 'desktop' | 'large'}
   */
  getCurrentBreakpoint() {
    const width = window.innerWidth;
    
    if (width >= ResponsiveLayoutManager.BREAKPOINTS.large.min) {
      return 'large';
    } else if (width >= ResponsiveLayoutManager.BREAKPOINTS.desktop.min) {
      return 'desktop';
    } else if (width >= ResponsiveLayoutManager.BREAKPOINTS.tablet.min) {
      return 'tablet';
    } else {
      return 'mobile';
    }
  }

  /**
   * Registers a callback for breakpoint changes
   * @param {Function} callback - Function to call when breakpoint changes
   * @returns {Function} Unsubscribe function
   */
  onBreakpointChange(callback) {
    if (typeof callback !== 'function') {
      throw new Error('Callback must be a function');
    }
    
    this.callbacks.push(callback);
    
    // Return unsubscribe function
    return () => {
      const index = this.callbacks.indexOf(callback);
      if (index > -1) {
        this.callbacks.splice(index, 1);
      }
    };
  }

  /**
   * Initialize resize event listener
   * @private
   */
  initListeners() {
    let resizeTimeout;
    
    window.addEventListener('resize', () => {
      // Debounce resize events
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        this.checkBreakpointChange();
      }, 100);
    });
  }

  /**
   * Check if breakpoint has changed and notify callbacks
   * @private
   */
  checkBreakpointChange() {
    const newBreakpoint = this.getCurrentBreakpoint();
    
    if (newBreakpoint !== this.currentBreakpoint) {
      const oldBreakpoint = this.currentBreakpoint;
      this.currentBreakpoint = newBreakpoint;
      
      // Notify all registered callbacks
      this.callbacks.forEach(callback => {
        try {
          callback(newBreakpoint, oldBreakpoint);
        } catch (error) {
          console.error('Error in breakpoint change callback:', error);
        }
      });
    }
  }

  /**
   * Check if current breakpoint matches the given breakpoint
   * @param {string} breakpoint - Breakpoint to check
   * @returns {boolean}
   */
  isBreakpoint(breakpoint) {
    return this.currentBreakpoint === breakpoint;
  }

  /**
   * Check if current breakpoint is mobile or tablet
   * @returns {boolean}
   */
  isMobile() {
    return this.currentBreakpoint === 'mobile' || this.currentBreakpoint === 'tablet';
  }

  /**
   * Check if current breakpoint is desktop or large
   * @returns {boolean}
   */
  isDesktop() {
    return this.currentBreakpoint === 'desktop' || this.currentBreakpoint === 'large';
  }
}

export default ResponsiveLayoutManager;
