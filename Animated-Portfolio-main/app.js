/* ===== Sidebar ===== */
const sideBar = document.querySelector('.sidebar');
const menu = document.querySelector('.menu-icon');
const closeIcon = document.querySelector('.close-icon');

function openSidebar() {
    sideBar?.classList.remove('close-sidebar');
    sideBar?.classList.add('open-sidebar');
    document.body.classList.add('sidebar-open');
}

function closeSidebar() {
    sideBar?.classList.remove('open-sidebar');
    sideBar?.classList.add('close-sidebar');
    document.body.classList.remove('sidebar-open');
}

menu?.addEventListener('click', openSidebar);
closeIcon?.addEventListener('click', closeSidebar);
sideBar?.querySelectorAll('a').forEach(a => a.addEventListener('click', closeSidebar));

document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
        closeSidebar();
        document.getElementById('ai-popup')?.classList.remove('open');
    }
});

/* ===== Particles (respect reduced motion) ===== */
(function () {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = document.getElementById('particles-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let pts = [];

    function resize() { canvas.width = innerWidth; canvas.height = innerHeight; }
    function init() {
        const n = Math.min(70, Math.floor(innerWidth / 18));
        pts = Array.from({ length: n }, () => ({
            x: Math.random() * canvas.width, y: Math.random() * canvas.height,
            r: Math.random() * 1.5 + 0.5, dx: (Math.random() - 0.5) * 0.3, dy: (Math.random() - 0.5) * 0.3
        }));
    }
    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        pts.forEach((p, i) => {
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(114,161,222,0.35)'; ctx.fill();
            p.x += p.dx; p.y += p.dy;
            if (p.x < 0 || p.x > canvas.width) p.dx *= -1;
            if (p.y < 0 || p.y > canvas.height) p.dy *= -1;
            for (let j = i + 1; j < pts.length; j++) {
                const d = Math.hypot(p.x - pts[j].x, p.y - pts[j].y);
                if (d < 100) {
                    ctx.strokeStyle = `rgba(114,161,222,${0.06 * (1 - d / 100)})`;
                    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke();
                }
            }
        });
        requestAnimationFrame(draw);
    }
    resize(); init(); draw();
    addEventListener('resize', () => { resize(); init(); });
})();

/* ===== Animated counters ===== */
const statObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target;
        const target = +el.dataset.target;
        let cur = 0;
        const step = Math.max(1, Math.floor(target / 40));
        const t = setInterval(() => {
            cur += step;
            if (cur >= target) { el.textContent = target + '+'; clearInterval(t); }
            else el.textContent = cur;
        }, 30);
        statObs.unobserve(el);
    });
}, { threshold: 0.5 });
document.querySelectorAll('.stat-num').forEach(s => statObs.observe(s));

/* ===== Project filter & search ===== */
let activeFilter = 'all';
const cards = document.querySelectorAll('.project-card[data-category]');
const searchEl = document.getElementById('project-search');

document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeFilter = btn.dataset.filter;
        filterProjects();
    });
});
searchEl?.addEventListener('input', filterProjects);

function filterProjects() {
    const q = (searchEl?.value || '').toLowerCase();
    cards.forEach(c => {
        const match = (activeFilter === 'all' || c.dataset.category === activeFilter) &&
            (!q || c.textContent.toLowerCase().includes(q));
        c.classList.toggle('hidden', !match);
    });
}

/* ===== Video play buttons ===== */
document.querySelectorAll('.play-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const v = document.getElementById(btn.dataset.vid);
        if (!v) return;
        v.paused ? (v.play(), v.controls = true, btn.style.opacity = '0') : (v.pause(), btn.style.opacity = '1');
    });
});

/* ===== Design gallery filters & lightbox ===== */
const designButtons = document.querySelectorAll('.design-filter');
const designCards = document.querySelectorAll('.design-card[data-design]');
const designLightbox = document.getElementById('design-lightbox');
const designLightboxImg = document.getElementById('design-lightbox-img');
const designLightboxCaption = document.getElementById('design-lightbox-caption');
const designLightboxClose = document.getElementById('design-lightbox-close');

function filterDesigns(category = 'all') {
    designCards.forEach(card => {
        const match = category === 'all' || card.dataset.design === category;
        card.style.display = match ? '' : 'none';
    });
}

designButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        designButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        filterDesigns(btn.dataset.design || 'all');
    });
});

designCards.forEach(card => {
    card.addEventListener('click', () => {
        const src = card.dataset.lightbox || card.querySelector('img')?.src;
        const caption = card.dataset.caption || card.querySelector('h3')?.textContent || 'Design preview';
        if (!src || !designLightbox || !designLightboxImg) return;
        designLightboxImg.src = src;
        designLightboxImg.alt = caption;
        designLightboxCaption.textContent = caption;
        designLightbox.classList.add('open');
    });
});

designLightboxClose?.addEventListener('click', () => designLightbox?.classList.remove('open'));
designLightbox?.addEventListener('click', e => { if (e.target === designLightbox) designLightbox.classList.remove('open'); });

filterDesigns();

/* ===== CV modal & print ===== */
const cvModal = document.getElementById('cv-modal');
const cvModalImg = document.getElementById('cv-modal-img');
const cvModalCaption = document.getElementById('cv-modal-caption');
const cvPrev = document.getElementById('cv-prev');
const cvNext = document.getElementById('cv-next');
const cvPages = [
    { src: 'cvimg/resume-part-1.jpg', alt: 'Samrawit Kebede CV - Page 1' },
    { src: 'cvimg/resume-part-2.jpg', alt: 'Samrawit Kebede CV - Page 2' }
];
let cvCurrentPage = 0;

function updateCvModal() {
    if (!cvModalImg || !cvModalCaption) return;
    cvModalImg.src = cvPages[cvCurrentPage].src;
    cvModalImg.alt = cvPages[cvCurrentPage].alt;
    cvModalCaption.textContent = `Page ${cvCurrentPage + 1} of ${cvPages.length}`;
}

document.getElementById('view-cv')?.addEventListener('click', () => {
    cvCurrentPage = 0;
    updateCvModal();
    cvModal?.classList.add('open');
});

document.querySelectorAll('.cv-page').forEach((img, idx) => {
    img.addEventListener('click', () => {
        cvCurrentPage = idx;
        updateCvModal();
        cvModal?.classList.add('open');
    });
});

document.getElementById('modal-close')?.addEventListener('click', () => cvModal?.classList.remove('open'));
cvModal?.addEventListener('click', e => { if (e.target === cvModal) cvModal.classList.remove('open'); });

cvPrev?.addEventListener('click', () => {
    cvCurrentPage = (cvCurrentPage - 1 + cvPages.length) % cvPages.length;
    updateCvModal();
});

cvNext?.addEventListener('click', () => {
    cvCurrentPage = (cvCurrentPage + 1) % cvPages.length;
    updateCvModal();
});

document.getElementById('print-cv')?.addEventListener('click', () => {
    const w = window.open('', '_blank');
    if (!w) return;
    w.document.write(`<html><head><title>CV</title></head><body style="margin:0;text-align:center"><img src="cvimg/resume-part-1.jpg" onload="window.print()"><img src="cvimg/resume-part-2.jpg" style="margin-top:20px;" onload="window.print()"></body></html>`);
    w.document.close();
});

/* ===== Document lightbox ===== */
const docLightbox = document.getElementById('doc-lightbox');
const docLightboxImg = document.getElementById('doc-lightbox-img');
const docLightboxCaption = document.getElementById('doc-lightbox-caption');
const docLightboxClose = document.getElementById('doc-lightbox-close');
const docPrev = document.getElementById('doc-prev');
const docNext = document.getElementById('doc-next');
const docCards = document.querySelectorAll('.doc-card[data-doc]');
const docItems = Array.from(docCards).map(card => ({
    src: card.dataset.doc,
    caption: card.dataset.caption || 'Document preview'
}));
let docCurrentIndex = 0;

function updateDocLightbox() {
    if (!docLightboxImg || !docLightboxCaption) return;
    docLightboxImg.src = docItems[docCurrentIndex].src;
    docLightboxImg.alt = docItems[docCurrentIndex].caption;
    docLightboxCaption.textContent = `${docItems[docCurrentIndex].caption} (${docCurrentIndex + 1} of ${docItems.length})`;
}

docCards.forEach((card, idx) => {
    card.addEventListener('click', () => {
        docCurrentIndex = idx;
        updateDocLightbox();
        docLightbox?.classList.add('open');
    });
});

docLightboxClose?.addEventListener('click', () => docLightbox?.classList.remove('open'));
docLightbox?.addEventListener('click', e => { if (e.target === docLightbox) docLightbox.classList.remove('open'); });

docPrev?.addEventListener('click', () => {
    docCurrentIndex = (docCurrentIndex - 1 + docItems.length) % docItems.length;
    updateDocLightbox();
});

docNext?.addEventListener('click', () => {
    docCurrentIndex = (docCurrentIndex + 1) % docItems.length;
    updateDocLightbox();
});

/* ===== Modal keyboard navigation ===== */
document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
        cvModal?.classList.remove('open');
        docLightbox?.classList.remove('open');
        designLightbox?.classList.remove('open');
    }
    if (e.key === 'ArrowLeft') {
        if (cvModal?.classList.contains('open')) {
            cvCurrentPage = (cvCurrentPage - 1 + cvPages.length) % cvPages.length;
            updateCvModal();
        }
        if (docLightbox?.classList.contains('open')) {
            docCurrentIndex = (docCurrentIndex - 1 + docItems.length) % docItems.length;
            updateDocLightbox();
        }
    }
    if (e.key === 'ArrowRight') {
        if (cvModal?.classList.contains('open')) {
            cvCurrentPage = (cvCurrentPage + 1) % cvPages.length;
            updateCvModal();
        }
        if (docLightbox?.classList.contains('open')) {
            docCurrentIndex = (docCurrentIndex + 1) % docItems.length;
            updateDocLightbox();
        }
    }
});

/* ===== Contact form ===== */
const form = document.getElementById('contact-form');
const notify = document.getElementById('form-notify');

form?.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    const orig = btn.innerHTML;
    btn.innerHTML = 'Sending...'; btn.disabled = true;
    try {
        const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
        if (res.ok) {
            notify.textContent = 'Message sent successfully! I\'ll get back to you soon.';
            notify.className = 'success'; form.reset();
        } else throw new Error();
    } catch {
        notify.textContent = 'Could not send. Please email samrawitkebedesamrawit@gmail.com directly.';
        notify.className = 'error';
    }
    btn.innerHTML = orig; btn.disabled = false;
    setTimeout(() => { notify.className = ''; notify.textContent = ''; }, 5000);
});

/* ===== Samri AI — Intelligent Knowledge Base ===== */
const SAMRI = {
    name: 'Samrawit Kebede',
    nickname: 'Samri',
    email: 'samrawitkebedesamrawit@gmail.com',
    linkedin: 'https://www.linkedin.com/in/samrawit-kebede-662401277',
    youtube: 'https://www.youtube.com/@Samri-Tech',
    location: 'Ethiopia',
    education: 'BSc Computer Science from the University of Gondar',
    skills: ['HTML', 'CSS', 'JavaScript', 'React', 'Next.js', 'Node.js', 'Tailwind CSS', 'PHP', 'SQL'],
    creative: ['UI/UX Design', 'Canva', 'Adobe (Photoshop & Illustrator)', 'CapCut', 'Adobe Premiere'],
    databases: ['MySQL', 'PostgreSQL', 'MongoDB'],
    about: 'Highly motivated Full-Stack Software Developer who has built government systems, business platforms, and custom client solutions. She is creative, adaptable, and passionate about continuous learning.',
    services: [
        'Full-Stack Web Development (React, Next.js, Node.js, PHP)',
        'AI Integration — chatbots, assistants & automation',
        'UI/UX Design for web and mobile',
        'Database Design & API Development',
        'Graphic Design — branding, logos, social media',
        'Video Editing — motion graphics & promotional content'
    ],
    projects: [
        { name: 'Animated Gaming Website', desc: 'Interactive gaming platform with dynamic animations and React' },
        { name: 'Modern Portfolio with Samri AI', desc: 'Responsive animated portfolio with glassmorphism and AI chatbot' },
        { name: 'Government Management System', desc: 'Secure PHP/SQL platform for data management and citizen services' },
        { name: 'Business Operations Platform', desc: 'Inventory, client management & analytics with Node.js and React' },
        { name: 'Samri AI Assistant', desc: 'Intelligent portfolio chatbot for natural Q&A' },
        { name: 'Brand Identity Design', desc: 'Complete branding packages with Canva and Adobe' }
    ],
    roles: ['Full-Stack Software Developer', 'Web Application Developer', 'UI/UX Designer', 'Graphic Designer', 'Video Editor'],
    stats: { projects: '25+', clients: '18+', years: '4+', technologies: '15+' },
    charity: 'Addis Hiwot Charity Organization',
    availability: 'Open to remote work worldwide with flexible time zones'
};

const SAMRI_INTENTS = [
    {
        keys: ['hi', 'hello', 'hey', 'good morning', 'good afternoon', 'good evening', 'howdy', 'sup', 'yo', 'greetings', 'what\'s up', 'whats up'],
        reply: () => `Hello! I'm <strong>Samri AI</strong>, the intelligent assistant for <strong>${SAMRI.name}</strong>. I can tell you about her skills, education, projects, services, CV, and how to get in touch. What would you like to know?`
    },
    {
        keys: ['skill', 'tech', 'stack', 'technology', 'technologies', 'programming', 'language', 'framework', 'html', 'css', 'javascript', 'react', 'next', 'node', 'php', 'sql', 'tailwind', 'coder', 'coding', 'develop', 'frontend', 'backend', 'full stack', 'fullstack'],
        reply: () => `<strong>Technical Skills:</strong> ${SAMRI.skills.join(', ')}.<br><br><strong>Creative Skills:</strong> ${SAMRI.creative.join(', ')}.<br><br><strong>Databases:</strong> ${SAMRI.databases.join(', ')}.`
    },
    {
        keys: ['educat', 'univers', 'gondar', 'degree', 'graduate', 'study', 'school', 'college', 'bsc', 'computer science', 'academic'],
        reply: () => `<strong>Education:</strong> ${SAMRI.education}. She built strong foundations in software engineering, algorithms, data structures, and system design.`
    },
    {
        keys: ['service', 'offer', 'hire', 'work with', 'collaborate', 'freelance', 'build', 'create website', 'need a', 'looking for'],
        reply: () => `<strong>Services offered:</strong><ul style="margin:8px 0;padding-left:18px">${SAMRI.services.map(s => `<li>${s}</li>`).join('')}</ul>Ready to start? Use the <strong>Contact</strong> section or email <a href="mailto:${SAMRI.email}" style="color:#72a1de">${SAMRI.email}</a>.`
    },
    {
        keys: ['project', 'portfolio', 'work', 'built', 'created', 'demo', 'gaming', 'government', 'business platform'],
        reply: () => `<strong>Featured Projects:</strong><ul style="margin:8px 0;padding-left:18px">${SAMRI.projects.map(p => `<li><strong>${p.name}</strong> — ${p.desc}</li>`).join('')}</ul>Scroll to the <strong>Projects</strong> section to explore them!`
    },
    {
        keys: ['contact', 'email', 'linkedin', 'youtube', 'reach', 'message', 'call', 'phone', 'social', 'connect', 'get in touch'],
        reply: () => `<strong>Contact ${SAMRI.name}:</strong><br>📧 <a href="mailto:${SAMRI.email}" style="color:#72a1de">${SAMRI.email}</a><br>💼 <a href="${SAMRI.linkedin}" target="_blank" style="color:#72a1de">LinkedIn</a><br>🎬 <a href="${SAMRI.youtube}" target="_blank" style="color:#72a1de">YouTube @Samri-Tech</a><br><br>Or use the contact form at the bottom of this page!`
    },
    {
        keys: ['about', 'who is', 'who are', 'tell me about', 'bio', 'introduce', 'background story', 'samrawit', 'samri'],
        reply: () => `<strong>About ${SAMRI.name}:</strong> ${SAMRI.about}<br><br><strong>Roles:</strong> ${SAMRI.roles.join(' · ')}.<br><strong>Location:</strong> ${SAMRI.location} — ${SAMRI.availability}.`
    },
    {
        keys: ['experience', 'career', 'professional', 'job', 'work history', 'expertise'],
        reply: () => `<strong>Experience:</strong> ${SAMRI.about}<br><br>She has delivered ${SAMRI.stats.projects} projects for ${SAMRI.stats.clients} clients over ${SAMRI.stats.years} years of learning, using ${SAMRI.stats.technologies} technologies.`
    },
    {
        keys: ['design', 'ui', 'ux', 'graphic', 'canva', 'adobe', 'photoshop', 'illustrator', 'branding', 'logo', 'poster', 'creative'],
        reply: () => `<strong>Design Expertise:</strong> UI/UX design, branding, logos, posters, and social media graphics using Canva and Adobe. She blends aesthetics with functionality for seamless user experiences. Check the <strong>Graphics</strong> gallery on this site!`
    },
    {
        keys: ['video', 'edit', 'capcut', 'premiere', 'motion', 'film', 'promo', 'youtube channel'],
        reply: () => `<strong>Video Editing:</strong> Professional editing, motion graphics, and promotional videos using CapCut and Adobe. See the <strong>Video Portfolio</strong> section for demos!`
    },
    {
        keys: ['ai', 'chatbot', 'assistant', 'automat', 'machine learning', 'intelligent', 'bot'],
        reply: () => `<strong>AI Integration:</strong> ${SAMRI.name} builds chatbots, AI assistants, and automation systems — including me, <strong>Samri AI</strong>! She can integrate smart features into your web apps to enhance user experience.`
    },
    {
        keys: ['database', 'mysql', 'mongo', 'postgres', 'sql', 'data'],
        reply: () => `<strong>Database Expertise:</strong> ${SAMRI.databases.join(', ')} — designing scalable schemas for web apps, government systems, and business platforms.`
    },
    {
        keys: ['charit', 'community', 'addis hiwot', 'social impact', 'volunteer', 'nonprofit'],
        reply: () => `<strong>Community:</strong> Active member of <strong>${SAMRI.charity}</strong>. ${SAMRI.name} believes technology should create positive social impact while solving real-world challenges.`
    },
    {
        keys: ['cv', 'resume', 'download cv', 'print'],
        reply: () => `View, download, and print the CV in the <strong>Resume</strong> section. You can download it as a JPG or open it fullscreen!`
    },
    {
        keys: ['location', 'where', 'ethiopia', 'based', 'remote', 'timezone', 'country'],
        reply: () => `<strong>Location:</strong> Based in ${SAMRI.location}. ${SAMRI.availability}.`
    },
    {
        keys: ['price', 'cost', 'rate', 'budget', 'how much', 'pricing', 'fee', 'charge'],
        reply: () => `Pricing depends on project scope and timeline. For a custom quote, email <a href="mailto:${SAMRI.email}" style="color:#72a1de">${SAMRI.email}</a> with your project details — ${SAMRI.name} typically responds quickly!`
    },
    {
        keys: ['available', 'availability', 'free', 'busy', 'schedule', 'when can'],
        reply: () => `<strong>Availability:</strong> ${SAMRI.availability}. Reach out via email or the contact form to discuss your timeline!`
    },
    {
        keys: ['stat', 'number', 'how many project', 'how many client', 'achievement'],
        reply: () => `<strong>By the numbers:</strong> ${SAMRI.stats.projects} projects · ${SAMRI.stats.clients} happy clients · ${SAMRI.stats.years} years learning · ${SAMRI.stats.technologies} technologies mastered.`
    },
    {
        keys: ['help', 'what can you', 'what do you', 'commands', 'options', 'menu'],
        reply: () => `I can answer questions about:<br>• <strong>Skills</strong> & tech stack<br>• <strong>Education</strong> & background<br>• <strong>Services</strong> & pricing<br>• <strong>Projects</strong> & portfolio<br>• <strong>Design</strong> & video work<br>• <strong>Contact</strong> info & availability<br>• <strong>CV</strong> download<br><br>Just ask naturally — e.g. "What can she build for me?"`
    },
    {
        keys: ['thank', 'thanks', 'appreciate', 'grateful'],
        reply: () => `You're welcome! Feel free to reach ${SAMRI.name} at <a href="mailto:${SAMRI.email}" style="color:#72a1de">${SAMRI.email}</a> anytime. Have a great day! 🌟`
    },
    {
        keys: ['bye', 'goodbye', 'see you', 'later', 'cya'],
        reply: () => `Goodbye! If you need anything else about ${SAMRI.name}, I'm always here. Take care! 👋`
    },
    {
        keys: ['name', 'who are you', 'your name'],
        reply: () => `I'm <strong>Samri AI</strong> — an intelligent assistant built into ${SAMRI.name}'s portfolio. I help visitors learn about her skills, work, and how to connect with her!`
    }
];

function normalizeQuery(q) {
    return q.toLowerCase().trim()
        .replace(/[^\w\s?'-]/g, ' ')
        .replace(/\s+/g, ' ');
}

function scoreIntent(query, keys) {
    let score = 0;
    for (const key of keys) {
        if (query.includes(key)) {
            score += key.split(' ').length >= 2 ? 4 : key.length > 5 ? 3 : 2;
        }
    }
    return score;
}

function samriReply(rawQ) {
    const q = normalizeQuery(rawQ);
    if (!q) return 'Please type a question and I\'ll do my best to help!';

    let best = null;
    let bestScore = 0;

    for (const intent of SAMRI_INTENTS) {
        const s = scoreIntent(q, intent.keys);
        if (s > bestScore) {
            bestScore = s;
            best = intent;
        }
    }

    if (best && bestScore >= 2) return best.reply(q);

    const words = q.split(' ').filter(w => w.length > 2);
    for (const intent of SAMRI_INTENTS) {
        for (const key of intent.keys) {
            const keyWords = key.split(' ');
            const overlap = keyWords.filter(kw => words.some(w => w.includes(kw) || kw.includes(w))).length;
            if (overlap >= Math.min(2, keyWords.length)) return intent.reply(q);
        }
    }

    if (/how|what|where|when|why|can|does|is|are|tell|show|list/.test(q)) {
        return `I'm not sure I understood that exactly, but I can help with ${SAMRI.name}'s <strong>skills</strong>, <strong>education</strong>, <strong>services</strong>, <strong>projects</strong>, <strong>contact info</strong>, or <strong>CV</strong>. Try asking something like "What technologies does she use?" or "Can I hire her for a website?"`;
    }

    return `Great question! While I specialize in info about ${SAMRI.name}, I'd suggest asking about her <strong>skills</strong>, <strong>projects</strong>, <strong>services</strong>, or <strong>how to contact her</strong>. Type <strong>"help"</strong> to see everything I can answer.`;
}

/* ===== Chat UI (shared for section + popup) ===== */
const chatTargets = [
    { msgs: document.getElementById('ai-chat-msgs'), botClass: 'chat-msg bot', userClass: 'chat-msg user', typingClass: 'chat-msg bot typing-msg' },
    { msgs: document.getElementById('ai-popup-msgs'), botClass: 'ai-msg bot', userClass: 'ai-msg user', typingClass: 'ai-msg bot typing-msg' }
].filter(t => t.msgs);

function escapeHtml(text) {
    return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function addChat(html, isUser, target) {
    const d = document.createElement('div');
    d.className = isUser ? target.userClass : target.botClass;
    if (isUser) {
        d.innerHTML = `<p>${escapeHtml(html)}</p>`;
    } else {
        d.innerHTML = `<img src="simg/photo_2026-04-30_00-57-13.jpg" alt=""><p>${html}</p>`;
    }
    target.msgs.appendChild(d);
    target.msgs.scrollTop = target.msgs.scrollHeight;
}

function showTyping(target) {
    const d = document.createElement('div');
    d.className = target.typingClass;
    d.innerHTML = `<img src="simg/photo_2026-04-30_00-57-13.jpg" alt=""><p class="typing-dots"><span></span><span></span><span></span></p>`;
    target.msgs.appendChild(d);
    target.msgs.scrollTop = target.msgs.scrollHeight;
    return d;
}

function sendAI(text) {
    if (!text.trim()) return;
    const typingEls = [];

    chatTargets.forEach(target => {
        addChat(text, true, target);
        typingEls.push({ target, el: showTyping(target) });
    });

    const delay = Math.min(500 + text.length * 10, 1400);
    setTimeout(() => {
        const reply = samriReply(text);
        typingEls.forEach(({ target, el }) => {
            el.remove();
            addChat(reply, false, target);
        });
    }, delay);
}

function bindChatInput(inputEl, sendEl) {
    const submit = () => {
        const t = inputEl.value;
        inputEl.value = '';
        sendAI(t);
    };
    sendEl?.addEventListener('click', submit);
    inputEl?.addEventListener('keydown', e => {
        if (e.key === 'Enter') submit();
    });
}

bindChatInput(document.getElementById('ai-input'), document.getElementById('ai-send'));
bindChatInput(document.getElementById('ai-popup-input'), document.getElementById('ai-popup-send'));

document.querySelectorAll('.suggest, .ai-popup-chip').forEach(b => {
    b.addEventListener('click', () => sendAI(b.dataset.q));
});

/* ===== AI FAB + Popup ===== */
const aiFab = document.getElementById('ai-fab');
const aiPopup = document.getElementById('ai-popup');
const aiPopupClose = document.getElementById('ai-popup-close');
const popupMsgs = document.getElementById('ai-popup-msgs');

if (popupMsgs && !popupMsgs.children.length) {
    addChat(`Hello! I'm <strong>Samri AI</strong>. Ask me about Samrawit's skills, education, services, projects, or contact info.`, false, chatTargets.find(t => t.msgs === popupMsgs));
}

aiFab?.addEventListener('click', () => {
    if (window.innerWidth <= 768) {
        document.getElementById('ai-assistant')?.scrollIntoView({ behavior: 'smooth' });
        setTimeout(() => document.getElementById('ai-input')?.focus(), 500);
    } else {
        aiPopup?.classList.toggle('open');
        if (aiPopup?.classList.contains('open')) {
            setTimeout(() => document.getElementById('ai-popup-input')?.focus(), 200);
        }
    }
});

aiPopupClose?.addEventListener('click', () => aiPopup?.classList.remove('open'));

document.addEventListener('click', e => {
    if (!aiPopup?.classList.contains('open')) return;
    if (!aiPopup.contains(e.target) && !aiFab?.contains(e.target)) {
        aiPopup.classList.remove('open');
    }
});

/* ===== Scroll-triggered animations (replaces experimental animation-timeline: view()) ===== */
(function () {
    const autoDisplayEls = document.querySelectorAll('.autoDisplay');
    const autoBlurEls = document.querySelectorAll('.autoBlur');

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animationPlayState = 'running';
                entry.target.style.opacity = '';
                entry.target.style.filter = '';
                entry.target.style.transform = '';
            }
        });
    }, { threshold: 0.15 });

    [...autoDisplayEls, ...autoBlurEls].forEach(el => {
        el.style.animationPlayState = 'paused';
        el.style.opacity = '0';
        observer.observe(el);
    });
})();

/* ===== Hero video — pause when off-screen (performance) ===== */
const heroVideo = document.querySelector('.skills-video');
if (heroVideo) {
    const heroObs = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (e.isIntersecting) heroVideo.play().catch(() => {});
            else heroVideo.pause();
        });
    }, { threshold: 0.15 });
    heroObs.observe(heroVideo);
}

/* ===== Project videos — click to play/pause & fullscreen ===== */
function setupProjectVideo(box) {
    const video = box.querySelector('video');
    if (!video) return;

    box.addEventListener('click', e => {
        if (e.target.tagName === 'VIDEO') return;
        if (video.paused) {
            video.play().catch(() => {});
        } else {
            video.pause();
        }
    });

    video.addEventListener('click', e => {
        e.stopPropagation();
        if (video.paused) {
            video.play().catch(() => {});
        } else {
            video.pause();
        }
    });

    video.addEventListener('dblclick', e => {
        e.stopPropagation();
        if (video.requestFullscreen) {
            video.requestFullscreen().catch(() => {});
        } else if (video.webkitRequestFullscreen) {
            video.webkitRequestFullscreen();
        } else if (video.msRequestFullscreen) {
            video.msRequestFullscreen();
        }
    });
}

document.querySelectorAll('.project-vidbox, .video-showcase-wrap').forEach(setupProjectVideo);
