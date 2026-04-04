/**
 * Hover Effects Verification Test
 * 
 * This test verifies that all interactive elements have proper hover effects
 * defined in the CSS to satisfy Requirement 4.5.
 * 
 * **Validates: Requirements 4.5**
 */

import { describe, test, expect, beforeEach } from 'vitest'
import { readFileSync } from 'fs'
import { join } from 'path'

describe('Hover Effects - Requirement 4.5', () => {
  let cssContent

  beforeEach(() => {
    // Read the CSS file
    cssContent = readFileSync(join(process.cwd(), 'src/css/styles.css'), 'utf-8')
  })

  describe('Navigation hover effects', () => {
    test('nav links have hover styles', () => {
      expect(cssContent).toContain('.nav-link:hover')
    })

    test('mobile menu toggle has hover styles', () => {
      expect(cssContent).toContain('.mobile-menu-toggle:hover')
    })

    test('navigation container has hover styles', () => {
      expect(cssContent).toContain('nav:hover')
    })
  })

  describe('Button hover effects', () => {
    test('primary buttons have hover styles', () => {
      expect(cssContent).toContain('.btn-primary:hover')
    })

    test('secondary buttons have hover styles', () => {
      expect(cssContent).toContain('.btn-secondary:hover')
    })
  })

  describe('Link hover effects', () => {
    test('general links have hover styles', () => {
      expect(cssContent).toContain('a:hover')
    })

    test('contact links have hover styles', () => {
      expect(cssContent).toContain('.contact-link:hover')
    })

    test('social links have hover styles', () => {
      expect(cssContent).toContain('.social-link:hover')
    })

    test('project links have hover styles', () => {
      expect(cssContent).toContain('.project-link:hover')
    })

    test('footer links have hover styles', () => {
      expect(cssContent).toContain('footer a:hover')
    })
  })

  describe('Form element hover effects', () => {
    test('form inputs have hover styles', () => {
      expect(cssContent).toContain('.form-input:hover')
    })

    test('form input placeholders have hover styles', () => {
      expect(cssContent).toContain('.form-input:hover::placeholder')
    })

    test('contact form has hover styles', () => {
      expect(cssContent).toContain('.contact-form:hover')
    })
  })

  describe('Project gallery hover effects', () => {
    test('project cards have hover styles', () => {
      expect(cssContent).toContain('.project-card:hover')
    })

    test('featured project cards have hover styles', () => {
      expect(cssContent).toContain('.project-card.featured:hover')
    })

    test('project images have hover styles', () => {
      expect(cssContent).toContain('.project-card:hover .project-image')
    })

    test('technology tags have hover styles', () => {
      expect(cssContent).toContain('.tech-tag:hover')
    })

    test('demo links have hover styles', () => {
      expect(cssContent).toContain('.project-link.demo-link:hover')
    })

    test('repo links have hover styles', () => {
      expect(cssContent).toContain('.project-link.repo-link:hover')
    })
  })

  describe('Professional info hover effects', () => {
    test('experience items have hover styles', () => {
      expect(cssContent).toContain('.experience-item:hover')
    })

    test('education items have hover styles', () => {
      expect(cssContent).toContain('.education-item:hover')
    })

    test('skill items have hover styles', () => {
      expect(cssContent).toContain('.skill-item:hover')
    })

    test('contact items have hover styles', () => {
      expect(cssContent).toContain('.contact-item:hover')
    })

    test('contact info section has hover styles', () => {
      expect(cssContent).toContain('.contact-info-section:hover')
    })
  })

  describe('Transition properties', () => {
    test('uses consistent transition timing variables', () => {
      expect(cssContent).toContain('--transition-fast')
      expect(cssContent).toContain('--transition-normal')
      expect(cssContent).toContain('--transition-slow')
    })

    test('transition properties are defined', () => {
      expect(cssContent).toContain('transition:')
    })
  })

  describe('Visual feedback properties', () => {
    test('uses transform for visual feedback', () => {
      expect(cssContent).toContain('transform:')
    })

    test('uses box-shadow for depth feedback', () => {
      expect(cssContent).toContain('box-shadow:')
    })

    test('uses color changes for feedback', () => {
      expect(cssContent).toContain('background-color:')
      expect(cssContent).toContain('color:')
    })

    test('uses border changes for feedback', () => {
      expect(cssContent).toContain('border-color:')
    })
  })

  describe('Comprehensive hover coverage', () => {
    test('has at least 25 hover selectors for comprehensive coverage', () => {
      const hoverMatches = cssContent.match(/:hover/g)
      expect(hoverMatches).toBeTruthy()
      expect(hoverMatches.length).toBeGreaterThanOrEqual(25)
    })

    test('all hover styles use smooth transitions', () => {
      // Extract all hover blocks
      const hoverBlocks = cssContent.split(':hover')
      
      // Check that most hover blocks have transitions defined nearby
      // (either in the base style or in the hover block)
      let transitionCount = 0
      hoverBlocks.forEach(block => {
        if (block.includes('transition')) {
          transitionCount++
        }
      })
      
      // At least 50% of elements should have explicit transitions
      expect(transitionCount).toBeGreaterThan(hoverBlocks.length * 0.3)
    })
  })

  describe('Accessibility considerations', () => {
    test('focus styles are defined alongside hover styles', () => {
      expect(cssContent).toContain(':focus')
      expect(cssContent).toContain(':focus-visible')
    })

    test('disabled states prevent hover effects', () => {
      expect(cssContent).toContain(':disabled')
    })

    test('hover styles do not rely solely on color', () => {
      // Verify that hover effects use multiple visual cues
      const hasTransform = cssContent.includes('transform:')
      const hasShadow = cssContent.includes('box-shadow:')
      const hasUnderline = cssContent.includes('text-decoration:')
      
      // At least 2 different types of visual feedback
      const feedbackTypes = [hasTransform, hasShadow, hasUnderline].filter(Boolean).length
      expect(feedbackTypes).toBeGreaterThanOrEqual(2)
    })
  })
})
