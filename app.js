/* ==========================================================================
   PORTFOLIO LOGIC SUITE - TEJAS DATTATRAY FALKE
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
    
    // Core Modules Initialization
    initTheme();
    initNeuralBackground();
    initSkillChart();
    initSkillSliders();
    initTimeline();
    initUCLDiagram();
    initProjectFilter();
    initGitHubIntegration();
    initAIChatbot();
    initTerminalConsole();
    initVisitorAnalytics();
    initBlogSystem();
    initContactScheduler();
    
    // Trigger Lucide icons replacing
    lucide.createIcons();
});

/* ==========================================================================
   GLOBAL UTILITIES
   ========================================================================== */

function showToast(message, type = "success") {
    const container = document.getElementById("toast-container");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    
    let iconName = "check-circle";
    if (type === "error") iconName = "alert-triangle";
    else if (type === "info") iconName = "info";

    toast.innerHTML = `<i data-lucide="${iconName}"></i> <span>${message}</span>`;
    container.appendChild(toast);
    lucide.createIcons({ attrs: { class: 'toast-icon' } });

    setTimeout(() => {
        toast.style.opacity = "0";
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

/* ==========================================================================
   THEME CONTROLLER
   ========================================================================== */

let globalChartInstance = null; // Stored to reload colors on toggle

function initTheme() {
    const themeToggleBtn = document.getElementById("theme-toggle");
    const root = document.documentElement;

    // Detect browser preference or local cache
    const cachedTheme = localStorage.getItem("theme") || "dark";
    root.setAttribute("data-theme", cachedTheme);

    themeToggleBtn.addEventListener("click", () => {
        const currentTheme = root.getAttribute("data-theme");
        const nextTheme = currentTheme === "dark" ? "light" : "dark";
        root.setAttribute("data-theme", nextTheme);
        localStorage.setItem("theme", nextTheme);
        
        // Recreate Skills radar chart with updated theme colors
        recreateSkillChart();
        showToast(`Theme switched to ${nextTheme} mode.`, "info");
    });
}

/* ==========================================================================
   NEURAL BACKGROUND PARTICLE ANIMATION
   ========================================================================== */

function initNeuralBackground() {
    const canvas = document.getElementById("neural-bg");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    let particles = [];
    let mouse = { x: null, y: null, radius: 150 };

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    window.addEventListener("mousemove", (e) => {
        mouse.x = e.x;
        mouse.y = e.y;
    });

    window.addEventListener("mouseout", () => {
        mouse.x = null;
        mouse.y = null;
    });

    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.vx = (Math.random() - 0.5) * 0.6;
            this.vy = (Math.random() - 0.5) * 0.6;
            this.size = Math.random() * 2 + 1;
        }

        update() {
            // Screen boundaries wrap
            if (this.x < 0 || this.x > canvas.width) this.vx = -this.vx;
            if (this.y < 0 || this.y > canvas.height) this.vy = -this.vy;

            // Mouse hover push force
            if (mouse.x != null && mouse.y != null) {
                let dx = mouse.x - this.x;
                let dy = mouse.y - this.y;
                let dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < mouse.radius) {
                    let force = (mouse.radius - dist) / mouse.radius;
                    let angle = Math.atan2(dy, dx);
                    this.x -= Math.cos(angle) * force * 1.5;
                    this.y -= Math.sin(angle) * force * 1.5;
                }
            }

            this.x += this.vx;
            this.y += this.vy;
        }

        draw() {
            const isDark = document.documentElement.getAttribute("data-theme") === "dark";
            ctx.fillStyle = isDark ? "rgba(99, 102, 241, 0.45)" : "rgba(79, 70, 229, 0.15)";
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function createParticles() {
        const density = Math.floor((canvas.width * canvas.height) / 11000);
        particles = [];
        for (let i = 0; i < Math.min(density, 120); i++) {
            particles.push(new Particle());
        }
    }
    createParticles();
    window.addEventListener("resize", createParticles);

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Link lines
        const isDark = document.documentElement.getAttribute("data-theme") === "dark";
        const maxDist = 120;

        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();

            for (let j = i + 1; j < particles.length; j++) {
                let dx = particles[i].x - particles[j].x;
                let dy = particles[i].y - particles[j].y;
                let dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < maxDist) {
                    let alpha = (maxDist - dist) / maxDist * 0.18;
                    ctx.strokeStyle = isDark 
                        ? `rgba(6, 182, 212, ${alpha})` 
                        : `rgba(99, 102, 241, ${alpha * 0.5})`;
                    ctx.lineWidth = 0.8;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }
        }
        requestAnimationFrame(animate);
    }
    animate();
}

/* ==========================================================================
   TECHNICAL SKILLS RADAR CHART
   ========================================================================== */

function getChartColors() {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    return {
        gridColor: isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(15, 23, 42, 0.08)",
        angleLineColor: isDark ? "rgba(255, 255, 255, 0.12)" : "rgba(15, 23, 42, 0.12)",
        labelColor: isDark ? "#cbd5e1" : "#475569",
        fillColor: isDark ? "rgba(99, 102, 241, 0.2)" : "rgba(79, 70, 229, 0.15)",
        borderColor: isDark ? "#06b6d4" : "#4f46e5",
        pointBg: isDark ? "#a855f7" : "#0891b2"
    };
}

function initSkillChart() {
    const canvas = document.getElementById("skillsRadarChart");
    if (!canvas) return;

    const colors = getChartColors();
    const data = {
        labels: [
            "Python Development",
            "Django MVT",
            "Django REST API (DRF)",
            "SQL (MySQL/SQLite)",
            "Git / Tooling",
            "Frontend (HTML/CSS/JS)",
            "Emerging AI Core",
            "Data Analytics"
        ],
        datasets: [{
            label: "Capability Level (Out of 10)",
            data: [7, 7, 5, 4, 3, 3, 2, 3],
            backgroundColor: colors.fillColor,
            borderColor: colors.borderColor,
            borderWidth: 2,
            pointBackgroundColor: colors.pointBg,
            pointBorderColor: "#ffffff",
            pointHoverBackgroundColor: "#ffffff",
            pointHoverBorderColor: colors.borderColor,
            pointRadius: 4
        }]
    };

    const config = {
        type: 'radar',
        data: data,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                r: {
                    angleLines: { color: colors.angleLineColor },
                    grid: { color: colors.gridColor },
                    pointLabels: {
                        color: colors.labelColor,
                        font: { family: 'Outfit', size: 12, weight: '600' }
                    },
                    ticks: {
                        color: colors.labelColor,
                        backdropColor: 'transparent',
                        stepSize: 2,
                        min: 0,
                        max: 10
                    }
                }
            }
        }
    };

    globalChartInstance = new Chart(canvas, config);
}

function recreateSkillChart() {
    if (globalChartInstance) {
        globalChartInstance.destroy();
    }
    initSkillChart();
}

/* ==========================================================================
   SKILLS PROGRESS OBSERVER (SLIDERS)
   ========================================================================== */

function initSkillSliders() {
    const fills = document.querySelectorAll(".progress-bar-fill");
    if (fills.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const targetWidth = entry.target.getAttribute("data-width");
                entry.target.style.width = targetWidth;
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });

    fills.forEach(fill => observer.observe(fill));
}

/* ==========================================================================
   INTERACTIVE CAREER TIMELINE
   ========================================================================== */

const timelineData = {
    "2022": {
        title: "Master of Computer Applications (MCA) Completed",
        subtitle: "IBMRD College, Pune University",
        body: "Graduated with a Master's degree in Computer Applications. Developed logical reasoning, algorithms, database designs, and software engineering frameworks. Completed course modules demonstrating system building practices.",
        stack: ["Algorithms", "Database Systems", "C++", "Java", "Software Engineering"]
    },
    "2023": {
        title: "Backend Web Developer Intern",
        subtitle: "Professional Internship (Dec 2022 - Jul 2023)",
        body: "Assisted in CRM development pipelines. Built backend business modules using Django ORM, created secure customer details management endpoints, assisted with custom authentication layers, performed structural SQL migrations, and coordinated workflows.",
        stack: ["Python", "Django", "Django ORM", "MySQL", "Authentication APIs"]
    },
    "2024": {
        title: "Advanced Python and Django Development",
        subtitle: "Independent Exploration & Scaling",
        body: "Built deep structural comprehension of Django query efficiency and object relational interfaces. Implemented asynchronous execution channels and custom project architectures to solve multi-model workflow requirements.",
        stack: ["Advanced Python", "Django REST Framework", "MySQL Workbench", "Git / GitHub workflows"]
    },
    "2025": {
        title: "REST APIs and System Design Learning",
        subtitle: "Deepening Core Infrastructure Strengths",
        body: "Mastering clean backend routing architectures, WebSocket implementations, and unified APIs. Deepening core infrastructure design disciplines, routing algorithms, caching layers, and database optimization.",
        stack: ["REST API Architecture", "System Design", "WebSocket", "Database Indexing", "SQLite"]
    },
    "2026": {
        title: "AI Engineering & Intelligent Applications",
        subtitle: "Active Specialization Phase",
        body: "Transitioning backend skills towards AI: integrating LLMs, configuring retrieval pipelines (RAG), deploying semantic databases, and developing functional intelligent software assistants.",
        stack: ["Agentic AI", "Retrieval-Augmented Generation (RAG)", "LLM APIs", "Data Analysis", "Python"]
    }
};

function initTimeline() {
    const nodes = document.querySelectorAll(".timeline-node");
    const panel = document.getElementById("timeline-detail-card");
    if (nodes.length === 0 || !panel) return;

    nodes.forEach(node => {
        node.addEventListener("click", () => {
            // Toggle active state in UI
            nodes.forEach(n => n.classList.remove("active"));
            node.classList.add("active");

            // Extract data
            const targetYear = node.getAttribute("data-year");
            const data = timelineData[targetYear];
            if (!data) return;

            // Fade update transition effect
            panel.style.transform = "translateY(10px)";
            panel.style.opacity = "0";

            setTimeout(() => {
                document.getElementById("timeline-year-text").textContent = targetYear;
                document.getElementById("timeline-title-text").textContent = data.title;
                document.getElementById("timeline-sub-text").textContent = data.subtitle;
                document.getElementById("timeline-body-text").textContent = data.body;

                // Load stack pills
                const pillGroup = document.getElementById("timeline-stack-pills");
                pillGroup.innerHTML = "";
                data.stack.forEach(tech => {
                    const pill = document.createElement("span");
                    pill.className = "pill";
                    pill.textContent = tech;
                    pillGroup.appendChild(pill);
                });

                panel.style.transform = "translateY(0)";
                panel.style.opacity = "1";
                
                // Track interaction
                recordInteraction("timeline_view_year", targetYear);
            }, 250);
        });
    });
}

/* ==========================================================================
   UCL SYSTEM ARCHITECTURE COMPONENT SELECTOR
   ========================================================================== */

const uclData = {
    identity: {
        title: "Identity Graph Resolver",
        tagline: "Resolving calling profiles across multi-tier networks",
        desc: "Builds a unified correlation map mapping classic public carrier lines, chat handle IDs, and custom websocket endpoints onto a singular client object. Standardizes identifier queries inside Django DB layouts.",
        tech: "Django ORM, Postgres/MySQL Indices"
    },
    routing: {
        title: "Communication Routing Layer",
        tagline: "Dynamic routing matrices and unified delivery nodes",
        desc: "Re-routes message envelopes and real-time audio streams across disparate carrier interfaces. Ensures direct delivery regardless of active caller endpoint configuration, unifying legacy grids under a singular routing channel.",
        tech: "Django APIs, Redis Channels, WebSockets"
    },
    ai: {
        title: "AI Intelligence Node",
        tagline: "Semantic message parsing and conversational intent analysis",
        desc: "Intercepts communications payload streams to run keyword classification, sentiment trends, or redirect targets through specialized prompt triggers. Serves as a semantic gateway to classify incoming tickets.",
        tech: "Python, Custom Embeddings, LLM APIs"
    },
    security: {
        title: "Security Shield",
        tagline: "API rate limiting and cryptographic package validation",
        desc: "Restricts access via token tokens and signatures, preventing network overflow. Protects individual call flows using custom SSL handshakes and ensures secure database commits.",
        tech: "DRF Permissions, CORS, SSL encryption"
    }
};

function initUCLDiagram() {
    const nodes = document.querySelectorAll(".arch-node");
    const title = document.getElementById("arch-node-title");
    const tagline = document.getElementById("arch-node-tagline");
    const desc = document.getElementById("arch-node-desc");
    const techPill = document.getElementById("arch-node-tech-pill");
    
    if (nodes.length === 0 || !title) return;

    nodes.forEach(node => {
        node.addEventListener("click", () => {
            nodes.forEach(n => n.classList.remove("active"));
            node.classList.add("active");

            const nodeType = node.getAttribute("data-node");
            const data = uclData[nodeType];
            if (!data) return;

            // Apply updates
            title.textContent = data.title;
            tagline.textContent = data.tagline;
            desc.textContent = data.desc;
            techPill.textContent = data.tech;

            recordInteraction("ucl_node_click", nodeType);
        });
    });
}

/* ==========================================================================
   PROJECT SEARCH & FILTERING SYSTEM
   ========================================================================== */

function initProjectFilter() {
    const searchInput = document.getElementById("project-search");
    const filterButtons = document.querySelectorAll(".filter-btn");
    const projectCards = document.querySelectorAll("#projects-grid .project-card");

    if (!searchInput && filterButtons.length === 0) return;

    let currentFilter = "all";
    let searchQuery = "";

    function evaluateProjects() {
        projectCards.forEach(card => {
            const tags = card.getAttribute("data-tags") || "";
            const title = card.querySelector("h3").textContent.toLowerCase();
            const desc = card.querySelector(".project-short-desc").textContent.toLowerCase();
            const details = Array.from(card.querySelectorAll(".project-feature-list li"))
                                 .map(el => el.textContent.toLowerCase()).join(" ");

            const matchesFilter = currentFilter === "all" || tags.includes(currentFilter);
            const matchesSearch = title.includes(searchQuery) || 
                                  desc.includes(searchQuery) || 
                                  details.includes(searchQuery);

            if (matchesFilter && matchesSearch) {
                card.style.display = "flex";
                card.style.animation = "fadeIn 0.3s ease";
            } else {
                card.style.display = "none";
            }
        });
    }

    // Filter Buttons
    filterButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            filterButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            currentFilter = btn.getAttribute("data-filter");
            evaluateProjects();
            recordInteraction("project_filter", currentFilter);
        });
    });

    // Search Keyup
    if (searchInput) {
        searchInput.addEventListener("input", (e) => {
            searchQuery = e.target.value.toLowerCase().trim();
            evaluateProjects();
        });
    }
}

/* ==========================================================================
   GITHUB LIVE METRICS INTEGRATION
   ========================================================================== */

async function initGitHubIntegration() {
    const githubUser = "tedy-art";
    const repoContainer = document.getElementById("github-repos");
    const starsContainer = document.getElementById("github-stars");
    const followersContainer = document.getElementById("github-followers");
    const languageGrid = document.getElementById("github-languages");

    // Pre-configured backup metrics in case of API rate limits
    const backupData = {
        public_repos: 12,
        followers: 4,
        stars: 3,
        languages: {
            "Python": 65,
            "Django (HTML/CSS)": 20,
            "SQL & DB Config": 10,
            "JavaScript": 5
        }
    };

    function renderStats(repos, stars, followers, languages) {
        if (repoContainer) repoContainer.textContent = repos;
        if (starsContainer) starsContainer.textContent = stars;
        if (followersContainer) followersContainer.textContent = followers;

        if (languageGrid) {
            languageGrid.innerHTML = "";
            const colors = {
                "Python": "#387eb8",
                "Django (HTML/CSS)": "#44b78b",
                "SQL & DB Config": "#0891b2",
                "JavaScript": "#f59e0b",
                "Other": "#64748b"
            };

            Object.entries(languages).forEach(([lang, percent]) => {
                const color = colors[lang] || colors["Other"];
                const barGroup = document.createElement("div");
                barGroup.className = "lang-stat-bar-group";
                barGroup.innerHTML = `
                    <div class="lang-info-row">
                        <span class="lang-pill-name">
                            <span class="lang-color-dot" style="background-color: ${color}"></span>
                            ${lang}
                        </span>
                        <span>${percent}%</span>
                    </div>
                    <div class="lang-progress-track">
                        <div class="lang-progress-fill" style="width: ${percent}%; background-color: ${color}"></div>
                    </div>
                `;
                languageGrid.appendChild(barGroup);
            });
        }
    }

    try {
        // Fetch User profile details
        const profileRes = await fetch(`https://api.github.com/users/${githubUser}`);
        if (!profileRes.ok) throw new Error("Rate limit exceeded or user invalid");
        const profile = await profileRes.json();

        // Fetch Repos to sum stars count
        const reposRes = await fetch(`https://api.github.com/users/${githubUser}/repos?per_page=100`);
        let starSum = 0;
        let fetchedLanguages = {};

        if (reposRes.ok) {
            const repos = await reposRes.json();
            repos.forEach(r => {
                starSum += r.stargazers_count;
                if (r.language) {
                    fetchedLanguages[r.language] = (fetchedLanguages[r.language] || 0) + 1;
                }
            });
        }

        // Calculate language ratios
        let totalLangUsage = Object.values(fetchedLanguages).reduce((a, b) => a + b, 0);
        let langPercentages = {};

        if (totalLangUsage > 0) {
            Object.entries(fetchedLanguages).forEach(([lang, count]) => {
                langPercentages[lang] = Math.round((count / totalLangUsage) * 100);
            });
        } else {
            langPercentages = backupData.languages;
        }

        // Render live outcomes
        renderStats(profile.public_repos, starSum, profile.followers, langPercentages);
        
        // Load Bio details dynamically
        if (profile.bio) {
            document.getElementById("github-bio").textContent = profile.bio;
        }

    } catch (err) {
        console.warn("GitHub API error, using backup metrics.", err);
        // Recover using mock values
        renderStats(backupData.public_repos, backupData.stars, backupData.followers, backupData.languages);
    }

    // Build the contribution heatmap grid
    initContributionHeatmap();
}

function initContributionHeatmap() {
    const grid = document.getElementById("contribution-grid");
    const totalCommitsText = document.getElementById("total-commits");
    if (!grid) return;

    grid.innerHTML = "";
    
    // Simulate typical Git metrics for 53 weeks * 7 days
    const daysCount = 53 * 7;
    let commitSum = 0;

    for (let i = 0; i < daysCount; i++) {
        // Generate random activity level (weighted to have low activity matching student phase, with spikes)
        let heatLevel = 0;
        const rand = Math.random();
        if (rand > 0.88) heatLevel = 4;
        else if (rand > 0.78) heatLevel = 3;
        else if (rand > 0.55) heatLevel = 2;
        else if (rand > 0.25) heatLevel = 1;

        if (heatLevel > 0) {
            commitSum += heatLevel === 1 ? 1 : heatLevel === 2 ? 3 : heatLevel === 3 ? 6 : 10;
        }

        const dayNode = document.createElement("div");
        dayNode.className = `day level-${heatLevel}`;
        dayNode.setAttribute("title", `Commits: ${heatLevel * 2}`);
        grid.appendChild(dayNode);
    }

    if (totalCommitsText) totalCommitsText.textContent = commitSum;
}

/* ==========================================================================
   "ASK TEJAS AI" — ADVANCED CONVERSATIONAL KNOWLEDGE ENGINE v2.0
   Features: Intent classification, conversation memory, context tracking,
   entity extraction, sentiment analysis, rich HTML responses, typewriter
   streaming, follow-up suggestions, and a deep multi-domain knowledge graph.
   ========================================================================== */

// ── Deep Knowledge Graph ────────────────────────────────────────────────────
const AI_KNOWLEDGE_GRAPH = {
    identity: {
        full_name: "Tejas Dattatraya Falke",
        title: "Backend Developer | AI Engineering Learner",
        email: "tejasfalke.dev@gmail.com",
        github: "https://github.com/tedy-art",
        linkedin: "https://www.linkedin.com/in/tejasfalke/",
        location: "Pune, India (Remote-friendly)",
        languages_spoken: ["English", "Hindi", "Marathi"],
        summary: "A developer with a solid Python and Django foundation, actively transitioning into AI Engineering. He builds practical, scalable applications and continuously expands his knowledge of LLMs, RAG systems, and intelligent automation."
    },
    education: {
        degree: "Master of Computer Applications (MCA)",
        institution: "IBMRD College, Pune University",
        year: "2022",
        highlights: ["Database Systems", "Algorithms", "Software Engineering", "Object-Oriented Programming"]
    },
    experience: {
        role: "Backend Web Developer Intern",
        duration: "December 2022 – July 2023",
        responsibilities: [
            "Developed backend modules using Django ORM",
            "Worked on CRM system development",
            "Created customer management functionalities",
            "Assisted with authentication systems",
            "Performed database operations using SQL",
            "Collaborated with development teams on production-style applications"
        ]
    },
    skills: {
        backend: { items: ["Python", "Django", "Django REST Framework"], level: "Core Strength" },
        database: { items: ["MySQL", "SQLite", "SQL", "MySQL Workbench"], level: "Proficient" },
        frontend: { items: ["HTML5", "CSS3", "JavaScript", "Bootstrap"], level: "Working Knowledge" },
        tools: { items: ["Git", "GitHub", "VS Code", "PyCharm"], level: "Daily Use" },
        ai_emerging: { items: ["Artificial Intelligence", "Machine Learning", "LLM APIs", "Agentic AI", "RAG Systems", "Data Analytics"], level: "Actively Learning" }
    },
    skill_ratings: {
        "Python": 7, "Django": 7, "DRF": 5, "SQL": 4, "MySQL": 4,
        "JavaScript": 3, "HTML/CSS": 3, "Git": 3, "AI/ML": 2, "Data Analysis": 3
    },
    projects: {
        ai_chatbot: {
            name: "AI Academic Assistant Chatbot",
            description: "An AI-powered educational assistant that helps students access learning resources, answer academic questions, and improve productivity using intelligent conversational interfaces.",
            tech: ["Python", "Django", "REST API", "AI Integration"],
            status: "Production Ready",
            features: ["Intelligent RAG-based context retrieval", "Academic Q&A system", "Structured knowledge indexing", "Django REST API backbone"]
        },
        ucl: {
            name: "Unified Call Layer (UCL) Architecture",
            description: "A next-generation communication architecture concept that unifies multiple calling identities and channels into a single intelligent platform.",
            tech: ["System Design", "Django ORM", "WebSocket", "Redis", "Security Layers"],
            status: "Architecture Concept",
            components: ["Identity Graph Resolver", "Communication Routing Layer", "AI Intelligence Node", "Security Shield"]
        },
        crm: {
            name: "CRM Management System",
            description: "A customer relationship management platform built during the internship, organizing pipelines, managing client data, and automating business workflows.",
            tech: ["Python", "Django", "MySQL", "Bootstrap"],
            status: "Internship Project",
            features: ["Role-based client management", "Authentication & permissions", "Transactional SQL operations", "Business workflow automation"]
        },
        portfolio_ai: {
            name: "Personal Portfolio AI Assistant",
            description: "This very AI chatbot — a conversational agent trained on portfolio data to answer recruiter questions about skills, projects, experience, and career goals.",
            tech: ["JavaScript", "NLP Mapping", "CSS Animations"],
            status: "Live (You're using it now)"
        },
        resume_analyzer: {
            name: "Resume Analyzer & Optimizer",
            description: "AI-powered resume review and analysis platform that parses PDFs, identifies issues, and suggests targeted improvements.",
            tech: ["Python", "LLM Agents", "PDF Parser", "RAG Systems"],
            status: "Currently Building (2026)"
        }
    },
    career_goals: {
        short_term: "Deepen expertise in REST API architecture, system design, and database optimization.",
        medium_term: "Build and deploy production-level AI applications using LLMs, RAG pipelines, and agentic workflows.",
        long_term: "Become a full AI Engineer capable of designing end-to-end intelligent systems that solve real business problems.",
        open_to: ["Backend Engineering Roles", "AI/ML Engineering Positions", "Full-Stack with Python Backend", "Remote Opportunities", "Contract & Freelance Work"]
    },
    hire_reasons: [
        { title: "Strong Python Foundation", detail: "7/10 proficiency with practical internship experience in production-grade Django projects." },
        { title: "Real Backend Experience", detail: "Built actual CRM systems with auth, ORM operations, and SQL databases — not just tutorial projects." },
        { title: "AI Transition Roadmap", detail: "Clear, structured path from backend to AI with active projects demonstrating LLM integration intent." },
        { title: "MCA Academic Grounding", detail: "Strong CS fundamentals from a rigorous postgraduate program covering algorithms, DBs, and software engineering." },
        { title: "Growth Mindset", detail: "Continuously builds new skills — proven by expanding from Django CRMs to RAG systems and agentic AI." },
        { title: "Remote Ready", detail: "Open to remote work globally, self-motivated, and collaborative through async tools." }
    ]
};

// ── Intent Classifier ────────────────────────────────────────────────────────
const INTENT_PATTERNS = [
    {
        intent: "greeting",
        patterns: [/^(hi|hello|hey|howdy|greetings|good (morning|evening|afternoon))/i],
        weight: 10
    },
    {
        intent: "identity",
        patterns: [/\b(who (is|are) (tejas|you)|tell me about (tejas|yourself)|introduce|profile|background|about)\b/i],
        weight: 8
    },
    {
        intent: "skills",
        patterns: [/\b(skill|tech(nolog|nical)?|stack|language|know|python|django|rest|sql|database|frontend|html|css|git|framework)\b/i],
        weight: 7
    },
    {
        intent: "skill_rating",
        patterns: [/\b(rating|level|score|proficien|how (good|well)|out of|percent)\b/i],
        weight: 9
    },
    {
        intent: "experience",
        patterns: [/\b(experience|internship|work(ed)?|job|career|history|professional|employ)\b/i],
        weight: 8
    },
    {
        intent: "projects",
        patterns: [/\b(project|built|build|creat|made|develop|portfolio|work)\b/i],
        weight: 7
    },
    {
        intent: "project_ai_chatbot",
        patterns: [/\b(ai (chatbot|assistant)|academic (chatbot|assistant)|educational|study tool)\b/i],
        weight: 10
    },
    {
        intent: "project_ucl",
        patterns: [/\b(ucl|unified call|communication (layer|architecture)|calling|telephony|routing (layer|architecture))\b/i],
        weight: 10
    },
    {
        intent: "project_crm",
        patterns: [/\b(crm|customer (relationship|management)|internship project)\b/i],
        weight: 10
    },
    {
        intent: "project_resume",
        patterns: [/\b(resume (analy|optimiz)|cv (analy|review)|resume (tool|checker))\b/i],
        weight: 10
    },
    {
        intent: "ai_transition",
        patterns: [/\b(ai|artificial intelligence|machine learning|llm|rag|agentic|vector|embedding|langchain|gpt|openai)\b/i],
        weight: 8
    },
    {
        intent: "education",
        patterns: [/\b(education|degree|mca|master|college|university|pune|study|graduate|qualification)\b/i],
        weight: 9
    },
    {
        intent: "hire",
        patterns: [/\b(hire|recruit|opportunity|apply|job|position|role|candidate|why (should|tejas)|consider|interview)\b/i],
        weight: 9
    },
    {
        intent: "contact",
        patterns: [/\b(contact|reach|email|linkedin|github|connect|social|message|communicate)\b/i],
        weight: 9
    },
    {
        intent: "goals",
        patterns: [/\b(goal|plan|future|roadmap|aspir|vision|next (step|year)|where.*see|ambition|2025|2026)\b/i],
        weight: 8
    },
    {
        intent: "salary",
        patterns: [/\b(salary|compensation|pay|ctc|package|expect|earn|wage)\b/i],
        weight: 9
    },
    {
        intent: "availability",
        patterns: [/\b(available|availability|start|notice period|when can|immediate|remote|location|relocat)\b/i],
        weight: 9
    },
    {
        intent: "internship",
        patterns: [/\b(internship|intern|fresher|junior|entry.level)\b/i],
        weight: 8
    },
    {
        intent: "comparison",
        patterns: [/\b(compar|versus|vs|better than|differ|other developer|competit)\b/i],
        weight: 7
    }
];

// ── Conversation Memory ──────────────────────────────────────────────────────
const AI_MEMORY = {
    history: [],          // [{role, content, intent, timestamp}]
    lastIntent: null,
    sessionStart: Date.now(),
    askedAbout: new Set(),
    userName: null,
    
    push(role, content, intent = null) {
        this.history.push({ role, content, intent, timestamp: Date.now() });
        if (intent) { this.lastIntent = intent; this.askedAbout.add(intent); }
        if (this.history.length > 40) this.history.shift();
    },
    
    reset() {
        this.history = [];
        this.lastIntent = null;
        this.askedAbout.clear();
        this.userName = null;
    },
    
    getSessionDuration() {
        return Math.floor((Date.now() - this.sessionStart) / 1000);
    }
};

// ── Intent Classification Engine ─────────────────────────────────────────────
function classifyIntent(query) {
    const results = [];
    
    for (const pattern of INTENT_PATTERNS) {
        let score = 0;
        for (const regex of pattern.patterns) {
            if (regex.test(query)) score += pattern.weight;
        }
        if (score > 0) results.push({ intent: pattern.intent, score });
    }
    
    results.sort((a, b) => b.score - a.score);
    return results.length > 0 ? results[0] : { intent: "unknown", score: 0 };
}

// ── Entity Extractor ─────────────────────────────────────────────────────────
function extractEntities(query) {
    const entities = {};
    const q = query.toLowerCase();
    
    // Detect technologies mentioned
    const techMap = {
        python: "Python", django: "Django", drf: "Django REST Framework",
        sql: "SQL", mysql: "MySQL", javascript: "JavaScript",
        html: "HTML5", css: "CSS3", git: "Git", rag: "RAG Systems",
        llm: "LLMs", "machine learning": "Machine Learning", ai: "AI/ML"
    };
    entities.techs = Object.entries(techMap)
        .filter(([key]) => q.includes(key))
        .map(([, val]) => val);
    
    // Detect year mentions
    const yearMatch = q.match(/\b(202[0-9])\b/);
    if (yearMatch) entities.year = yearMatch[1];
    
    // Detect name
    if (q.includes("tejas")) entities.person = "Tejas Dattatraya Falke";
    
    return entities;
}

// ── Sentiment Detection ───────────────────────────────────────────────────────
function detectSentiment(query) {
    const q = query.toLowerCase();
    const positive = /\b(great|amazing|awesome|excellent|impressive|good|nice|wow|fantastic|brilliant|love|like|interested)\b/i;
    const negative = /\b(bad|poor|weak|not (sure|impressed)|disappoint|concern|worry|struggle)\b/i;
    const question = /\?|^(what|who|how|when|where|why|can|does|is|are|tell|show|explain|describe)/i;
    
    if (positive.test(q)) return "positive";
    if (negative.test(q)) return "negative";
    if (question.test(q)) return "inquisitive";
    return "neutral";
}

// ── Response Templates (Rich HTML) ───────────────────────────────────────────
const RESPONSE_BUILDERS = {

    greeting(entities) {
        const hour = new Date().getHours();
        const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
        return {
            html: `
                <p>${greeting}! 👋 I'm the <strong>Ask Tejas AI</strong>, an advanced knowledge agent initialized with everything about <strong>Tejas Dattatraya Falke</strong> — his skills, projects, experience, and career goals.</p>
                <div class="ai-suggestion-grid">
                    <div class="ai-suggestion-chip">🧠 His technical skills</div>
                    <div class="ai-suggestion-chip">💼 Why you should hire him</div>
                    <div class="ai-suggestion-chip">🚀 His projects</div>
                    <div class="ai-suggestion-chip">📬 How to contact him</div>
                </div>
                <p class="ai-hint">What would you like to explore?</p>
            `,
            followUps: ["Tell me about Tejas", "Show his skills", "Why should I hire Tejas?"]
        };
    },

    identity() {
        const kg = AI_KNOWLEDGE_GRAPH;
        return {
            html: `
                <div class="ai-profile-card">
                    <div class="ai-profile-header">
                        <div class="ai-avatar-mini"><i data-lucide="cpu"></i></div>
                        <div>
                            <h4>${kg.identity.full_name}</h4>
                            <span class="ai-badge">${kg.identity.title}</span>
                        </div>
                    </div>
                    <p>${kg.identity.summary}</p>
                    <div class="ai-meta-grid">
                        <div><span class="ai-meta-label">📍 Location</span><span>${kg.identity.location}</span></div>
                        <div><span class="ai-meta-label">🎓 Education</span><span>${kg.education.degree} (${kg.education.year})</span></div>
                        <div><span class="ai-meta-label">🗣️ Languages</span><span>${kg.identity.languages_spoken.join(" · ")}</span></div>
                        <div><span class="ai-meta-label">📧 Email</span><a href="mailto:${kg.identity.email}" style="color:var(--accent-secondary)">${kg.identity.email}</a></div>
                    </div>
                </div>
            `,
            followUps: ["What are his technical skills?", "Tell me about his experience", "Why should I hire him?"]
        };
    },

    skills(entities) {
        const s = AI_KNOWLEDGE_GRAPH.skills;
        const makePills = (items) => items.map(i => `<span class="ai-pill">${i}</span>`).join("");
        return {
            html: `
                <p>Here's a breakdown of Tejas's complete technical stack:</p>
                <div class="ai-skills-breakdown">
                    <div class="ai-skill-category">
                        <div class="ai-skill-cat-header"><span class="ai-cat-dot backend-dot"></span><strong>Backend</strong> <span class="ai-level-tag">${s.backend.level}</span></div>
                        <div class="ai-pill-row">${makePills(s.backend.items)}</div>
                    </div>
                    <div class="ai-skill-category">
                        <div class="ai-skill-cat-header"><span class="ai-cat-dot db-dot"></span><strong>Databases</strong> <span class="ai-level-tag">${s.database.level}</span></div>
                        <div class="ai-pill-row">${makePills(s.database.items)}</div>
                    </div>
                    <div class="ai-skill-category">
                        <div class="ai-skill-cat-header"><span class="ai-cat-dot frontend-dot"></span><strong>Frontend</strong> <span class="ai-level-tag">${s.frontend.level}</span></div>
                        <div class="ai-pill-row">${makePills(s.frontend.items)}</div>
                    </div>
                    <div class="ai-skill-category">
                        <div class="ai-skill-cat-header"><span class="ai-cat-dot ai-dot"></span><strong>AI & Emerging</strong> <span class="ai-level-tag ai-level-growing">${s.ai_emerging.level}</span></div>
                        <div class="ai-pill-row">${makePills(s.ai_emerging.items)}</div>
                    </div>
                </div>
            `,
            followUps: ["Show skill ratings", "What's his strongest skill?", "Tell me about his AI knowledge"]
        };
    },

    skill_rating() {
        const ratings = AI_KNOWLEDGE_GRAPH.skill_ratings;
        const entries = Object.entries(ratings).sort((a, b) => b[1] - a[1]);
        const bars = entries.map(([skill, rating]) => {
            const pct = rating * 10;
            const colorMap = {
                "Python": "#387eb8", "Django": "#44b78b", "DRF": "#6366f1",
                "SQL": "#0891b2", "MySQL": "#0891b2", "JavaScript": "#f59e0b",
                "HTML/CSS": "#ef4444", "Git": "#a855f7", "AI/ML": "#06b6d4",
                "Data Analysis": "#10b981"
            };
            const color = colorMap[skill] || "#6366f1";
            return `
                <div class="ai-rating-row">
                    <div class="ai-rating-info">
                        <span class="ai-rating-skill">${skill}</span>
                        <span class="ai-rating-num" style="color:${color}">${rating}/10</span>
                    </div>
                    <div class="ai-rating-track">
                        <div class="ai-rating-fill" style="width:${pct}%;background:${color}"></div>
                    </div>
                </div>
            `;
        }).join("");
        return {
            html: `
                <p>Self-assessed skill ratings across Tejas's entire technology landscape:</p>
                <div class="ai-ratings-container">${bars}</div>
                <p class="ai-hint">💡 Highest areas: Python & Django (7/10). Currently scaling AI/ML capabilities rapidly.</p>
            `,
            followUps: ["What's he learning now?", "Tell me about his Django experience", "Show his projects"]
        };
    },

    experience() {
        const exp = AI_KNOWLEDGE_GRAPH.experience;
        const tasks = exp.responsibilities.map(r => `<li>${r}</li>`).join("");
        return {
            html: `
                <div class="ai-exp-card">
                    <div class="ai-exp-header">
                        <div class="ai-exp-icon"><i data-lucide="briefcase"></i></div>
                        <div>
                            <h4>${exp.role}</h4>
                            <span class="ai-badge-sm">📅 ${exp.duration}</span>
                        </div>
                    </div>
                    <p style="margin:12px 0 8px;font-size:13px;color:var(--text-muted)">Key responsibilities delivered:</p>
                    <ul class="ai-exp-list">${tasks}</ul>
                    <div class="ai-exp-footer">
                        <span class="ai-pill">Python</span>
                        <span class="ai-pill">Django</span>
                        <span class="ai-pill">MySQL</span>
                        <span class="ai-pill">Django ORM</span>
                        <span class="ai-pill">Authentication</span>
                    </div>
                </div>
            `,
            followUps: ["What projects did he build?", "What's his educational background?", "Why should I hire him?"]
        };
    },

    education() {
        const edu = AI_KNOWLEDGE_GRAPH.education;
        return {
            html: `
                <div class="ai-edu-card">
                    <div class="ai-edu-icon"><i data-lucide="graduation-cap"></i></div>
                    <div>
                        <h4>${edu.degree}</h4>
                        <p style="margin:4px 0;color:var(--accent-secondary);font-size:13px">${edu.institution}</p>
                        <p style="font-size:12px;color:var(--text-muted)">Graduated: ${edu.year}</p>
                    </div>
                </div>
                <p style="margin-top:14px;font-size:13px;color:var(--text-muted)">Key academic focus areas:</p>
                <div class="ai-pill-row" style="margin-top:8px">${edu.highlights.map(h => `<span class="ai-pill">${h}</span>`).join("")}</div>
            `,
            followUps: ["What did he learn at work?", "What skills did he develop?", "Is he available for roles?"]
        };
    },

    projects() {
        const P = AI_KNOWLEDGE_GRAPH.projects;
        const statusColors = {
            "Production Ready": "var(--accent-secondary)",
            "Architecture Concept": "var(--accent-purple)",
            "Internship Project": "var(--success-color)",
            "Live (You're using it now)": "var(--accent-color)",
            "Currently Building (2026)": "var(--warning-color)"
        };
        const cards = Object.values(P).map(p => `
            <div class="ai-project-mini-card">
                <div class="ai-project-top">
                    <strong>${p.name}</strong>
                    <span class="ai-status-dot" style="background:${statusColors[p.status] || 'var(--text-muted)'}" title="${p.status}"></span>
                </div>
                <p class="ai-project-desc">${p.description.substring(0, 90)}...</p>
                <div class="ai-pill-row">${p.tech.slice(0, 3).map(t => `<span class="ai-pill ai-pill-sm">${t}</span>`).join("")}</div>
            </div>
        `).join("");
        return {
            html: `
                <p>Tejas has built <strong>${Object.keys(P).length} projects</strong> across backend engineering and AI:</p>
                <div class="ai-projects-grid">${cards}</div>
                <p class="ai-hint">Ask me to deep-dive into any specific project!</p>
            `,
            followUps: ["Tell me about the UCL project", "Explain the AI Chatbot project", "What's he currently building?"]
        };
    },

    project_ucl() {
        const p = AI_KNOWLEDGE_GRAPH.projects.ucl;
        return {
            html: `
                <h4 style="margin-bottom:8px">${p.name}</h4>
                <span class="ai-badge" style="background:rgba(168,85,247,0.1);color:var(--accent-purple);margin-bottom:12px;display:inline-block">${p.status}</span>
                <p>${p.description}</p>
                <div class="ai-component-list">
                    <p style="font-size:12px;font-weight:700;color:var(--text-muted);text-transform:uppercase;margin-bottom:8px">Architecture Components</p>
                    ${p.components.map((c, i) => `
                        <div class="ai-component-item">
                            <span class="ai-component-num">${i + 1}</span>
                            <span>${c}</span>
                        </div>
                    `).join("")}
                </div>
                <div class="ai-pill-row" style="margin-top:14px">${p.tech.map(t => `<span class="ai-pill">${t}</span>`).join("")}</div>
            `,
            followUps: ["Show all projects", "What's his strongest backend skill?", "Why should I hire him?"]
        };
    },

    project_ai_chatbot() {
        const p = AI_KNOWLEDGE_GRAPH.projects.ai_chatbot;
        return {
            html: `
                <h4 style="margin-bottom:8px">${p.name}</h4>
                <span class="ai-badge" style="background:rgba(6,182,212,0.1);color:var(--accent-secondary);margin-bottom:12px;display:inline-block">${p.status}</span>
                <p>${p.description}</p>
                <div class="ai-component-list">
                    <p style="font-size:12px;font-weight:700;color:var(--text-muted);text-transform:uppercase;margin-bottom:8px">Key Features</p>
                    ${p.features.map((f, i) => `
                        <div class="ai-component-item">
                            <span class="ai-component-num">${i + 1}</span>
                            <span>${f}</span>
                        </div>
                    `).join("")}
                </div>
                <div class="ai-pill-row" style="margin-top:14px">${p.tech.map(t => `<span class="ai-pill">${t}</span>`).join("")}</div>
            `,
            followUps: ["Tell me about the UCL project", "What AI skills does he have?", "Show all projects"]
        };
    },

    project_crm() {
        const p = AI_KNOWLEDGE_GRAPH.projects.crm;
        return {
            html: `
                <h4 style="margin-bottom:8px">${p.name}</h4>
                <span class="ai-badge" style="background:rgba(16,185,129,0.1);color:var(--success-color);margin-bottom:12px;display:inline-block">${p.status}</span>
                <p>${p.description}</p>
                <div class="ai-component-list">
                    ${p.features.map((f, i) => `
                        <div class="ai-component-item">
                            <span class="ai-component-num">${i + 1}</span>
                            <span>${f}</span>
                        </div>
                    `).join("")}
                </div>
                <div class="ai-pill-row" style="margin-top:14px">${p.tech.map(t => `<span class="ai-pill">${t}</span>`).join("")}</div>
            `,
            followUps: ["Tell me about his Django skills", "Show all projects", "What else did he build?"]
        };
    },

    project_resume() {
        const p = AI_KNOWLEDGE_GRAPH.projects.resume_analyzer;
        return {
            html: `
                <h4 style="margin-bottom:8px">${p.name}</h4>
                <span class="ai-badge" style="background:rgba(245,158,11,0.1);color:var(--warning-color);margin-bottom:12px;display:inline-block">⚙️ ${p.status}</span>
                <p>${p.description}</p>
                <p style="color:var(--text-muted);font-size:13px">This project demonstrates Tejas's forward momentum into AI — combining Python parsing, LLM reasoning, and structured output formatting into a practical developer tool.</p>
                <div class="ai-pill-row" style="margin-top:14px">${p.tech.map(t => `<span class="ai-pill">${t}</span>`).join("")}</div>
            `,
            followUps: ["Tell me about his AI skills", "Show all projects", "What are his future goals?"]
        };
    },

    ai_transition() {
        return {
            html: `
                <p>Tejas is actively and strategically transitioning from backend engineering into <strong>AI Engineering</strong>. Here's his current AI knowledge landscape:</p>
                <div class="ai-skills-breakdown">
                    <div class="ai-skill-category">
                        <div class="ai-skill-cat-header"><span class="ai-cat-dot ai-dot"></span><strong>Currently Learning</strong></div>
                        <div class="ai-pill-row">
                            <span class="ai-pill">LLM API Integration</span>
                            <span class="ai-pill">RAG Systems</span>
                            <span class="ai-pill">Agentic AI Workflows</span>
                            <span class="ai-pill">Vector Databases</span>
                        </div>
                    </div>
                    <div class="ai-skill-category">
                        <div class="ai-skill-cat-header"><span class="ai-cat-dot backend-dot"></span><strong>Backend → AI Bridge Skills</strong></div>
                        <div class="ai-pill-row">
                            <span class="ai-pill">Django + LLM API views</span>
                            <span class="ai-pill">Python data processing</span>
                            <span class="ai-pill">REST APIs for AI models</span>
                        </div>
                    </div>
                </div>
                <p class="ai-hint">💡 His backend Python experience is a massive advantage — AI engineering in production is fundamentally software engineering.</p>
            `,
            followUps: ["Show his AI projects", "What's his roadmap?", "Why hire him for AI roles?"]
        };
    },

    hire() {
        const reasons = AI_KNOWLEDGE_GRAPH.hire_reasons;
        const cards = reasons.map(r => `
            <div class="ai-hire-reason">
                <strong>${r.title}</strong>
                <p>${r.detail}</p>
            </div>
        `).join("");
        return {
            html: `
                <p>Here are the strongest reasons to bring Tejas onto your team:</p>
                <div class="ai-hire-grid">${cards}</div>
                <div class="ai-cta-row">
                    <a href="mailto:tejasfalke.dev@gmail.com" class="ai-cta-btn"><i data-lucide="mail"></i> Send Offer</a>
                    <a href="https://www.linkedin.com/in/tejasfalke/" target="_blank" class="ai-cta-btn secondary"><i data-lucide="linkedin"></i> LinkedIn</a>
                </div>
            `,
            followUps: ["How do I contact him?", "What roles is he open to?", "Tell me about his projects"]
        };
    },

    contact() {
        const id = AI_KNOWLEDGE_GRAPH.identity;
        return {
            html: `
                <p>Here's how to get in touch with Tejas:</p>
                <div class="ai-contact-grid">
                    <a href="mailto:${id.email}" class="ai-contact-card">
                        <i data-lucide="mail"></i>
                        <div><span class="ai-meta-label">Email</span><span>${id.email}</span></div>
                    </a>
                    <a href="${id.linkedin}" target="_blank" class="ai-contact-card">
                        <i data-lucide="linkedin"></i>
                        <div><span class="ai-meta-label">LinkedIn</span><span>in/tejasfalke</span></div>
                    </a>
                    <a href="${id.github}" target="_blank" class="ai-contact-card">
                        <i data-lucide="github"></i>
                        <div><span class="ai-meta-label">GitHub</span><span>tedy-art</span></div>
                    </a>
                </div>
                <p class="ai-hint">📍 Location: ${id.location} · Open to remote opportunities globally</p>
            `,
            followUps: ["Download his resume", "Why should I hire him?", "What roles is he open to?"]
        };
    },

    goals() {
        const g = AI_KNOWLEDGE_GRAPH.career_goals;
        return {
            html: `
                <p>Tejas has a clear, structured career trajectory:</p>
                <div class="ai-goals-timeline">
                    <div class="ai-goal-item">
                        <span class="ai-goal-dot short"></span>
                        <div><strong>Short-term</strong><p>${g.short_term}</p></div>
                    </div>
                    <div class="ai-goal-item">
                        <span class="ai-goal-dot medium"></span>
                        <div><strong>Medium-term</strong><p>${g.medium_term}</p></div>
                    </div>
                    <div class="ai-goal-item">
                        <span class="ai-goal-dot long"></span>
                        <div><strong>Long-term Vision</strong><p>${g.long_term}</p></div>
                    </div>
                </div>
                <p style="margin-top:14px;font-size:13px"><strong>Open to:</strong></p>
                <div class="ai-pill-row">${g.open_to.map(r => `<span class="ai-pill">${r}</span>`).join("")}</div>
            `,
            followUps: ["Why should I hire him?", "Contact him", "Show his current projects"]
        };
    },

    salary() {
        return {
            html: `<p>Salary expectations aren't publicly listed in this portfolio, as they depend on the role, company, and location.</p><p class="ai-hint">💬 For compensation discussions, please reach out directly via email or LinkedIn — Tejas is open to a conversation!</p><div class="ai-cta-row"><a href="mailto:tejasfalke.dev@gmail.com" class="ai-cta-btn"><i data-lucide="mail"></i> Start Conversation</a></div>`,
            followUps: ["How do I contact him?", "What roles is he open to?"]
        };
    },

    availability() {
        return {
            html: `<p>Tejas is <strong>actively seeking opportunities</strong> and is available to start discussions immediately.</p><div class="ai-meta-grid"><div><span class="ai-meta-label">📍 Base Location</span><span>Pune, India</span></div><div><span class="ai-meta-label">🌐 Work Mode</span><span>Remote-first (global)</span></div><div><span class="ai-meta-label">✈️ Relocation</span><span>Open to discussion</span></div><div><span class="ai-meta-label">⚡ Start</span><span>Available now</span></div></div>`,
            followUps: ["Contact him", "Why should I hire him?", "What roles is he open to?"]
        };
    },

    internship() {
        return {
            html: `<p>Tejas is open to <strong>internship, junior, and entry-level positions</strong> as well as mid-level backend/AI roles where he can apply his skills and grow.</p><p>His practical internship (Dec 2022 – Jul 2023) demonstrates he can contribute meaningfully from day one in a professional team setting.</p>`,
            followUps: ["Tell me about his internship", "What projects did he build?", "How do I contact him?"]
        };
    },

    comparison() {
        return {
            html: `<p>Tejas brings a <strong>unique combination</strong> that many developers lack:</p><div class="ai-component-list"><div class="ai-component-item"><span class="ai-component-num">✓</span><span>Formal CS education (MCA) with real-world internship validation</span></div><div class="ai-component-item"><span class="ai-component-num">✓</span><span>Production Python/Django experience — not just personal projects</span></div><div class="ai-component-item"><span class="ai-component-num">✓</span><span>Proactive AI transition with concrete learning projects</span></div><div class="ai-component-item"><span class="ai-component-num">✓</span><span>Remote-ready and available immediately</span></div></div>`,
            followUps: ["Why should I hire him?", "Show his projects", "Contact him"]
        };
    },

    unknown(query, lastIntent) {
        const suggestions = [
            "Tell me about Tejas", "What are his technical skills?",
            "Show me his projects", "Why should I hire him?"
        ];
        const chips = suggestions.map(s => `<div class="ai-suggestion-chip">${s}</div>`).join("");
        return {
            html: `
                <p>I wasn't quite sure what you meant by <em>"${query.substring(0, 50)}"</em>, but I'm here to help! Here are things I know about:</p>
                <div class="ai-suggestion-grid">${chips}</div>
            `,
            followUps: suggestions.slice(0, 3)
        };
    }
};

// ── Main Chatbot Init ─────────────────────────────────────────────────────────
function initAIChatbot() {
    const chatInput = document.getElementById("chat-input");
    const sendBtn = document.getElementById("chat-send");
    const thread = document.getElementById("chat-thread");
    const chips = document.getElementById("quick-chips");
    const clearBtn = document.getElementById("btn-clear-chat");

    if (!chatInput || !sendBtn) return;

    let isTyping = false; // Prevent double sends during streaming

    function handleUserInput(query) {
        query = query.trim();
        if (!query || isTyping) return;

        // Push to memory
        AI_MEMORY.push("user", query);
        renderUserBubble(query);
        chatInput.value = "";

        // Show thinking dots
        const thinkingEl = renderThinkingBubble();
        thread.scrollTop = thread.scrollHeight;

        // Simulate inference latency (variable for realism)
        const delay = 600 + Math.random() * 700;
        setTimeout(() => {
            thinkingEl.remove();
            const { html, followUps } = generateResponse(query);
            renderBotBubble(html, followUps);
        }, delay);
    }

    function generateResponse(query) {
        const { intent } = classifyIntent(query);
        const entities = extractEntities(query);
        const sentiment = detectSentiment(query);

        // Push intent to memory
        AI_MEMORY.push("assistant", "", intent);

        // Build response from templates
        const builder = RESPONSE_BUILDERS[intent];
        if (builder) {
            return builder(entities, AI_MEMORY.lastIntent);
        }
        return RESPONSE_BUILDERS.unknown(query, AI_MEMORY.lastIntent);
    }

    function renderUserBubble(text) {
        const el = document.createElement("div");
        el.className = "chat-bubble user";
        el.innerHTML = `
            <div class="bubble-avatar"><i data-lucide="user"></i></div>
            <div class="bubble-content"><p>${escapeHTML(text)}</p></div>
        `;
        thread.appendChild(el);
        lucide.createIcons();
        thread.scrollTop = thread.scrollHeight;
    }

    function renderBotBubble(htmlContent, followUps = []) {
        isTyping = true;
        const el = document.createElement("div");
        el.className = "chat-bubble bot";
        const contentEl = document.createElement("div");
        contentEl.className = "bubble-content ai-rich-content";
        el.innerHTML = `<div class="bubble-avatar"><i data-lucide="bot"></i></div>`;
        el.appendChild(contentEl);
        thread.appendChild(el);
        lucide.createIcons();

        // Typewriter stream effect
        streamHTMLContent(contentEl, htmlContent, followUps, () => {
            isTyping = false;
            thread.scrollTop = thread.scrollHeight;
        });
    }

    function streamHTMLContent(container, html, followUps, onComplete) {
        // For rich HTML, we inject then animate opacity
        container.style.opacity = "0";
        container.innerHTML = html;

        // Inject follow-up chips if any
        if (followUps && followUps.length > 0) {
            const chipRow = document.createElement("div");
            chipRow.className = "ai-followup-row";
            chipRow.innerHTML = followUps.map(q =>
                `<button class="ai-followup-chip" data-question="${escapeAttr(q)}">${q}</button>`
            ).join("");
            container.appendChild(chipRow);

            chipRow.querySelectorAll(".ai-followup-chip").forEach(btn => {
                btn.addEventListener("click", () => {
                    handleUserInput(btn.getAttribute("data-question"));
                });
            });
        }

        lucide.createIcons();

        // Smooth fade in
        requestAnimationFrame(() => {
            container.style.transition = "opacity 0.4s ease";
            container.style.opacity = "1";
            thread.scrollTop = thread.scrollHeight;
        });

        setTimeout(onComplete, 450);
    }

    function renderThinkingBubble() {
        const el = document.createElement("div");
        el.className = "chat-bubble bot";
        el.innerHTML = `
            <div class="bubble-avatar"><i data-lucide="bot"></i></div>
            <div class="bubble-content">
                <div class="typing-dots"><span></span><span></span><span></span></div>
            </div>
        `;
        thread.appendChild(el);
        lucide.createIcons();
        thread.scrollTop = thread.scrollHeight;
        return el;
    }

    function escapeHTML(str) {
        return str.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
    }

    function escapeAttr(str) {
        return str.replace(/"/g, "&quot;").replace(/'/g, "&#39;");
    }

    // ── Event Listeners ──────────────────────────────────────────────────────
    sendBtn.addEventListener("click", () => handleUserInput(chatInput.value));
    chatInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleUserInput(chatInput.value);
        }
    });

    // Quick Chips
    if (chips) {
        chips.addEventListener("click", (e) => {
            const btn = e.target.closest(".chip-btn");
            if (btn) handleUserInput(btn.getAttribute("data-question"));
        });
    }

    // Clear Chat
    if (clearBtn) {
        clearBtn.addEventListener("click", () => {
            AI_MEMORY.reset();
            thread.innerHTML = "";
            const resetBubble = document.createElement("div");
            resetBubble.className = "chat-bubble bot";
            resetBubble.innerHTML = `
                <div class="bubble-avatar"><i data-lucide="bot"></i></div>
                <div class="bubble-content ai-rich-content">
                    <p>Conversational memory wiped. Fresh session initialized. What can I tell you about <strong>Tejas</strong>?</p>
                </div>
            `;
            thread.appendChild(resetBubble);
            lucide.createIcons();
            showToast("Chat session memory cleared.", "info");
        });
    }
}

/* ==========================================================================
   HIDDEN DEVELOPER TERMINAL CONSOLE COMMAND ENGINE
   ========================================================================== */

function initTerminalConsole() {
    const overlay = document.getElementById("terminal-overlay");
    const terminalBody = document.getElementById("terminal-body");
    const terminalInput = document.getElementById("terminal-input");
    
    const triggerBtn = document.getElementById("terminal-trigger");
    const ctaBtn = document.getElementById("terminal-cta");
    const closeBtn = document.getElementById("terminal-close-btn");
    const clearBtn = document.getElementById("terminal-clear-btn");

    if (!overlay || !terminalInput) return;

    // Toggle Console display
    function openTerminal() {
        overlay.style.display = "flex";
        terminalInput.focus();
        recordInteraction("open_terminal", "hotkey_or_btn");
    }

    function closeTerminal() {
        overlay.style.display = "none";
    }

    triggerBtn.addEventListener("click", openTerminal);
    if (ctaBtn) ctaBtn.addEventListener("click", openTerminal);
    closeBtn.addEventListener("click", closeTerminal);
    
    // Clear console terminal list
    clearBtn.addEventListener("click", () => {
        terminalBody.innerHTML = '<div class="terminal-line system-msg">Console logs cleared.</div>';
    });

    // Keyboard shortcut (tilde / backtick key `)
    window.addEventListener("keydown", (e) => {
        if (e.key === "`" || e.key === "~") {
            e.preventDefault();
            if (overlay.style.display === "flex") {
                closeTerminal();
            } else {
                openTerminal();
            }
        }
    });

    // Input command parser
    terminalInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            const inputVal = terminalInput.value.trim();
            if (inputVal) {
                parseCommand(inputVal);
            }
            terminalInput.value = "";
        }
    });

    function echoLine(text, cssClass = "") {
        const line = document.createElement("div");
        line.className = `terminal-line ${cssClass}`;
        line.innerHTML = text;
        terminalBody.appendChild(line);
        terminalBody.scrollTop = terminalBody.scrollHeight;
    }

    function parseCommand(cmdText) {
        const cmd = cmdText.toLowerCase().trim();
        
        // Echo input command
        echoLine(`tdf@console:~$ ${cmdText}`, "cmd-echo");

        switch(cmd) {
            case "help":
                echoLine("Available terminal pipelines:\n" +
                         "  about      - Display background summary on Tejas Falke\n" +
                         "  skills     - Vector capabilities levels and tools stack\n" +
                         "  projects   - Summary of backend and AI builds\n" +
                         "  experience - View professional internship & study timeline\n" +
                         "  github     - Fetch current code repositories & user page link\n" +
                         "  contact    - Email & social network channels details\n" +
                         "  clear      - Wipe screen buffer logs\n" +
                         "  exit       - Return to graphic interface module");
                break;
            case "about":
                echoLine("CANDIDATE INFORMATION:\n" +
                         "  Name: Tejas Dattatraya Falke\n" +
                         "  Title: Backend Developer / AI Engineering Learner\n" +
                         "  Summary: Transitioning from pure Python/Django workflows toward intelligent agent architectures. Enjoys system designs and data parsing optimization.");
                break;
            case "skills":
                echoLine("TECHNICAL CAPABILITY INDEX:\n" +
                         "  - Python (Advanced Core) [7/10]\n" +
                         "  - Django MVC Framework   [7/10]\n" +
                         "  - Django REST Framework  [5/10]\n" +
                         "  - SQL Databases (MySQL)  [4/10]\n" +
                         "  - Version Control (Git)  [3/10]\n" +
                         "  - Emerging AI (RAG, vector) [2/10]");
                break;
            case "projects":
                echoLine("FEATURED DEVELOPMENTS:\n" +
                         "  1. AI Academic Assistant   - Python/Django study assistant chatbot.\n" +
                         "  2. Unified Call Layer (UCL) - Multi-channel system routing concept.\n" +
                         "  3. CRM Business Workflow   - Relational client data controller.\n" +
                         "  4. Personal AI Agent Node  - Direct portfolio interrogator.");
                break;
            case "experience":
                echoLine("MILESTONES SUMMARY:\n" +
                         "  - 2022: MCA Graduation (Pune University)\n" +
                         "  - 2023: Backend Intern (7 months developing Django CRMs)\n" +
                         "  - 2024: Advanced backend engineering study models\n" +
                         "  - 2025: REST API infrastructure research\n" +
                         "  - 2026: AI integration pipelines focus");
                break;
            case "github":
                echoLine("GITHUB ENDPOINT LINKS:\n" +
                         "  Target Username: tedy-art\n" +
                         "  Repository count: 12\n" +
                         "  Main repositories link: https://github.com/tedy-art");
                break;
            case "contact":
                echoLine("COMMUNICATION CHANNELS:\n" +
                         "  - Direct Email: tejasfalke.dev@gmail.com\n" +
                         "  - LinkedIn ID: https://www.linkedin.com/in/tejasfalke/\n" +
                         "  - Location: Remote-capable, Pune HQ");
                break;
            case "clear":
                terminalBody.innerHTML = "";
                break;
            case "exit":
            case "close":
                closeTerminal();
                break;
            default:
                echoLine(`bash: command not found: ${cmdText}. Type 'help' for support modules.`, "error-msg");
        }
        
        recordInteraction("terminal_cmd_run", cmd);
    }
}

/* ==========================================================================
   VISITOR SESSION ANALYTICS & LOG CONSOLE STREAM
   ========================================================================== */

let interactionCounter = 0;
const pageVisitHistory = ["/hero"];

function initVisitorAnalytics() {
    // Detect system platform details
    detectPlatform();

    // Init Session timer ticks
    let secondsElapsed = 0;
    const durationContainer = document.getElementById("session-duration");
    
    setInterval(() => {
        secondsElapsed++;
        const mins = String(Math.floor(secondsElapsed / 60)).padStart(2, '0');
        const secs = String(secondsElapsed % 60).padStart(2, '0');
        if (durationContainer) durationContainer.textContent = `${mins}:${secs}`;
    }, 1000);

    // Dynamic latency testing loop
    testLatency();
    setInterval(testLatency, 15000);

    // Track standard global clicks
    window.addEventListener("click", () => {
        interactionCounter++;
        const clickNode = document.getElementById("interaction-count");
        if (clickNode) clickNode.textContent = interactionCounter;
    });

    // Stream fake Django log console loops
    streamSystemLogs();
}

function recordInteraction(type, target) {
    interactionCounter++;
    const clickNode = document.getElementById("interaction-count");
    if (clickNode) clickNode.textContent = interactionCounter;

    // Stream a custom log event to the logger console
    logSystemEvent("INFO", `Tracked action: ${type} -> [${target}]`);
}

function detectPlatform() {
    const platformField = document.getElementById("client-platform");
    const browserField = document.getElementById("client-browser");
    if (!platformField) return;

    let osName = "Unknown Operating System";
    const userAgent = navigator.userAgent;

    if (userAgent.indexOf("Windows NT 10.0") !== -1) osName = "Windows 10/11 x64";
    else if (userAgent.indexOf("Windows NT 6.2") !== -1) osName = "Windows 8";
    else if (userAgent.indexOf("Mac") !== -1) osName = "macOS UNIX Intel";
    else if (userAgent.indexOf("X11") !== -1) osName = "UNIX Desktop";
    else if (userAgent.indexOf("Linux") !== -1) osName = "Linux kernel x86";
    else if (userAgent.indexOf("Android") !== -1) osName = "Android OS Handset";
    else if (userAgent.indexOf("iPhone") !== -1) osName = "iOS iPhone device";

    platformField.textContent = osName;

    // Detect browser simple layout
    let browserName = "Generic Browser Engine";
    if (userAgent.indexOf("Chrome") !== -1) browserName = "Chrome V8 Core";
    else if (userAgent.indexOf("Safari") !== -1) browserName = "WebKit Safari";
    else if (userAgent.indexOf("Firefox") !== -1) browserName = "Gecko Firefox";
    else if (userAgent.indexOf("Edge") !== -1) browserName = "EdgeHTML Edge";

    if (browserField) browserField.textContent = browserName;
}

function testLatency() {
    const latencyVal = document.getElementById("api-latency");
    const latencyStatus = document.getElementById("latency-status");
    if (!latencyVal) return;

    const start = performance.now();
    
    // Test simple static fetch
    fetch("robots.txt", { method: "HEAD" })
        .then(() => {
            const end = performance.now();
            const time = Math.round(end - start);
            latencyVal.textContent = `${time} ms`;
            latencyStatus.textContent = "Pipeline secure - Route clean";
            latencyStatus.className = "metric-footer text-success";
        })
        .catch(() => {
            // Simulated local ping if offline
            const randomPing = Math.floor(Math.random() * 25) + 5;
            latencyVal.textContent = `${randomPing} ms`;
            latencyStatus.textContent = "Offline cache pipeline fallback";
            latencyStatus.className = "metric-footer text-accent";
        });
}

function logSystemEvent(level, message) {
    const logsConsole = document.getElementById("pipeline-logs");
    if (!logsConsole) return;

    const date = new Date();
    const timeStr = date.toTimeString().split(" ")[0];
    
    const logLine = document.createElement("div");
    logLine.className = "log-line";
    logLine.innerHTML = `
        <span class="log-timestamp">[${timeStr}]</span>
        <span class="log-method">${level}</span>
        <span class="log-path">${message}</span>
        <span class="log-status status-200">200 OK</span>
    `;

    logsConsole.appendChild(logLine);
    logsConsole.scrollTop = logsConsole.scrollHeight;

    // Clean up oldest logs if line count > 20
    const lines = logsConsole.querySelectorAll(".log-line");
    if (lines.length > 25) {
        lines[0].remove();
    }
}

function streamSystemLogs() {
    const actions = [
        "GET /api/v1/skills/radar_data/",
        "POST /api/v1/chatbot/intent_parse/",
        "GET /api/v1/github/repo_statistics/",
        "POST /api/v1/visitor/session_ping/",
        "GET /api/v1/blog/list_articles/",
        "GET /robots.txt"
    ];

    setInterval(() => {
        // Stream a log randomly
        if (Math.random() > 0.4) {
            const action = actions[Math.floor(Math.random() * actions.length)];
            logSystemEvent("INFO", action);
        }
    }, 4500);
}

/* ==========================================================================
   TECHNICAL BLOG SYSTEM & READING OVERLAYS
   ========================================================================== */

const blogArticles = {
    "1": {
        title: "Optimizing Django ORM Pipelines for Relational Scale",
        category: "Python & Django",
        date: "May 15, 2026",
        content: `
            <p>One of the most persistent bottlenecks in scalability for Django web applications is the database access patterns. Django's Object-Relational Mapper (ORM) makes prototyping incredibly fast, but it can mask inefficient query execution profiles if developer metrics aren't monitored.</p>
            <p>The most common offender is the classic <strong>N+1 query problem</strong>. This occurs when relational assets are referenced sequentially during database lookups inside iteration structures.</p>
            <h3>Mitigation using select_related and prefetch_related</h3>
            <p>Django provides database optimization helpers designed to preemptively query relational nodes: <code>select_related</code> and <code>prefetch_related</code>.</p>
            <pre><code># INEFFECTIVE ACCESS: Triggers a lookup per customer iteration
customers = Customer.objects.all()
for c in customers:
    print(c.profile.address)

# EFFECTIVE ACCESS: Combines tables using an SQL JOIN
customers = Customer.objects.select_related('profile').all()
for c in customers:
    print(c.profile.address)</code></pre>
            <p>Rule of thumb: use <code>select_related</code> for single-valued relationships (ForeignKey, OneToOneField) which are combined inside the primary query. Use <code>prefetch_related</code> for multi-valued relationships (ManyToManyField, ManyToOne) which are resolved using secondary collections.</p>
            <p>Monitoring actual query payloads using tools like Django Debug Toolbar or custom logging pipelines is essential to keep production apps responsive.</p>
        `
    },
    "2": {
        title: "Transition Paths: Moving from Django Backend to AI Engineering",
        category: "Artificial Intelligence",
        date: "April 02, 2026",
        content: `
            <p>The transition from a traditional backend engineer to an AI developer sounds like a complete re-learning of computer science. However, a significant portion of AI engineering in production environments revolves around core backend architecture concepts.</p>
            <p>Building high-quality LLM-powered applications requires building reliable pipelines. Your expertise in servers, databases, and APIs matches the core requirements of AI execution plans:</p>
            <h3>Bridging the Technical Gaps</h3>
            <ul>
                <li><strong>REST & WebSocket APIs:</strong> Ingesting vector requests and streaming token-by-token LLM completions matching WebRTC configurations.</li>
                <li><strong>Data Pipelines:</strong> Pre-processing unstructured files, slicing content blocks, and executing embedding algorithms into relational databases.</li>
                <li><strong>System Scalability:</strong> Managing background scheduling tools (like Celery/Redis) to handle delayed model evaluations without choking interface responsiveness.</li>
            </ul>
            <pre><code># Integrating OpenAI SDK inside Django REST Framework view
from rest_framework.views import APIView
from rest_framework.response import Response
import openai

class AIQueryNode(APIView):
    def post(self, request):
        user_prompt = request.data.get("prompt")
        response = openai.ChatCompletion.create(
            model="gpt-3.5-turbo",
            messages=[{"role": "user", "content": user_prompt}]
        )
        return Response({"response": response.choices[0].message.content})</code></pre>
            <p>As you specialize, focus on understanding Vector Embeddings, semantic lookup indices, context retrieval constraints (RAG systems), and stateful agent chains.</p>
        `
    },
    "3": {
        title: "Conceptualizing Unified Communication Layer (UCL) Networks",
        category: "Technical Architecture",
        date: "March 10, 2026",
        content: `
            <p>Unified communication platforms face complex orchestration problems. When dealing with multiple legacy calling platforms, messaging channels, and identity targets, mapping user requests directly is challenging.</p>
            <p>The <strong>Unified Call Layer (UCL)</strong> represents an architectural proposal to standardize calling identifiers and network nodes.</p>
            <h3>Key Layer Components</h3>
            <p>UCL separates standard calling pipelines into dedicated processing layers:</p>
            <ul>
                <li><strong>Identity Graph Resolver:</strong> Integrates client nodes (telephone profiles, chat lines, custom sockets) into a single object registry.</li>
                <li><strong>Routing Engine:</strong> Evaluates target routing rules using asynchronous Redis queues to send calls directly to active endpoints.</li>
                <li><strong>AI Inference Shield:</strong> Integrates inline transcription models to parse, extract, and auto-route conversations to target support desks.</li>
            </ul>
            <p>Deploying such architectures requires robust server logic. By dividing logic between Django, fast caching vectors, and scalable websocket pipelines, developers can build durable communication software.</p>
        `
    }
};

function initBlogSystem() {
    const cards = document.querySelectorAll(".blog-card");
    const modal = document.getElementById("blog-modal");
    const modalClose = document.getElementById("blog-modal-close");
    const modalContent = document.getElementById("blog-modal-content");

    if (cards.length === 0 || !modal) return;

    cards.forEach(card => {
        card.addEventListener("click", () => {
            const postId = card.getAttribute("data-post-id");
            const data = blogArticles[postId];
            if (!data) return;

            // Inject article HTML into modal
            modalContent.innerHTML = `
                <div class="blog-modal-header">
                    <span class="badge badge-accent">${data.category}</span>
                    <span class="blog-date" style="margin-left: 12px">${data.date}</span>
                    <h2 style="margin-top: 12px">${data.title}</h2>
                </div>
                <div class="blog-modal-body">
                    ${data.content}
                </div>
            `;

            // Display modal
            modal.style.display = "flex";
            recordInteraction("blog_post_view", data.title);
        });
    });

    // Close buttons
    modalClose.addEventListener("click", () => {
        modal.style.display = "none";
    });

    window.addEventListener("click", (e) => {
        if (e.target === modal) {
            modal.style.display = "none";
        }
    });
}

/* ==========================================================================
   CONTACT FORM & SCHEDULING CALENDAR CONTROLS
   ========================================================================== */

function initContactScheduler() {
    // Contact Form Handler
    const form = document.getElementById("contact-form");
    if (form) {
        form.addEventListener("submit", (e) => {
            e.preventDefault();
            const name = document.getElementById("contact-name").value;
            
            // Show toast and reset form
            showToast(`Message transmitted successfully! Thank you, ${name}.`, "success");
            form.reset();
            
            recordInteraction("contact_form_submit", "success");
        });
    }

    // Resume Download Handler
    const downloadBtn = document.getElementById("resume-download-btn");
    if (downloadBtn) {
        downloadBtn.addEventListener("click", (e) => {
            e.preventDefault();
            showToast("Simulated resume packet compiled and downloaded.", "success");
            recordInteraction("resume_download", "pdf");
        });
    }

    // Schedule Discussion Modal Trigger
    const scheduleBtn = document.getElementById("btn-schedule-modal");
    const scheduleModal = document.getElementById("schedule-modal");
    const scheduleClose = document.getElementById("schedule-modal-close");
    const confirmScheduleBtn = document.getElementById("btn-confirm-schedule");

    const calDays = document.querySelectorAll(".cal-day");
    const timeSlots = document.querySelectorAll(".time-slot");

    let selectedDay = "Tue 9";
    let selectedTime = "10:00 AM IST";

    if (scheduleBtn && scheduleModal) {
        scheduleBtn.addEventListener("click", () => {
            scheduleModal.style.display = "flex";
            recordInteraction("open_scheduler", "btn_click");
        });

        scheduleClose.addEventListener("click", () => {
            scheduleModal.style.display = "none";
        });

        window.addEventListener("click", (e) => {
            if (e.target === scheduleModal) {
                scheduleModal.style.display = "none";
            }
        });

        // Day selection
        calDays.forEach(day => {
            day.addEventListener("click", () => {
                calDays.forEach(d => d.classList.remove("active"));
                day.classList.add("active");
                selectedDay = day.textContent;
            });
        });

        // Time selection
        timeSlots.forEach(slot => {
            slot.addEventListener("click", () => {
                timeSlots.forEach(s => s.classList.remove("active"));
                slot.classList.add("active");
                selectedTime = slot.textContent;
            });
        });

        // Confirm Action
        if (confirmScheduleBtn) {
            confirmScheduleBtn.addEventListener("click", () => {
                scheduleModal.style.display = "none";
                showToast(`Appointment confirmed on ${selectedDay} at ${selectedTime}!`, "success");
                recordInteraction("schedule_confirm", `${selectedDay} - ${selectedTime}`);
            });
        }
    }
}
