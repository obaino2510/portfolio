# Deployment Guide

This guide covers deploying the portfolio website with the serverless contact form handler.

## Quick Start

1. Choose a hosting platform (Vercel recommended)
2. Choose an email service provider (SendGrid recommended)
3. Configure environment variables
4. Deploy

## Recommended Setup: Vercel + SendGrid

### Step 1: Set up SendGrid

1. Sign up at [SendGrid](https://sendgrid.com/)
2. Verify your email address
3. Create an API key:
   - Go to Settings > API Keys
   - Click "Create API Key"
   - Choose "Restricted Access"
   - Enable "Mail Send" permission
   - Copy the API key (you won't see it again!)

### Step 2: Deploy to Vercel

1. Install Vercel CLI:
   ```bash
   npm i -g vercel
   ```

2. Login to Vercel:
   ```bash
   vercel login
   ```

3. Deploy from your project directory:
   ```bash
   vercel
   ```

4. Follow the prompts:
   - Set up and deploy? Yes
   - Which scope? Choose your account
   - Link to existing project? No
   - Project name? (accept default or customize)
   - Directory? `./` (current directory)
   - Override settings? No

### Step 3: Configure Environment Variables

1. Go to your project in [Vercel Dashboard](https://vercel.com/dashboard)
2. Click on "Settings" > "Environment Variables"
3. Add the following variables:

   ```
   EMAIL_PROVIDER = sendgrid
   EMAIL_API_KEY = your_sendgrid_api_key
   SENDER_EMAIL = noreply@yourdomain.com
   PORTFOLIO_OWNER_EMAIL = your@email.com
   ALLOWED_ORIGIN = https://yourdomain.vercel.app
   ```

4. Click "Save" for each variable

### Step 4: Redeploy

After adding environment variables, redeploy:

```bash
vercel --prod
```

Your portfolio is now live with a working contact form!

## Alternative Platforms

### Netlify

1. Install Netlify CLI:
   ```bash
   npm i -g netlify-cli
   ```

2. Login:
   ```bash
   netlify login
   ```

3. Initialize:
   ```bash
   netlify init
   ```

4. **Important**: Move the serverless function:
   ```bash
   mkdir -p netlify/functions
   cp api/contact.js netlify/functions/
   ```

5. Update `src/js/config.js`:
   ```javascript
   contactFormEndpoint: '/.netlify/functions/contact',
   ```

6. Add environment variables in Netlify dashboard:
   - Go to Site settings > Environment variables
   - Add the same variables as Vercel setup

7. Deploy:
   ```bash
   netlify deploy --prod
   ```

### AWS (S3 + Lambda + API Gateway)

This requires more setup. See [AWS Deployment Guide](./docs/aws-deployment.md) for details.

## Email Service Alternatives

### Mailgun

1. Sign up at [Mailgun](https://www.mailgun.com/)
2. Add and verify your domain
3. Get your API key from Settings > API Keys
4. Set environment variables:
   ```
   EMAIL_PROVIDER = mailgun
   EMAIL_API_KEY = your_mailgun_api_key
   MAILGUN_DOMAIN = yourdomain.com
   SENDER_EMAIL = noreply@yourdomain.com
   PORTFOLIO_OWNER_EMAIL = your@email.com
   ```

### AWS SES

AWS SES integration requires additional setup with AWS SDK. This is currently a placeholder in the code.

## Testing Your Deployment

### 1. Test the Contact Form

Visit your deployed site and submit a test message through the contact form.

### 2. Check Email Delivery

Verify that you received the email at your portfolio owner email address.

### 3. Test Rate Limiting

Try submitting 6 messages rapidly. The 6th should be blocked with a "Too many requests" message.

### 4. Test Validation

Try submitting with:
- Empty fields (should show validation errors)
- Invalid email format (should show email error)
- Short message (should show message length error)

## Troubleshooting

### Contact Form Not Working

1. Check browser console for errors
2. Verify environment variables are set correctly
3. Check serverless function logs in your hosting platform
4. Verify email service API key is valid
5. Ensure sender email is verified with your email provider

### CORS Errors

1. Set `ALLOWED_ORIGIN` to your actual domain
2. Don't use `*` in production
3. Include the protocol (https://)
4. Don't include trailing slash

### Email Not Received

1. Check spam folder
2. Verify `PORTFOLIO_OWNER_EMAIL` is correct
3. Check email service dashboard for delivery status
4. Verify sender email is verified with provider
5. Check serverless function logs for errors

### Rate Limiting Issues

Rate limiting uses in-memory storage and resets when the serverless function restarts. For production with high traffic, consider implementing persistent rate limiting with Redis.

## Custom Domain

### Vercel

1. Go to your project settings
2. Click "Domains"
3. Add your custom domain
4. Follow DNS configuration instructions
5. Update `ALLOWED_ORIGIN` environment variable to your custom domain

### Netlify

1. Go to Site settings > Domain management
2. Add custom domain
3. Configure DNS
4. Update `ALLOWED_ORIGIN` environment variable

## Security Checklist

- [ ] `ALLOWED_ORIGIN` set to your actual domain (not `*`)
- [ ] Email API key stored in environment variables (not in code)
- [ ] Sender email verified with email provider
- [ ] HTTPS enabled (automatic with Vercel/Netlify)
- [ ] Rate limiting tested and working
- [ ] Input sanitization verified (test with HTML/script tags)

## Monitoring

### Vercel

View function logs:
1. Go to your project dashboard
2. Click "Functions"
3. Click on the contact function
4. View logs and metrics

### Netlify

View function logs:
1. Go to Functions tab
2. Click on contact function
3. View logs

## Cost Considerations

### Free Tier Limits

**Vercel:**
- 100GB bandwidth/month
- 100 serverless function executions/day (Hobby plan)
- Unlimited for Pro plan

**Netlify:**
- 100GB bandwidth/month
- 125k serverless function requests/month

**SendGrid:**
- 100 emails/day (free tier)
- Upgrade for more volume

**Mailgun:**
- 5,000 emails/month (free tier)
- Pay as you go after that

Most personal portfolios will stay within free tier limits.

## Next Steps

1. Customize email template in `api/contact.js`
2. Add auto-responder to visitors (optional)
3. Set up error alerting (optional)
4. Implement persistent rate limiting with Redis (for high traffic)
5. Add analytics tracking (optional)

## Support

For issues with:
- **Vercel**: [Vercel Documentation](https://vercel.com/docs)
- **Netlify**: [Netlify Documentation](https://docs.netlify.com/)
- **SendGrid**: [SendGrid Documentation](https://docs.sendgrid.com/)
- **Mailgun**: [Mailgun Documentation](https://documentation.mailgun.com/)
