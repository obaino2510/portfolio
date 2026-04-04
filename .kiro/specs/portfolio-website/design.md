# Design Document: Portfolio Website

## Overview

This design document specifies the technical implementation for a professional portfolio website. The system consists of a static frontend built with modern web technologies and a serverless backend for handling contact form submissions.

The architecture prioritizes simplicity, performance, and maintainability. The frontend will be a single-page application (SPA) with smooth scrolling navigation between sections. The contact form will integrate with a serverless function that sends emails via a third-party email service.

Key design decisions:
- Static site generation for optimal performance and SEO
- Serverless architecture for contact form to minimize infrastructure costs
- Mobile-first responsive design approach
- Component-based architecture for maintainability

## Architecture

### System Components

```mermaid
graph TD
    A[Visitor Browser] -->|HTTPS| B[Static Website Host]
    A -->|Form Submission| C[Serverless Function]
    C -->|API Call| D[Email Service Provider]
    D -->|Email| E[Portfolio Owner]
    B -->|Serves| F[HTML/CSS/JS Assets]
    B -->|Serves| G[Images/Media]
```

### Technology Stack

**Frontend:**
- HTML5 for semantic structure
- CSS3 with Flexbox/Grid for responsive layouts
- Vanilla JavaScript for interactivity (or lightweight framework like Alpine.js)
- No build step required for simplicity (or optional bundler for optimization)

**Backend:**
- Serverless function (AWS Lambda, Vercel Functions, or Netlify Functions)
- Node.js runtime
- Email service integration (SendGrid, Mailgun, or AWS SES)

**Hosting:**
- Static hosting service (Vercel, Netlify, GitHub Pages, or AWS S3 + CloudFront)
- CDN for global content delivery
- HTTPS enabled by default

### Deployment Architecture

The website will be deployed as static files to a CDN-backed hosting service. The contact form serverless function will be deployed to the same platform for seamless integration. Environment variables will store sensitive configuration like API keys.

## Components and Interfaces

### Frontend Components

#### 1. Navigation Component
**Responsibility:** Provides site-wide navigation and section indicators

**Interface:**
```javascript
class Navigation {
  // Initializes navigation with section links
  constructor(sections: Array<{id: string, label: string}>)
  
  // Updates active state based on current scroll position
  updateActiveSection(currentSectionId: string): void
  
  // Handles smooth scrolling to target section
  scrollToSection(sectionId: string): void
  
  // Toggles mobile menu visibility
  toggleMobileMenu(): void
}
```

**Behavior:**
- Sticky positioning at top of viewport
- Highlights current section based on scroll position
- Collapses to hamburger menu on mobile devices
- Smooth scroll animation when clicking navigation links

#### 2. Project Gallery Component
**Responsibility:** Displays project cards with details and links

**Interface:**
```javascript
interface Project {
  id: string
  title: string
  description: string
  technologies: string[]
  imageUrl?: string
  demoUrl?: string
  repoUrl?: string
}

class ProjectGallery {
  constructor(projects: Project[])
  
  // Renders all project cards
  render(): HTMLElement
  
  // Filters projects by technology
  filterByTechnology(tech: string): void
}
```

**Behavior:**
- Grid layout that adapts to screen size
- Lazy loading for project images
- Hover effects to reveal additional information
- Links open in new tabs with appropriate security attributes

#### 3. Contact Form Component
**Responsibility:** Collects visitor information and submits to backend

**Interface:**
```javascript
interface ContactFormData {
  name: string
  email: string
  message: string
}

interface ValidationResult {
  isValid: boolean
  errors: {[field: string]: string}
}

class ContactForm {
  constructor(submitEndpoint: string)
  
  // Validates form data
  validate(data: ContactFormData): ValidationResult
  
  // Submits form to serverless function
  async submit(data: ContactFormData): Promise<{success: boolean, message: string}>
  
  // Displays success or error message
  showFeedback(message: string, isError: boolean): void
  
  // Resets form to initial state
  reset(): void
}
```

**Validation Rules:**
- Name: Required, minimum 2 characters
- Email: Required, must match email regex pattern
- Message: Required, minimum 10 characters

**Behavior:**
- Real-time validation on blur
- Disabled submit button during submission
- Clear success/error messaging
- Form reset after successful submission

#### 4. Professional Info Component
**Responsibility:** Displays portfolio owner's professional information

**Interface:**
```javascript
interface ProfessionalInfo {
  name: string
  title: string
  bio: string
  experience: Array<{
    company: string
    role: string
    period: string
    description: string
  }>
  education: Array<{
    institution: string
    degree: string
    period: string
  }>
  skills: string[]
}

class ProfessionalInfoDisplay {
  constructor(info: ProfessionalInfo)
  
  // Renders the professional information section
  render(): HTMLElement
}
```

#### 5. Responsive Layout Manager
**Responsibility:** Manages responsive behavior across breakpoints

**Breakpoints:**
- Mobile: 320px - 767px
- Tablet: 768px - 1023px
- Desktop: 1024px - 1919px
- Large Desktop: 1920px+

**Interface:**
```javascript
class ResponsiveLayoutManager {
  // Returns current breakpoint
  getCurrentBreakpoint(): 'mobile' | 'tablet' | 'desktop' | 'large'
  
  // Registers callback for breakpoint changes
  onBreakpointChange(callback: (breakpoint: string) => void): void
}
```

### Backend Components

#### 1. Contact Form Handler (Serverless Function)
**Responsibility:** Processes contact form submissions and sends emails

**Interface:**
```javascript
interface ContactRequest {
  name: string
  email: string
  message: string
}

interface ContactResponse {
  success: boolean
  message: string
  error?: string
}

async function handleContactSubmission(
  request: ContactRequest
): Promise<ContactResponse>
```

**Implementation:**
```javascript
// Pseudo-code for serverless function
export async function handler(event) {
  // 1. Parse and validate request body
  const { name, email, message } = JSON.parse(event.body)
  
  // 2. Server-side validation
  if (!isValidEmail(email)) {
    return {
      statusCode: 400,
      body: JSON.stringify({
        success: false,
        message: 'Invalid email address'
      })
    }
  }
  
  // 3. Prepare email content
  const emailContent = {
    to: process.env.PORTFOLIO_OWNER_EMAIL,
    from: process.env.SENDER_EMAIL,
    replyTo: email,
    subject: `Portfolio Contact: ${name}`,
    text: message,
    html: formatEmailHTML(name, email, message)
  }
  
  // 4. Send email via service provider
  try {
    await emailService.send(emailContent)
    
    // 5. Log successful submission
    console.log(`Contact form submitted by ${email}`)
    
    return {
      statusCode: 200,
      body: JSON.stringify({
        success: true,
        message: 'Message sent successfully'
      })
    }
  } catch (error) {
    // 6. Log error and return failure response
    console.error('Email send failed:', error)
    
    return {
      statusCode: 500,
      body: JSON.stringify({
        success: false,
        message: 'Failed to send message. Please try alternative contact methods.',
        error: error.message
      })
    }
  }
}
```

**Security Measures:**
- Rate limiting to prevent spam (max 5 submissions per IP per hour)
- CORS configuration to only accept requests from portfolio domain
- Input sanitization to prevent injection attacks
- Environment variables for sensitive credentials

#### 2. Email Service Integration
**Responsibility:** Abstracts email provider API

**Interface:**
```javascript
interface EmailMessage {
  to: string
  from: string
  replyTo: string
  subject: string
  text: string
  html: string
}

class EmailService {
  constructor(apiKey: string)
  
  // Sends email via provider API
  async send(message: EmailMessage): Promise<void>
}
```

## Data Models

### Project Model
```typescript
interface Project {
  id: string                    // Unique identifier
  title: string                 // Project name
  description: string           // Detailed description
  technologies: string[]        // Array of tech stack items
  imageUrl?: string            // Optional project screenshot
  demoUrl?: string             // Optional live demo link
  repoUrl?: string             // Optional repository link
  featured: boolean            // Whether to highlight this project
  order: number                // Display order
}
```

### Professional Info Model
```typescript
interface WorkExperience {
  company: string
  role: string
  startDate: string            // ISO date format
  endDate: string | 'present'  // ISO date or 'present'
  description: string
  achievements: string[]
}

interface Education {
  institution: string
  degree: string
  field: string
  startDate: string
  endDate: string
  gpa?: string
}

interface ProfessionalProfile {
  name: string
  title: string
  bio: string
  email: string
  phone?: string
  location: string
  experience: WorkExperience[]
  education: Education[]
  skills: string[]
  socialLinks: {
    linkedin?: string
    github?: string
    twitter?: string
    other?: {[key: string]: string}
  }
}
```

### Contact Form Submission Model
```typescript
interface ContactSubmission {
  name: string                 // Visitor's name
  email: string                // Visitor's email
  message: string              // Message content
  timestamp: string            // ISO timestamp
  userAgent?: string           // Browser info for logging
  ipAddress?: string           // IP for rate limiting
}
```

### Configuration Model
```typescript
interface SiteConfig {
  siteName: string
  siteUrl: string
  ownerEmail: string
  contactFormEndpoint: string
  analyticsId?: string
  theme: {
    primaryColor: string
    secondaryColor: string
    fontFamily: string
  }
  navigation: Array<{
    id: string
    label: string
    order: number
  }>
}
```

### Form Validation Model
```typescript
interface ValidationRule {
  field: string
  required: boolean
  minLength?: number
  maxLength?: number
  pattern?: RegExp
  errorMessage: string
}

interface ValidationError {
  field: string
  message: string
}
```


## Correctness Properties

A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.

### Property 1: Project fields are displayed when provided

For any project with optional fields (imageUrl, demoUrl, repoUrl), when those fields contain values, the rendered project card should display all provided fields including images, demo links, repository links, and technologies.

**Validates: Requirements 2.2, 2.3, 2.4, 2.5**

### Property 2: Valid contact form submissions send emails

For any contact form submission with valid data (non-empty name, valid email format, non-empty message), the email service should successfully send an email to the portfolio owner containing the visitor's information.

**Validates: Requirements 3.4**

### Property 3: Valid submissions show success feedback

For any contact form submission with valid data, the website should display a success confirmation message to the visitor after submission completes.

**Validates: Requirements 3.5**

### Property 4: Invalid submissions show validation errors

For any contact form submission with invalid data (empty required fields, invalid email format, message too short), the website should display specific validation error messages indicating which fields are invalid and why.

**Validates: Requirements 3.6**

### Property 5: Email format validation

For any string that does not match standard email format (missing @, invalid domain, etc.), the contact form validation should reject it as an invalid email address.

**Validates: Requirements 3.7**

### Property 6: Required field validation

For any contact form submission where required fields (name, email, message) are empty or contain only whitespace, the validation should fail and prevent submission.

**Validates: Requirements 3.8**

### Property 7: Interactive elements provide hover feedback

For any interactive element (buttons, links, form inputs, navigation items), when a user hovers over it, the element should provide visual feedback through CSS state changes (color, opacity, transform, etc.).

**Validates: Requirements 4.5**

### Property 8: Viewport width compatibility

For any viewport width between 320px and 1920px, the website should remain readable and functional with no horizontal scrolling, overlapping content, or broken layouts.

**Validates: Requirements 5.4**

### Property 9: Navigation adapts to screen size

For any screen size change that crosses a breakpoint boundary (mobile/tablet/desktop), the navigation system should adapt its presentation (hamburger menu on mobile, full menu on desktop).

**Validates: Requirements 5.5**

### Property 10: Navigation remains accessible

For any scroll position or page state, the navigation system should remain accessible to the user (either visible or accessible via a persistent control).

**Validates: Requirements 6.2**

### Property 11: Navigation timing performance

For any navigation link click, the scroll or navigation to the target section should complete within 1 second.

**Validates: Requirements 6.3**

### Property 12: Active section indication

For any section currently in the viewport, the navigation system should visually indicate that section as active (highlighted, underlined, or otherwise distinguished).

**Validates: Requirements 6.4**

### Property 13: Image optimization

For any image file served by the website, the file size should be optimized (compressed) while maintaining acceptable visual quality, with no image exceeding a reasonable size threshold (e.g., 500KB for photos, 100KB for icons).

**Validates: Requirements 7.2**

### Property 14: Section navigation performance

For any navigation action between sections (clicking nav links, scrolling), the website should respond and complete the action within 500 milliseconds.

**Validates: Requirements 7.4**

### Property 15: Social profile links display

For any social media profile URL provided in the configuration (LinkedIn, GitHub, Twitter, etc.), the website should display a clickable link to that profile.

**Validates: Requirements 8.2, 8.3, 8.4**

### Property 16: Images have alternative text

For any image element in the rendered HTML, the element should have a non-empty alt attribute providing alternative text for screen readers.

**Validates: Requirements 9.1**

### Property 17: Color contrast compliance

For any text element and its background, the color contrast ratio should meet WCAG AA minimum standards (4.5:1 for normal text, 3:1 for large text).

**Validates: Requirements 9.2**

### Property 18: Keyboard navigation support

For any interactive element (links, buttons, form inputs), the element should be keyboard accessible (focusable via Tab key, activatable via Enter/Space).

**Validates: Requirements 9.3**

### Property 19: Semantic HTML structure

For any major section of the website, the HTML should use appropriate semantic elements (header, nav, main, section, article, footer) rather than generic div elements.

**Validates: Requirements 9.4**

### Property 20: Form labels association

For any form input element, there should be an associated label element properly linked via for/id attributes or by wrapping the input.

**Validates: Requirements 9.5**

### Property 21: Email failure error handling

For any email service failure during contact form submission, the website should display an error message to the visitor and suggest alternative contact methods (direct email, LinkedIn, etc.).

**Validates: Requirements 10.1, 10.2**

### Property 22: Error logging

For any email delivery error that occurs, the system should log the error details (timestamp, error message, visitor info) for troubleshooting purposes.

**Validates: Requirements 10.3**

### Property 23: Submission timeout handling

For any contact form submission that takes longer than 10 seconds to complete, the system should display a timeout error message to the visitor.

**Validates: Requirements 10.4**

## Error Handling

### Frontend Error Handling

**Form Validation Errors:**
- Display inline error messages next to invalid fields
- Use red color and icon to indicate errors
- Prevent form submission until all errors are resolved
- Clear error messages when user corrects the field

**Network Errors:**
- Detect failed API requests (network timeout, server error)
- Display user-friendly error message
- Suggest alternative contact methods
- Provide retry option for transient failures

**Resource Loading Errors:**
- Implement fallback for failed image loads (placeholder image)
- Gracefully handle missing or broken external resources
- Log errors to console for debugging

**JavaScript Errors:**
- Implement global error handler to catch unhandled exceptions
- Prevent errors from breaking the entire page
- Log errors for debugging
- Provide graceful degradation where possible

### Backend Error Handling

**Email Service Failures:**
```javascript
try {
  await emailService.send(emailContent)
  return successResponse()
} catch (error) {
  // Log error with context
  console.error('Email send failed:', {
    timestamp: new Date().toISOString(),
    error: error.message,
    visitorEmail: email,
    stack: error.stack
  })
  
  // Return user-friendly error
  return errorResponse(
    'Unable to send message at this time. ' +
    'Please email directly at: owner@example.com'
  )
}
```

**Validation Errors:**
- Return 400 status code with specific error messages
- Include field-level error details in response
- Never expose internal system details to users

**Rate Limiting:**
- Return 429 status code when rate limit exceeded
- Include retry-after header
- Display friendly message: "Too many requests. Please try again in a few minutes."

**Timeout Handling:**
- Set timeout for email service API calls (10 seconds)
- Return timeout error if exceeded
- Suggest alternative contact methods

**Authentication/Authorization:**
- Validate CORS headers to prevent unauthorized access
- Return 403 for invalid origins
- Log suspicious requests for security monitoring

### Error Response Format

```javascript
interface ErrorResponse {
  success: false
  message: string              // User-friendly message
  errors?: {                   // Field-specific errors
    [field: string]: string
  }
  code?: string               // Error code for client handling
  retryable?: boolean         // Whether retry might succeed
}
```

## Testing Strategy

### Overview

The testing strategy employs a dual approach combining unit tests for specific scenarios and property-based tests for comprehensive coverage of universal properties.

### Unit Testing

**Purpose:** Verify specific examples, edge cases, and integration points

**Framework:** Jest (or Vitest for faster execution)

**Test Categories:**

1. **Component Rendering Tests**
   - Verify professional info displays correctly with sample data
   - Verify project gallery renders with at least one project
   - Verify contact form has all required fields
   - Verify navigation contains links to all sections
   - Verify email address is displayed
   - Verify responsive layout at specific breakpoints (320px, 768px, 1024px)
   - Verify mobile navigation menu doesn't obstruct content

2. **Integration Tests**
   - Test contact form submission flow end-to-end
   - Test navigation scroll behavior
   - Test responsive layout manager breakpoint detection

3. **Edge Case Tests**
   - Empty project list handling
   - Missing optional project fields
   - Extremely long form input values
   - Special characters in form inputs
   - Network timeout scenarios

4. **Error Handling Tests**
   - Email service failure scenarios
   - Invalid API responses
   - Network errors
   - Validation error display

**Example Unit Tests:**
```javascript
describe('Professional Info Display', () => {
  test('displays portfolio owner name prominently', () => {
    const info = { name: 'John Doe', title: 'Developer', bio: '...' }
    const component = new ProfessionalInfoDisplay(info)
    const html = component.render()
    
    expect(html.querySelector('h1')).toHaveTextContent('John Doe')
  })
  
  test('displays work experience', () => {
    const info = {
      experience: [{
        company: 'Tech Corp',
        role: 'Engineer',
        period: '2020-2023',
        description: 'Built things'
      }]
    }
    const component = new ProfessionalInfoDisplay(info)
    const html = component.render()
    
    expect(html).toHaveTextContent('Tech Corp')
    expect(html).toHaveTextContent('Engineer')
  })
})

describe('Contact Form', () => {
  test('has name, email, and message fields', () => {
    const form = new ContactForm('/api/contact')
    const html = form.render()
    
    expect(html.querySelector('input[name="name"]')).toBeInTheDocument()
    expect(html.querySelector('input[name="email"]')).toBeInTheDocument()
    expect(html.querySelector('textarea[name="message"]')).toBeInTheDocument()
  })
  
  test('limits external resource requests', () => {
    // Parse HTML and count external script/link tags
    const externalResources = countExternalResources(document)
    expect(externalResources).toBeLessThan(10)
  })
})
```

### Property-Based Testing

**Purpose:** Verify universal properties hold across all valid inputs

**Framework:** fast-check (JavaScript property-based testing library)

**Configuration:**
- Minimum 100 iterations per property test
- Each test tagged with reference to design document property
- Use appropriate generators for domain-specific data

**Property Test Implementation:**

```javascript
import fc from 'fast-check'

// Feature: portfolio-website, Property 1: Project fields are displayed when provided
describe('Property 1: Project fields display', () => {
  test('all provided project fields are rendered', () => {
    fc.assert(
      fc.property(
        fc.record({
          id: fc.string(),
          title: fc.string({ minLength: 1 }),
          description: fc.string({ minLength: 1 }),
          technologies: fc.array(fc.string({ minLength: 1 }), { minLength: 1 }),
          imageUrl: fc.option(fc.webUrl()),
          demoUrl: fc.option(fc.webUrl()),
          repoUrl: fc.option(fc.webUrl())
        }),
        (project) => {
          const gallery = new ProjectGallery([project])
          const html = gallery.render().innerHTML
          
          // Verify required fields always present
          expect(html).toContain(project.title)
          expect(html).toContain(project.description)
          project.technologies.forEach(tech => {
            expect(html).toContain(tech)
          })
          
          // Verify optional fields present when provided
          if (project.imageUrl) {
            expect(html).toContain(project.imageUrl)
          }
          if (project.demoUrl) {
            expect(html).toContain(project.demoUrl)
          }
          if (project.repoUrl) {
            expect(html).toContain(project.repoUrl)
          }
        }
      ),
      { numRuns: 100 }
    )
  })
})

// Feature: portfolio-website, Property 5: Email format validation
describe('Property 5: Email validation', () => {
  test('rejects invalid email formats', () => {
    fc.assert(
      fc.property(
        fc.string().filter(s => !isValidEmail(s)),
        (invalidEmail) => {
          const form = new ContactForm('/api/contact')
          const result = form.validate({
            name: 'Test User',
            email: invalidEmail,
            message: 'Test message'
          })
          
          expect(result.isValid).toBe(false)
          expect(result.errors.email).toBeDefined()
        }
      ),
      { numRuns: 100 }
    )
  })
  
  test('accepts valid email formats', () => {
    fc.assert(
      fc.property(
        fc.emailAddress(),
        (validEmail) => {
          const form = new ContactForm('/api/contact')
          const result = form.validate({
            name: 'Test User',
            email: validEmail,
            message: 'Test message with sufficient length'
          })
          
          expect(result.errors.email).toBeUndefined()
        }
      ),
      { numRuns: 100 }
    )
  })
})

// Feature: portfolio-website, Property 6: Required field validation
describe('Property 6: Required fields', () => {
  test('rejects empty or whitespace-only required fields', () => {
    fc.assert(
      fc.property(
        fc.string().filter(s => s.trim() === ''),
        fc.oneof(fc.constant('name'), fc.constant('email'), fc.constant('message')),
        (emptyValue, fieldName) => {
          const form = new ContactForm('/api/contact')
          const data = {
            name: 'Valid Name',
            email: 'valid@email.com',
            message: 'Valid message'
          }
          data[fieldName] = emptyValue
          
          const result = form.validate(data)
          
          expect(result.isValid).toBe(false)
          expect(result.errors[fieldName]).toBeDefined()
        }
      ),
      { numRuns: 100 }
    )
  })
})

// Feature: portfolio-website, Property 8: Viewport width compatibility
describe('Property 8: Viewport compatibility', () => {
  test('remains functional at all viewport widths', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 320, max: 1920 }),
        (viewportWidth) => {
          // Set viewport width
          setViewportWidth(viewportWidth)
          
          // Verify no horizontal scroll
          expect(document.body.scrollWidth).toBeLessThanOrEqual(viewportWidth)
          
          // Verify navigation is accessible
          const nav = document.querySelector('nav')
          expect(nav).toBeVisible()
          
          // Verify content is not overlapping
          const overlaps = detectOverlappingElements()
          expect(overlaps).toHaveLength(0)
        }
      ),
      { numRuns: 100 }
    )
  })
})

// Feature: portfolio-website, Property 15: Social profile links display
describe('Property 15: Social links', () => {
  test('displays links for all provided social profiles', () => {
    fc.assert(
      fc.property(
        fc.record({
          linkedin: fc.option(fc.webUrl()),
          github: fc.option(fc.webUrl()),
          twitter: fc.option(fc.webUrl())
        }),
        (socialLinks) => {
          const profile = {
            name: 'Test User',
            socialLinks: socialLinks
          }
          const component = new ProfessionalInfoDisplay(profile)
          const html = component.render().innerHTML
          
          // Verify each provided link is displayed
          if (socialLinks.linkedin) {
            expect(html).toContain(socialLinks.linkedin)
          }
          if (socialLinks.github) {
            expect(html).toContain(socialLinks.github)
          }
          if (socialLinks.twitter) {
            expect(html).toContain(socialLinks.twitter)
          }
        }
      ),
      { numRuns: 100 }
    )
  })
})

// Feature: portfolio-website, Property 16: Images have alternative text
describe('Property 16: Image alt text', () => {
  test('all images have non-empty alt attributes', () => {
    fc.assert(
      fc.property(
        fc.array(fc.record({
          id: fc.string(),
          title: fc.string({ minLength: 1 }),
          description: fc.string({ minLength: 1 }),
          technologies: fc.array(fc.string({ minLength: 1 })),
          imageUrl: fc.webUrl()
        })),
        (projects) => {
          const gallery = new ProjectGallery(projects)
          const html = gallery.render()
          const images = html.querySelectorAll('img')
          
          images.forEach(img => {
            expect(img.getAttribute('alt')).toBeTruthy()
            expect(img.getAttribute('alt').trim()).not.toBe('')
          })
        }
      ),
      { numRuns: 100 }
    )
  })
})

// Feature: portfolio-website, Property 18: Keyboard navigation support
describe('Property 18: Keyboard accessibility', () => {
  test('all interactive elements are keyboard accessible', () => {
    fc.assert(
      fc.property(
        fc.constant(document),
        (doc) => {
          const interactiveElements = doc.querySelectorAll(
            'a, button, input, textarea, select, [tabindex]'
          )
          
          interactiveElements.forEach(element => {
            // Element should be focusable
            const tabIndex = element.getAttribute('tabindex')
            expect(tabIndex === null || parseInt(tabIndex) >= 0).toBe(true)
            
            // Element should be reachable via keyboard
            element.focus()
            expect(document.activeElement).toBe(element)
          })
        }
      ),
      { numRuns: 100 }
    )
  })
})
```

### Test Coverage Goals

- Unit test coverage: 80% minimum
- Property test coverage: All 23 correctness properties implemented
- Integration test coverage: All critical user flows
- Edge case coverage: All identified edge cases from requirements

### Continuous Integration

- Run all tests on every commit
- Fail build if any test fails
- Run property tests with increased iterations (1000) in CI
- Generate coverage reports
- Run accessibility audits (Lighthouse, axe-core)
- Run performance tests (Lighthouse performance score)

### Manual Testing Checklist

- Visual regression testing across browsers (Chrome, Firefox, Safari, Edge)
- Manual accessibility testing with screen readers (NVDA, JAWS, VoiceOver)
- Manual testing on real devices (iOS, Android, various screen sizes)
- Performance testing on slow network connections
- Contact form end-to-end testing with real email delivery
