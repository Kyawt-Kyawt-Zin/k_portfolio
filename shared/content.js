export const profile = {
  name: 'Kyawt Kyawt Zin',
  email: 'kyawtkyawtzin1987@gmail.com',
  phone: '+971502560924',
  location: 'Dubai, United Arab Emirates',
  github: 'https://github.com/Kyawt-Kyawt-Zin',
  linkedin: 'https://www.linkedin.com/in/kyawt-kyawt-zin-920b92213/',
};

// Curated public information. Keep private repository URLs and client data out of this file.
export const projects = [
  {
    id: 'golden-loom', title: 'Golden Loom Myanmar', category: 'Full-stack',
    kind: 'E-COMMERCE', theme: 'gold', featured: true, status: 'Live demo',
    preview: { image: '/images/projects/golden-loom-preview.webp', logo: '/images/projects/golden-loom-logo.webp', label: 'golden-loom-myanmar.vercel.app', caption: 'Actual storefront preview' },
    summary: 'A digital storefront connecting a Myanmar brand with its customers.',
    description: 'An e-commerce application combining a React storefront with a Node.js and Express API, MySQL data storage and a separate admin dashboard.',
    stack: ['React', 'Node.js', 'Express', 'MySQL'],
    features: ['Customer-facing React storefront', 'Separate admin dashboard', 'REST API and backend documentation', 'MySQL database integration'],
    challenge: 'Bring the customer storefront, business management tools and product data together in a full-stack application.',
    approach: 'Separate the shopping experience from the admin dashboard and connect the frontend to an Express API backed by MySQL.',
    learning: 'Building across the frontend, API and database layers, with backend documentation to make integration clearer.',
    live: 'https://golden-loom-myanmar.vercel.app/',
    repo: 'https://github.com/Kyawt-Kyawt-Zin/golden-loom-myanmar',
    resources: [{ label: 'Admin dashboard source', url: 'https://github.com/Kyawt-Kyawt-Zin/glm-admin-dashboard' }, { label: 'Backend documentation', url: 'https://github.com/Kyawt-Kyawt-Zin/glm-backend-doc' }],
  },
  {
    id: 'future-bloom', title: 'FutureBloom', category: 'Frontend',
    kind: 'EDUCATION', theme: 'bloom', featured: true, status: 'Live demo',
    preview: { image: '/images/projects/future-bloom-preview.webp', logo: '/images/projects/future-bloom-logo.webp', label: 'future-bloom.vercel.app', caption: 'Actual homepage preview' },
    summary: 'A shared space for students, teachers and parents to stay connected.',
    description: 'An educational management and study-tracking interface with dedicated areas for students, teachers and parents.',
    stack: ['HTML', 'CSS', 'JavaScript'],
    features: ['Dedicated student pages', 'Teacher workspace', 'Parent-facing pages', 'Learning and study-progress interfaces'],
    challenge: 'Organize an education platform around three different audiences without losing a consistent experience.',
    approach: 'Create dedicated page groups for students, teachers and parents, with shared visual patterns across the platform.',
    learning: 'Structuring a larger frontend project and designing interfaces for different user roles. This is a frontend demonstration; live data and backend capabilities depend on the project implementation.',
    live: 'https://future-bloom.vercel.app/', repo: 'https://github.com/Kyawt-Kyawt-Zin/future-bloom',
  },
  {
    id: 'qk-clearance', title: 'QK Clearance Store', category: 'Full-stack',
    kind: 'RETAIL & OPERATIONS', theme: 'qk', featured: true, status: 'In development',
    preview: { image: '/images/projects/qk-clearance-preview.webp', logo: '/images/projects/qk-logo.svg', label: 'QK Clearance · Development preview', caption: 'Actual local storefront · Sample products' },
    summary: 'A clearance grocery storefront built around practical shop operations.',
    description: 'A local development prototype for a Dubai grocery clearance shop, with a customer storefront and a protected staff dashboard. The project is not yet accepting live orders.',
    stack: ['JavaScript', 'Node.js', 'REST API', 'AWS CDK'],
    features: ['Batch stock and expiry tracking', 'Pickup and delivery order flows', 'Staff dashboard and CSV product import', 'Stock reservations and manual payment verification'],
    challenge: 'Make clearance shopping work with short shelf lives, batch stock, delivery rules and manual order confirmation.',
    approach: 'Keep pricing and stock rules on the server, reserve stock during checkout and check remaining shelf life again when confirming an order.',
    learning: 'Translating shop rules into server-side validation and staff workflows. An AWS infrastructure foundation is prepared; production integration is still in progress.',
  },
  {
    id: 'serene-sips', title: 'Serene Sips', category: 'Frontend',
    kind: 'COFFEE SHOP', theme: 'coffee', status: 'Live demo',
    summary: 'A welcoming website for a neighborhood coffee shop.',
    description: 'A coffee shop website presenting the Serene Sips brand and its warm neighborhood atmosphere.',
    stack: ['HTML', 'CSS', 'JavaScript'],
    features: ['Coffee shop brand presentation', 'Visitor-facing website'],
    challenge: 'Translate the atmosphere of a neighborhood coffee shop into a welcoming web experience.',
    approach: 'Focus the presentation on the brand and a clear introduction to the shop.',
    learning: 'Exploring visual storytelling and the relationship between a brand and its website.',
    live: 'https://serene-sips-lemon.vercel.app/',
  },
  {
    id: 'creanova', title: 'CreaNova Academy', category: 'Frontend',
    kind: 'LEARNING COMMUNITY', theme: 'academy', status: 'Live demo',
    summary: 'An introduction to a community for learning web development.',
    description: 'An academy website presenting a web-development learning community centered on hands-on projects.',
    stack: ['HTML', 'CSS', 'JavaScript'],
    features: ['Academy introduction', 'Learning-community presentation'],
    challenge: 'Introduce a learning community and make its focus clear to prospective learners.',
    approach: 'Organize the site around learning to code and building practical projects.',
    learning: 'Practicing content organization and educational website design.',
    live: 'https://crea-nova-nine.vercel.app/',
  },
  {
    id: 'portfolio', title: 'This Portfolio', category: 'Full-stack',
    kind: 'PERSONAL WEBSITE', theme: 'portfolio', status: 'React upgrade',
    summary: 'A new home for my work, skills and development journey.',
    description: 'A responsive portfolio rebuilt with React and Tailwind CSS, with a Node.js contact API and a curated project collection.',
    stack: ['React', 'Tailwind CSS', 'Node.js', 'Express'],
    features: ['Searchable project showcase', 'Shareable project case studies', 'Accessible responsive navigation', 'Validated contact API with SMTP delivery'],
    challenge: 'Replace a collection of static pages with a consistent portfolio that is easy to explore and update.',
    approach: 'Build reusable React components, store project content in one module and use a small Node.js API for email delivery.',
    learning: 'Bringing together responsive styling, keyboard accessibility, deployment configuration and automated testing.',
    repo: 'https://github.com/Kyawt-Kyawt-Zin/k_portfolio',
  },
];

export function filterProjects(items, category = 'All projects', query = '') {
  const term = query.trim().toLowerCase();
  return items.filter(project => (category === 'All projects' || project.category === category)
    && `${project.title} ${project.summary} ${project.kind} ${project.stack.join(' ')}`.toLowerCase().includes(term));
}
