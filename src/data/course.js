// data/courses.js
export const courses = [
  {
    courseId: "WEBDEV001",
    name: "Advanced Web Development with React & Node.js",
    description:
      "Master full-stack web development with React, Node.js, and modern tools. Build real-world applications and deploy them to production.",
    freeOrPaid: "free",
    imageUrl: [
      "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400&h=250&fit=crop",
    ],
    courseGoals: [
      "Build full-stack web applications",
      "Master React and Node.js",
      "Deploy applications to production",
    ],
    requirements: ["Basic JavaScript knowledge", "Understanding of HTML/CSS"],
    whoThisIsFor: [
      "Aspiring full-stack developers",
      "Frontend developers wanting to learn backend",
    ],
    sections: [
      {
        title: "Introduction to React",
        lessons: ["React Components and JSX", "State and Props", "React Hooks"],
      },
      {
        title: "Node.js Backend",
        lessons: [
          "Setting up Express Server",
          "REST API Development",
          "Database Integration",
        ],
      },
    ],
    resources: ["Course eBook", "Project Source Code", "Cheat Sheets"],
    category: "Development",
    instructor: "Sarah Johnson",
    students: 12500,
    duration: "8 weeks",
    level: "Advanced",
    price: "Free",
    status: "active",
  },
  {
    courseId: "DATASCI002",
    name: "Data Science Fundamentals & Machine Learning",
    description:
      "Introduction to data science, statistics, and machine learning fundamentals. Perfect for beginners starting their data journey.",
    freeOrPaid: "paid",
    imageUrl: [
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=250&fit=crop",
    ],
    courseGoals: [
      "Understand data science fundamentals",
      "Learn machine learning basics",
      "Work with real datasets",
    ],
    requirements: ["Basic Python knowledge", "High school math level"],
    whoThisIsFor: [
      "Beginners in data science",
      "Career switchers",
      "Analysts wanting to learn ML",
    ],
    sections: [
      {
        title: "Python for Data Science",
        lessons: ["NumPy and Pandas", "Data Visualization", "Data Cleaning"],
      },
      {
        title: "Machine Learning Basics",
        lessons: [
          "Linear Regression",
          "Classification Algorithms",
          "Model Evaluation",
        ],
      },
    ],
    resources: ["Dataset files", "Jupyter notebooks", "ML libraries guide"],
    category: "Data Science",
    instructor: "Dr. Michael Chen",
    students: 18200,
    duration: "10 weeks",
    level: "Beginner",
    price: "Paid",
    status: "active",
  },
  {
    courseId: "UIUX003",
    name: "UI/UX Design Masterclass - From Zero to Hero",
    description:
      "Learn UI/UX design principles, prototyping, and user research. Create stunning interfaces that users love.",
    freeOrPaid: "free",
    imageUrl: [
      "https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=400&h=250&fit=crop",
    ],
    courseGoals: [
      "Master UI/UX design principles",
      "Create professional prototypes",
      "Conduct user research",
    ],
    requirements: ["No prior experience needed", "Creative mindset"],
    whoThisIsFor: [
      "Aspiring designers",
      "Developers wanting design skills",
      "Product managers",
    ],
    sections: [
      {
        title: "Design Fundamentals",
        lessons: [
          "Color Theory and Typography",
          "Layout and Composition",
          "Design Systems",
        ],
      },
      {
        title: "UX Research",
        lessons: ["User Personas", "Wireframing", "Usability Testing"],
      },
    ],
    resources: ["Design templates", "Figma files", "Research templates"],
    category: "Design",
    instructor: "Emma Williams",
    students: 9800,
    duration: "6 weeks",
    level: "Intermediate",
    price: "Free",
    status: "active",
  },
  {
    courseId: "ML004",
    name: "Machine Learning A-Z: Hands-on Python & R",
    description:
      "Comprehensive machine learning course covering algorithms, neural networks, and real-world projects in both Python and R.",
    freeOrPaid: "paid",
    imageUrl: [
      "https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=400&h=250&fit=crop",
    ],
    courseGoals: [
      "Master ML algorithms in Python and R",
      "Build neural networks",
      "Complete real-world projects",
    ],
    requirements: [
      "Intermediate Python/R knowledge",
      "Basic statistics understanding",
    ],
    whoThisIsFor: ["Data scientists", "ML engineers", "Researchers"],
    sections: [
      {
        title: "Python ML Stack",
        lessons: [
          "Scikit-learn Mastery",
          "TensorFlow Basics",
          "Model Deployment",
        ],
      },
      {
        title: "R for Machine Learning",
        lessons: [
          "R Data Analysis",
          "ML Packages in R",
          "Statistical Modeling",
        ],
      },
    ],
    resources: [
      "Code repositories",
      "Dataset collections",
      "Deployment guides",
    ],
    category: "AI & ML",
    instructor: "Prof. David Kumar",
    students: 25600,
    duration: "12 weeks",
    level: "Advanced",
    price: "Paid",
    status: "active",
  },
  {
    courseId: "DIGITAL005",
    name: "Digital Marketing Strategy & Social Media",
    description:
      "Master digital marketing strategies, SEO, social media marketing, and analytics to grow your business online.",
    freeOrPaid: "free",
    imageUrl: [
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=250&fit=crop",
    ],
    courseGoals: [
      "Develop digital marketing strategies",
      "Master SEO and social media",
      "Analyze marketing performance",
    ],
    requirements: ["Basic business knowledge", "No technical skills required"],
    whoThisIsFor: [
      "Marketing professionals",
      "Small business owners",
      "Career starters",
    ],
    sections: [
      {
        title: "SEO Fundamentals",
        lessons: ["Keyword Research", "On-Page SEO", "Link Building"],
      },
      {
        title: "Social Media Marketing",
        lessons: [
          "Content Strategy",
          "Platform Algorithms",
          "Advertising Campaigns",
        ],
      },
    ],
    resources: ["Marketing templates", "Analytics tools guide", "Case studies"],
    category: "Marketing",
    instructor: "Lisa Anderson",
    students: 14300,
    duration: "7 weeks",
    level: "Beginner",
    price: "Free",
    status: "active",
  },
  {
    courseId: "CLOUD006",
    name: "Cloud Computing with AWS & Azure",
    description:
      "Learn cloud computing fundamentals, AWS, Azure services, and deploy scalable applications to the cloud.",
    freeOrPaid: "paid",
    imageUrl: [
      "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=400&h=250&fit=crop",
    ],
    courseGoals: [
      "Master AWS and Azure services",
      "Deploy scalable applications",
      "Understand cloud architecture",
    ],
    requirements: [
      "Basic programming knowledge",
      "Understanding of web technologies",
    ],
    whoThisIsFor: [
      "Cloud engineers",
      "DevOps professionals",
      "Full-stack developers",
    ],
    sections: [
      {
        title: "AWS Services",
        lessons: ["EC2 and S3", "Lambda Functions", "RDS Databases"],
      },
      {
        title: "Azure Platform",
        lessons: ["Virtual Machines", "App Services", "Azure Functions"],
      },
    ],
    resources: [
      "Cloud setup guides",
      "Architecture diagrams",
      "Cost optimization tips",
    ],
    category: "Cloud",
    instructor: "Robert Taylor",
    students: 11700,
    duration: "9 weeks",
    level: "Intermediate",
    price: "Paid",
    status: "active",
  },
];

export const initialCourses = courses;

export const categories = [
  "all",
  "Development",
  "Data Science",
  "Design",
  "AI & ML",
  "Marketing",
  "Cloud",
];

export const courseLevels = ["Beginner", "Intermediate", "Advanced"];
