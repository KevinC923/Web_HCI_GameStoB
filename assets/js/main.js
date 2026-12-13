document.addEventListener('DOMContentLoaded', () => {

  const particleCanvas = document.getElementById('particleCanvas') || (() => {
    const canvas = document.createElement('canvas');
    canvas.id = 'particleCanvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);
    return canvas;
  })();

  if (particleCanvas && particleCanvas.getContext) {
    const ctx = particleCanvas.getContext('2d');
    const DPR = Math.min(window.devicePixelRatio || 1, 2);
    const particles = [];
    const pointer = { x: null, y: null, radius: 130 };

    const resize = () => {
      particleCanvas.width = Math.floor(window.innerWidth * DPR);
      particleCanvas.height = Math.floor(window.innerHeight * DPR);
      particleCanvas.style.width = window.innerWidth + 'px';
      particleCanvas.style.height = window.innerHeight + 'px';
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    };

    const rand = (min, max) => Math.random() * (max - min) + min;

    const createParticles = () => {
      particles.length = 0;
      const count = Math.min(90, Math.max(45, Math.floor((window.innerWidth * window.innerHeight) / 18000)));
      for (let i = 0; i < count; i++) {
        particles.push({
          x: rand(0, window.innerWidth),
          y: rand(0, window.innerHeight),
          vx: rand(-0.28, 0.28),
          vy: rand(-0.22, 0.22),
          r: rand(1.2, 2.8),
          hue: rand(190, 260),
        });
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < -20) p.x = window.innerWidth + 20;
        if (p.x > window.innerWidth + 20) p.x = -20;
        if (p.y < -20) p.y = window.innerHeight + 20;
        if (p.y > window.innerHeight + 20) p.y = -20;

        if (pointer.x !== null && pointer.y !== null) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < pointer.radius && dist > 0.01) {
            const force = (pointer.radius - dist) / pointer.radius;
            p.x += (dx / dist) * force * 1.2;
            p.y += (dy / dist) * force * 1.2;
          }
        }

        ctx.beginPath();
        ctx.fillStyle = `hsla(${p.hue}, 85%, 72%, 0.62)`;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i];
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 140) {
            const alpha = (140 - dist) / 140;
            ctx.beginPath();
            ctx.strokeStyle = `rgba(124, 58, 237, ${alpha * 0.18})`;
            ctx.lineWidth = 1;
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      requestAnimationFrame(draw);
    };

    window.addEventListener('resize', () => {
      resize();
      createParticles();
    });

    window.addEventListener('mousemove', (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    });

    window.addEventListener('mouseleave', () => {
      pointer.x = null;
      pointer.y = null;
    });

    window.addEventListener('touchmove', (e) => {
      const t = e.touches && e.touches[0];
      if (t) {
        pointer.x = t.clientX;
        pointer.y = t.clientY;
      }
    }, { passive: true });

    window.addEventListener('touchend', () => {
      pointer.x = null;
      pointer.y = null;
    });

    resize();
    createParticles();
    draw();
  }

  const navToggle = document.querySelector('.nav-toggle');
  const navMenu = document.querySelector('.nav-menu');

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        if (window.innerWidth <= 768) {
          navMenu.classList.remove('open');
          navToggle.setAttribute('aria-expanded', 'false');
        }
      });
    });
  }

  const goToCheckout = (source) => {
    const game = source.dataset.game || source.closest('[data-game-card]')?.dataset.game || 'Selected Game';
    const price = source.dataset.price || source.closest('[data-game-card]')?.dataset.price || '0.00';
    const image = source.dataset.image || source.closest('[data-game-card]')?.dataset.image || 'assets/images/logo.png';

    const params = new URLSearchParams({
      game,
      price,
      image
    });

    window.location.href = `payment.html?${params.toString()}`;
  };

  document.addEventListener('click', (event) => {
    const button = event.target.closest('.buy-btn');
    if (!button) return;

    const source = button.closest('[data-game-card]') || button;
    goToCheckout(source);
  });

  const paymentSummary = document.getElementById('selectedGameName');
  if (paymentSummary) {
    const params = new URLSearchParams(window.location.search);
    const game = params.get('game');
    const price = params.get('price');
    const image = params.get('image');

    if (!game || !price) {
      alert('Please select a game first from the catalog.');
      window.location.href = 'catalog.html';
      return;
    }

    paymentSummary.textContent = game;
    document.getElementById('selectedGamePrice').textContent = price;

    const imageEl = document.getElementById('selectedGameImage');
    if (imageEl && image) {
      imageEl.src = image;
      imageEl.alt = game + ' cover image';
    }
  }

  const form = document.querySelector('[data-payment-form]');
  if (form) {
    const errors = {
      fullName: document.getElementById('fullNameError'),
      email: document.getElementById('emailError'),
      cardNumber: document.getElementById('cardNumberError'),
      expiry: document.getElementById('expiryError'),
      cvv: document.getElementById('cvvError'),
      terms: document.getElementById('termsError')
    };

    const getValue = (id) => document.getElementById(id).value.trim();
    const setError = (key, msg) => { if (errors[key]) errors[key].textContent = msg; };
    const clearErrors = () => Object.keys(errors).forEach(k => setError(k, ''));

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      clearErrors();

      let valid = true;

      const fullName = getValue('fullName');
      const email = getValue('email');
      const cardNumber = getValue('cardNumber').replaceAll(' ', '');
      const expiry = getValue('expiry');
      const cvv = getValue('cvv');
      const terms = document.getElementById('terms').checked;

      if (fullName.length < 3) {
        setError('fullName', 'Please enter your full name.');
        valid = false;
      }

      if (!email.includes('@') || !email.includes('.')) {
        setError('email', 'Please enter a valid email address.');
        valid = false;
      }

      if (cardNumber.length !== 16 || !Number.isFinite(Number(cardNumber))) {
        setError('cardNumber', 'Card number must be 16 digits.');
        valid = false;
      }

      if (!expiry) {
        setError('expiry', 'Please choose an expiration month.');
        valid = false;
      } else {
        const current = new Date();
        const selected = new Date(expiry + '-01T00:00:00');
        const lastDay = new Date(selected.getFullYear(), selected.getMonth() + 1, 0);
        if (lastDay < current) {
          setError('expiry', 'Card expiration date must be in the future.');
          valid = false;
        }
      }

      if (cvv.length !== 3 || !Number.isFinite(Number(cvv))) {
        setError('cvv', 'CVV must be exactly 3 digits.');
        valid = false;
      }

      if (!terms) {
        setError('terms', 'You must accept the payment terms.');
        valid = false;
      }

      if (valid) {
        const submitBtn = form.querySelector('button[type="submit"]');
        if (submitBtn) submitBtn.textContent = 'Payment Submitted';
        const params = new URLSearchParams(window.location.search);
        const game = params.get('game') || 'Game';
        const price = params.get('price') || '0.00';
        window.location.href = `success.html?game=${encodeURIComponent(game)}&price=${encodeURIComponent(price)}`;
      }
    });
  }

  const filter = document.getElementById('catalogSearch');
  const cards = document.querySelectorAll('[data-game-card]');
  const genreButtons = document.querySelectorAll('.genre-btn');
  let activeGenre = 'All';

  const applyCatalogFilters = () => {
    const term = filter ? filter.value.toLowerCase().trim() : '';
    cards.forEach(card => {
      const text = card.textContent.toLowerCase();
      const genres = (card.dataset.genres || '').toLowerCase();
      const matchesSearch = !term || text.includes(term) || genres.includes(term);
      const matchesGenre = activeGenre === 'All' || genres.includes(activeGenre.toLowerCase());
      card.style.display = (matchesSearch && matchesGenre) ? '' : 'none';
    });
  };

  if (filter && cards.length) {
    filter.addEventListener('input', applyCatalogFilters);
  }

  if (genreButtons.length && cards.length) {
    genreButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        genreButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeGenre = btn.dataset.genre || 'All';
        applyCatalogFilters();
      });
    });
  }
});
