/**
 * Tests for Navigation component
 */

import { describe, test, expect, beforeEach, vi } from 'vitest';
import Navigation from './Navigation.js';

describe('Navigation Component', () => {
  let navigation;
  const mockSections = [
    { id: 'about', label: 'About', order: 1 },
    { id: 'projects', label: 'Projects', order: 2 },
    { id: 'contact', label: 'Contact', order: 3 }
  ];
  
  beforeEach(() => {
    // Set up DOM structure
    document.body.innerHTML = `
      <nav id="navigation">
        <div class="nav-container">
          <button class="mobile-menu-toggle" aria-label="Toggle mobile menu" aria-expanded="false">
            <span class="hamburger"></span>
          </button>
          <ul class="nav-links">
            <li><a href="#about" class="nav-link">About</a></li>
            <li><a href="#projects" class="nav-link">Projects</a></li>
            <li><a href="#contact" class="nav-link">Contact</a></li>
          </ul>
        </div>
      </nav>
      <main>
        <section id="about" style="height: 1000px; position: relative; top: 0px;"></section>
        <section id="projects" style="height: 1000px; position: relative; top: 1000px;"></section>
        <section id="contact" style="height: 1000px; position: relative; top: 2000px;"></section>
      </main>
    `;
    
    // Mock scrollIntoView
    Element.prototype.scrollIntoView = vi.fn();
    
    navigation = new Navigation(mockSections);
  });
  
  test('initializes with sections', () => {
    expect(navigation.sections).toEqual(mockSections);
    expect(navigation.navElement).toBeTruthy();
    expect(navigation.navLinks).toBeTruthy();
    expect(navigation.mobileMenuToggle).toBeTruthy();
  });
  
  test('sets active link correctly', () => {
    navigation.setActiveLink('projects');
    
    const activeLink = document.querySelector('.nav-link.active');
    expect(activeLink).toBeTruthy();
    expect(activeLink.getAttribute('href')).toBe('#projects');
  });
  
  test('removes active class from other links when setting new active link', () => {
    navigation.setActiveLink('about');
    navigation.setActiveLink('projects');
    
    const activeLinks = document.querySelectorAll('.nav-link.active');
    expect(activeLinks.length).toBe(1);
    expect(activeLinks[0].getAttribute('href')).toBe('#projects');
  });
  
  test('scrollToSection calls scrollIntoView', () => {
    const section = document.getElementById('projects');
    navigation.scrollToSection('projects');
    
    expect(section.scrollIntoView).toHaveBeenCalledWith({
      behavior: 'smooth',
      block: 'start'
    });
  });
  
  test('scrollToSection updates active section', () => {
    navigation.scrollToSection('contact');
    
    const activeLink = document.querySelector('.nav-link.active');
    expect(activeLink.getAttribute('href')).toBe('#contact');
  });
  
  test('toggleMobileMenu toggles active class', () => {
    const navLinks = document.querySelector('.nav-links');
    const toggle = document.querySelector('.mobile-menu-toggle');
    
    expect(navLinks.classList.contains('active')).toBe(false);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    
    navigation.toggleMobileMenu();
    
    expect(navLinks.classList.contains('active')).toBe(true);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    
    navigation.toggleMobileMenu();
    
    expect(navLinks.classList.contains('active')).toBe(false);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });
  
  test('smooth scroll handles click events on navigation links', () => {
    const link = document.querySelector('a[href="#projects"]');
    const section = document.getElementById('projects');
    
    link.click();
    
    expect(section.scrollIntoView).toHaveBeenCalled();
  });
  
  test('closes mobile menu when scrolling to section', () => {
    const navLinks = document.querySelector('.nav-links');
    
    // Open mobile menu
    navigation.toggleMobileMenu();
    expect(navLinks.classList.contains('active')).toBe(true);
    
    // Scroll to section
    navigation.scrollToSection('projects');
    
    // Menu should be closed
    expect(navLinks.classList.contains('active')).toBe(false);
  });
});
