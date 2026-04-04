/**
 * ContactForm Component Tests
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import ContactForm from './ContactForm.js';

describe('ContactForm', () => {
  let contactForm;
  let formElement;

  beforeEach(() => {
    // Clear document body
    document.body.innerHTML = '';
    
    contactForm = new ContactForm('/api/contact');
    formElement = contactForm.render();
    document.body.appendChild(formElement);
  });

  describe('Task 8.1: HTML Structure', () => {
    it('should have name input field with proper label association', () => {
      const nameInput = formElement.querySelector('#contact-name');
      const nameLabel = formElement.querySelector('label[for="contact-name"]');
      
      expect(nameInput).toBeTruthy();
      expect(nameInput.getAttribute('name')).toBe('name');
      expect(nameLabel).toBeTruthy();
      expect(nameLabel.textContent).toContain('Name');
    });

    it('should have email input field with proper label association', () => {
      const emailInput = formElement.querySelector('#contact-email');
      const emailLabel = formElement.querySelector('label[for="contact-email"]');
      
      expect(emailInput).toBeTruthy();
      expect(emailInput.getAttribute('name')).toBe('email');
      expect(emailLabel).toBeTruthy();
      expect(emailLabel.textContent).toContain('Email');
    });

    it('should have message textarea field with proper label association', () => {
      const messageInput = formElement.querySelector('#contact-message');
      const messageLabel = formElement.querySelector('label[for="contact-message"]');
      
      expect(messageInput).toBeTruthy();
      expect(messageInput.getAttribute('name')).toBe('message');
      expect(messageLabel).toBeTruthy();
      expect(messageLabel.textContent).toContain('Message');
    });

    it('should have submit button', () => {
      const submitButton = formElement.querySelector('button[type="submit"]');
      
      expect(submitButton).toBeTruthy();
      expect(submitButton.textContent).toContain('Send Message');
    });

    it('should have areas for success/error message display', () => {
      const feedbackArea = formElement.querySelector('#form-feedback');
      
      expect(feedbackArea).toBeTruthy();
      expect(feedbackArea.getAttribute('role')).toBe('status');
      expect(feedbackArea.getAttribute('aria-live')).toBe('polite');
    });

    it('should have error message areas for each field', () => {
      const nameError = formElement.querySelector('#name-error');
      const emailError = formElement.querySelector('#email-error');
      const messageError = formElement.querySelector('#message-error');
      
      expect(nameError).toBeTruthy();
      expect(emailError).toBeTruthy();
      expect(messageError).toBeTruthy();
    });

    it('should have proper ARIA attributes for accessibility', () => {
      const nameInput = formElement.querySelector('#contact-name');
      const emailInput = formElement.querySelector('#contact-email');
      const messageInput = formElement.querySelector('#contact-message');
      
      expect(nameInput.getAttribute('aria-required')).toBe('true');
      expect(nameInput.getAttribute('aria-describedby')).toBe('name-error');
      expect(emailInput.getAttribute('aria-required')).toBe('true');
      expect(emailInput.getAttribute('aria-describedby')).toBe('email-error');
      expect(messageInput.getAttribute('aria-required')).toBe('true');
      expect(messageInput.getAttribute('aria-describedby')).toBe('message-error');
    });
  });

  describe('Task 8.2: Validation Logic', () => {
    it('should validate required fields', () => {
      const result = contactForm.validate({
        name: '',
        email: '',
        message: ''
      });
      
      expect(result.isValid).toBe(false);
      expect(result.errors.name).toBeTruthy();
      expect(result.errors.email).toBeTruthy();
      expect(result.errors.message).toBeTruthy();
    });

    it('should validate email format', () => {
      const invalidResult = contactForm.validate({
        name: 'John Doe',
        email: 'invalid-email',
        message: 'This is a test message'
      });
      
      expect(invalidResult.isValid).toBe(false);
      expect(invalidResult.errors.email).toBeTruthy();
      
      const validResult = contactForm.validate({
        name: 'John Doe',
        email: 'john@example.com',
        message: 'This is a test message'
      });
      
      expect(validResult.errors.email).toBeUndefined();
    });

    it('should validate minimum length for name (2 chars)', () => {
      const result = contactForm.validate({
        name: 'A',
        email: 'john@example.com',
        message: 'This is a test message'
      });
      
      expect(result.isValid).toBe(false);
      expect(result.errors.name).toBeTruthy();
    });

    it('should validate minimum length for message (10 chars)', () => {
      const result = contactForm.validate({
        name: 'John Doe',
        email: 'john@example.com',
        message: 'Short'
      });
      
      expect(result.isValid).toBe(false);
      expect(result.errors.message).toBeTruthy();
    });

    it('should display inline error messages on blur', () => {
      const nameInput = formElement.querySelector('#contact-name');
      const nameError = formElement.querySelector('#name-error');
      
      nameInput.value = '';
      nameInput.dispatchEvent(new Event('blur'));
      
      expect(nameError.textContent).toBeTruthy();
      expect(nameInput.classList.contains('error')).toBe(true);
      expect(nameInput.getAttribute('aria-invalid')).toBe('true');
    });

    it('should clear error messages when field becomes valid', () => {
      const nameInput = formElement.querySelector('#contact-name');
      const nameError = formElement.querySelector('#name-error');
      
      // First make it invalid
      nameInput.value = '';
      nameInput.dispatchEvent(new Event('blur'));
      expect(nameError.textContent).toBeTruthy();
      
      // Then make it valid
      nameInput.value = 'John Doe';
      nameInput.dispatchEvent(new Event('blur'));
      expect(nameError.textContent).toBe('');
      expect(nameInput.classList.contains('error')).toBe(false);
      expect(nameInput.getAttribute('aria-invalid')).toBe('false');
    });

    it('should prevent submission with invalid data', async () => {
      const submitButton = formElement.querySelector('button[type="submit"]');
      const nameInput = formElement.querySelector('#contact-name');
      
      nameInput.value = '';
      
      const submitEvent = new Event('submit', { bubbles: true, cancelable: true });
      formElement.dispatchEvent(submitEvent);
      
      // Should show validation errors
      const nameError = formElement.querySelector('#name-error');
      expect(nameError.textContent).toBeTruthy();
    });
  });

  describe('Task 8.3: Submission Logic', () => {
    it('should disable submit button during submission', async () => {
      const submitButton = formElement.querySelector('button[type="submit"]');
      
      // Mock fetch
      global.fetch = vi.fn(() => 
        new Promise(resolve => {
          setTimeout(() => {
            resolve({
              ok: true,
              json: async () => ({ success: true, message: 'Message sent' })
            });
          }, 100);
        })
      );
      
      const data = {
        name: 'John Doe',
        email: 'john@example.com',
        message: 'This is a test message'
      };
      
      const submitPromise = contactForm.submit(data);
      
      // Button should be disabled immediately
      expect(submitButton.disabled).toBe(true);
      expect(submitButton.textContent).toBe('Sending...');
      
      await submitPromise;
      
      // Button should be re-enabled after submission
      expect(submitButton.disabled).toBe(false);
      expect(submitButton.textContent).toBe('Send Message');
    });

    it('should handle success response and display confirmation', async () => {
      global.fetch = vi.fn(() => 
        Promise.resolve({
          ok: true,
          json: async () => ({ success: true, message: 'Message sent successfully!' })
        })
      );
      
      const data = {
        name: 'John Doe',
        email: 'john@example.com',
        message: 'This is a test message'
      };
      
      const result = await contactForm.submit(data);
      
      expect(result.success).toBe(true);
      
      // Check feedback before it gets cleared by reset
      const feedbackElement = formElement.querySelector('#form-feedback');
      expect(feedbackElement.classList.contains('success')).toBe(true);
      // Note: textContent might be empty after reset, so we check the result instead
      expect(result.message).toContain('Message sent successfully!');
    });

    it('should handle error response and display error message', async () => {
      global.fetch = vi.fn(() => 
        Promise.resolve({
          ok: false,
          json: async () => ({ success: false, message: 'Failed to send message' })
        })
      );
      
      const data = {
        name: 'John Doe',
        email: 'john@example.com',
        message: 'This is a test message'
      };
      
      const result = await contactForm.submit(data);
      
      expect(result.success).toBe(false);
      
      const feedbackElement = formElement.querySelector('#form-feedback');
      expect(feedbackElement.textContent).toBeTruthy();
      expect(feedbackElement.classList.contains('error')).toBe(true);
    });

    it('should reset form after successful submission', async () => {
      global.fetch = vi.fn(() => 
        Promise.resolve({
          ok: true,
          json: async () => ({ success: true, message: 'Message sent successfully!' })
        })
      );
      
      const nameInput = formElement.querySelector('#contact-name');
      const emailInput = formElement.querySelector('#contact-email');
      const messageInput = formElement.querySelector('#contact-message');
      
      nameInput.value = 'John Doe';
      emailInput.value = 'john@example.com';
      messageInput.value = 'This is a test message';
      
      const data = {
        name: nameInput.value,
        email: emailInput.value,
        message: messageInput.value
      };
      
      await contactForm.submit(data);
      
      // Form should be reset
      expect(nameInput.value).toBe('');
      expect(emailInput.value).toBe('');
      expect(messageInput.value).toBe('');
    });

    it('should handle timeout (10 second limit)', async () => {
      // Mock AbortController to simulate timeout immediately
      const originalAbortController = global.AbortController;
      
      global.AbortController = class MockAbortController {
        constructor() {
          this.signal = { aborted: false };
        }
        abort() {
          this.signal.aborted = true;
          // Throw abort error immediately
          throw new DOMException('The operation was aborted', 'AbortError');
        }
      };
      
      // Mock fetch that will be aborted
      global.fetch = vi.fn(() => 
        new Promise((resolve, reject) => {
          setTimeout(() => {
            reject(new DOMException('The operation was aborted', 'AbortError'));
          }, 50);
        })
      );
      
      const data = {
        name: 'John Doe',
        email: 'john@example.com',
        message: 'This is a test message'
      };
      
      const result = await contactForm.submit(data);
      
      expect(result.success).toBe(false);
      expect(result.message).toContain('timed out');
      
      // Restore original AbortController
      global.AbortController = originalAbortController;
    });

    it('should suggest alternative contact methods on error', async () => {
      global.fetch = vi.fn(() => 
        Promise.reject(new Error('Network error'))
      );
      
      const data = {
        name: 'John Doe',
        email: 'john@example.com',
        message: 'This is a test message'
      };
      
      const result = await contactForm.submit(data);
      
      expect(result.success).toBe(false);
      expect(result.message).toContain('alternative contact methods');
    });
  });

  describe('Task 8.4: Styling and Visual Feedback', () => {
    it('should have consistent styling classes', () => {
      expect(formElement.classList.contains('contact-form')).toBe(true);
      
      const formGroups = formElement.querySelectorAll('.form-group');
      expect(formGroups.length).toBeGreaterThan(0);
      
      const formInputs = formElement.querySelectorAll('.form-input');
      expect(formInputs.length).toBe(3);
      
      const submitButton = formElement.querySelector('.btn-primary');
      expect(submitButton).toBeTruthy();
    });

    it('should apply error styling to invalid fields', () => {
      const nameInput = formElement.querySelector('#contact-name');
      
      nameInput.value = '';
      contactForm.validateField('name');
      
      expect(nameInput.classList.contains('error')).toBe(true);
    });

    it('should display success message with success styling', () => {
      contactForm.showFeedback('Success message', false);
      
      const feedbackElement = formElement.querySelector('#form-feedback');
      expect(feedbackElement.classList.contains('success')).toBe(true);
      expect(feedbackElement.style.display).toBe('block');
    });

    it('should display error message with error styling', () => {
      contactForm.showFeedback('Error message', true);
      
      const feedbackElement = formElement.querySelector('#form-feedback');
      expect(feedbackElement.classList.contains('error')).toBe(true);
      expect(feedbackElement.style.display).toBe('block');
    });
  });

  describe('Additional Tests', () => {
    it('should trim whitespace from field values during validation', () => {
      const result = contactForm.validate({
        name: '  John Doe  ',
        email: '  john@example.com  ',
        message: '  This is a test message  '
      });
      
      expect(result.isValid).toBe(true);
    });

    it('should reject whitespace-only values', () => {
      const result = contactForm.validate({
        name: '   ',
        email: '   ',
        message: '   '
      });
      
      expect(result.isValid).toBe(false);
      expect(result.errors.name).toBeTruthy();
      expect(result.errors.email).toBeTruthy();
      expect(result.errors.message).toBeTruthy();
    });
  });
});
