/**
 * ProjectGallery Component
 * Displays a gallery of projects with details and links
 */

/**
 * Project data model
 * @typedef {Object} Project
 * @property {string} id - Unique identifier
 * @property {string} title - Project name
 * @property {string} description - Detailed description
 * @property {string[]} technologies - Array of tech stack items
 * @property {string} [imageUrl] - Optional project screenshot
 * @property {string} [demoUrl] - Optional live demo link
 * @property {string} [repoUrl] - Optional repository link
 * @property {boolean} featured - Whether to highlight this project
 * @property {number} order - Display order
 */

class ProjectGallery {
  /**
   * Creates a new ProjectGallery instance
   * @param {Project[]} projects - Array of project objects
   */
  constructor(projects) {
    this.projects = projects || [];
  }

  /**
   * Renders the project gallery
   * @returns {HTMLElement} The rendered gallery element
   */
  render() {
    const container = document.createElement('div');
    container.className = 'project-grid';

    if (this.projects.length === 0) {
      const emptyMessage = document.createElement('p');
      emptyMessage.className = 'empty-message';
      emptyMessage.textContent = 'No projects to display yet.';
      container.appendChild(emptyMessage);
      return container;
    }

    // Sort projects by order
    const sortedProjects = [...this.projects].sort((a, b) => a.order - b.order);

    // Render each project card
    sortedProjects.forEach(project => {
      const card = this.renderProjectCard(project);
      container.appendChild(card);
    });

    return container;
  }

  /**
   * Renders a single project card
   * @param {Project} project - Project data
   * @returns {HTMLElement} The rendered project card
   */
  renderProjectCard(project) {
    const card = document.createElement('article');
    card.className = 'project-card';
    card.setAttribute('role', 'listitem');
    if (project.featured) {
      card.classList.add('featured');
      card.setAttribute('aria-label', `Featured project: ${project.title}`);
    } else {
      card.setAttribute('aria-label', `Project: ${project.title}`);
    }

    // Project image (if provided)
    if (project.imageUrl) {
      const imageContainer = document.createElement('div');
      imageContainer.className = 'project-image-container';

      const image = document.createElement('img');
      image.src = project.imageUrl;
      image.alt = `${project.title} screenshot`;
      image.className = 'project-image';
      image.loading = 'lazy';
      
      // Handle image load errors
      image.onerror = () => {
        image.style.display = 'none';
        const fallback = document.createElement('div');
        fallback.className = 'project-image-fallback';
        fallback.textContent = '📷';
        fallback.setAttribute('aria-label', 'Project image placeholder');
        imageContainer.appendChild(fallback);
      };

      imageContainer.appendChild(image);
      card.appendChild(imageContainer);
    }

    // Project content
    const content = document.createElement('div');
    content.className = 'project-content';

    // Title
    const title = document.createElement('h3');
    title.className = 'project-title';
    title.textContent = project.title;
    content.appendChild(title);

    // Description
    const description = document.createElement('p');
    description.className = 'project-description';
    description.textContent = project.description;
    content.appendChild(description);

    // Technologies
    if (project.technologies && project.technologies.length > 0) {
      const techContainer = document.createElement('div');
      techContainer.className = 'project-technologies';
      techContainer.setAttribute('aria-label', 'Technologies used');

      project.technologies.forEach(tech => {
        const techTag = document.createElement('span');
        techTag.className = 'tech-tag';
        techTag.textContent = tech;
        techTag.setAttribute('role', 'listitem');
        techContainer.appendChild(techTag);
      });

      content.appendChild(techContainer);
    }

    // Links
    const linksContainer = document.createElement('div');
    linksContainer.className = 'project-links';

    if (project.demoUrl) {
      const demoLink = document.createElement('a');
      demoLink.href = project.demoUrl;
      demoLink.className = 'project-link demo-link';
      demoLink.textContent = 'View Demo';
      demoLink.target = '_blank';
      demoLink.rel = 'noopener noreferrer';
      demoLink.setAttribute('aria-label', `View demo of ${project.title} (opens in new tab)`);
      linksContainer.appendChild(demoLink);
    }

    if (project.repoUrl) {
      const repoLink = document.createElement('a');
      repoLink.href = project.repoUrl;
      repoLink.className = 'project-link repo-link';
      repoLink.textContent = 'View Code';
      repoLink.target = '_blank';
      repoLink.rel = 'noopener noreferrer';
      repoLink.setAttribute('aria-label', `View source code of ${project.title} (opens in new tab)`);
      linksContainer.appendChild(repoLink);
    }

    if (linksContainer.children.length > 0) {
      content.appendChild(linksContainer);
    }

    card.appendChild(content);

    return card;
  }

  /**
   * Filters projects by technology
   * @param {string} tech - Technology to filter by
   */
  filterByTechnology(tech) {
    // This method can be implemented for future filtering functionality
    // For now, it's a placeholder as per the design document
    console.log(`Filtering by technology: ${tech}`);
  }
}

export default ProjectGallery;
