(() => {
  'use strict';
  const config = window.SSA_CONFIG;
  const money = value => '₹' + Number(value).toLocaleString('en-IN');
  const checkout = parseCheckout(config.checkoutUrl);
  const notice = document.querySelector('#notice');
  const pixelEnabled = /^\d{5,30}$/.test(config.metaPixelId);

  function parseCheckout(value) {
    try {
      const url = new URL(value);
      return url.protocol === 'https:' && !url.username && !url.password && url.hostname.match(/(^|\.)superprofile\.bio$/) ? url : null;
    } catch { return null; }
  }

  function showNotice(title, message) {
    document.querySelector('#notice-title').textContent = title;
    document.querySelector('#notice-text').textContent = message;
    notice.showModal();
  }

  function track(event, data = {}) {
    if (pixelEnabled && typeof window.fbq === 'function') window.fbq('track', event, data);
  }

  if (pixelEnabled) {
    if (!window.fbq) {
      const queue = function (...args) {
        if (queue.callMethod) queue.callMethod(...args);
        else queue.queue.push(args);
      };
      queue.queue = [];
      queue.push = queue;
      queue.loaded = true;
      queue.version = '2.0';
      window.fbq = window._fbq = queue;
      const script = document.createElement('script');
      script.async = true;
      script.src = 'https://connect.facebook.net/en_US/fbevents.js';
      document.head.append(script);
    }
    window.fbq('init', config.metaPixelId);
    track('PageView');
    track('ViewContent', { content_name: config.productName, currency: 'INR', value: config.price });
  }

  document.querySelectorAll('[data-price]').forEach(el => {
    el.textContent = money(config.price) + (el.dataset.suffix || '');
  });
  if (Number(config.originalPrice) > config.price) {
    document.querySelectorAll('[data-original]').forEach(el => { el.hidden = false; el.textContent = money(config.originalPrice); });
    document.querySelector('[data-original-wrap]').hidden = false;
    const badge = document.querySelector('[data-discount]');
    badge.hidden = false;
    badge.textContent = Math.round(100 * (1 - config.price / config.originalPrice)) + '% OFF';
  }
  document.querySelector('#poster').src = config.posterUrl;
  document.querySelector('.footer-grid p').textContent = config.brand + ' — digital resources for gaming content creators.';
  document.querySelector('.offer h3').textContent = config.productName;
  document.querySelectorAll('[data-buy]').forEach(button => {
    button.addEventListener('click', () => {
      if (!checkout) return showNotice('Checkout Coming Soon', 'The SuperProfile checkout for this bundle is being prepared.');
      track('InitiateCheckout', { currency: 'INR', value: config.price });
      location.assign(checkout.href);
    });
  });
  if (checkout) {
    document.querySelectorAll('.checkout-note').forEach(el => { el.textContent = 'Digital Product | Instant Download After Payment'; });
    document.querySelectorAll('.payment-chips').forEach(row => {
      config.paymentMethods.forEach(method => { const chip = document.createElement('span'); chip.textContent = method; row.append(chip); });
    });
  }
  function mediaSource(value) {
    if (!value) return null;
    try {
      const url = new URL(value, document.baseURI);
      if (url.protocol !== 'https:' && url.origin !== location.origin) return null;
      if (url.hostname === 'drive.google.com') {
        const match = url.pathname.match(/^\/file\/d\/([\w-]+)\/(?:view|preview)\/?$/);
        if (!match) return null;
        const base = 'https://drive.google.com/file/d/' + match[1];
        return { embed: true, url: base + '/preview', fallback: base + '/view' };
      }
      if (url.hostname === 'youtu.be'  || /^(www\.|m\.)?youtube\.com$/.test(url.hostname) || url.hostname === 'www.youtube-nocookie.com') {
        const id = url.hostname === 'youtu.be' ? url.pathname.slice(1) : url.searchParams.get('v') || url.pathname.match(/^\/(?:shorts|embed)\/([\w-]+)/)?.[1];
        return /^[\w-]{11}$/.test(id || '') ? { embed: true, url: 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1' } : null;
      }
      return /\.mp4$/i.test(url.pathname) ? { embed: false, url: url.href } : null;
    } catch { return null; }
  }
  const grid = document.querySelector('#video-grid');
  config.videoPreviews.forEach(item => {
    const card = document.createElement('article');
    card.className = 'video-card';
    const source = mediaSource(item.url);
    const slot = document.createElement('div');
    slot.className = 'reel-slot';
    slot.append(card);
    grid.append(slot);
    if (!source || source.embed) return;
    const player = document.createElement('video');
    player.title = item.title;
    // Defer video and thumbnail requests until a preview enters the viewport.
    const loadPreview = () => {
      if (!player.hasAttribute('src')) player.src = source.url;
      if (item.thumbnail && !player.hasAttribute('poster')) player.poster = item.thumbnail;
    };
    player.muted = true;
    player.defaultMuted = true;
    player.loop = true;
    player.playsInline = true;
    player.preload = 'none';
    player.setAttribute('muted', '');
    const sound = document.createElement('button');
    sound.className = 'sound-toggle';
    sound.type = 'button';
    sound.textContent = '🔇';
    sound.setAttribute('aria-label', 'Turn sound on for ' + item.title);
    sound.addEventListener('click', () => {
      loadPreview();
      player.muted = !player.muted;
      sound.textContent = player.muted ? '🔇' : '🔊';
      sound.setAttribute('aria-label', (player.muted ? 'Turn sound on for ' : 'Mute ') + item.title);
      if (player.paused) player.play().catch(() => {});
    });
    const label = document.createElement('span');
    label.className = 'video-title';
    label.textContent = item.title;
    card.append(player, sound, label);
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            loadPreview();
            player.play().catch(() => {});
          } else {
            player.pause();
          }
        });
      }, { threshold: 0.25 });
      observer.observe(card);
    } else {
      player.controls = true;
      card.addEventListener('pointerdown', loadPreview, { once: true });
      card.addEventListener('focusin', loadPreview, { once: true });
    }
  });
  document.querySelectorAll('[data-policy]').forEach(button => button.addEventListener('click', () => {
    const terms = button.dataset.policy === 'terms';
    showNotice(terms ? 'Terms & Conditions' : 'Privacy', terms
      ? 'Review the final delivery, usage and refund terms on the SuperProfile checkout before purchase.'
      : 'Checkout and payment details are handled by SuperProfile. This page supports optional Meta advertising measurement.');
  }));
  if (config.supportEmail) {
    const link = document.querySelector('#support-link');
    link.href = 'mailto:' + config.supportEmail; link.hidden = false;
  }
})();
