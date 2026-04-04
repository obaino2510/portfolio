/**
 * ContactForm Component
 * Handles contact form rendering, validation, and submission
 */

export default class ContactForm {
  /**
   * Creates a new ContactForm instance
   * @param {string} submitEndpoint - The API endpoint for form submission
   */
  constructor(submitEndpoint) {
    this.submitEndpoint = submitEndpoint;
    this.formElement = null;
    this.isSubmitting = false;
    
    // Validation rules
    this.validationRules = {
      name: {
        required: true,
        minLength: 2,
        errorMessage: 'Name must be at least 2 characters'
      },
      email: {
        required: true,
        pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        errorMessage: 'Please enter a valid email address'
      },
      message: {
        required: true,
        minLength: 10,
        errorMessage: 'Message must be at least 10 characters'
      }
    };
  }

  /**
   * Renders the contact form HTML structure
   * @returns {HTMLElement} The form element
   */
  render() {
    const form = document.createElement('form');
    form.className = 'contact-form';
    form.setAttribute('novalidate', '');
    
    form.innerHTML = `
      <div class="form-group">
        <label for="contact-name" class="form-label">Name <span class="required">*</span></label>
        <input 
          type="text" 
          id="contact-name" 
          name="name" 
          class="form-input"
          required
          aria-required="true"
          aria-describedby="name-error"
        />
        <span id="name-error" class="error-message" role="alert"></span>
      </div>

      <div class="form-group">
        <label for="contact-email" class="form-label">Email <span class="required">*</span></label>
        <input 
          type="email" 
          id="contact-email" 
          name="email" 
          class="form-input"
          required
          aria-required="true"
          aria-describedby="email-error"
        />
        <span id="email-error" class="error-message" role="alert"></span>
      </div>

      <div class="form-group">
        <label for="contact-message" class="form-label">Message <span class="required">*</span></label>
        <textarea 
          id="contact-message" 
          name="message" 
          class="form-input form-textarea"
          rows="5"
          required
          aria-required="true"
          aria-describedby="message-error"
        ></textarea>
        <span id="message-error" class="error-message" role="alert"></span>
      </div>

      <div class="form-actions">
        <button type="submit" class="btn btn-primary">Send Message</button>
      </div>

      <div id="form-feedback" class="form-feedback" role="status" aria-live="polite"></div>
    `;
    
    this.formElement = form;
    this.attachEventListeners();
    
    return form;
  }

  /**
   * Attaches event listeners to form elements
   */
  attachEventListeners() {
    if (!this.formElement) return;
    
    // Form submission
    this.formElement.addEventListener('submit', (e) => this.handleSubmit(e));
    
    // Real-time validation on blur
    const inputs = this.formElement.querySelectorAll('.form-input');
    inputs.forEach(input => {
      input.addEventListener('blur', () => this.validateField(input.name));
    });
  }

  /**
   * Validates a single form field
   * @param {string} fieldName - The name of the field to validate
   * @returns {boolean} Whether the field is valid
   */
  validateField(fieldName) {
    const input = this.formElement.querySelector(`[name="${fieldName}"]`);
    const errorElement = this.formElement.querySelector(`#${fieldName}-error`);
    const rule = this.validationRules[fieldName];
    
    if (!input || !rule) return true;
    
    const value = input.value.trim();
    let errorMessage = '';
    
    // Check required
    if (rule.required && !value) {
      errorMessage = rule.errorMessage;
    }
    // Check min length
    else if (rule.minLength && value.length < rule.minLength) {
      errorMessage = rule.errorMessage;
    }
    // Check pattern
    else if (rule.pattern && !rule.pattern.test(value)) {
      errorMessage = rule.errorMessage;
    }
    
    // Display error or clear it
    if (errorMessage) {
      errorElement.textContent = errorMessage;
      input.classList.add('error');
      input.setAttribute('aria-invalid', 'true');
      return false;
    } else {
      errorElement.textContent = '';
      input.classList.remove('error');
      input.setAttribute('aria-invalid', 'false');
      return true;
    }
  }

  /**
   * Validates all form fields
   * @param {Object} data - The form data to validate
   * @returns {Object} Validation result with isValid and errors
   */
  validate(data) {
    const errors = {};
    let isValid = true;
    
    Object.keys(this.validationRules).forEach(fieldName => {
      const rule = this.validationRules[fieldName];
      const value = (data[fieldName] || '').trim();
      
      // Check required
      if (rule.required && !value) {
        errors[fieldName] = rule.errorMessage;
        isValid = false;
      }
      // Check min length
      else if (rule.minLength && value.length < rule.minLength) {
        errors[fieldName] = rule.errorMessage;
        isValid = false;
      }
      // Check pattern
      else if (rule.pattern && !rule.pattern.test(value)) {
        errors[fieldName] = rule.errorMessage;
        isValid = false;
      }
    });
    
    return { isValid, errors };
  }

  /**
   * Handles form submission
   * @param {Event} event - The submit event
   */
  async handleSubmit(event) {
    event.preventDefault();
    
    if (this.isSubmitting) return;
    
    // Get form data
    const formData = new FormData(this.formElement);
    const data = {
      name: formData.get('name'),
      email: formData.get('email'),
      message: formData.get('message')
    };
    
    // Validate all fields
    const validation = this.validate(data);
    
    // Display validation errors
    if (!validation.isValid) {
      Object.keys(validation.errors).forEach(fieldName => {
        const errorElement = this.formElement.querySelector(`#${fieldName}-error`);
        const input = this.formElement.querySelector(`[name="${fieldName}"]`);
        if (errorElement && input) {
          errorElement.textContent = validation.errors[fieldName];
          input.classList.add('error');
          input.setAttribute('aria-invalid', 'true');
        }
      });
      return;
    }
    
    // Submit the form
    await this.submit(data);
  }

  /**
   * Submits form data to the server
   * @param {Object} data - The form data to submit
   * @returns {Promise<Object>} The submission result
   */
  async submit(data) {
    const submitButton = this.formElement.querySelector('button[type="submit"]');
    
    try {
      // Disable submit button
      this.isSubmitting = true;
      submitButton.disabled = true;
      submitButton.textContent = 'Sending...';
      
      // Create abort controller for timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      
      // Submit to API
      const response = await fetch(this.submitEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data),
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      const result = await response.json();
      
      if (response.ok && result.success) {
        this.showFeedback(result.message || 'Message sent successfully!', false);
        this.reset(true); // Keep the feedback message visible
        return { success: true, message: result.message };
      } else {
        const errorMessage = result.message || 'Failed to send message. Please try alternative contact methods.';
        this.showFeedback(errorMessage, true);
        return { success: false, message: errorMessage };
      }
    } catch (error) {
      let errorMessage = 'Failed to send message. ';
      
      if (error.name === 'AbortError') {
        errorMessage += 'Request timed out. Please try again or use alternative contact methods.';
      } else {
        errorMessage += 'Please try alternative contact methods or email directly.';
      }
      
      this.showFeedback(errorMessage, true);
      return { success: false, message: errorMessage };
    } finally {
      // Re-enable submit button
      this.isSubmitting = false;
      submitButton.disabled = false;
      submitButton.textContent = 'Send Message';
    }
  }

  /**
   * Displays success or error feedback message
   * @param {string} message - The message to display
   * @param {boolean} isError - Whether this is an error message
   */
  showFeedback(message, isError) {
    const feedbackElement = this.formElement.querySelector('#form-feedback');
    
    if (!feedbackElement) {
      return;
    }
    
    // Clear any existing classes and content
    feedbackElement.className = 'form-feedback';
    feedbackElement.textContent = '';
    
    // Force a reflow to ensure the element is reset
    void feedbackElement.offsetHeight;
    
    // Add success or error class
    feedbackElement.classList.add(isError ? 'error' : 'success');
    
    // Force display with inline styles as backup
    feedbackElement.style.cssText = `
      display: block !important;
      padding: 1rem 1.5rem;
      border-radius: 0.5rem;
      margin-top: 1.5rem;
      border: 2px solid;
      text-align: center;
      font-weight: 600;
      min-height: 50px;
      width: 100%;
      box-sizing: border-box;
      position: relative;
      z-index: 100;
      opacity: 1 !important;
      visibility: visible !important;
      background-color: ${isError ? '#fee2e2' : '#d1fae5'} !important;
      color: ${isError ? '#991b1b' : '#065f46'} !important;
      border-color: ${isError ? '#dc2626' : '#059669'} !important;
      font-size: 1.125rem !important;
      line-height: 1.5 !important;
    `;
    
    // Set the message AFTER applying styles
    feedbackElement.textContent = message;
    
    // Scroll feedback into view
    setTimeout(() => {
      feedbackElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 100);
    
    // Auto-hide success messages after 5 seconds
    if (!isError) {
      setTimeout(() => {
        feedbackElement.style.display = 'none';
        feedbackElement.classList.remove('success');
      }, 5000);
    }
  }

  /**
   * Resets the form to its initial state
   * @param {boolean} keepFeedback - Whether to keep the feedback message visible
   */
  reset(keepFeedback = false) {
    if (!this.formElement) return;
    
    this.formElement.reset();
    
    // Clear all error messages
    const errorElements = this.formElement.querySelectorAll('.error-message');
    errorElements.forEach(el => el.textContent = '');
    
    // Remove error classes
    const inputs = this.formElement.querySelectorAll('.form-input');
    inputs.forEach(input => {
      input.classList.remove('error');
      input.setAttribute('aria-invalid', 'false');
    });
    
    // Clear feedback only if not keeping it
    if (!keepFeedback) {
      const feedbackElement = this.formElement.querySelector('#form-feedback');
      if (feedbackElement) {
        feedbackElement.textContent = '';
        feedbackElement.className = 'form-feedback';
      }
    }
  }
}
