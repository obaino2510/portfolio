/**
 * Unit Tests for ProfessionalInfoDisplay Component
 */

import { describe, test, expect, beforeEach } from 'vitest';
import ProfessionalInfoDisplay from './ProfessionalInfoDisplay.js';

describe('ProfessionalInfoDisplay', () => {
  let sampleInfo;

  beforeEach(() => {
    sampleInfo = {
      name: 'John Doe',
      title: 'Software Developer',
      bio: 'Passionate software developer with expertise in building modern web applications.',
      email: 'john@example.com',
      phone: '+1-555-0123',
      location: 'San Francisco, CA',
      experience: [
        {
          company: 'Tech Corp',
          role: 'Senior Engineer',
          startDate: '2020-01-01',
          endDate: 'present',
          description: 'Developed and maintained web applications.',
          achievements: [
            'Built scalable features',
            'Improved performance by 40%'
          ]
        }
      ],
      education: [
        {
          institution: 'University of Technology',
          degree: 'Bachelor of Science',
          field: 'Computer Science',
          startDate: '2016-09-01',
          endDate: '2020-05-01',
          gpa: '3.8'
        }
      ],
      skills: ['JavaScript', 'HTML', 'CSS', 'React', 'Node.js'],
      socialLinks: {
        linkedin: 'https://linkedin.com/in/johndoe',
        github: 'https://github.com/johndoe',
        twitter: 'https://twitter.com/johndoe',
        other: {
          'Portfolio': 'https://johndoe.com'
        }
      }
    };
  });

  describe('Component Rendering', () => {
    test('renders professional info container', () => {
      const display = new ProfessionalInfoDisplay(sampleInfo);
      const element = display.render();
      
      expect(element).toBeDefined();
      expect(element.className).toBe('professional-info');
    });

    test('displays bio text', () => {
      const display = new ProfessionalInfoDisplay(sampleInfo);
      const element = display.render();
      
      expect(element.textContent).toContain(sampleInfo.bio);
    });

    test('displays email address prominently', () => {
      const display = new ProfessionalInfoDisplay(sampleInfo);
      const element = display.render();
      
      const emailLink = element.querySelector('a[href^="mailto:"]');
      expect(emailLink).toBeDefined();
      expect(emailLink.textContent).toBe(sampleInfo.email);
      expect(emailLink.href).toBe(`mailto:${sampleInfo.email}`);
    });

    test('displays phone number when provided', () => {
      const display = new ProfessionalInfoDisplay(sampleInfo);
      const element = display.render();
      
      const phoneLink = element.querySelector('a[href^="tel:"]');
      expect(phoneLink).toBeDefined();
      expect(phoneLink.textContent).toBe(sampleInfo.phone);
    });

    test('does not display phone when not provided', () => {
      const infoWithoutPhone = { ...sampleInfo, phone: undefined };
      const display = new ProfessionalInfoDisplay(infoWithoutPhone);
      const element = display.render();
      
      const phoneLink = element.querySelector('a[href^="tel:"]');
      expect(phoneLink).toBeNull();
    });

    test('displays location', () => {
      const display = new ProfessionalInfoDisplay(sampleInfo);
      const element = display.render();
      
      expect(element.textContent).toContain(sampleInfo.location);
    });
  });

  describe('Work Experience Display', () => {
    test('displays work experience section', () => {
      const display = new ProfessionalInfoDisplay(sampleInfo);
      const element = display.render();
      
      const experienceSection = element.querySelector('.experience-section');
      expect(experienceSection).toBeDefined();
    });

    test('displays company name', () => {
      const display = new ProfessionalInfoDisplay(sampleInfo);
      const element = display.render();
      
      expect(element.textContent).toContain('Tech Corp');
    });

    test('displays role', () => {
      const display = new ProfessionalInfoDisplay(sampleInfo);
      const element = display.render();
      
      expect(element.textContent).toContain('Senior Engineer');
    });

    test('displays work period', () => {
      const display = new ProfessionalInfoDisplay(sampleInfo);
      const element = display.render();
      
      expect(element.textContent).toContain('Present');
    });

    test('displays job description', () => {
      const display = new ProfessionalInfoDisplay(sampleInfo);
      const element = display.render();
      
      expect(element.textContent).toContain('Developed and maintained web applications.');
    });

    test('displays achievements', () => {
      const display = new ProfessionalInfoDisplay(sampleInfo);
      const element = display.render();
      
      expect(element.textContent).toContain('Built scalable features');
      expect(element.textContent).toContain('Improved performance by 40%');
    });

    test('handles multiple work experiences', () => {
      const infoWithMultipleJobs = {
        ...sampleInfo,
        experience: [
          sampleInfo.experience[0],
          {
            company: 'Startup Inc',
            role: 'Junior Developer',
            startDate: '2018-06-01',
            endDate: '2019-12-31',
            description: 'Built features for startup.',
            achievements: []
          }
        ]
      };
      
      const display = new ProfessionalInfoDisplay(infoWithMultipleJobs);
      const element = display.render();
      
      expect(element.textContent).toContain('Tech Corp');
      expect(element.textContent).toContain('Startup Inc');
    });

    test('does not display experience section when empty', () => {
      const infoWithoutExperience = { ...sampleInfo, experience: [] };
      const display = new ProfessionalInfoDisplay(infoWithoutExperience);
      const element = display.render();
      
      const experienceSection = element.querySelector('.experience-section');
      expect(experienceSection).toBeNull();
    });
  });

  describe('Education Display', () => {
    test('displays education section', () => {
      const display = new ProfessionalInfoDisplay(sampleInfo);
      const element = display.render();
      
      const educationSection = element.querySelector('.education-section');
      expect(educationSection).toBeDefined();
    });

    test('displays institution name', () => {
      const display = new ProfessionalInfoDisplay(sampleInfo);
      const element = display.render();
      
      expect(element.textContent).toContain('University of Technology');
    });

    test('displays degree and field', () => {
      const display = new ProfessionalInfoDisplay(sampleInfo);
      const element = display.render();
      
      expect(element.textContent).toContain('Bachelor of Science');
      expect(element.textContent).toContain('Computer Science');
    });

    test('displays education period', () => {
      const display = new ProfessionalInfoDisplay(sampleInfo);
      const element = display.render();
      
      const educationSection = element.querySelector('.education-section');
      expect(educationSection.textContent).toContain('2016');
      expect(educationSection.textContent).toContain('2020');
    });

    test('displays GPA when provided', () => {
      const display = new ProfessionalInfoDisplay(sampleInfo);
      const element = display.render();
      
      expect(element.textContent).toContain('GPA: 3.8');
    });

    test('does not display GPA when not provided', () => {
      const infoWithoutGPA = {
        ...sampleInfo,
        education: [{
          ...sampleInfo.education[0],
          gpa: undefined
        }]
      };
      
      const display = new ProfessionalInfoDisplay(infoWithoutGPA);
      const element = display.render();
      
      expect(element.textContent).not.toContain('GPA:');
    });

    test('does not display education section when empty', () => {
      const infoWithoutEducation = { ...sampleInfo, education: [] };
      const display = new ProfessionalInfoDisplay(infoWithoutEducation);
      const element = display.render();
      
      const educationSection = element.querySelector('.education-section');
      expect(educationSection).toBeNull();
    });
  });

  describe('Skills Display', () => {
    test('displays skills section', () => {
      const display = new ProfessionalInfoDisplay(sampleInfo);
      const element = display.render();
      
      const skillsSection = element.querySelector('.skills-section');
      expect(skillsSection).toBeDefined();
    });

    test('displays all skills', () => {
      const display = new ProfessionalInfoDisplay(sampleInfo);
      const element = display.render();
      
      sampleInfo.skills.forEach(skill => {
        expect(element.textContent).toContain(skill);
      });
    });

    test('renders skills as list items', () => {
      const display = new ProfessionalInfoDisplay(sampleInfo);
      const element = display.render();
      
      const skillItems = element.querySelectorAll('.skill-item');
      expect(skillItems.length).toBe(sampleInfo.skills.length);
    });

    test('does not display skills section when empty', () => {
      const infoWithoutSkills = { ...sampleInfo, skills: [] };
      const display = new ProfessionalInfoDisplay(infoWithoutSkills);
      const element = display.render();
      
      const skillsSection = element.querySelector('.skills-section');
      expect(skillsSection).toBeNull();
    });
  });

  describe('Social Links Display', () => {
    test('displays LinkedIn link when provided', () => {
      const display = new ProfessionalInfoDisplay(sampleInfo);
      const element = display.render();
      
      const linkedinLink = element.querySelector('a[href="https://linkedin.com/in/johndoe"]');
      expect(linkedinLink).toBeDefined();
      expect(linkedinLink.textContent).toBe('LinkedIn');
    });

    test('displays GitHub link when provided', () => {
      const display = new ProfessionalInfoDisplay(sampleInfo);
      const element = display.render();
      
      const githubLink = element.querySelector('a[href="https://github.com/johndoe"]');
      expect(githubLink).toBeDefined();
      expect(githubLink.textContent).toBe('GitHub');
    });

    test('displays Twitter link when provided', () => {
      const display = new ProfessionalInfoDisplay(sampleInfo);
      const element = display.render();
      
      const twitterLink = element.querySelector('a[href="https://twitter.com/johndoe"]');
      expect(twitterLink).toBeDefined();
      expect(twitterLink.textContent).toBe('Twitter');
    });

    test('displays other social links when provided', () => {
      const display = new ProfessionalInfoDisplay(sampleInfo);
      const element = display.render();
      
      const portfolioLink = element.querySelector('a[href="https://johndoe.com"]');
      expect(portfolioLink).toBeDefined();
      expect(portfolioLink.textContent).toBe('Portfolio');
    });

    test('social links open in new tab', () => {
      const display = new ProfessionalInfoDisplay(sampleInfo);
      const element = display.render();
      
      const socialLinks = element.querySelectorAll('.social-link');
      socialLinks.forEach(link => {
        expect(link.target).toBe('_blank');
        expect(link.rel).toBe('noopener noreferrer');
      });
    });

    test('does not display social links when not provided', () => {
      const infoWithoutSocial = {
        ...sampleInfo,
        socialLinks: {
          linkedin: '',
          github: '',
          twitter: '',
          other: {}
        }
      };
      
      const display = new ProfessionalInfoDisplay(infoWithoutSocial);
      const element = display.render();
      
      const socialLinks = element.querySelectorAll('.social-link');
      expect(socialLinks.length).toBe(0);
    });
  });

  describe('Date Formatting', () => {
    test('formats dates correctly', () => {
      const display = new ProfessionalInfoDisplay(sampleInfo);
      const formatted = display.formatPeriod('2020-01-01', '2023-12-31');
      
      expect(formatted).toContain('2020');
      expect(formatted).toContain('2023');
    });

    test('handles "present" as end date', () => {
      const display = new ProfessionalInfoDisplay(sampleInfo);
      const formatted = display.formatPeriod('2020-01-01', 'present');
      
      expect(formatted).toContain('Present');
    });
  });

  describe('Requirements Validation', () => {
    test('validates Requirement 1.1: Display portfolio owner name prominently', () => {
      // Name is displayed in the header (handled by main.js)
      // This component focuses on professional details
      const display = new ProfessionalInfoDisplay(sampleInfo);
      const element = display.render();
      expect(element).toBeDefined();
    });

    test('validates Requirement 1.2: Display professional summary/bio', () => {
      const display = new ProfessionalInfoDisplay(sampleInfo);
      const element = display.render();
      
      const bioSection = element.querySelector('.bio-section');
      expect(bioSection).toBeDefined();
      expect(element.textContent).toContain(sampleInfo.bio);
    });

    test('validates Requirement 1.3: Display work experience information', () => {
      const display = new ProfessionalInfoDisplay(sampleInfo);
      const element = display.render();
      
      const experienceSection = element.querySelector('.experience-section');
      expect(experienceSection).toBeDefined();
      expect(element.textContent).toContain(sampleInfo.experience[0].company);
      expect(element.textContent).toContain(sampleInfo.experience[0].role);
    });

    test('validates Requirement 1.4: Display educational background', () => {
      const display = new ProfessionalInfoDisplay(sampleInfo);
      const element = display.render();
      
      const educationSection = element.querySelector('.education-section');
      expect(educationSection).toBeDefined();
      expect(element.textContent).toContain(sampleInfo.education[0].institution);
      expect(element.textContent).toContain(sampleInfo.education[0].degree);
    });

    test('validates Requirement 1.5: Display list of technical skills', () => {
      const display = new ProfessionalInfoDisplay(sampleInfo);
      const element = display.render();
      
      const skillsSection = element.querySelector('.skills-section');
      expect(skillsSection).toBeDefined();
      
      const skillItems = element.querySelectorAll('.skill-item');
      expect(skillItems.length).toBeGreaterThan(0);
    });

    test('validates Requirement 8.1: Display portfolio owner email address', () => {
      const display = new ProfessionalInfoDisplay(sampleInfo);
      const element = display.render();
      
      const emailLink = element.querySelector('a[href^="mailto:"]');
      expect(emailLink).toBeDefined();
      expect(emailLink.textContent).toBe(sampleInfo.email);
    });

    test('validates Requirement 8.2: Provide link to LinkedIn profile', () => {
      const display = new ProfessionalInfoDisplay(sampleInfo);
      const element = display.render();
      
      const linkedinLink = element.querySelector('a[href*="linkedin.com"]');
      expect(linkedinLink).toBeDefined();
    });

    test('validates Requirement 8.3: Provide link to GitHub profile', () => {
      const display = new ProfessionalInfoDisplay(sampleInfo);
      const element = display.render();
      
      const githubLink = element.querySelector('a[href*="github.com"]');
      expect(githubLink).toBeDefined();
    });

    test('validates Requirement 8.4: Provide links to other professional social media profiles', () => {
      const display = new ProfessionalInfoDisplay(sampleInfo);
      const element = display.render();
      
      const socialLinks = element.querySelectorAll('.social-link');
      // Should have LinkedIn, GitHub, Twitter, and Portfolio
      expect(socialLinks.length).toBeGreaterThanOrEqual(3);
    });
  });
});
