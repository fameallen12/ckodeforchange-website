// All the site's text and data lives here, so content edits don't require touching page layouts.

export const site = {
  name: "CKODE FOR CHANGE",
  shortName: "CKODE",
  tagline: "Everybody must be tech literate.",
  description:
    "CKODE FOR CHANGE equips young people in Ghana — especially in rural communities — with practical tech skills: computer literacy, graphic design, coding, web and software development, and robotics.",
  email: "ckodeforchange@gmail.com",
  // FormSubmit forwards form entries to the email above. The first submission
  // sends a one-time activation email to that inbox — click the link in it once.
  formEndpoint: "https://formsubmit.co/ajax/ckodeforchange@gmail.com",
};

export const nav = [
  { href: "/", label: "Home" },
  { href: "/courses", label: "Courses" },
  { href: "/programs", label: "Programs" },
  { href: "/blog", label: "Blog" },
  { href: "/gallery", label: "Gallery" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export const socials = [
  { label: "WhatsApp", href: "https://chat.whatsapp.com/EMr9cF2c0QlEPuO9sHHQRu" },
  { label: "Telegram", href: "https://t.me/+ptHsZcrQlwYxOWE8" },
  { label: "Instagram", href: "https://instagram.com/ckodeforchange" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/ckode-for-change/" },
];

export const stats = [
  { value: "40+", label: "Mentors" },
  { value: "100+", label: "Community members" },
  { value: "50+", label: "Dedicated volunteers" },
  { value: "500+", label: "Internships" },
];

export type Program = {
  id: string;
  icon: "monitor" | "palette" | "code" | "blocks" | "cpu" | "bot";
  title: string;
  level: string;
  summary: string;
  topics: string[];
};

export const programs: Program[] = [
  {
    id: "computer-literacy",
    icon: "monitor",
    title: "Computer Literacy",
    level: "Beginner · no experience needed",
    summary:
      "The foundation for everything else. Learners get comfortable using a computer confidently for school, work and everyday life.",
    topics: [
      "Using a computer, keyboard and files",
      "Browsing the internet and staying safe online",
      "Email and online communication",
      "Word processing and spreadsheets",
    ],
  },
  {
    id: "graphic-design",
    icon: "palette",
    title: "Graphic Design",
    level: "Beginner to intermediate",
    summary:
      "Turn ideas into visuals people remember. Learners study the principles of good design and produce real work for real audiences.",
    topics: [
      "Colour, layout and typography",
      "Posters, flyers and social media graphics",
      "Logos and simple brand identities",
      "Building a design portfolio",
    ],
  },
  {
    id: "web-development",
    icon: "code",
    title: "Web Development",
    level: "Beginner to intermediate",
    summary:
      "Build websites from scratch and put them online. Learners leave with sites they made themselves and the skills to keep going.",
    topics: [
      "HTML and CSS for structure and style",
      "JavaScript for interactive pages",
      "Responsive design for phones and laptops",
      "Publishing a site to the web",
    ],
  },
  {
    id: "coding-for-kids",
    icon: "blocks",
    title: "Coding for Young Learners",
    level: "Children · first steps in code",
    summary:
      "A playful introduction to programming that builds logical thinking and problem-solving through games, stories and puzzles.",
    topics: [
      "Thinking like a programmer",
      "Block-based coding projects",
      "First lines of Python",
      "Creating simple games and animations",
    ],
  },
  {
    id: "software-development",
    icon: "cpu",
    title: "Software Development",
    level: "Intermediate · after the basics",
    summary:
      "For learners ready to go deeper. Write real programs, work like a developer, and build projects that make a career case.",
    topics: [
      "Programming with Python, Java and C/C++",
      "Problem-solving and algorithms",
      "Version control with Git and GitHub",
      "Team projects that solve local problems",
    ],
  },
  {
    id: "robotics",
    icon: "bot",
    title: "Robotics & Electronics",
    level: "Intermediate · hands-on",
    summary:
      "Where code meets the physical world. Learners wire up circuits, program microcontrollers and build machines that move and sense.",
    topics: [
      "Electronics and circuit basics",
      "Programming Arduino boards",
      "Sensors, motors and simple robots",
      "An introduction to ROS (Robot Operating System)",
    ],
  },
];

export const steps = [
  {
    title: "Find a course",
    body: "Our courses and workshops are posted on the Courses page. Pick one that's open near you, or online.",
  },
  {
    title: "Apply and hear back by SMS",
    body: "Tell us why you want to take it. Our team reviews every application and texts you the venue if you're accepted.",
  },
  {
    title: "Learn with mentors",
    body: "Follow a structured curriculum with mentors who guide you, answer questions and keep you on track.",
  },
  {
    title: "Build and grow",
    body: "Create real projects, join the community and get connected to internships and further opportunities.",
  },
];

export const pillars = [
  {
    title: "Reveal your potential",
    body: "Discover what you're capable of. Tech skills open doors to careers and ideas you may never have considered.",
  },
  {
    title: "Ignite your creativity",
    body: "Design, code and build things of your own. We help you turn your ideas into something real.",
  },
  {
    title: "Expand your knowledge",
    body: "Structured lessons take you from the very basics to advanced skills, one step at a time.",
  },
  {
    title: "Embrace new possibilities",
    body: "Create your own job or get ready for the job market with skills that are in demand today.",
  },
];

export const values = [
  { title: "Empowerment", body: "We enable people to shape their own futures and drive positive change." },
  { title: "Inclusivity", body: "Equal access and opportunity in tech education, for everyone." },
  { title: "Innovation", body: "Technology as a tool for solving pressing challenges and driving progress." },
  { title: "Community", body: "A collaborative space where people learn, grow and thrive together." },
  { title: "Accountability", body: "Transparency in what we do, and responsible stewardship of every resource." },
];

// The team is managed in the dashboard (Team). This list is only used until the database is set up.
export const team = [
  { name: "Acheampong Phanuel", role: "Co-founder", photo: "/team/acheampong-phanuel.webp" },
  { name: "Prince Larbi", role: "Robotics Team Lead", photo: "/team/prince-larbi.webp" },
  { name: "Eric Agornyah", role: "Software Development Team Lead", photo: "/team/eric-agornyah.webp" },
  { name: "Ahiati Prudence", role: "Graphic Design Team Lead", photo: "/team/ahiati-prudence.webp" },
  { name: "Akoto Derrick", role: "Outreach Coordinator", photo: "/team/akoto-derrick.webp" },
  { name: "Agbemasu Xorlali", role: "Content Writer & Editor", photo: "/team/agbemasu-xorlali.webp" },
];

export const faqs = [
  {
    q: "Who can benefit from your programs?",
    a: "Children and young people across Ghana, with a special focus on rural communities where access to technology education is limited. Complete beginners are welcome. Schools, churches and community groups can also partner with us to bring training to their area.",
  },
  {
    q: "What programs do you offer?",
    a: "Computer Literacy, Graphic Design, Web Development, Coding for Young Learners, Software Development, and Robotics & Electronics. Each follows a structured curriculum and is taught in person in communities or through online tutoring.",
  },
  {
    q: "Do I need any prior knowledge to join?",
    a: "No. Computer Literacy starts from zero. The more advanced programs build on the basics, and our mentors will help place you at the level that suits you.",
  },
  {
    q: "Are there internship or job opportunities after the programs?",
    a: "Our goal is for every learner to either create their own work or be ready for the job market. Learners build real projects for a portfolio, and our community connects them with mentors and internship opportunities.",
  },
  {
    q: "How can I volunteer, mentor or partner with you?",
    a: "We'd love to have you. To mentor, fill in the application on our Become a Mentor page. To volunteer in another way or partner with us, send a message through the contact page or email us directly.",
  },
  {
    q: "How can I stay updated on upcoming events and programs?",
    a: "Subscribe to our newsletter at the bottom of the home page, or join our WhatsApp and Telegram communities. We also post updates on Instagram and LinkedIn.",
  },
];

export const mentorRoles = [
  {
    title: "Teach and guide",
    body: "Lead lessons or support learners as they work through a structured curriculum, in person or online.",
  },
  {
    title: "Review and encourage",
    body: "Give feedback on projects, answer questions and help learners push through when they get stuck.",
  },
  {
    title: "Open doors",
    body: "Share your career path, give practical advice and help learners find internships and opportunities.",
  },
];

export const mentorBenefits = [
  "Make a real difference for young people in rural communities",
  "Sharpen your own skills by teaching them",
  "Join a community of mentors, volunteers and tech professionals",
  "Flexible commitment that fits around work or studies",
];

export const mentorSteps = [
  { title: "Apply", body: "Fill in the short form below." },
  { title: "Chat with us", body: "We'll get in touch to learn more about you and answer your questions." },
  { title: "Get matched", body: "We pair you with a program and learners that fit your skills and time." },
  { title: "Start mentoring", body: "Join the mentor community and begin making an impact." },
];

// Who we are — used on both the home page and the About page
export const about = {
  mission:
    "To provide comprehensive technology education, essential resources and a supportive community to the youth of Ghana, especially those in rural areas, so they gain the skills and opportunities to excel in a tech-driven world and unlock their full potential.",
  vision:
    "An Africa where every young person, regardless of background, has the knowledge, resources and opportunities to harness technology as a force for positive change.",
  whatWeDo: [
    "We train children and young people in rural Ghana in IT literacy, graphic design, coding, software development, robotics and more. Training follows structured curricula and is delivered both in person in communities and through online tutoring.",
    "Our bigger goal is for every learner to leave with skills that let them create their own jobs or become ready for the job market. With the right skills and the right mindset, a promising career in technology is within reach.",
  ],
};
