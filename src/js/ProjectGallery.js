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
 * @property {string[]} [images] - Optional array of project screenshots
 * @property {string} [imageUrl] - Optional single project screenshot (legacy support)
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
    this.carouselStates = new Map(); // Track current image index for each project
    this.carouselIntervals = new Map(); // Track auto-scroll intervals for each project
    this.autoScrollDelay = 4000; // 4 seconds between slides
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

    // Project image carousel or single image
    const projectImages = project.images || (project.imageUrl ? [project.imageUrl] : []);
    
    if (projectImages.length > 0) {
      const imageContainer = this.renderImageCarousel(project.id, projectImages, project.title);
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
   * Renders an image carousel for a project
   * @param {string} projectId - Unique project identifier
   * @param {string[]} images - Array of image URLs
   * @param {string} projectTitle - Project title for alt text
   * @returns {HTMLElement} The rendered carousel container
   */
  renderImageCarousel(projectId, images, projectTitle) {
    const container = document.createElement('div');
    container.className = 'project-image-container carousel-container';
    container.setAttribute('data-project-id', projectId);

    // Initialize carousel state
    this.carouselStates.set(projectId, 0);

    // Create carousel wrapper
    const carouselWrapper = document.createElement('div');
    carouselWrapper.className = 'carousel-wrapper';

    // Create images
    images.forEach((imageSrc, index) => {
      const image = document.createElement('img');
      image.src = imageSrc;
      image.alt = `${projectTitle} screenshot ${index + 1}`;
      image.className = `project-image carousel-image ${index === 0 ? 'active' : ''}`;
      image.loading = 'lazy';
      image.setAttribute('data-index', index);

      // Handle image load errors
      image.onerror = () => {
        image.style.display = 'none';
        const fallback = document.createElement('div');
        fallback.className = 'project-image-fallback';
        fallback.textContent = '📷';
        fallback.setAttribute('aria-label', 'Project image placeholder');
        carouselWrapper.appendChild(fallback);
      };

      carouselWrapper.appendChild(image);
    });

    container.appendChild(carouselWrapper);

    // Add navigation controls if more than one image
    if (images.length > 1) {
      // Previous button
      const prevButton = document.createElement('button');
      prevButton.className = 'carousel-btn carousel-prev';
      prevButton.innerHTML = '‹';
      prevButton.setAttribute('aria-label', 'Previous image');
      prevButton.addEventListener('click', (e) => {
        e.preventDefault();
        this.navigateCarousel(projectId, -1);
      });
      container.appendChild(prevButton);

      // Next button
      const nextButton = document.createElement('button');
      nextButton.className = 'carousel-btn carousel-next';
      nextButton.innerHTML = '›';
      nextButton.setAttribute('aria-label', 'Next image');
      nextButton.addEventListener('click', (e) => {
        e.preventDefault();
        this.navigateCarousel(projectId, 1);
      });
      container.appendChild(nextButton);

      // Dots indicator
      const dotsContainer = document.createElement('div');
      dotsContainer.className = 'carousel-dots';
      
      images.forEach((_, index) => {
        const dot = document.createElement('button');
        dot.className = `carousel-dot ${index === 0 ? 'active' : ''}`;
        dot.setAttribute('aria-label', `Go to image ${index + 1}`);
        dot.addEventListener('click', (e) => {
          e.preventDefault();
          this.goToSlide(projectId, index);
        });
        dotsContainer.appendChild(dot);
      });

      container.appendChild(dotsContainer);
    }

    // Start auto-scroll if more than one image
    if (images.length > 1) {
      this.startAutoScroll(projectId);
      
      // Pause auto-scroll on hover
      container.addEventListener('mouseenter', () => {
        this.stopAutoScroll(projectId);
      });
      
      // Resume auto-scroll when mouse leaves
      container.addEventListener('mouseleave', () => {
        this.startAutoScroll(projectId);
      });
    }

    return container;
  }

  /**
   * Navigate carousel by direction
   * @param {string} projectId - Project identifier
   * @param {number} direction - Direction to navigate (-1 for prev, 1 for next)
   */
  navigateCarousel(projectId, direction) {
    const container = document.querySelector(`[data-project-id="${projectId}"]`);
    if (!container) return;

    const images = container.querySelectorAll('.carousel-image');
    const dots = container.querySelectorAll('.carousel-dot');
    const currentIndex = this.carouselStates.get(projectId) || 0;
    
    let newIndex = currentIndex + direction;
    
    // Loop around
    if (newIndex < 0) newIndex = images.length - 1;
    if (newIndex >= images.length) newIndex = 0;

    // Update active states
    images[currentIndex].classList.remove('active');
    images[newIndex].classList.add('active');
    
    if (dots.length > 0) {
      dots[currentIndex].classList.remove('active');
      dots[newIndex].classList.add('active');
    }

    // Update state
    this.carouselStates.set(projectId, newIndex);
  }

  /**
   * Go to specific slide
   * @param {string} projectId - Project identifier
   * @param {number} index - Target slide index
   */
  goToSlide(projectId, index) {
    const container = document.querySelector(`[data-project-id="${projectId}"]`);
    if (!container) return;

    const images = container.querySelectorAll('.carousel-image');
    const dots = container.querySelectorAll('.carousel-dot');
    const currentIndex = this.carouselStates.get(projectId) || 0;

    // Update active states
    images[currentIndex].classList.remove('active');
    images[index].classList.add('active');
    
    if (dots.length > 0) {
      dots[currentIndex].classList.remove('active');
      dots[index].classList.add('active');
    }

    // Update state
    this.carouselStates.set(projectId, index);
  }

  /**
   * Start auto-scrolling for a carousel
   * @param {string} projectId - Project identifier
   */
  startAutoScroll(projectId) {
    // Clear any existing interval
    this.stopAutoScroll(projectId);
    
    // Set up new interval
    const intervalId = setInterval(() => {
      this.navigateCarousel(projectId, 1);
    }, this.autoScrollDelay);
    
    this.carouselIntervals.set(projectId, intervalId);
  }

  /**
   * Stop auto-scrolling for a carousel
   * @param {string} projectId - Project identifier
   */
  stopAutoScroll(projectId) {
    const intervalId = this.carouselIntervals.get(projectId);
    if (intervalId) {
      clearInterval(intervalId);
      this.carouselIntervals.delete(projectId);
    }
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
