/**
 * Unit Tests for ProjectGallery Component
 */

import { describe, test, expect, beforeEach } from 'vitest';
import ProjectGallery from './ProjectGallery.js';

describe('ProjectGallery', () => {
  let sampleProjects;

  beforeEach(() => {
    sampleProjects = [
      {
        id: 'project-1',
        title: 'Test Project 1',
        description: 'A test project description',
        technologies: ['JavaScript', 'HTML', 'CSS'],
        imageUrl: 'https://example.com/image1.jpg',
        demoUrl: 'https://example.com/demo1',
        repoUrl: 'https://github.com/user/project1',
        featured: true,
        order: 1
      },
      {
        id: 'project-2',
        title: 'Test Project 2',
        description: 'Another test project',
        technologies: ['React', 'Node.js'],
        order: 2
      }
    ];
  });

  describe('Constructor', () => {
    test('creates instance with projects array', () => {
      const gallery = new ProjectGallery(sampleProjects);
      expect(gallery.projects).toEqual(sampleProjects);
    });

    test('handles empty projects array', () => {
      const gallery = new ProjectGallery([]);
      expect(gallery.projects).toEqual([]);
    });

    test('handles null projects', () => {
      const gallery = new ProjectGallery(null);
      expect(gallery.projects).toEqual([]);
    });

    test('handles undefined projects', () => {
      const gallery = new ProjectGallery();
      expect(gallery.projects).toEqual([]);
    });
  });

  describe('render()', () => {
    test('returns HTMLElement', () => {
      const gallery = new ProjectGallery(sampleProjects);
      const element = gallery.render();
      expect(element).toBeInstanceOf(HTMLElement);
    });

    test('renders project grid container', () => {
      const gallery = new ProjectGallery(sampleProjects);
      const element = gallery.render();
      expect(element.className).toBe('project-grid');
    });

    test('renders empty message when no projects', () => {
      const gallery = new ProjectGallery([]);
      const element = gallery.render();
      const emptyMessage = element.querySelector('.empty-message');
      expect(emptyMessage).toBeTruthy();
      expect(emptyMessage.textContent).toBe('No projects to display yet.');
    });

    test('renders correct number of project cards', () => {
      const gallery = new ProjectGallery(sampleProjects);
      const element = gallery.render();
      const cards = element.querySelectorAll('.project-card');
      expect(cards.length).toBe(2);
    });

    test('sorts projects by order', () => {
      const unsortedProjects = [
        { id: '3', title: 'Third', description: 'desc', technologies: [], order: 3 },
        { id: '1', title: 'First', description: 'desc', technologies: [], order: 1 },
        { id: '2', title: 'Second', description: 'desc', technologies: [], order: 2 }
      ];
      const gallery = new ProjectGallery(unsortedProjects);
      const element = gallery.render();
      const titles = Array.from(element.querySelectorAll('.project-title')).map(t => t.textContent);
      expect(titles).toEqual(['First', 'Second', 'Third']);
    });
  });

  describe('renderProjectCard()', () => {
    test('renders project card with all fields', () => {
      const gallery = new ProjectGallery([]);
      const card = gallery.renderProjectCard(sampleProjects[0]);
      
      expect(card.tagName).toBe('ARTICLE');
      expect(card.className).toContain('project-card');
      
      // Check title
      const title = card.querySelector('.project-title');
      expect(title.textContent).toBe('Test Project 1');
      
      // Check description
      const description = card.querySelector('.project-description');
      expect(description.textContent).toBe('A test project description');
      
      // Check technologies
      const techTags = card.querySelectorAll('.tech-tag');
      expect(techTags.length).toBe(3);
      expect(techTags[0].textContent).toBe('JavaScript');
      
      // Check image
      const image = card.querySelector('.project-image');
      expect(image).toBeTruthy();
      expect(image.src).toBe('https://example.com/image1.jpg');
      expect(image.alt).toBe('Test Project 1 screenshot');
      expect(image.loading).toBe('lazy');
      
      // Check demo link
      const demoLink = card.querySelector('.demo-link');
      expect(demoLink).toBeTruthy();
      expect(demoLink.href).toBe('https://example.com/demo1');
      expect(demoLink.target).toBe('_blank');
      expect(demoLink.rel).toBe('noopener noreferrer');
      
      // Check repo link
      const repoLink = card.querySelector('.repo-link');
      expect(repoLink).toBeTruthy();
      expect(repoLink.href).toBe('https://github.com/user/project1');
      expect(repoLink.target).toBe('_blank');
      expect(repoLink.rel).toBe('noopener noreferrer');
    });

    test('renders featured class for featured projects', () => {
      const gallery = new ProjectGallery([]);
      const card = gallery.renderProjectCard(sampleProjects[0]);
      expect(card.className).toContain('featured');
    });

    test('does not render featured class for non-featured projects', () => {
      const gallery = new ProjectGallery([]);
      const card = gallery.renderProjectCard(sampleProjects[1]);
      expect(card.className).not.toContain('featured');
    });

    test('handles missing optional imageUrl', () => {
      const gallery = new ProjectGallery([]);
      const card = gallery.renderProjectCard(sampleProjects[1]);
      const image = card.querySelector('.project-image');
      expect(image).toBeFalsy();
    });

    test('handles missing optional demoUrl', () => {
      const gallery = new ProjectGallery([]);
      const card = gallery.renderProjectCard(sampleProjects[1]);
      const demoLink = card.querySelector('.demo-link');
      expect(demoLink).toBeFalsy();
    });

    test('handles missing optional repoUrl', () => {
      const gallery = new ProjectGallery([]);
      const card = gallery.renderProjectCard(sampleProjects[1]);
      const repoLink = card.querySelector('.repo-link');
      expect(repoLink).toBeFalsy();
    });

    test('renders technology list correctly', () => {
      const gallery = new ProjectGallery([]);
      const card = gallery.renderProjectCard(sampleProjects[1]);
      const techTags = card.querySelectorAll('.tech-tag');
      expect(techTags.length).toBe(2);
      expect(techTags[0].textContent).toBe('React');
      expect(techTags[1].textContent).toBe('Node.js');
    });

    test('handles empty technologies array', () => {
      const project = {
        id: 'test',
        title: 'Test',
        description: 'Test',
        technologies: [],
        order: 1
      };
      const gallery = new ProjectGallery([]);
      const card = gallery.renderProjectCard(project);
      const techContainer = card.querySelector('.project-technologies');
      expect(techContainer).toBeFalsy();
    });

    test('does not render links container when no links provided', () => {
      const project = {
        id: 'test',
        title: 'Test',
        description: 'Test',
        technologies: ['JavaScript'],
        order: 1
      };
      const gallery = new ProjectGallery([]);
      const card = gallery.renderProjectCard(project);
      const linksContainer = card.querySelector('.project-links');
      // Container should not be appended if no links
      expect(linksContainer).toBeFalsy();
    });

    test('image has lazy loading attribute', () => {
      const gallery = new ProjectGallery([]);
      const card = gallery.renderProjectCard(sampleProjects[0]);
      const image = card.querySelector('.project-image');
      expect(image.loading).toBe('lazy');
    });

    test('links have security attributes', () => {
      const gallery = new ProjectGallery([]);
      const card = gallery.renderProjectCard(sampleProjects[0]);
      
      const demoLink = card.querySelector('.demo-link');
      expect(demoLink.target).toBe('_blank');
      expect(demoLink.rel).toBe('noopener noreferrer');
      
      const repoLink = card.querySelector('.repo-link');
      expect(repoLink.target).toBe('_blank');
      expect(repoLink.rel).toBe('noopener noreferrer');
    });
  });

  describe('filterByTechnology()', () => {
    test('logs filter action', () => {
      const gallery = new ProjectGallery(sampleProjects);
      const consoleSpy = { log: [] };
      const originalLog = console.log;
      console.log = (...args) => consoleSpy.log.push(args.join(' '));
      
      gallery.filterByTechnology('JavaScript');
      
      expect(consoleSpy.log[0]).toBe('Filtering by technology: JavaScript');
      console.log = originalLog;
    });
  });

  describe('Image error handling', () => {
    test('handles image load errors with fallback', () => {
      const gallery = new ProjectGallery([]);
      const card = gallery.renderProjectCard(sampleProjects[0]);
      const image = card.querySelector('.project-image');
      
      // Simulate image error
      image.onerror();
      
      expect(image.style.display).toBe('none');
      const fallback = card.querySelector('.project-image-fallback');
      expect(fallback).toBeTruthy();
      expect(fallback.textContent).toBe('📷');
    });
  });
});
