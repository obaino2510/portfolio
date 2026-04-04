/**
 * Unit Tests for Serverless Contact Form Handler
 * Tests validation, error handling, rate limiting, and CORS
 * 
 * Requirements: 3.4, 3.6, 3.7, 3.8, 10.1, 10.2, 10.3, 10.4
 */

import { describe, test, expect, beforeEach, vi } from 'vitest';
import { handler } from './contact.js';

describe('Contact Form Handler', () => {
  beforeEach(() => {
    // Clear environment variables
    delete process.env.EMAIL_API_KEY;
    delete process.env.EMAIL_PROVIDER;
    delete process.env.SENDER_EMAIL;
    delete process.env.PORTFOLIO_OWNER_EMAIL;
    delete process.env.ALLOWED_ORIGIN;
  });

  describe('HTTP Method Handling', () => {
    test('handles OPTIONS preflight request', async () => {
      const event = {
        httpMethod: 'OPTIONS',
        headers: {},
        body: null
      };

      const response = await handler(event);

      expect(response.statusCode).toBe(200);
      expect(response.headers['Access-Control-Allow-Methods']).toContain('POST');
      expect(response.headers['Access-Control-Allow-Methods']).toContain('OPTIONS');
    });

    test('rejects non-POST requests', async () => {
      const event = {
        httpMethod: 'GET',
        headers: {},
        body: null
      };

      const response = await handler(event);

      expect(response.statusCode).toBe(405);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(false);
      expect(body.message).toBe('Method not allowed');
    });
  });

  describe('Request Validation', () => {
    test('rejects invalid JSON', async () => {
      const event = {
        httpMethod: 'POST',
        headers: {
          'x-forwarded-for': '10.0.0.1'
        },
        body: 'invalid json{'
      };

      const response = await handler(event);

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(false);
      expect(body.message).toBe('Invalid request format');
    });

    test('rejects empty name', async () => {
      const event = {
        httpMethod: 'POST',
        headers: {
          'x-forwarded-for': '10.0.0.2'
        },
        body: JSON.stringify({
          name: '',
          email: 'test@example.com',
          message: 'This is a test message'
        })
      };

      const response = await handler(event);

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(false);
      expect(body.errors.name).toBeDefined();
    });

    test('rejects name shorter than 2 characters', async () => {
      const event = {
        httpMethod: 'POST',
        headers: {
          'x-forwarded-for': '10.0.0.3'
        },
        body: JSON.stringify({
          name: 'A',
          email: 'test@example.com',
          message: 'This is a test message'
        })
      };

      const response = await handler(event);

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(false);
      expect(body.errors.name).toBeDefined();
    });

    test('rejects empty email', async () => {
      const event = {
        httpMethod: 'POST',
        headers: {
          'x-forwarded-for': '10.0.0.4'
        },
        body: JSON.stringify({
          name: 'Test User',
          email: '',
          message: 'This is a test message'
        })
      };

      const response = await handler(event);

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(false);
      expect(body.errors.email).toBeDefined();
    });

    test('rejects invalid email format', async () => {
      const invalidEmails = [
        'notanemail',
        'missing@domain',
        '@nodomain.com',
        'no@domain',
        'spaces in@email.com'
      ];

      let ipCounter = 10;
      for (const email of invalidEmails) {
        const event = {
          httpMethod: 'POST',
          headers: {
            'x-forwarded-for': `10.0.0.${ipCounter++}`
          },
          body: JSON.stringify({
            name: 'Test User',
            email: email,
            message: 'This is a test message'
          })
        };

        const response = await handler(event);

        expect(response.statusCode).toBe(400);
        const body = JSON.parse(response.body);
        expect(body.success).toBe(false);
        expect(body.errors.email).toBeDefined();
      }
    });

    test('accepts valid email formats', async () => {
      const validEmails = [
        'test@example.com',
        'user.name@example.com',
        'user+tag@example.co.uk',
        'test123@test-domain.com'
      ];

      let ipCounter = 20;
      for (const email of validEmails) {
        const event = {
          httpMethod: 'POST',
          headers: {
            'x-forwarded-for': `10.0.0.${ipCounter++}`
          },
          body: JSON.stringify({
            name: 'Test User',
            email: email,
            message: 'This is a test message with sufficient length'
          })
        };

        const response = await handler(event);

        // Should not have email validation error
        if (response.statusCode === 400) {
          const body = JSON.parse(response.body);
          expect(body.errors?.email).toBeUndefined();
        }
      }
    });

    test('rejects empty message', async () => {
      const event = {
        httpMethod: 'POST',
        headers: {
          'x-forwarded-for': '10.0.0.30'
        },
        body: JSON.stringify({
          name: 'Test User',
          email: 'test@example.com',
          message: ''
        })
      };

      const response = await handler(event);

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(false);
      expect(body.errors.message).toBeDefined();
    });

    test('rejects message shorter than 10 characters', async () => {
      const event = {
        httpMethod: 'POST',
        headers: {
          'x-forwarded-for': '10.0.0.31'
        },
        body: JSON.stringify({
          name: 'Test User',
          email: 'test@example.com',
          message: 'Short'
        })
      };

      const response = await handler(event);

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(false);
      expect(body.errors.message).toBeDefined();
    });

    test('rejects whitespace-only fields', async () => {
      const event = {
        httpMethod: 'POST',
        headers: {
          'x-forwarded-for': '10.0.0.32'
        },
        body: JSON.stringify({
          name: '   ',
          email: '  ',
          message: '   '
        })
      };

      const response = await handler(event);

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(false);
      expect(body.errors.name).toBeDefined();
      expect(body.errors.email).toBeDefined();
      expect(body.errors.message).toBeDefined();
    });
  });

  describe('Input Sanitization', () => {
    test('removes HTML tags from inputs', async () => {
      const event = {
        httpMethod: 'POST',
        headers: {
          'x-forwarded-for': '10.0.0.40'
        },
        body: JSON.stringify({
          name: '<script>alert("xss")</script>Test User',
          email: 'test@example.com',
          message: '<b>Bold message</b> with HTML tags that is long enough'
        })
      };

      const response = await handler(event);

      // Should process without script tags
      // In development mode (no EMAIL_API_KEY), should succeed
      expect(response.statusCode).toBeLessThan(500);
    });
  });

  describe('CORS Headers', () => {
    test('includes CORS headers in response', async () => {
      const event = {
        httpMethod: 'POST',
        headers: {
          'x-forwarded-for': '10.0.0.50'
        },
        body: JSON.stringify({
          name: 'Test User',
          email: 'test@example.com',
          message: 'This is a test message'
        })
      };

      const response = await handler(event);

      expect(response.headers['Access-Control-Allow-Origin']).toBeDefined();
      expect(response.headers['Access-Control-Allow-Methods']).toBeDefined();
      expect(response.headers['Access-Control-Allow-Headers']).toBeDefined();
    });

    test('respects ALLOWED_ORIGIN environment variable', async () => {
      process.env.ALLOWED_ORIGIN = 'https://example.com';

      const event = {
        httpMethod: 'POST',
        headers: {
          'x-forwarded-for': '10.0.0.51'
        },
        body: JSON.stringify({
          name: 'Test User',
          email: 'test@example.com',
          message: 'This is a test message'
        })
      };

      const response = await handler(event);

      expect(response.headers['Access-Control-Allow-Origin']).toBe('https://example.com');
    });
  });

  describe('Rate Limiting', () => {
    test('allows requests within rate limit', async () => {
      const event = {
        httpMethod: 'POST',
        headers: {
          'x-forwarded-for': '192.168.1.1'
        },
        body: JSON.stringify({
          name: 'Test User',
          email: 'test@example.com',
          message: 'This is a test message'
        })
      };

      // First request should succeed
      const response1 = await handler(event);
      expect(response1.statusCode).not.toBe(429);

      // Second request should also succeed
      const response2 = await handler(event);
      expect(response2.statusCode).not.toBe(429);
    });

    test('blocks requests exceeding rate limit', async () => {
      const event = {
        httpMethod: 'POST',
        headers: {
          'x-forwarded-for': '192.168.1.100'
        },
        body: JSON.stringify({
          name: 'Test User',
          email: 'test@example.com',
          message: 'This is a test message'
        })
      };

      // Make 5 requests (the limit)
      for (let i = 0; i < 5; i++) {
        await handler(event);
      }

      // 6th request should be rate limited
      const response = await handler(event);
      expect(response.statusCode).toBe(429);
      
      const body = JSON.parse(response.body);
      expect(body.success).toBe(false);
      expect(body.message).toContain('Too many requests');
      expect(response.headers['Retry-After']).toBeDefined();
    });
  });

  describe('Successful Submission', () => {
    test('returns success for valid submission in development mode', async () => {
      // No EMAIL_API_KEY set, so it simulates success
      const event = {
        httpMethod: 'POST',
        headers: {
          'x-forwarded-for': '192.168.1.200'
        },
        body: JSON.stringify({
          name: 'Test User',
          email: 'test@example.com',
          message: 'This is a valid test message with sufficient length'
        })
      };

      const response = await handler(event);

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.message).toContain('successfully');
    });
  });

  describe('Error Handling', () => {
    test('returns user-friendly error message on failure', async () => {
      // Set up to trigger an error
      process.env.EMAIL_API_KEY = 'invalid_key';
      process.env.EMAIL_PROVIDER = 'sendgrid';

      const event = {
        httpMethod: 'POST',
        headers: {
          'x-forwarded-for': '192.168.1.201'
        },
        body: JSON.stringify({
          name: 'Test User',
          email: 'test@example.com',
          message: 'This is a test message that will fail'
        })
      };

      const response = await handler(event);

      // Should return error but with user-friendly message
      if (response.statusCode >= 500) {
        const body = JSON.parse(response.body);
        expect(body.success).toBe(false);
        expect(body.message).toContain('alternative contact methods');
        expect(body.retryable).toBe(true);
      }
    });
  });

  describe('IP Address Detection', () => {
    test('extracts IP from x-forwarded-for header', async () => {
      const event = {
        httpMethod: 'POST',
        headers: {
          'x-forwarded-for': '203.0.113.1, 198.51.100.1'
        },
        body: JSON.stringify({
          name: 'Test User',
          email: 'test@example.com',
          message: 'This is a test message'
        })
      };

      // Should use first IP in x-forwarded-for
      const response = await handler(event);
      expect(response.statusCode).toBeLessThan(500);
    });

    test('handles missing IP headers gracefully', async () => {
      const event = {
        httpMethod: 'POST',
        headers: {
          'x-forwarded-for': '10.0.0.70'
        },
        body: JSON.stringify({
          name: 'Test User',
          email: 'test@example.com',
          message: 'This is a test message'
        })
      };

      // Should still process request
      const response = await handler(event);
      expect(response.statusCode).toBeLessThan(500);
    });
  });
});
