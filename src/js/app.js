/**
 * Ananya Tabassum — 3D Navy Blue Portfolio Interactions
 */

document.addEventListener('DOMContentLoaded', () => {
  init3DBackground();
  init3DTiltCards();
  initNavigation();
  initProjectFilters();
  initCopyActions();
  initMailComposer();
  initScrollToTop();
  initRevealAnimations();

  if (window.lucide) {
    window.lucide.createIcons();
  }
});

/* Lightweight 3D Rotating Wireframe Polyhedron & Starfield Canvas */
function init3DBackground() {
  const canvas = document.getElementById('bg-3d-canvas');
  if (!canvas) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let mouseX = 0;
  let mouseY = 0;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resize();
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / Math.max(width, 1) - 0.5) * 0.6;
    mouseY = (e.clientY / Math.max(height, 1) - 0.5) * 0.6;
  }, { passive: true });

  // Generate 3D Fibonacci sphere nodes for clean geometric constellation
  const nodeCount = 34;
  const nodes = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < nodeCount; i++) {
    const y = 1 - (i / (nodeCount - 1)) * 2;
    const radius = Math.sqrt(1 - y * y);
    const theta = goldenAngle * i;
    nodes.push({
      x: Math.cos(theta) * radius,
      y,
      z: Math.sin(theta) * radius,
    });
  }

  // Ambient floating navy particles
  const dust = Array.from({ length: 42 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.8 + Math.random() * 1.6,
    speed: 0.00012 + Math.random() * 0.00022,
    alpha: 0.15 + Math.random() * 0.35,
  }));

  let angleY = 0.2;
  let angleX = 0.3;

  const render = () => {
    ctx.clearRect(0, 0, width, height);

    // Floating background particles
    for (const p of dust) {
      if (!prefersReduced) {
        p.y -= p.speed;
        if (p.y < -0.02) p.y = 1.02;
      }
      ctx.beginPath();
      ctx.arc(p.x * width, p.y * height, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(125, 211, 252, ${p.alpha})`;
      ctx.fill();
    }

    // 3D geometric sphere placed behind hero/right side
    if (!prefersReduced) {
      angleY += 0.0028;
      angleX += (0.25 + mouseY * 0.35 - angleX) * 0.03;
    }

    const cx = width > 900 ? width * 0.78 : width * 0.5;
    const cy = Math.min(height * 0.38, 340);
    const scale = Math.min(width, height) * (width > 768 ? 0.24 : 0.3);

    const cosY = Math.cos(angleY + mouseX * 0.5);
    const sinY = Math.sin(angleY + mouseX * 0.5);
    const cosX = Math.cos(angleX);
    const sinX = Math.sin(angleX);

    const projected = nodes.map((n) => {
      const x1 = n.x * cosY - n.z * sinY;
      const z1 = n.x * sinY + n.z * cosY;
      const y2 = n.y * cosX - z1 * sinX;
      const z2 = n.y * sinX + z1 * cosX;
      const depth = 2.6 / (2.6 - z2);
      return {
        sx: cx + x1 * scale * depth,
        sy: cy + y2 * scale * depth,
        z: z2,
      };
    });

    // Connect nearby 3D vertices
    ctx.lineWidth = 0.9;
    for (let i = 0; i < projected.length; i++) {
      for (let j = i + 1; j < projected.length; j++) {
        const dx = projected[i].sx - projected[j].sx;
        const dy = projected[i].sy - projected[j].sy;
        const dist = Math.hypot(dx, dy);
        if (dist < scale * 0.95) {
          const opacity = (1 - dist / (scale * 0.95)) * 0.22;
          ctx.strokeStyle = `rgba(56, 189, 248, ${opacity.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(projected[i].sx, projected[i].sy);
          ctx.lineTo(projected[j].sx, projected[j].sy);
          ctx.stroke();
        }
      }
    }

    // Draw vertices
    for (const pt of projected) {
      const alpha = Math.max(0.15, Math.min(0.85, (pt.z + 1.2) * 0.35));
      ctx.beginPath();
      ctx.arc(pt.sx, pt.sy, pt.z > 0 ? 2.2 : 1.4, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(147, 197, 253, ${alpha.toFixed(2)})`;
      ctx.fill();
    }

    if (!prefersReduced) {
      requestAnimationFrame(render);
    }
  };

  render();
}

/* Interactive 3D Perspective Tilt + Specular Glow on Cards */
function init3DTiltCards() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.matchMedia('(pointer: coarse)').matches) return;

  const cards = document.querySelectorAll('[data-tilt]');
  cards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const rx = ((y / rect.height) - 0.5) * -6.5;
      const ry = ((x / rect.width) - 0.5) * 6.5;

      card.style.setProperty('--mx', `${x}px`);
      card.style.setProperty('--my', `${y}px`);
      card.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-3px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

function initNavigation() {
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  if (mobileBtn && mobileMenu) {
    mobileBtn.addEventListener('click', () => {
      const isHidden = mobileMenu.classList.toggle('hidden');
      mobileBtn.setAttribute('aria-expanded', String(!isHidden));
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
        mobileBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  const updateActiveLink = () => {
    const scrollPos = window.scrollY + 150;
    let activeId = '';

    sections.forEach((sec) => {
      if (scrollPos >= sec.offsetTop && scrollPos < sec.offsetTop + sec.offsetHeight) {
        activeId = sec.id;
      }
    });

    navLinks.forEach((link) => {
      const target = link.getAttribute('href')?.replace('#', '');
      if (target && target === activeId) {
        link.classList.add('text-sky-300', 'bg-blue-500/20');
        link.classList.remove('text-slate-300');
      } else {
        link.classList.remove('text-sky-300', 'bg-blue-500/20');
        link.classList.add('text-slate-300');
      }
    });
  };

  window.addEventListener('scroll', updateActiveLink, { passive: true });
  updateActiveLink();
}

function initProjectFilters() {
  const filterBtns = document.querySelectorAll('.proj-filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');

      filterBtns.forEach((b) => {
        b.classList.remove('bg-sky-500/25', 'text-sky-300', 'border-sky-400/50');
        b.classList.add('bg-blue-950/60', 'text-slate-300', 'border-blue-400/20');
      });

      btn.classList.add('bg-sky-500/25', 'text-sky-300', 'border-sky-400/50');
      btn.classList.remove('bg-blue-950/60', 'text-slate-300', 'border-blue-400/20');

      projectCards.forEach((card) => {
        const categories = (card.getAttribute('data-categories') || '').split(' ');
        const match = filter === 'all' || categories.includes(filter);
        card.classList.toggle('hidden', !match);
      });
    });
  });
}

function initCopyActions() {
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const value = btn.getAttribute('data-copy');
      if (!value) return;

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value)
          .then(() => showToast(`Copied: ${value}`))
          .catch(() => fallbackCopy(value));
      } else {
        fallbackCopy(value);
      }
    });
  });
}

function fallbackCopy(text) {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  try {
    document.execCommand('copy');
    showToast(`Copied: ${text}`);
  } catch {
    showToast('Could not copy automatically.');
  }
  textarea.remove();
}

function initMailComposer() {
  const form = document.getElementById('contact-form');
  const nameInput = document.getElementById('contact-name');
  const emailInput = document.getElementById('contact-email');
  const messageInput = document.getElementById('contact-message');
  const feedbackEl = document.getElementById('form-feedback');

  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = nameInput.value.trim();
    const senderEmail = emailInput.value.trim();
    const message = messageInput.value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    let valid = true;
    valid = toggleFieldError(nameInput, name.length >= 2) && valid;
    valid = toggleFieldError(emailInput, emailRegex.test(senderEmail)) && valid;
    valid = toggleFieldError(messageInput, message.length >= 8) && valid;

    if (!valid) {
      showToast('Please enter your name, valid email, and message.');
      return;
    }

    const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
    const body = encodeURIComponent(`Hi Ananya,\n\n${message}\n\nBest,\n${name} (${senderEmail})`);
    window.location.href = `mailto:ananyatabassum50@gmail.com?subject=${subject}&body=${body}`;

    if (feedbackEl) {
      feedbackEl.innerHTML = `
        <div class="p-3 rounded-xl bg-blue-950/80 border border-sky-400/35 text-sky-200 text-xs flex items-center justify-between gap-2">
          <span>Opening email client for <strong>ananyatabassum50@gmail.com</strong>.</span>
          <button type="button" id="copy-draft-btn" class="px-2.5 py-1 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 text-sky-200 font-medium shrink-0">Copy Text</button>
        </div>
      `;
      feedbackEl.classList.remove('hidden');

      const copyDraftBtn = document.getElementById('copy-draft-btn');
      if (copyDraftBtn) {
        copyDraftBtn.addEventListener('click', () => {
          const plainDraft = `To: ananyatabassum50@gmail.com\nSubject: Portfolio Inquiry from ${name}\n\n${message}\n\nFrom: ${name} (${senderEmail})`;
          if (navigator.clipboard) {
            navigator.clipboard.writeText(plainDraft).then(() => showToast('Message copied!'));
          } else {
            fallbackCopy(plainDraft);
          }
        });
      }
    }

    showToast('Email draft ready!');
  });
}

function toggleFieldError(input, isValid) {
  if (isValid) {
    input.classList.remove('border-red-500/80', 'focus:ring-red-500');
    input.classList.add('border-blue-400/20', 'focus:ring-sky-400');
  } else {
    input.classList.add('border-red-500/80', 'focus:ring-red-500');
    input.classList.remove('border-blue-400/20', 'focus:ring-sky-400');
  }
  return isValid;
}

function showToast(message) {
  let container = document.getElementById('toast-box');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-box';
    container.className = 'fixed bottom-20 right-6 z-50 flex flex-col gap-2 pointer-events-none';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = 'pointer-events-auto bg-[#09183a]/95 text-slate-100 backdrop-blur-md px-4 py-2.5 rounded-xl shadow-2xl text-xs font-medium flex items-center gap-2 border border-sky-400/30 transition-all duration-300 translate-y-3 opacity-0';
  toast.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-sky-400"></span><span></span>`;
  toast.querySelector('span:last-child').textContent = message;

  container.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.remove('translate-y-3', 'opacity-0');
  });

  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-2');
    setTimeout(() => toast.remove(), 300);
  }, 2800);
}

function initScrollToTop() {
  const btn = document.getElementById('scroll-to-top');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    const show = window.scrollY > 420;
    btn.classList.toggle('opacity-0', !show);
    btn.classList.toggle('pointer-events-none', !show);
    btn.classList.toggle('opacity-100', show);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

function initRevealAnimations() {
  const items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  items.forEach((el) => observer.observe(el));
}
