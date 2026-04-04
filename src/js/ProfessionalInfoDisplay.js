/**
 * ProfessionalInfoDisplay Component
 * Displays portfolio owner's professional information including bio, experience, education, skills, and contact info
 */

class ProfessionalInfoDisplay {
  /**
   * @param {Object} info - Professional information object
   * @param {string} info.name - Portfolio owner's name
   * @param {string} info.title - Professional title
   * @param {string} info.bio - Professional bio/summary
   * @param {string} info.email - Email address
   * @param {string} [info.phone] - Phone number (optional)
   * @param {string} info.location - Location
   * @param {Array} info.experience - Work experience array
   * @param {Array} info.education - Education array
   * @param {Array} info.skills - Skills array
   * @param {Object} info.socialLinks - Social media links
   */
  constructor(info) {
    this.info = info;
  }

  /**
   * Renders the professional information section
   * @returns {HTMLElement} The rendered professional info element
   */
  render() {
    const container = document.createElement('div');
    container.className = 'professional-info';

    // Bio section
    container.appendChild(this.renderBio());

    // Contact info section
    container.appendChild(this.renderContactInfo());

    // Experience section
    if (this.info.experience && this.info.experience.length > 0) {
      container.appendChild(this.renderExperience());
    }

    // Education section
    if (this.info.education && this.info.education.length > 0) {
      container.appendChild(this.renderEducation());
    }

    // Skills section
    if (this.info.skills && this.info.skills.length > 0) {
      container.appendChild(this.renderSkills());
    }

    return container;
  }

  /**
   * Renders the bio section
   * @returns {HTMLElement}
   */
  renderBio() {
    const bioSection = document.createElement('div');
    bioSection.className = 'bio-section';

    const bioText = document.createElement('p');
    bioText.className = 'bio-text';
    bioText.textContent = this.info.bio;

    bioSection.appendChild(bioText);
    return bioSection;
  }

  /**
   * Renders contact information and social links
   * @returns {HTMLElement}
   */
  renderContactInfo() {
    const contactSection = document.createElement('section');
    contactSection.className = 'contact-info-section';
    contactSection.setAttribute('aria-labelledby', 'contact-info-heading');

    const heading = document.createElement('h3');
    heading.id = 'contact-info-heading';
    heading.textContent = 'Contact';
    contactSection.appendChild(heading);

    // Email
    const emailDiv = document.createElement('div');
    emailDiv.className = 'contact-item email-contact';
    const emailLabel = document.createElement('span');
    emailLabel.className = 'contact-label';
    emailLabel.textContent = 'Email: ';
    const emailLink = document.createElement('a');
    emailLink.href = `mailto:${this.info.email}`;
    emailLink.textContent = this.info.email;
    emailLink.className = 'contact-link';
    emailLink.setAttribute('aria-label', `Send email to ${this.info.email}`);
    emailDiv.appendChild(emailLabel);
    emailDiv.appendChild(emailLink);
    contactSection.appendChild(emailDiv);

    // Phone (optional)
    if (this.info.phone) {
      const phoneDiv = document.createElement('div');
      phoneDiv.className = 'contact-item';
      const phoneLabel = document.createElement('span');
      phoneLabel.className = 'contact-label';
      phoneLabel.textContent = 'Phone: ';
      const phoneLink = document.createElement('a');
      phoneLink.href = `tel:${this.info.phone}`;
      phoneLink.textContent = this.info.phone;
      phoneLink.className = 'contact-link';
      phoneLink.setAttribute('aria-label', `Call ${this.info.phone}`);
      phoneDiv.appendChild(phoneLabel);
      phoneDiv.appendChild(phoneLink);
      contactSection.appendChild(phoneDiv);
    }

    // Location
    if (this.info.location) {
      const locationDiv = document.createElement('div');
      locationDiv.className = 'contact-item';
      const locationLabel = document.createElement('span');
      locationLabel.className = 'contact-label';
      locationLabel.textContent = 'Location: ';
      const locationText = document.createElement('span');
      locationText.textContent = this.info.location;
      locationDiv.appendChild(locationLabel);
      locationDiv.appendChild(locationText);
      contactSection.appendChild(locationDiv);
    }

    // Social Links
    if (this.info.socialLinks) {
      const socialLinksDiv = document.createElement('nav');
      socialLinksDiv.className = 'social-links';
      socialLinksDiv.setAttribute('aria-labelledby', 'social-links-heading');

      const socialHeading = document.createElement('h4');
      socialHeading.id = 'social-links-heading';
      socialHeading.textContent = 'Connect';
      socialLinksDiv.appendChild(socialHeading);

      const linksList = document.createElement('ul');
      linksList.className = 'social-links-list';
      linksList.setAttribute('role', 'list');

      // LinkedIn
      if (this.info.socialLinks.linkedin) {
        linksList.appendChild(this.createSocialLink('LinkedIn', this.info.socialLinks.linkedin));
      }

      // GitHub
      if (this.info.socialLinks.github) {
        linksList.appendChild(this.createSocialLink('GitHub', this.info.socialLinks.github));
      }

      // Twitter
      if (this.info.socialLinks.twitter) {
        linksList.appendChild(this.createSocialLink('Twitter', this.info.socialLinks.twitter));
      }

      // Other social links
      if (this.info.socialLinks.other) {
        Object.entries(this.info.socialLinks.other).forEach(([platform, url]) => {
          if (url) {
            linksList.appendChild(this.createSocialLink(platform, url));
          }
        });
      }

      socialLinksDiv.appendChild(linksList);
      contactSection.appendChild(socialLinksDiv);
    }

    return contactSection;
  }

  /**
   * Creates a social link list item
   * @param {string} platform - Platform name
   * @param {string} url - Profile URL
   * @returns {HTMLElement}
   */
  createSocialLink(platform, url) {
    const li = document.createElement('li');
    li.setAttribute('role', 'listitem');
    const link = document.createElement('a');
    link.href = url;
    link.textContent = platform;
    link.className = 'social-link';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.setAttribute('aria-label', `Visit ${platform} profile (opens in new tab)`);
    li.appendChild(link);
    return li;
  }

  /**
   * Renders work experience section
   * @returns {HTMLElement}
   */
  renderExperience() {
    const experienceSection = document.createElement('section');
    experienceSection.className = 'experience-section';
    experienceSection.setAttribute('aria-labelledby', 'experience-heading');

    const heading = document.createElement('h3');
    heading.id = 'experience-heading';
    heading.textContent = 'Work Experience';
    experienceSection.appendChild(heading);

    this.info.experience.forEach(exp => {
      const expItem = document.createElement('article');
      expItem.className = 'experience-item';

      // Company and Role
      const header = document.createElement('div');
      header.className = 'experience-header';

      const role = document.createElement('h4');
      role.className = 'experience-role';
      role.textContent = exp.role;
      header.appendChild(role);

      const company = document.createElement('div');
      company.className = 'experience-company';
      company.textContent = exp.company;
      header.appendChild(company);

      expItem.appendChild(header);

      // Period
      const period = document.createElement('div');
      period.className = 'experience-period';
      period.textContent = this.formatPeriod(exp.startDate, exp.endDate);
      expItem.appendChild(period);

      // Description
      if (exp.description) {
        const description = document.createElement('p');
        description.className = 'experience-description';
        description.textContent = exp.description;
        expItem.appendChild(description);
      }

      // Achievements
      if (exp.achievements && exp.achievements.length > 0) {
        const achievementsList = document.createElement('ul');
        achievementsList.className = 'achievements-list';
        achievementsList.setAttribute('aria-label', 'Key achievements');
        exp.achievements.forEach(achievement => {
          const li = document.createElement('li');
          li.textContent = achievement;
          achievementsList.appendChild(li);
        });
        expItem.appendChild(achievementsList);
      }

      experienceSection.appendChild(expItem);
    });

    return experienceSection;
  }

  /**
   * Renders education section
   * @returns {HTMLElement}
   */
  renderEducation() {
    const educationSection = document.createElement('section');
    educationSection.className = 'education-section';
    educationSection.setAttribute('aria-labelledby', 'education-heading');

    const heading = document.createElement('h3');
    heading.id = 'education-heading';
    heading.textContent = 'Education';
    educationSection.appendChild(heading);

    this.info.education.forEach(edu => {
      const eduItem = document.createElement('article');
      eduItem.className = 'education-item';

      // Degree and Field
      const degree = document.createElement('h4');
      degree.className = 'education-degree';
      degree.textContent = `${edu.degree}${edu.field ? ` in ${edu.field}` : ''}`;
      eduItem.appendChild(degree);

      // Institution
      const institution = document.createElement('div');
      institution.className = 'education-institution';
      institution.textContent = edu.institution;
      eduItem.appendChild(institution);

      // Period
      const period = document.createElement('div');
      period.className = 'education-period';
      period.textContent = this.formatPeriod(edu.startDate, edu.endDate, true);
      eduItem.appendChild(period);

      // GPA or Honors (optional)
      if (edu.gpa) {
        const gpa = document.createElement('div');
        gpa.className = 'education-gpa';
        gpa.textContent = edu.gpa;
        eduItem.appendChild(gpa);
      }

      educationSection.appendChild(eduItem);
    });

    return educationSection;
  }

  /**
   * Renders skills section
   * @returns {HTMLElement}
   */
  renderSkills() {
    const skillsSection = document.createElement('section');
    skillsSection.className = 'skills-section';
    skillsSection.setAttribute('aria-labelledby', 'skills-heading');

    const heading = document.createElement('h3');
    heading.id = 'skills-heading';
    heading.textContent = 'Skills';
    skillsSection.appendChild(heading);

    const skillsList = document.createElement('ul');
    skillsList.className = 'skills-list';
    skillsList.setAttribute('role', 'list');
    skillsList.setAttribute('aria-label', 'Technical skills');

    this.info.skills.forEach(skill => {
      const li = document.createElement('li');
      li.className = 'skill-item';
      li.textContent = skill;
      li.setAttribute('role', 'listitem');
      skillsList.appendChild(li);
    });

    skillsSection.appendChild(skillsList);
    return skillsSection;
  }

  /**
   * Formats date period for display
   * @param {string} startDate - Start date
   * @param {string} endDate - End date or 'present'
   * @param {boolean} yearOnly - If true, show only year (default: false)
   * @returns {string} Formatted period string
   */
  formatPeriod(startDate, endDate, yearOnly = false) {
    const formatDate = (dateStr) => {
      if (dateStr === 'present') return 'Present';
      const date = new Date(dateStr);
      if (yearOnly) {
        return date.toLocaleDateString('en-US', { year: 'numeric' });
      }
      return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
    };

    return `${formatDate(startDate)} - ${formatDate(endDate)}`;
  }
}

export default ProfessionalInfoDisplay;
