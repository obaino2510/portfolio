/**
 * Unit tests for ResponsiveLayoutManager
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import ResponsiveLayoutManager from './ResponsiveLayoutManager.js';

describe('ResponsiveLayoutManager', () => {
  let layoutManager;
  let originalInnerWidth;

  beforeEach(() => {
    // Store original innerWidth
    originalInnerWidth = window.innerWidth;
    layoutManager = new ResponsiveLayoutManager();
  });

  afterEach(() => {
    // Restore original innerWidth
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: originalInnerWidth
    });
  });

  describe('getCurrentBreakpoint', () => {
    it('returns mobile for width 320px', () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 320
      });
      
      const breakpoint = layoutManager.getCurrentBreakpoint();
      expect(breakpoint).toBe('mobile');
    });

    it('returns mobile for width 767px', () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 767
      });
      
      const breakpoint = layoutManager.getCurrentBreakpoint();
      expect(breakpoint).toBe('mobile');
    });

    it('returns tablet for width 768px', () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 768
      });
      
      const breakpoint = layoutManager.getCurrentBreakpoint();
      expect(breakpoint).toBe('tablet');
    });

    it('returns tablet for width 1023px', () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 1023
      });
      
      const breakpoint = layoutManager.getCurrentBreakpoint();
      expect(breakpoint).toBe('tablet');
    });

    it('returns desktop for width 1024px', () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 1024
      });
      
      const breakpoint = layoutManager.getCurrentBreakpoint();
      expect(breakpoint).toBe('desktop');
    });

    it('returns desktop for width 1919px', () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 1919
      });
      
      const breakpoint = layoutManager.getCurrentBreakpoint();
      expect(breakpoint).toBe('desktop');
    });

    it('returns large for width 1920px', () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 1920
      });
      
      const breakpoint = layoutManager.getCurrentBreakpoint();
      expect(breakpoint).toBe('large');
    });

    it('returns large for width 2560px', () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 2560
      });
      
      const breakpoint = layoutManager.getCurrentBreakpoint();
      expect(breakpoint).toBe('large');
    });
  });

  describe('onBreakpointChange', () => {
    it('registers callback for breakpoint changes', () => {
      const callback = vi.fn();
      layoutManager.onBreakpointChange(callback);
      
      expect(layoutManager.callbacks).toContain(callback);
    });

    it('throws error if callback is not a function', () => {
      expect(() => {
        layoutManager.onBreakpointChange('not a function');
      }).toThrow('Callback must be a function');
    });

    it('returns unsubscribe function', () => {
      const callback = vi.fn();
      const unsubscribe = layoutManager.onBreakpointChange(callback);
      
      expect(typeof unsubscribe).toBe('function');
      expect(layoutManager.callbacks).toContain(callback);
      
      unsubscribe();
      expect(layoutManager.callbacks).not.toContain(callback);
    });

    it('calls callback when breakpoint changes', (done) => {
      // Set initial width to mobile
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 500
      });
      
      layoutManager = new ResponsiveLayoutManager();
      
      const callback = vi.fn((newBreakpoint, oldBreakpoint) => {
        expect(oldBreakpoint).toBe('mobile');
        expect(newBreakpoint).toBe('tablet');
        done();
      });
      
      layoutManager.onBreakpointChange(callback);
      
      // Change width to tablet
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 800
      });
      
      // Trigger resize event
      window.dispatchEvent(new Event('resize'));
      
      // Wait for debounce
      setTimeout(() => {
        expect(callback).toHaveBeenCalled();
      }, 150);
    });
  });

  describe('isBreakpoint', () => {
    it('returns true when current breakpoint matches', () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 768
      });
      
      layoutManager = new ResponsiveLayoutManager();
      expect(layoutManager.isBreakpoint('tablet')).toBe(true);
    });

    it('returns false when current breakpoint does not match', () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 768
      });
      
      layoutManager = new ResponsiveLayoutManager();
      expect(layoutManager.isBreakpoint('mobile')).toBe(false);
    });
  });

  describe('isMobile', () => {
    it('returns true for mobile breakpoint', () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 500
      });
      
      layoutManager = new ResponsiveLayoutManager();
      expect(layoutManager.isMobile()).toBe(true);
    });

    it('returns true for tablet breakpoint', () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 800
      });
      
      layoutManager = new ResponsiveLayoutManager();
      expect(layoutManager.isMobile()).toBe(true);
    });

    it('returns false for desktop breakpoint', () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 1200
      });
      
      layoutManager = new ResponsiveLayoutManager();
      expect(layoutManager.isMobile()).toBe(false);
    });
  });

  describe('isDesktop', () => {
    it('returns true for desktop breakpoint', () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 1200
      });
      
      layoutManager = new ResponsiveLayoutManager();
      expect(layoutManager.isDesktop()).toBe(true);
    });

    it('returns true for large breakpoint', () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 2000
      });
      
      layoutManager = new ResponsiveLayoutManager();
      expect(layoutManager.isDesktop()).toBe(true);
    });

    it('returns false for mobile breakpoint', () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 500
      });
      
      layoutManager = new ResponsiveLayoutManager();
      expect(layoutManager.isDesktop()).toBe(false);
    });
  });
});
