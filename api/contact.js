/**
 * Serverless Contact Form Handler
 * Processes contact form submissions and sends emails
 * 
 * Compatible with Vercel, Netlify, and AWS Lambda serverless platforms.
 * 
 * Requirements: 3.4, 3.6, 3.7, 3.8, 10.1, 10.2, 10.3, 10.4
 */

// In-memory rate limiting store (for serverless, consider using Redis or similar for production)
const rateLimitStore = new Map();

/**
 * Email validation regex
 */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Rate limiting configuration
 */
const RATE_LIMIT = {
  maxRequests: 5,
  windowMs: 60 * 60 * 1000 // 1 hour
};

/**
 * Sanitizes input to prevent injection attacks
 * @param {string} input - The input string to sanitize
 * @returns {string} Sanitized string
 */
function sanitizeInput(input) {
  if (typeof input !== 'string') return '';
  
  // Remove any HTML tags and script content
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<[^>]+>/g, '')
    .trim();
}

/**
 * Validates email format
 * @param {string} email - Email address to validate
 * @returns {boolean} Whether email is valid
 */
function isValidEmail(email) {
  return EMAIL_REGEX.test(email);
}

/**
 * Server-side validation for contact form data
 * @param {Object} data - Form data to validate
 * @returns {Object} Validation result with isValid and errors
 */
function validateContactData(data) {
  const errors = {};
  
  // Validate name
  if (!data.name || data.name.trim().length === 0) {
    errors.name = 'Name is required';
  } else if (data.name.trim().length < 2) {
    errors.name = 'Name must be at least 2 characters';
  }
  
  // Validate email
  if (!data.email || data.email.trim().length === 0) {
    errors.email = 'Email is required';
  } else if (!isValidEmail(data.email)) {
    errors.email = 'Please enter a valid email address';
  }
  
  // Validate message
  if (!data.message || data.message.trim().length === 0) {
    errors.message = 'Message is required';
  } else if (data.message.trim().length < 10) {
    errors.message = 'Message must be at least 10 characters';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

/**
 * Checks rate limiting for an IP address
 * @param {string} ip - IP address to check
 * @returns {Object} Rate limit result with allowed and remaining
 */
function checkRateLimit(ip) {
  const now = Date.now();
  const key = `ratelimit:${ip}`;
  
  // Get or initialize rate limit data
  let rateLimitData = rateLimitStore.get(key);
  
  if (!rateLimitData) {
    rateLimitData = {
      count: 0,
      resetTime: now + RATE_LIMIT.windowMs
    };
  }
  
  // Reset if window has passed
  if (now > rateLimitData.resetTime) {
    rateLimitData = {
      count: 0,
      resetTime: now + RATE_LIMIT.windowMs
    };
  }
  
  // Check if limit exceeded
  if (rateLimitData.count >= RATE_LIMIT.maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      resetTime: rateLimitData.resetTime
    };
  }
  
  // Increment count
  rateLimitData.count++;
  rateLimitStore.set(key, rateLimitData);
  
  return {
    allowed: true,
    remaining: RATE_LIMIT.maxRequests - rateLimitData.count,
    resetTime: rateLimitData.resetTime
  };
}

/**
 * Gets client IP address from request
 * @param {Object} event - Request event
 * @returns {string} IP address
 */
function getClientIP(event) {
  // Try various headers for IP address (different platforms use different headers)
  return (
    event.headers['x-forwarded-for']?.split(',')[0] ||
    event.headers['x-real-ip'] ||
    event.headers['cf-connecting-ip'] ||
    event.requestContext?.identity?.sourceIp ||
    'unknown'
  );
}

/**
 * Email Service class for sending emails
 */
class EmailService {
  constructor() {
    this.apiKey = process.env.EMAIL_API_KEY;
    this.provider = process.env.EMAIL_PROVIDER || 'sendgrid'; // sendgrid, mailgun, or ses
    this.fromEmail = process.env.SENDER_EMAIL || 'noreply@example.com';
    this.toEmail = process.env.PORTFOLIO_OWNER_EMAIL || 'contact@example.com';
  }
  
  /**
   * Formats email HTML template
   * @param {string} name - Visitor's name
   * @param {string} email - Visitor's email
   * @param {string} message - Visitor's message
   * @returns {string} HTML email content
   */
  formatEmailHTML(name, email, message) {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #2563eb; color: white; padding: 20px; text-align: center; }
            .content { background-color: #f9fafb; padding: 20px; margin: 20px 0; }
            .field { margin-bottom: 15px; }
            .label { font-weight: bold; color: #64748b; }
            .value { margin-top: 5px; }
            .footer { text-align: center; color: #64748b; font-size: 12px; margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>New Portfolio Contact</h1>
            </div>
            <div class="content">
              <div class="field">
                <div class="label">From:</div>
                <div class="value">${name}</div>
              </div>
              <div class="field">
                <div class="label">Email:</div>
                <div class="value">${email}</div>
              </div>
              <div class="field">
                <div class="label">Message:</div>
                <div class="value">${message}</div>
              </div>
            </div>
            <div class="footer">
              <p>This message was sent from your portfolio contact form.</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }
  
  /**
   * Sends email via configured provider
   * @param {Object} emailData - Email data
   * @returns {Promise<void>}
   */
  async send(emailData) {
    const { name, email, message } = emailData;
    
    // For demo purposes, we'll simulate email sending
    // In production, integrate with actual email service provider
    
    if (!this.apiKey) {
      console.warn('EMAIL_API_KEY not configured. Email would be sent in production.');
      // Simulate successful send for development
      return Promise.resolve();
    }
    
    // Prepare email content
    const emailContent = {
      to: this.toEmail,
      from: this.fromEmail,
      replyTo: email,
      subject: `Portfolio Contact: ${name}`,
      text: `From: ${name} (${email})\n\n${message}`,
      html: this.formatEmailHTML(name, email, message)
    };
    
    // Send based on provider
    switch (this.provider) {
      case 'sendgrid':
        return this.sendViaSendGrid(emailContent);
      case 'mailgun':
        return this.sendViaMailgun(emailContent);
      case 'ses':
        return this.sendViaSES(emailContent);
      default:
        throw new Error(`Unsupported email provider: ${this.provider}`);
    }
  }
  
  /**
   * Sends email via SendGrid
   * @param {Object} emailContent - Email content
   * @returns {Promise<void>}
   */
  async sendViaSendGrid(emailContent) {
    console.log('Attempting to send email via SendGrid...');
    console.log('To:', emailContent.to);
    console.log('From:', emailContent.from);
    
    // SendGrid API integration
    const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        personalizations: [{
          to: [{ email: emailContent.to }]
        }],
        from: { email: emailContent.from },
        reply_to: { email: emailContent.replyTo },
        subject: emailContent.subject,
        content: [
          { type: 'text/plain', value: emailContent.text },
          { type: 'text/html', value: emailContent.html }
        ]
      })
    });
    
    console.log('SendGrid response status:', response.status);
    
    if (!response.ok) {
      const error = await response.text();
      console.error('SendGrid API error:', error);
      throw new Error(`SendGrid API error: ${error}`);
    }
    
    console.log('Email sent successfully via SendGrid');
  }
  
  /**
   * Sends email via Mailgun
   * @param {Object} emailContent - Email content
   * @returns {Promise<void>}
   */
  async sendViaMailgun(emailContent) {
    const domain = process.env.MAILGUN_DOMAIN;
    const formData = new URLSearchParams();
    formData.append('from', emailContent.from);
    formData.append('to', emailContent.to);
    formData.append('subject', emailContent.subject);
    formData.append('text', emailContent.text);
    formData.append('html', emailContent.html);
    formData.append('h:Reply-To', emailContent.replyTo);
    
    const response = await fetch(`https://api.mailgun.net/v3/${domain}/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${Buffer.from(`api:${this.apiKey}`).toString('base64')}`
      },
      body: formData
    });
    
    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Mailgun API error: ${error}`);
    }
  }
  
  /**
   * Sends email via AWS SES
   * @param {Object} emailContent - Email content
   * @returns {Promise<void>}
   */
  async sendViaSES(emailContent) {
    // AWS SES integration would require AWS SDK
    // This is a placeholder for the implementation
    throw new Error('AWS SES integration not yet implemented. Please use SendGrid or Mailgun.');
  }
}

/**
 * Main handler function for contact form submissions
 * @param {Request} request - The request object
 * @returns {Response} Response object
 */
export default async function handler(request) {
  const startTime = Date.now();
  
  // Handle both Request object (new format) and event object (old format)
  let event;
  if (request instanceof Request) {
    // New format - convert Request to event format
    event = {
      httpMethod: request.method,
      headers: Object.fromEntries(request.headers.entries()),
      body: await request.text(),
      requestContext: {
        identity: {
          sourceIp: request.headers.get('x-forwarded-for')?.split(',')[0] || 'unknown'
        }
      }
    };
  } else {
    // Old format - already an event object
    event = request;
  }
  
  console.log('Request method:', event.httpMethod);
  
  // CORS headers
  const corsHeaders = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': process.env.ALLOWED_ORIGIN || '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  };
  
  // Handle preflight OPTIONS request
  if (event.httpMethod === 'OPTIONS') {
    return new Response('', {
      status: 200,
      headers: corsHeaders
    });
  }
  
  // Only allow POST requests
  if (event.httpMethod !== 'POST') {
    return new Response(JSON.stringify({
      success: false,
      message: 'Method not allowed'
    }), {
      status: 405,
      headers: corsHeaders
    });
  }
  
  try {
    // Get client IP for rate limiting
    const clientIP = getClientIP(event);
    
    // Check rate limit
    const rateLimit = checkRateLimit(clientIP);
    if (!rateLimit.allowed) {
      const resetDate = new Date(rateLimit.resetTime);
      console.log(`Rate limit exceeded for IP: ${clientIP}`);
      
      return new Response(JSON.stringify({
        success: false,
        message: 'Too many requests. Please try again later.',
        retryAfter: resetDate.toISOString()
      }), {
        status: 429,
        headers: {
          ...corsHeaders,
          'Retry-After': Math.ceil((rateLimit.resetTime - Date.now()) / 1000).toString()
        }
      });
    }
    
    // Parse request body
    let requestData;
    try {
      requestData = JSON.parse(event.body || '{}');
    } catch (parseError) {
      return new Response(JSON.stringify({
        success: false,
        message: 'Invalid request format'
      }), {
        status: 400,
        headers: corsHeaders
      });
    }
    
    // Sanitize inputs
    const sanitizedData = {
      name: sanitizeInput(requestData.name),
      email: sanitizeInput(requestData.email),
      message: sanitizeInput(requestData.message)
    };
    
    // Validate data
    const validation = validateContactData(sanitizedData);
    if (!validation.isValid) {
      return new Response(JSON.stringify({
        success: false,
        message: 'Validation failed',
        errors: validation.errors
      }), {
        status: 400,
        headers: corsHeaders
      });
    }
    
    // Check timeout (10 seconds)
    const timeoutMs = 10000;
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Request timeout')), timeoutMs);
    });
    
    // Send email with timeout
    const emailService = new EmailService();
    await Promise.race([
      emailService.send(sanitizedData),
      timeoutPromise
    ]);
    
    // Log successful submission
    const duration = Date.now() - startTime;
    console.log(JSON.stringify({
      timestamp: new Date().toISOString(),
      event: 'contact_form_submitted',
      ip: clientIP,
      email: sanitizedData.email,
      duration: `${duration}ms`,
      success: true
    }));
    
    return new Response(JSON.stringify({
      success: true,
      message: 'Message sent successfully! We will get back to you soon.'
    }), {
      status: 200,
      headers: corsHeaders
    });
    
  } catch (error) {
    // Log error with context
    const duration = Date.now() - startTime;
    console.error(JSON.stringify({
      timestamp: new Date().toISOString(),
      event: 'contact_form_error',
      error: error.message,
      stack: error.stack,
      duration: `${duration}ms`,
      ip: getClientIP(event)
    }));
    
    // Determine if timeout error
    const isTimeout = error.message === 'Request timeout';
    
    return new Response(JSON.stringify({
      success: false,
      message: isTimeout 
        ? 'Request timed out. Please try again or contact us directly at contact@example.com'
        : 'Failed to send message. Please try alternative contact methods or email us directly at contact@example.com',
      retryable: true
    }), {
      status: isTimeout ? 504 : 500,
      headers: corsHeaders
    });
  }
}
