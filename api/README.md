# Serverless Contact Form Handler

This directory contains the serverless function for handling contact form submissions.

## Overview

The contact form handler is a serverless function that:
- Validates contact form submissions
- Implements rate limiting (5 requests per IP per hour)
- Sanitizes inputs to prevent injection attacks
- Sends emails via configurable email service providers
- Handles errors gracefully with proper logging
- Implements timeout handling (10 second limit)

## Supported Platforms

The function is compatible with:
- **Vercel Functions** (recommended)
- **Netlify Functions**
- **AWS Lambda**

## Email Service Providers

The function supports multiple email service providers:
- **SendGrid** (recommended for ease of use)
- **Mailgun**
- **AWS SES** (placeholder - requires AWS SDK)

## Environment Variables

Configure the following environment variables in your hosting platform:

### Required Variables

```bash
# Email Service Configuration
EMAIL_PROVIDER=sendgrid          # Options: sendgrid, mailgun, ses
EMAIL_API_KEY=your_api_key_here  # API key from your email provider
SENDER_EMAIL=noreply@yourdomain.com
PORTFOLIO_OWNER_EMAIL=your@email.com

# Security Configuration
ALLOWED_ORIGIN=https://yourdomain.com  # Your portfolio domain (or * for development)
```

### Optional Variables (for Mailgun)

```bash
MAILGUN_DOMAIN=yourdomain.com    # Required only if using Mailgun
```

## Setup Instructions

### 1. Choose an Email Service Provider

#### Option A: SendGrid (Recommended)

1. Sign up at [SendGrid](https://sendgrid.com/)
2. Create an API key with "Mail Send" permissions
3. Verify your sender email address
4. Set environment variables:
   ```bash
   EMAIL_PROVIDER=sendgrid
   EMAIL_API_KEY=your_sendgrid_api_key
   SENDER_EMAIL=verified@yourdomain.com
   PORTFOLIO_OWNER_EMAIL=your@email.com
   ```

#### Option B: Mailgun

1. Sign up at [Mailgun](https://www.mailgun.com/)
2. Add and verify your domain
3. Get your API key from the dashboard
4. Set environment variables:
   ```bash
   EMAIL_PROVIDER=mailgun
   EMAIL_API_KEY=your_mailgun_api_key
   MAILGUN_DOMAIN=yourdomain.com
   SENDER_EMAIL=noreply@yourdomain.com
   PORTFOLIO_OWNER_EMAIL=your@email.com
   ```

#### Option C: AWS SES

AWS SES integration requires additional setup with AWS SDK. This is currently a placeholder.

### 2. Deploy to Your Platform

#### Vercel

1. Install Vercel CLI: `npm i -g vercel`
2. Run `vercel` in your project directory
3. Add environment variables in Vercel dashboard under Settings > Environment Variables
4. Redeploy: `vercel --prod`

The function will be available at: `https://yourdomain.com/api/contact`

#### Netlify

1. Install Netlify CLI: `npm i -g netlify-cli`
2. Run `netlify deploy`
3. Add environment variables in Netlify dashboard under Site settings > Environment variables
4. Deploy to production: `netlify deploy --prod`

The function will be available at: `https://yourdomain.com/.netlify/functions/contact`

Note: For Netlify, you may need to move the function to `netlify/functions/` directory.

#### AWS Lambda

1. Package the function with dependencies
2. Create a Lambda function in AWS Console
3. Set environment variables in Lambda configuration
4. Set up API Gateway to trigger the function
5. Configure CORS in API Gateway

## Security Features

### Rate Limiting

- Maximum 5 submissions per IP address per hour
- Returns 429 status code when limit exceeded
- Includes `Retry-After` header with reset time

### CORS Protection

- Configurable allowed origin via `ALLOWED_ORIGIN` environment variable
- Set to your portfolio domain in production
- Use `*` only for development/testing

### Input Sanitization

- Removes HTML tags and script content
- Trims whitespace
- Validates email format with regex
- Validates required fields and minimum lengths

### Timeout Handling

- 10 second timeout for email sending
- Returns 504 status code on timeout
- Suggests alternative contact methods

## API Reference

### Endpoint

```
POST /api/contact
```

### Request Body

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "message": "Hello, I would like to discuss..."
}
```

### Success Response

```json
{
  "success": true,
  "message": "Message sent successfully! We will get back to you soon."
}
```

Status Code: `200 OK`

### Error Responses

#### Validation Error

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "email": "Please enter a valid email address",
    "message": "Message must be at least 10 characters"
  }
}
```

Status Code: `400 Bad Request`

#### Rate Limit Exceeded

```json
{
  "success": false,
  "message": "Too many requests. Please try again later.",
  "retryAfter": "2024-01-01T12:00:00.000Z"
}
```

Status Code: `429 Too Many Requests`

#### Server Error

```json
{
  "success": false,
  "message": "Failed to send message. Please try alternative contact methods or email us directly at contact@example.com",
  "retryable": true
}
```

Status Code: `500 Internal Server Error`

#### Timeout Error

```json
{
  "success": false,
  "message": "Request timed out. Please try again or contact us directly at contact@example.com",
  "retryable": true
}
```

Status Code: `504 Gateway Timeout`

## Testing

### Local Testing

For local testing without an email service:
1. Don't set `EMAIL_API_KEY` environment variable
2. The function will simulate successful email sending
3. Check console logs for submission details

### Testing with curl

```bash
curl -X POST https://yourdomain.com/api/contact \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "message": "This is a test message"
  }'
```

### Testing Rate Limiting

Send 6 requests rapidly from the same IP to trigger rate limiting:

```bash
for i in {1..6}; do
  curl -X POST http://localhost:3000/api/contact \
    -H "Content-Type: application/json" \
    -d '{"name":"Test","email":"test@example.com","message":"Test message"}';
  echo "";
done
```

## Logging

The function logs all events in JSON format for easy parsing:

### Successful Submission

```json
{
  "timestamp": "2024-01-01T12:00:00.000Z",
  "event": "contact_form_submitted",
  "ip": "192.168.1.1",
  "email": "visitor@example.com",
  "duration": "234ms",
  "success": true
}
```

### Error Event

```json
{
  "timestamp": "2024-01-01T12:00:00.000Z",
  "event": "contact_form_error",
  "error": "SendGrid API error: ...",
  "stack": "Error: ...",
  "duration": "5432ms",
  "ip": "192.168.1.1"
}
```

## Troubleshooting

### Email Not Sending

1. Verify `EMAIL_API_KEY` is set correctly
2. Check email provider dashboard for errors
3. Verify sender email is verified with provider
4. Check function logs for detailed error messages

### CORS Errors

1. Set `ALLOWED_ORIGIN` to your portfolio domain
2. Ensure frontend is making requests to correct endpoint
3. Check browser console for CORS error details

### Rate Limiting Issues

1. Rate limit store is in-memory and resets on function restart
2. For production, consider using Redis or similar for persistent rate limiting
3. Adjust `RATE_LIMIT` constants in code if needed

## Production Checklist

- [ ] Email service provider configured and verified
- [ ] Environment variables set in hosting platform
- [ ] `ALLOWED_ORIGIN` set to production domain (not `*`)
- [ ] Sender email verified with email provider
- [ ] Test form submission end-to-end
- [ ] Verify email delivery to portfolio owner
- [ ] Test rate limiting behavior
- [ ] Monitor function logs for errors
- [ ] Set up error alerting (optional)

## Future Enhancements

- Persistent rate limiting with Redis
- Email template customization
- Attachment support
- Spam detection integration
- Analytics tracking
- Auto-responder to visitor
