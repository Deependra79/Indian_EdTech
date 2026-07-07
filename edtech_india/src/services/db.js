// Default seeded data for the blog platform
const SEEDED_ARTICLES = [
  {
    id: "tech-future-ai-2026",
    title: "The Next Frontier: Agentic AI and the Autonomous Web",
    subtitle: "How AI agents are moving from simple conversational interfaces to taking action directly on the web and local applications.",
    excerpt: "Explore the shift from static LLMs to agentic systems that can browse, code, and execute complex workflows independently.",
    content: `
      <p>Over the last few years, artificial intelligence has made massive leaps. We moved from simple autocomplete tools to powerful generative models capable of writing essays and explaining quantum mechanics. However, we are now entering a new era: the era of <strong>Agentic AI</strong>.</p>
      
      <h2>What is Agentic AI?</h2>
      <p>Unlike passive models that wait for a user prompt and return a text response, agentic AI refers to systems designed to accomplish high-level goals autonomously. These agents are equipped with tools—such as browser access, database connection, file creation, and execution sandboxes—that let them perform tasks on behalf of human users.</p>
      
      <p>For instance, instead of asking an AI to "write a plan for a travel website," an agentic AI is given the instruction to "build and deploy a travel booking website in this workspace." The agent plans the project, generates the code, installs dependencies, tests the system, and reviews the output until it meets the target requirements.</p>

      <blockquote>
        "The shift from conversational chat interfaces to autonomous goal-seeking agents is the most significant paradigm shift in computing since the mobile phone."
      </blockquote>

      <h2>Core Capabilities of Next-Gen Agents</h2>
      <p>To operate autonomously, agents rely on three main pillars:</p>
      <ul>
        <li><strong>Planning & Reflection:</strong> The ability to break down a large instruction into sub-steps, evaluate progress, and pivot if an error occurs.</li>
        <li><strong>Tool Usage:</strong> Interacting with external APIs, databases, browsers, and terminals to manipulate files and execute instructions.</li>
        <li><strong>Memory:</strong> Retaining short-term context during a execution cycle and storing long-term patterns across multiple sessions.</li>
      </ul>

      <h2>The Autonomous Web: What Lies Ahead</h2>
      <p>As these agents become more prevalent, the way we interact with the web will change. We will see web applications tailored specifically for agent consumability. API layers will become the primary design consideration, and interface design will prioritize clean machine readability alongside human UX.</p>
      <p>For organizations and developers, the opportunity is clear: building agent-friendly infrastructures and workflows will be key to capturing the next wave of web traffic and utility.</p>
    `,
    category: "Technology",
    author: {
      name: "Aarav Sharma",
      avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop",
      bio: "Tech Architect and AI Researcher exploring autonomous agent architectures."
    },
    coverImage: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop",
    date: "2026-07-06",
    readTime: "5 min read",
    likes: 42,
    views: 189,
    tags: ["Artificial Intelligence", "Web Tech", "Future"],
    isDraft: false
  },
  {
    id: "design-principles-minimalism",
    title: "Minimalism in Modern UI/UX: Less is More, But Only When Done Right",
    subtitle: "A practical guide to the aesthetics of white space, subtle shadows, and crisp typography in premium digital interfaces.",
    excerpt: "Discover how to strike the perfect balance between layout simplicity and functional density without losing information.",
    content: `
      <p>Minimalist design is often misunderstood as the act of removing elements until almost nothing is left. In reality, modern minimalism is about <strong>intentional clarity</strong>—focusing the user's attention on what truly matters by reducing visual noise.</p>
      
      <h2>The Pillars of Modern Minimalism</h2>
      <p>To create a design that feels premium rather than empty, designers focus on three key principles:</p>
      
      <h3>1. Whitespace (Negative Space)</h3>
      <p>Whitespace is not "empty" space; it is a vital active layout element. It group items together, separates unrelated sections, and gives the user's eyes room to breathe. When content has proper padding, it feels luxurious and easily scannable.</p>

      <h3>2. High-Contrast Typography</h3>
      <p>When you have fewer decorative items, your typography must work harder. Choosing a strong display typeface for headers (like <em>Outfit</em> or <em>Poppins</em>) paired with a highly readable body typeface (like <em>Inter</em>) creates immediate hierarchy. Varying font weights and subtle color scaling (e.g., using slate gray instead of pure black) adds depth.</p>

      <h3>3. Soft Lighting & Depth</h3>
      <p>Flat design can sometimes feel sterile. By adding ultra-subtle box shadows and glassmorphic transparency gradients, you introduce a tactile dimension. The interface feels like physical panels layered neatly on top of each other.</p>

      <pre><code>.glass-panel {
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.4);
}</code></pre>

      <h2>Functionality Over Bareness</h2>
      <p>A common trap is hiding important controls (like navigation links or search bars) in hamburger menus just to keep the interface clean. This is bad UX. Good minimalism means keeping these controls visible, but styling them elegantly so they don't fight for attention.</p>
      <p>Remember: the goal is to make the user's task easier, not to construct a museum piece. Let utility lead the way, and use design details to make that utility feel effortless.</p>
    `,
    category: "Design",
    author: {
      name: "Maya Patel",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop",
      bio: "Product designer and design system specialist."
    },
    coverImage: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=1200&auto=format&fit=crop",
    date: "2026-07-04",
    readTime: "4 min read",
    likes: 28,
    views: 112,
    tags: ["UI/UX", "Minimalism", "Design System"],
    isDraft: false
  },
  {
    id: "business-growth-remote",
    title: "Scaling Distributed Teams: Operational Strategies for 2026",
    subtitle: "Practical frameworks for running a global, fully remote company without losing connection or cultural alignment.",
    excerpt: "Learn how modern startups use asynchronous workflows and documentation-first habits to build high-performance products.",
    content: `
      <p>The debate around remote work has evolved. It is no longer about whether remote work is possible; it is about how to construct the operational systems that allow distributed teams to outperform localized ones.</p>
      
      <h2>1. Asynchronous-First Communication</h2>
      <p>The biggest friction point in remote companies is trying to duplicate office meetings in Zoom. In a global setup, this leads to calendar fatigue and excludes developers in different time zones.</p>
      <p>Successful remote companies operate <strong>asynchronously by default</strong>. Meetings are treated as a last resort. Instead, decisions, project specifications, and questions are written down in detail. Team members respond on their own schedules, ensuring focused work blocks remain uninterrupted.</p>

      <h2>2. The Documentation Culture</h2>
      <p>If it isn't documented, it doesn't exist. This rule is absolute. In a centralized office, knowledge spreads through conversations. In a remote setup, this leads to silos.</p>
      <p>Create a wiki or a knowledge repository where every project charter, architecture decision, and product spec is stored. Ensure documentation is searchable and updated regularly. This reduces onboarding time for new hires from weeks to days.</p>

      <blockquote>
        "Remote work forces you to do the management things you should have been doing all along: defining clear metrics, writing detailed specs, and trusting your team."
      </blockquote>

      <h2>3. Intentional Synchrony</h2>
      <p>Asynchronous-first doesn't mean asynchronous-only. Human connection is essential for high trust. Remote organizations should schedule regular virtual socials, casual video hangouts, and annual in-person retreats. These synchronous events are not for planning sprints—they are for building connections, empathy, and shared alignment.</p>
    `,
    category: "Business",
    author: {
      name: "Rohan Das",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop",
      bio: "Co-founder of SaaS platform Flow & serial entrepreneur."
    },
    coverImage: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&auto=format&fit=crop",
    date: "2026-07-02",
    readTime: "6 min read",
    likes: 35,
    views: 154,
    tags: ["Management", "Remote Work", "Startups"],
    isDraft: false
  },
  {
    id: "lifestyle-digital-detox",
    title: "The Art of Slow Living in a Fast-Paced Digital Landscape",
    subtitle: "How to decouple your attention span from notification loops and recapture deep focus and presence.",
    excerpt: "An exploration of screen fatigue and actionable micro-routines to reconnect with physical habits.",
    content: `
      <p>We are constantly plugged in. From the moment we wake up to the moment we sleep, our brains are bombarded with alerts, feeds, emails, and news. The consequence is a fractured attention span and chronic mental fatigue.</p>
      
      <h2>Understanding Screen Addiction</h2>
      <p>Modern applications are engineered to trigger dopamine loops. Every swipe, scroll, and notification lights up the reward center of our brains. Over time, we lose the ability to sit with our own thoughts or sustain deep focus on a single book or project.</p>
      
      <h2>Practical Micro-Habits for Digital Balance</h2>
      <p>You don't need to throw away your phone and move to the woods to reclaim your focus. Small, consistent shifts can create a dramatic difference:</p>
      
      <ul>
        <li><strong>Phone-Free Mornings:</strong> Do not check your phone for the first 30 minutes of the day. Spend that time stretching, making coffee, or journaling. This sets a proactive, rather than reactive, tone for the day.</li>
        <li><strong>Grayscale Screen Mode:</strong> Turning your phone display black-and-white strips away the visual pull of colorful icons, making social feeds significantly less engaging.</li>
        <li><strong>Analog Focus Blocks:</strong> Allocate 1-2 hours a day where all screens are shut down or put in another room. Use this block for reading, physical sketching, or deep work.</li>
      </ul>

      <p>Reclaiming your focus is not about fighting technology—it is about designing boundaries that protect your mental clarity and presence.</p>
    `,
    category: "Lifestyle",
    author: {
      name: "Ananya Sen",
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop",
      bio: "Wellness writer and yoga practitioner focusing on mental health."
    },
    coverImage: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=1200&auto=format&fit=crop",
    date: "2026-06-28",
    readTime: "3 min read",
    likes: 54,
    views: 220,
    tags: ["Mental Health", "Productivity", "Mindfulness"],
    isDraft: false
  }
];

const SEEDED_COMMENTS = {
  "tech-future-ai-2026": [
    { id: "c1", name: "Vikram Sen", text: "Fascinating analysis! The shift towards tool-use really distinguishes agentic AI from standard prompt engineering.", date: "2026-07-06T14:32:00Z" },
    { id: "c2", name: "Elena Rostova", text: "As a designer, I'm already thinking about what machine-consumable layouts mean for UI standards.", date: "2026-07-07T08:15:00Z" }
  ],
  "design-principles-minimalism": [
    { id: "c3", name: "David K.", text: "Totally agree on the hamburger menu point. Hiding everything under an icon is a lazy way to get minimalism.", date: "2026-07-04T18:22:00Z" }
  ]
};

// Safe access to localStorage
const getStorage = () => {
  if (typeof window !== "undefined") {
    return window.localStorage;
  }
  return null;
};

// Initialize DB with seeded data if not already present
export const initDB = () => {
  const storage = getStorage();
  if (!storage) return;

  if (!storage.getItem("edtech_articles")) {
    storage.setItem("edtech_articles", JSON.stringify(SEEDED_ARTICLES));
  }
  if (!storage.getItem("edtech_comments")) {
    storage.setItem("edtech_comments", JSON.stringify(SEEDED_COMMENTS));
  }
};

// Get articles with category and search query filters
export const getArticles = (category = "All", searchQuery = "", includeDrafts = true) => {
  const storage = getStorage();
  
  // Fallback for SSR
  let articles = SEEDED_ARTICLES;
  
  if (storage) {
    initDB();
    const stored = storage.getItem("edtech_articles");
    if (stored) {
      try {
        articles = JSON.parse(stored);
      } catch (e) {
        console.error("Failed to parse articles:", e);
      }
    }
  }

  // Filter drafts for reader mode
  if (!includeDrafts) {
    articles = articles.filter(art => !art.isDraft);
  }

  // Filter by category
  if (category !== "All") {
    articles = articles.filter(art => art.category.toLowerCase() === category.toLowerCase());
  }

  // Filter by search query
  if (searchQuery.trim() !== "") {
    const query = searchQuery.toLowerCase().trim();
    articles = articles.filter(art => 
      art.title.toLowerCase().includes(query) ||
      art.subtitle.toLowerCase().includes(query) ||
      art.excerpt.toLowerCase().includes(query) ||
      art.tags.some(tag => tag.toLowerCase().includes(query))
    );
  }

  // Return sorted by date descending
  return [...articles].sort((a, b) => new Date(b.date) - new Date(a.date));
};

// Get single article by ID
export const getArticleById = (id) => {
  const articles = getArticles("All", "", true);
  return articles.find(art => art.id === id) || null;
};

// Save a new or existing article
export const saveArticle = (articleData) => {
  const storage = getStorage();
  if (!storage) return null;

  initDB();
  const articles = getArticles("All", "", true);
  
  let updatedArticle = { ...articleData };
  
  if (!updatedArticle.id) {
    // Generate simple slug/ID
    const slug = updatedArticle.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    updatedArticle.id = `${slug}-${Date.now().toString().slice(-4)}`;
    updatedArticle.date = new Date().toISOString().split("T")[0];
    updatedArticle.likes = 0;
    updatedArticle.views = 0;
    updatedArticle.readTime = `${Math.max(1, Math.ceil(updatedArticle.content.split(" ").length / 200))} min read`;
    
    // Set default author if not provided
    if (!updatedArticle.author) {
      updatedArticle.author = {
        name: "Admin User",
        avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&auto=format&fit=crop",
        bio: "Editor-in-chief and platform administrator."
      };
    }
    
    articles.push(updatedArticle);
  } else {
    // Edit existing
    const idx = articles.findIndex(art => art.id === updatedArticle.id);
    if (idx !== -1) {
      // Keep immutable stats
      const original = articles[idx];
      updatedArticle = {
        ...original,
        ...updatedArticle,
        readTime: `${Math.max(1, Math.ceil(updatedArticle.content.split(" ").length / 200))} min read`
      };
      articles[idx] = updatedArticle;
    } else {
      articles.push(updatedArticle);
    }
  }

  storage.setItem("edtech_articles", JSON.stringify(articles));
  return updatedArticle;
};

// Delete an article
export const deleteArticle = (id) => {
  const storage = getStorage();
  if (!storage) return false;

  initDB();
  const articles = getArticles("All", "", true);
  const filtered = articles.filter(art => art.id !== id);
  storage.setItem("edtech_articles", JSON.stringify(filtered));

  // Clean comments as well
  const comments = getCommentsList();
  if (comments[id]) {
    delete comments[id];
    storage.setItem("edtech_comments", JSON.stringify(comments));
  }

  return true;
};

// Like an article
export const likeArticle = (id) => {
  const storage = getStorage();
  if (!storage) return 0;

  initDB();
  const articles = getArticles("All", "", true);
  const idx = articles.findIndex(art => art.id === id);
  if (idx !== -1) {
    articles[idx].likes += 1;
    storage.setItem("edtech_articles", JSON.stringify(articles));
    return articles[idx].likes;
  }
  return 0;
};

// Increment views (call this when page mounts)
export const incrementViews = (id) => {
  const storage = getStorage();
  if (!storage) return;

  initDB();
  const articles = getArticles("All", "", true);
  const idx = articles.findIndex(art => art.id === id);
  if (idx !== -1) {
    articles[idx].views += 1;
    storage.setItem("edtech_articles", JSON.stringify(articles));
  }
};

// --- Comments Logic ---

const getCommentsList = () => {
  const storage = getStorage();
  if (!storage) return SEEDED_COMMENTS;
  
  initDB();
  const stored = storage.getItem("edtech_comments");
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      console.error("Failed to parse comments:", e);
    }
  }
  return SEEDED_COMMENTS;
};

// Get comments for specific article
export const getComments = (articleId) => {
  const list = getCommentsList();
  return list[articleId] || [];
};

// Add comment to article
export const addComment = (articleId, name, text) => {
  const storage = getStorage();
  if (!storage) return null;

  const list = getCommentsList();
  const newComment = {
    id: `c_${Date.now()}`,
    name: name.trim() || "Anonymous",
    text: text.trim(),
    date: new Date().toISOString()
  };

  if (!list[articleId]) {
    list[articleId] = [];
  }
  
  list[articleId].push(newComment);
  storage.setItem("edtech_comments", JSON.stringify(list));
  return newComment;
};

// Delete comment from article
export const deleteComment = (articleId, commentId) => {
  const storage = getStorage();
  if (!storage) return false;

  const list = getCommentsList();
  if (!list[articleId]) return false;

  list[articleId] = list[articleId].filter(c => c.id !== commentId);
  storage.setItem("edtech_comments", JSON.stringify(list));
  return true;
};

// --- Authentication Logic ---

export const getCurrentUser = () => {
  const storage = getStorage();
  if (!storage) return null;
  const user = storage.getItem("edtech_user");
  if (user) {
    try {
      return JSON.parse(user);
    } catch (e) {
      console.error("Failed to parse user session:", e);
    }
  }
  return null;
};

export const login = (provider, role = "user", username = "", password = "") => {
  const storage = getStorage();
  if (!storage) return null;
  
  let mockUser = null;
  if (role === "admin") {
    // Validate credentials
    if (username === "deadlock@7906" && password === "Branding@big69") {
      mockUser = {
        name: "Admin Editor",
        email: "editor@indianedtech.com",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop",
        role: "admin",
        provider: "system"
      };
    } else {
      return null; // Invalid credentials
    }
  } else if (provider === "google") {
    mockUser = {
      name: "Google Reader",
      email: "reader.google@gmail.com",
      avatar: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=100&auto=format&fit=crop",
      role: "user",
      provider: "google"
    };
  } else if (provider === "apple") {
    mockUser = {
      name: "Apple Reader",
      email: "reader.apple@icloud.com",
      avatar: "https://images.unsplash.com/photo-1489980508314-941910ded1f4?w=100&auto=format&fit=crop",
      role: "user",
      provider: "apple"
    };
  }
  
  if (mockUser) {
    storage.setItem("edtech_user", JSON.stringify(mockUser));
  }
  return mockUser;
};

export const logout = () => {
  const storage = getStorage();
  if (!storage) return;
  storage.removeItem("edtech_user");
};
