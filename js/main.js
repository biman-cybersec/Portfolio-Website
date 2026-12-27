/* ==========================================================================
   main.js : Biman Shil portfolio, interactive behaviour
   Loaded at the end of <body> in index.html (after the page and the Lucide
   icon library), so the elements it uses already exist.

   CONTENTS
   1. Mouse spotlight on bento cards
   2. Scroll-reveal (IntersectionObserver)
   3. Experience timeline data and switcher   -> selectExperience()
   4. Filterable projects showcase            -> filterProjects(), glowProject()
   5. UI and CSS customizer studio            -> toggleCustomizer(), setTheme(), ...
   6. Modals (resume) and clipboard           -> openResumeModal(), copyEmail(), ...
   7. Mobile menu and keyboard (Esc, focus)   -> toggleMobileMenu()
   8. Start-up calls (icons, CSS preview, project count)

   Functions used by onclick="..." in index.html must stay at the top level
   of this file (do not wrap them in a function or module).
   ========================================================================== */

// Initialize Lucide Icons
lucide.createIcons();

// 1. Hardware-Accelerated Mouse Spotlight on All Bento Cards
document.addEventListener('mousemove', (e) => {
  const cards = document.querySelectorAll('.bento-card');
  cards.forEach((card) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    card.style.setProperty('--mouse-x', `${x}px`);
    card.style.setProperty('--mouse-y', `${y}px`);
  });
});

// 2. Scroll Reveal Intersection Observer
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal-up').forEach((el) => revealObserver.observe(el));

// 2b. Card reveals: every card and section heading slides in as it scrolls into view.
// Cards in the same row get a small delay each, so they arrive one after another.
// Styles are in css/styles.css (.rv). Skipped when the visitor prefers reduced motion.
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;

  const tagged = [];
  const tag = (el, left) => {
    if (el.classList.contains('rv') || el.parentElement.closest('.rv')) return;   // only the outer card
    el.classList.add('rv');
    if (left) el.classList.add('rv-left');
    tagged.push(el);
  };
  document.querySelectorAll('main > section:not(.hero)').forEach((sec) => {
    const head = sec.firstElementChild;
    if (head && !head.classList.contains('bento-card')) tag(head, true);
    sec.querySelectorAll('.bento-card, .project-card, details.writeup').forEach((el) => tag(el, false));
  });

  // Stagger: position inside its parent, three steps, 90 ms apart
  const seen = new Map();
  tagged.forEach((el) => {
    if (el.classList.contains('rv-left')) return;
    const n = seen.get(el.parentElement) || 0;
    seen.set(el.parentElement, n + 1);
    el.style.setProperty('--d', `${(n % 3) * 90}ms`);
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
  tagged.forEach((el) => io.observe(el));
  document.documentElement.classList.add('rv-on');
})();

// 2c. Hero stats count up from 0 (shows the final number straight away if motion is reduced)
(function () {
  const nodes = document.querySelectorAll('[data-count]');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fmt = (el, v) => { el.textContent = String(v).padStart(+el.dataset.pad || 0, '0'); };
  nodes.forEach((el) => {
    const end = +el.dataset.count;
    if (reduce) { fmt(el, end); return; }
    fmt(el, 0);
    setTimeout(() => {
      const t0 = performance.now(), dur = 1100;
      const tick = (t) => {
        const k = Math.min(1, (t - t0) / dur);
        fmt(el, Math.round(end * (1 - Math.pow(1 - k, 3))));
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, 900);
  });
})();

// 3. Experience Timeline Data & Switcher
const experiences = [
  {
    badge: "JUL – DEC 2026 • 3 × 8-WEEK PROGRAMMES",
    virtual: true,
    role: "EduSkills Virtual Internships",
    org: "EduSkills (Google AI-ML run in collaboration with Google)",
    summary: "Three 8-week virtual internships completed through EduSkills in 2026. There are no project repositories for these; the evidence is the certificates.",
    highlights: [
      "Google AI-ML (Oct – Dec 2026): neural networks with TensorFlow, convolutional networks, object detection and image classification with TensorFlow Lite, and a product image search app. Overall score 100%, Grade O, with a capstone project.",
      "Ethical Hacking (certificate issued 2 Oct 2026): social engineering and human risk, malware, secure network basics, Kali Linux tools, basic web application vulnerability assessment and penetration testing, and a capstone project.",
      "AI in Cyber Security (certificate issued 28 Jul 2026): machine learning and feature engineering for cyber data, deep learning, explainable AI, AI-powered intrusion detection, SIEM, SOAR and threat intelligence."
    ],
    tags: ["TensorFlow", "TensorFlow Lite", "Kali Linux", "Social engineering", "Explainable AI", "IDS / SIEM"]
  },
  {
    badge: "6 APR – 6 MAY 2026 • INTERNSHIP",
    virtual: true,
    role: "Data Science Intern",
    org: "Cognifyz Technologies",
    summary: "A one-month Data Science internship with real-world data analysis tasks, centred on a 9,551-row restaurant dataset. Each of the three levels was written up as a report.",
    highlights: [
      "Exploratory data analysis and data cleaning in Python (9 missing Cuisines values filled with \"Unknown\"), then insight extraction by city, cuisine, price range, table booking and online delivery.",
      "Data visualisation of rating, pricing and customer-preference trends.",
      "Compared Linear Regression, Decision Tree and Random Forest models for predicting ratings. Code and all three reports are public on GitHub."
    ],
    tags: ["Python", "Pandas", "Scikit-Learn", "Matplotlib", "EDA", "Regression"]
  },
  {
    badge: "COMPLETED 26 FEB 2026 • 2-MONTH PROGRAMME",
    virtual: true,
    role: "Cyber Security Training & Internship",
    org: "Skill Ladders, in collaboration with Kshitij 2026 (IIT Kharagpur)",
    summary: "A training and internship programme in Cyber Security. Two certificates were issued: one for course completion and one for internship completion with project work.",
    highlights: [
      "Completed all required modules and projects of the programme.",
      "Major project: an ethical phishing simulation with 16 informed participants, a static fake login page with no backend, and an anonymous survey. Written up in a 9-page report.",
      "Minor project: a broken access control case study with a role-based access control (RBAC) fix. Written up in a 7-page report."
    ],
    tags: ["Phishing awareness", "Social engineering", "Access control (RBAC)", "Security reporting"]
  },
  {
    badge: "2025 — PRESENT • EDUCATION",
    role: "B.Tech, Computer Science & Engineering",
    org: "GITA Autonomous College, Bhubaneswar (2025–2029)",
    summary: "Undergraduate studies in CSE with a focus on cybersecurity and AI/ML, alongside self-directed projects published on GitHub.",
    highlights: [
      "Password Strength Checker: about 1,650 common passwords checked, breach lookup using k-anonymity, 81 automated tests.",
      "SciCalc: an offline scientific calculator with 1,250 functions and 266 constants, running a Python engine in the browser with WebAssembly, with 26,812 automated self-test checks.",
      "All projects have public code; see the Projects section for links."
    ],
    tags: ["Python", "JavaScript", "HTML", "CSS", "Java", "C", "Kali Linux", "Pytest", "Pyodide", "Git & GitHub"]
  }
];

function selectExperience(index) {
  const exp = experiences[index];
  const detailEl = document.getElementById('experience-detail');

  // Update Tab Active Styling
  document.querySelectorAll('.exp-tab').forEach((tab, idx) => {
    if (idx === index) {
      tab.classList.add('border-accent/60', 'bg-accent/5');
    } else {
      tab.classList.remove('border-accent/60', 'bg-accent/5');
    }
  });

  detailEl.innerHTML = `
    <div class="space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-4">
        <div>
          <span class="font-mono text-xs text-accent">${exp.badge}</span>
          <h3 class="text-xl sm:text-2xl font-bold mt-1">${exp.role}</h3>
          <p class="text-xs text-muted-token mt-0.5">${exp.org}</p>
          ${exp.virtual ? '<span class="inline-block mt-2 px-2 py-0.5 rounded-md font-mono text-[10px] font-bold tracking-wider bg-accent/15 text-accent border border-accent/40">VIRTUAL INTERNSHIP</span>' : ''}
        </div>
      </div>
      <p class="text-sm text-secondary-token leading-relaxed">${exp.summary}</p>
      <ul class="space-y-2.5 text-sm text-secondary-token">
        ${exp.highlights.map(item => `
          <li class="flex items-start gap-2.5">
            <span class="w-1.5 h-1.5 rounded-full bg-accent mt-2 shrink-0"></span>
            <span>${item}</span>
          </li>
        `).join('')}
      </ul>
    </div>
    <div class="flex flex-wrap gap-2 pt-6 mt-6 border-t border-hairline">
      ${exp.tags.map(t => `<span class="px-2.5 py-1 rounded-md font-mono text-[11px] bg-chip border border-hairline text-secondary-token">${t}</span>`).join('')}
    </div>
  `;
}
// Initialize first experience item
selectExperience(0);

// 4. Filterable Projects Showcase
function filterProjects(category) {
  document.querySelectorAll('.filter-btn').forEach(btn => {
    if (btn.dataset.filter === category) {
      btn.className = 'filter-btn active px-4 py-2 rounded-xl text-xs font-mono font-semibold bg-accent text-white shadow-sm transition-all';
    } else {
      btn.className = 'filter-btn px-4 py-2 rounded-xl text-xs font-mono text-secondary-token btn-glass transition-all';
    }
  });

  document.querySelectorAll('.project-card').forEach(card => {
    const cats = card.dataset.category.split(' ');
    if (category === 'all' || cats.includes(category)) {
      card.style.display = 'flex';
    } else {
      card.style.display = 'none';
    }
  });
}

// 4b. "Shown in" links (Technical Capabilities) jump to a project card and make its border glow.
// The glow colour comes from --glow-rgb in css/styles.css, so it follows the selected theme.
function glowProject(id) {
  const card = document.getElementById(id);
  if (!card) return;
  if (getComputedStyle(card).display === 'none') filterProjects('all');   // a filter may be hiding this card

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const r = card.getBoundingClientRect();
  const alreadyThere = Math.abs((r.top + r.height / 2) - window.innerHeight / 2) < 40;
  // Centre the card in the window (scrollTo instead of scrollIntoView, which would also add the CSS scroll-margin)
  const top = Math.max(0, r.top + window.scrollY - (window.innerHeight - r.height) / 2);
  window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });

  let started = false;
  const start = () => {                         // start the glow once the page has stopped scrolling
    if (started) return;
    started = true;
    clearTimeout(card._glowTimer);              // a second click must not be cut short by the first one's timer
    card.classList.remove('project-glow');
    void card.offsetWidth;                      // restart the animation if it is clicked again
    card.classList.add('project-glow');
    card.focus({ preventScroll: true });
    card._glowTimer = setTimeout(() => card.classList.remove('project-glow'), 2800);
  };
  if (alreadyThere || reduce) {
    start();
  } else {
    window.addEventListener('scrollend', start, { once: true });
    setTimeout(start, 1000);                    // fallback for browsers without the scrollend event
  }
}
document.addEventListener('click', (e) => {
  const link = e.target.closest('a[data-project]');
  if (!link) return;
  e.preventDefault();
  glowProject(link.dataset.project);
});

// 5. Live UI & CSS Customizer Studio
let currentTheme = 'emerald';
let currentRadius = 20;
let currentBlur = 18;

function toggleCustomizer() {
  const panel = document.getElementById('customizer-panel');
  panel.classList.toggle('hidden');
  updateCSSPreview();
}

function setTheme(theme) {
  currentTheme = theme;
  if (theme === 'emerald') {
    document.documentElement.removeAttribute('data-theme');
  } else {
    document.documentElement.setAttribute('data-theme', theme);
  }
  // Keep Tailwind's dark: variants in step with the theme (only Light is a light theme)
  document.documentElement.classList.toggle('dark', theme !== 'light');
  updateCSSPreview();
  showToast(`Applied "${theme.toUpperCase()}" UI tokens`);
}

function updateRadius(val) {
  currentRadius = val;
  document.documentElement.style.setProperty('--card-radius', `${val}px`);
  document.getElementById('radius-val').textContent = `${val}px`;
  updateCSSPreview();
}

function updateBlur(val) {
  currentBlur = val;
  document.documentElement.style.setProperty('--glass-blur', `${val}px`);
  document.getElementById('blur-val').textContent = `${val}px`;
  updateCSSPreview();
}

function updateCSSPreview() {
  const styles = getComputedStyle(document.documentElement);
  const bg = styles.getPropertyValue('--bg-rgb').trim();
  const accent = styles.getPropertyValue('--accent-rgb').trim();
  const code = `:root {\n  --theme: "${currentTheme}";\n  --bg-rgb: ${bg};\n  --accent-rgb: ${accent};\n  --card-radius: ${currentRadius}px;\n  --glass-blur: ${currentBlur}px;\n}`;
  document.getElementById('css-code-preview').textContent = code;
}

function copyGeneratedCSS() {
  const text = document.getElementById('css-code-preview').textContent;
  copyToClipboard(text, 'CSS Design Tokens copied!');
}

function copyEmail() {
  copyToClipboard('biman.shil.techbuddy@gmail.com', 'Email copied: biman.shil.techbuddy@gmail.com');
}

function copyToClipboard(text, message) {
  const temp = document.createElement('textarea');
  temp.value = text;
  document.body.appendChild(temp);
  temp.select();
  document.execCommand('copy');
  document.body.removeChild(temp);
  showToast(message);
}

function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.remove('hidden');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => toast.classList.add('hidden'), 2600);
}

// 6. Resume modal
let lastFocusedBeforeModal = null;
function openResumeModal() {
  const modal = document.getElementById('resume-modal');
  closeMobileMenu();
  lastFocusedBeforeModal = document.activeElement;
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  document.body.style.overflow = 'hidden';            // stop the page scrolling behind the modal
  const card = modal.querySelector('.modal-card');
  card.setAttribute('tabindex', '-1');
  card.focus({ preventScroll: true });                // keyboard focus starts inside the modal
}
function closeResumeModal() {
  const modal = document.getElementById('resume-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  document.body.style.overflow = '';
  if (lastFocusedBeforeModal && lastFocusedBeforeModal.focus) lastFocusedBeforeModal.focus({ preventScroll: true });
  lastFocusedBeforeModal = null;
}
function isResumeOpen() {
  const modal = document.getElementById('resume-modal');
  return !!modal && !modal.classList.contains('hidden');
}

// Print / Save PDF: while the resume is open, print only the resume sheet.
// The "printing-resume" class switches on the print rules in css/styles.css.
function printResume() {
  document.documentElement.classList.add('printing-resume');
  window.print();
}
window.addEventListener('beforeprint', () => {
  const modal = document.getElementById('resume-modal');
  if (modal && !modal.classList.contains('hidden')) document.documentElement.classList.add('printing-resume');
});
window.addEventListener('afterprint', () => document.documentElement.classList.remove('printing-resume'));

// 7. Mobile menu and keyboard behaviour
function toggleMobileMenu() {
  const menu = document.getElementById('mobile-menu');
  setMobileMenu(menu.classList.contains('hidden'));
}
function closeMobileMenu() { setMobileMenu(false); }
function setMobileMenu(open) {
  const menu = document.getElementById('mobile-menu');
  const btn = document.getElementById('menu-btn');
  if (!menu || !btn) return;
  menu.classList.toggle('hidden', !open);
  btn.setAttribute('aria-expanded', String(open));
  btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  document.getElementById('menu-icon-open').classList.toggle('hidden', open);
  document.getElementById('menu-icon-close').classList.toggle('hidden', !open);
}
// Close the menu after choosing a link, when tapping outside it, or when the screen gets wide.
document.addEventListener('click', (e) => {
  const menu = document.getElementById('mobile-menu');
  if (!menu || menu.classList.contains('hidden')) return;
  if (e.target.closest('#mobile-menu a') || !e.target.closest('header')) closeMobileMenu();
});
window.addEventListener('resize', () => { if (window.innerWidth >= 1280) closeMobileMenu(); });

// Click on the dark backdrop closes the resume
document.getElementById('resume-modal').addEventListener('click', (e) => {
  if (e.target.id === 'resume-modal') closeResumeModal();
});

// Esc closes whatever is open; Tab stays inside the resume while it is open
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (isResumeOpen()) { closeResumeModal(); return; }
    const menu = document.getElementById('mobile-menu');
    if (menu && !menu.classList.contains('hidden')) { closeMobileMenu(); document.getElementById('menu-btn').focus(); return; }
    const panel = document.getElementById('customizer-panel');
    if (panel && !panel.classList.contains('hidden')) toggleCustomizer();
    return;
  }
  if (e.key === 'Tab' && isResumeOpen()) {
    const modal = document.getElementById('resume-modal');
    const items = [...modal.querySelectorAll('a[href], button')].filter((el) => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === modal.querySelector('.modal-card'))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});

// Initialize CSS Preview on Load
updateCSSPreview();

// Automatically counting the number of projects added later...
(function () {
  const n = document.querySelectorAll('#projects-grid .project-card').length;
  const btn = document.querySelector('[data-filter="all"]');
  if (btn) btn.textContent = 'All Systems (' + String(n).padStart(2, '0') + ')';
  const stat = document.getElementById('stat-projects');   // "Projects Built" tile in the About section
  if (stat) stat.textContent = String(n).padStart(2, '0');
})();


// Tools strip: pause / play button
(function () {
  const strip = document.getElementById('ticker');
  const btn = document.getElementById('ticker-toggle');
  if (!strip || !btn) return;
  btn.addEventListener('click', () => {
    const paused = strip.classList.toggle('is-paused');
    btn.setAttribute('aria-pressed', String(paused));
    btn.setAttribute('aria-label', paused ? 'Play the scrolling tools list' : 'Pause the scrolling tools list');
    btn.querySelector('.ticker-label').textContent = paused ? 'Play' : 'Pause';
  });
})();

// Back-to-top button: shown after scrolling down one screen
(function () {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;
  let ticking = false;
  const update = () => {
    btn.classList.toggle('is-shown', window.scrollY > Math.max(600, window.innerHeight * 0.8));
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  btn.addEventListener('click', () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });
  update();
})();
