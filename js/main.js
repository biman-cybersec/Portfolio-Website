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
   6. Modals (resume, demo) and clipboard     -> openResumeModal(), copyEmail(), ...
   7. Password entropy analyzer               -> analyzePassword()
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

// 3. Experience Timeline Data & Switcher
const experiences = [
  {
    badge: "2025 • SECURITY INTERNSHIP",
    role: "Cybersecurity & Ethical Hacking Intern",
    org: "Security Operations & Vulnerability Research Track",
    summary: "Executed structured penetration testing labs, web application security audits, and cryptographic hygiene evaluations across simulated enterprise environments.",
    highlights: [
      "Identified and documented OWASP Top 10 vulnerabilities including SQL Injection, XSS, and broken authentication flows.",
      "Performed automated and manual network reconnaissance using Nmap, Burp Suite, and Wireshark packet inspection.",
      "Authored remediation playbooks and engineered a custom Password Strength & Entropy Auditor."
    ],
    tags: ["Penetration Testing", "OWASP Top 10", "Burp Suite", "Kali Linux", "Cryptography"]
  },
  {
    badge: "2024 • AI / ML INTERNSHIP",
    role: "AI & Machine Learning Intern",
    org: "Applied Data Science & Predictive Systems",
    summary: "Designed end-to-end machine learning pipelines from raw telemetry preprocessing and feature engineering to model validation and inference optimization.",
    highlights: [
      "Trained classification and anomaly-detection models using Scikit-Learn and PyTorch with cross-validated hyperparameter tuning.",
      "Reduced false-positive alert rates in network traffic datasets via ensemble tree methods and dimensionality reduction.",
      "Packaged trained models into lightweight Python inference APIs for real-time dashboard visualization."
    ],
    tags: ["Python", "Scikit-Learn", "PyTorch", "Feature Engineering", "Anomaly Detection"]
  },
  {
    badge: "2023 — PRESENT • HACKATHON ARENA",
    role: "Hackathon Security & Systems Architect",
    org: "GITA Autonomous College & National Sprints",
    summary: "Collaborated in high-velocity engineering teams to ideate, architect, and pitch working prototypes within 24 to 48-hour hackathon windows.",
    highlights: [
      "Owned backend API security, authentication tokens, and ML model integration under strict sprint deadlines.",
      "Designed sleek, high-contrast command-center UIs that elevated live product demos for judging panels.",
      "Delivered full-stack threat-scoring and civic-tech solutions with reproducible Git workflows."
    ],
    tags: ["Rapid Prototyping", "System Design", "FastAPI", "UI/UX Craft", "Team Leadership"]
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

// 6. Modals (Resume & Live Entropy Demo)
function openResumeModal() {
  const modal = document.getElementById('resume-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}
function closeResumeModal() {
  const modal = document.getElementById('resume-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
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

function openProjectDemo() {
  const modal = document.getElementById('demo-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}
function closeDemoModal() {
  const modal = document.getElementById('demo-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

// Interactive Password Entropy Analyzer Logic
function analyzePassword(pwd) {
  const bar = document.getElementById('entropy-bar');
  const bitsEl = document.getElementById('entropy-bits');
  const crackEl = document.getElementById('entropy-crack');

  if (!pwd) {
    bar.style.width = '5%';
    bar.className = 'h-full bg-rose-500 transition-all duration-300';
    bitsEl.textContent = '0.0 bits';
    crackEl.textContent = 'Instant';
    return;
  }

  let pool = 0;
  if (/[a-z]/.test(pwd)) pool += 26;
  if (/[A-Z]/.test(pwd)) pool += 26;
  if (/[0-9]/.test(pwd)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(pwd)) pool += 32;

  const entropy = pwd.length * Math.log2(pool || 1);
  bitsEl.textContent = `${entropy.toFixed(1)} bits`;

  const pct = Math.min(100, Math.round((entropy / 110) * 100));
  bar.style.width = `${pct}%`;

  if (entropy < 40) {
    bar.className = 'h-full bg-rose-500 transition-all duration-300';
    crackEl.textContent = '< 2 Seconds';
  } else if (entropy < 65) {
    bar.className = 'h-full bg-amber-500 transition-all duration-300';
    crackEl.textContent = '~ 4 Days';
  } else if (entropy < 85) {
    bar.className = 'h-full bg-sky-400 transition-all duration-300';
    crackEl.textContent = '~ 180 Years';
  } else {
    bar.className = 'h-full bg-emerald-400 transition-all duration-300';
    crackEl.textContent = '10M+ Centuries';
  }
}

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
