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
  let stopActive = null;
  config.videoPreviews.forEach(item => {
    const card = document.createElement('article');
    card.className = 'video-card';
    const preview = document.createElement('div');
    preview.className = 'preview-placeholder';
    const source = mediaSource(item.url);
    const play = document.createElement(source ? 'button' : 'span');
    play.className = 'play';
    play.textContent = '▶';
    const label = document.createElement('span');
    label.className = 'video-label';
    label.textContent = item.title;
    const status = document.createElement('small');
    status.textContent = source ? 'Play preview' : 'Preview Coming Soon';
    preview.append(play, label, status);
    if (item.thumbnail) {
      const image = document.createElement('img');
      image.src = item.thumbnail; image.alt = ''; image.loading = 'lazy'; card.append(image);
    }
    card.append(preview);
    const slot = document.createElement('div');
    slot.className = 'reel-slot';
    slot.append(card);
    if (source?.fallback) {
      const link = document.createElement('a');
      link.href = source.fallback;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'Watch on Google Drive ↗';
      link.setAttribute('aria-label', item.title + ' on Google Drive (opens in a new tab)');
      slot.append(link);
    }
    grid.append(slot);
    if (!source) { play.setAttribute('aria-hidden', 'true'); return; }
    play.setAttribute('aria-label', 'Play ' + item.title);
    play.addEventListener('click', () => {
      stopActive?.();
      const player = document.createElement(source.embed ? 'iframe' : 'video');
      player.title = item.title;
      if (source.embed) { player.allow = 'autoplay; fullscreen; picture-in-picture'; player.allowFullscreen = true; }
      else { player.controls = true; player.playsInline = true; }
      player.src = source.url;
      preview.hidden = true;
      card.append(player);
      stopActive = () => { player.remove(); preview.hidden = false; stopActive = null; };
      if (!source.embed) {
        player.addEventListener('error', () => { if (player.isConnected) { stopActive(); status.textContent = 'Video unavailable. Try again.'; } });
        player.play().catch(() => {});
      }
    });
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
