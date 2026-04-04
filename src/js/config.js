/**
 * Site Configuration
 * Central configuration file for portfolio website settings
 */

export const siteConfig = {
  // Site Information
  siteName: 'Kingsley Portfolio',
  siteUrl: 'https://example.com',
  ownerEmail: 'kingobaino@gmail.com',
  
  // Contact Form
  contactFormEndpoint: '/api/contact',
  
  // Theme Configuration
  theme: {
    primaryColor: '#2563eb',
    secondaryColor: '#64748b',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
  },
  
  // Navigation Configuration
  navigation: [
    { id: 'about', label: 'About', order: 1 },
    { id: 'projects', label: 'Projects', order: 2 },
    { id: 'contact', label: 'Contact', order: 3 }
  ],
  
  // Professional Information
  professionalInfo: {
    name: 'Kingsley Ibeh',
    title: 'Software Developer',
    bio: 'Passionate software developer with expertise in building modern web applications.',
    email: 'kingobaino@gmail.com',
    phone: '',
    location: 'Lagos, Nigeria',
    
    // Work Experience
    experience: [
      {
        company: 'Haven',
        role: 'Software Developer',
        startDate: '2020-01-01',
        endDate: 'present',
        description: 'Developed comprehensive digital solutions for Como Football Club, including ticketing systems, web presence, and mobile applications.',
        achievements: [
          'Built full-stack ticketing platform with admin and end-user interfaces at tickets.comofootball.com',
          'Developed and maintained Como Football Club official website at comofootball.com',
          'Created mobile ticketing application for seamless match-day experience'
        ]
      }
    ],
    
    // Education
    education: [
      {
        institution: 'University Name',
        degree: 'Bachelor of Science',
        field: 'Computer Science',
        startDate: '2016-09-01',
        endDate: '2020-05-01',
        gpa: '3.8'
      }
    ],
    
    // Skills
    skills: [
      'JavaScript',
      'Vue.js',
      'React',
      'Node.js',
      'Ruby',
      'Ruby on Rails',
      'HTML/CSS',
      'Firebase',
      'PostgreSQL',
      'Vuex',
      'Pinia',
      'Nuxt.js',
      'AWS',
      'Git',
      'Responsive Design'
    ],
    
    // Social Links
    socialLinks: {
      linkedin: 'https://www.linkedin.com/in/kingsley-ibeh',
      github: 'https://github.com/obaino2510',
      twitter: '',
      other: {}
    }
  },
  
  // Projects
  projects: [
    {
      id: 'project-1',
      title: 'Como Football Club Ticketing Platform',
      description: 'A comprehensive ticketing platform for Como Football Club featuring both admin dashboard for ticket management and end-user interface for seamless ticket purchasing experience.',
      technologies: ['Vue.js', 'Node.js', 'Firebase', 'Vuex', 'AWS'],
      imageUrl: '',
      demoUrl: 'https://tickets.comofootball.com/',
      repoUrl: '',
      featured: true,
      order: 1
    },
    {
      id: 'project-2',
      title: 'Como Football Club Official Website',
      description: 'Official website for Como Football Club providing news, match schedules, team information, and fan engagement features.',
      technologies: ['Vue.js', 'Nuxt.js', 'Pinia', 'AWS'],
      imageUrl: '',
      demoUrl: 'https://comofootball.com/',
      repoUrl: '',
      featured: true,
      order: 2
    },
    {
      id: 'project-3',
      title: 'Como Football Mobile Ticketing App',
      description: 'Mobile application for Como Football Club fans to purchase tickets, access digital tickets, and receive match-day notifications on the go.',
      technologies: ['React Native', 'Mobile Development', 'Push Notifications', 'QR Code'],
      imageUrl: '',
      demoUrl: '',
      repoUrl: '',
      featured: false,
      order: 3
    }
  ]
};
