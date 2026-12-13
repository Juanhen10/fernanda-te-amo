(function () {
  var cfg = window.FERNANDA || {};
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function $(id) { return document.getElementById(id); }
  function setText(id, value) {
    var el = $(id);
    if (el) { el.textContent = value || ''; }
  }

  var toName = cfg.to || 'Fernanda';
  document.title = toName + ', te amo';
  setText('hero-eyebrow', cfg.heroEyebrow);
  setText('hero-line', cfg.heroLine);
  setText('hero-name', toName);
  setText('signature', cfg.signature);
  setText('footer-text', 'Feito com amor para ' + toName + '.');
  setText('surprise-title', cfg.secret && cfg.secret.title);
  setText('surprise-message', cfg.secret && cfg.secret.message);

  var since = new Date(cfg.since);
  if (!isNaN(since.getTime())) {
    try {
      setText('since-label', 'Desde ' + new Intl.DateTimeFormat('pt-BR', {
        day: 'numeric', month: 'long', year: 'numeric'
      }).format(since));
    } catch (error) {
      setText('since-label', '');
    }
  }

  function buildReasons() {
    var box = $('reasons');
    if (!box) { return; }
    (cfg.reasons || []).forEach(function (item, index) {
      var card = document.createElement('article');
      card.className = 'reason reveal';

      var num = document.createElement('span');
      num.className = 'reason-num';
      num.textContent = ('0' + (index + 1)).slice(-2);

      var title = document.createElement('h3');
      title.textContent = item.title || '';

      var text = document.createElement('p');
      text.textContent = item.text || '';

      card.appendChild(num);
      card.appendChild(title);
      card.appendChild(text);
      box.appendChild(card);
    });
  }

  function buildTimeline() {
    var box = $('timeline');
    if (!box) { return; }
    (cfg.timeline || []).forEach(function (item) {
      var wrap = document.createElement('article');
      wrap.className = 'tl-item reveal';

      var dot = document.createElement('span');
      dot.className = 'tl-dot';
      dot.setAttribute('aria-hidden', 'true');

      var card = document.createElement('div');
      card.className = 'tl-card';

      var media = document.createElement('div');
      media.className = 'tl-media';
      if (item.image) {
        var img = document.createElement('img');
        img.src = item.image;
        img.alt = item.title ? ('Foto: ' + item.title) : 'Nossa memória';
        img.loading = 'lazy';
        media.appendChild(img);
      } else {
        media.classList.add('is-placeholder');
        media.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';
      }

      var body = document.createElement('div');
      body.className = 'tl-body';

      var date = document.createElement('p');
      date.className = 'tl-date';
      date.textContent = item.date || '';

      var title = document.createElement('h3');
      title.className = 'tl-title';
      title.textContent = item.title || '';

      var text = document.createElement('p');
      text.className = 'tl-text';
      text.textContent = item.text || '';

      body.appendChild(date);
      body.appendChild(title);
      body.appendChild(text);
      card.appendChild(media);
      card.appendChild(body);
      wrap.appendChild(dot);
      wrap.appendChild(card);
      box.appendChild(wrap);
    });
  }

  buildReasons();
  buildTimeline();

  var letterEl = $('letter-text');
  var signatureEl = $('signature');
  var letterText = (cfg.letter || '').replace(/\r\n/g, '\n');
  function revealSignature() {
    if (signatureEl) { signatureEl.classList.add('is-visible'); }
  }
  function showFullLetter() {
    if (!letterEl) { return; }
    letterEl.textContent = letterText;
    letterEl.classList.remove('is-typing');
    revealSignature();
  }
  function typeLetter() {
    if (!letterEl) { return; }
    if (reduced) { showFullLetter(); return; }
    letterEl.textContent = '';
    letterEl.classList.add('is-typing');
    var i = 0;
    var total = letterText.length;
    function step() {
      if (i >= total) {
        letterEl.classList.remove('is-typing');
        revealSignature();
        return;
      }
      var ch = letterText.charAt(i);
      letterEl.textContent += ch;
      i++;
      var delay = 16;
      if (ch === '\n') { delay = 340; }
      else if (ch === '.' || ch === '!' || ch === '?') { delay = 240; }
      else if (ch === ',') { delay = 90; }
      window.setTimeout(step, delay);
    }
    step();
  }

  function updateCounter() {
    var diff = Math.max(0, Date.now() - since.getTime());
    var sec = Math.floor(diff / 1000);
    var days = Math.floor(sec / 86400); sec -= days * 86400;
    var hours = Math.floor(sec / 3600); sec -= hours * 3600;
    var minutes = Math.floor(sec / 60); sec -= minutes * 60;
    setText('c-days', String(days));
    setText('c-hours', ('0' + hours).slice(-2));
    setText('c-minutes', ('0' + minutes).slice(-2));
    setText('c-seconds', ('0' + sec).slice(-2));
  }
  if (!isNaN(since.getTime())) {
    updateCounter();
    window.setInterval(updateCounter, 1000);
  }

  var revealObserver = null;
  if ('IntersectionObserver' in window && !reduced) {
    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
  }
  function observeReveals() {
    var items = document.querySelectorAll('.reveal');
    Array.prototype.forEach.call(items, function (el) {
      if (reduced || !revealObserver) {
        el.classList.add('is-visible');
      } else {
        revealObserver.observe(el);
      }
    });
  }

  function createHearts() {
    if (reduced) { return; }
    var box = $('hearts');
    if (!box) { return; }
    var count = window.innerWidth < 640 ? 12 : 22;
    for (var i = 0; i < count; i++) {
      var heart = document.createElement('span');
      heart.className = 'heart';
      var size = 8 + Math.random() * 16;
      heart.style.setProperty('--s', size.toFixed(1) + 'px');
      heart.style.left = (Math.random() * 100).toFixed(2) + 'vw';
      heart.style.setProperty('--d', (10 + Math.random() * 12).toFixed(1) + 's');
      heart.style.setProperty('--delay', (-Math.random() * 22).toFixed(1) + 's');
      heart.style.setProperty('--o', (0.12 + Math.random() * 0.24).toFixed(2));
      box.appendChild(heart);
    }
  }
  createHearts();

  var music = { ctx: null, timer: null, master: null, playing: false, started: false, index: 0 };
  var audioEl = $('audio');
  var musicBtn = $('music-toggle');
  var melody = [261.63, 329.63, 392.00, 523.25, 440.00, 392.00, 329.63, 293.66];

  function setMusicUI(playing) {
    if (!musicBtn) { return; }
    musicBtn.classList.toggle('is-playing', playing);
    musicBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    musicBtn.setAttribute('aria-label', playing ? 'Pausar música' : 'Ligar música');
  }

  function startFileMusic() {
    if (!audioEl) { return; }
    audioEl.loop = true;
    audioEl.volume = 0.5;
    if (audioEl.getAttribute('src') !== cfg.music) { audioEl.src = cfg.music; }
    var promise = audioEl.play();
    if (promise && promise.catch) {
      promise.catch(function () {
        music.playing = false;
        setMusicUI(false);
      });
    }
  }

  function startSynthMusic() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) { return; }
    if (!music.ctx) { music.ctx = new AC(); }
    if (music.ctx.state === 'suspended') { music.ctx.resume(); }
    if (music.timer) { return; }
    var ctx = music.ctx;
    var master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    music.master = master;

    function note() {
      var t = ctx.currentTime;
      var freq = melody[music.index % melody.length];
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.1, t + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.8);
      osc.connect(gain);
      gain.connect(master);
      osc.start(t);
      osc.stop(t + 1.9);

      var osc2 = ctx.createOscillator();
      var gain2 = ctx.createGain();
      osc2.type = 'triangle';
      osc2.frequency.value = freq / 2;
      gain2.gain.setValueAtTime(0, t + 0.02);
      gain2.gain.linearRampToValueAtTime(0.04, t + 0.1);
      gain2.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
      osc2.connect(gain2);
      gain2.connect(master);
      osc2.start(t + 0.02);
      osc2.stop(t + 2.3);

      music.index++;
    }
    note();
    music.timer = window.setInterval(note, 700);
  }

  function startMusic() {
    if (music.started) { return; }
    music.started = true;
    if (cfg.music) { startFileMusic(); } else { startSynthMusic(); }
    music.playing = true;
    setMusicUI(true);
  }

  function stopMusic() {
    if (cfg.music && audioEl) { audioEl.pause(); }
    if (music.timer) {
      window.clearInterval(music.timer);
      music.timer = null;
    }
    if (music.master && music.ctx) {
      var master = music.master;
      try { master.gain.setTargetAtTime(0, music.ctx.currentTime, 0.15); } catch (error) {}
      window.setTimeout(function () {
        try { master.disconnect(); } catch (error) {}
      }, 400);
      music.master = null;
    }
    music.playing = false;
    setMusicUI(false);
  }

  function toggleMusic() {
    if (music.playing) {
      stopMusic();
      return;
    }
    music.started = true;
    if (cfg.music) { startFileMusic(); } else { startSynthMusic(); }
    music.playing = true;
    setMusicUI(true);
  }
  if (musicBtn) { musicBtn.addEventListener('click', toggleMusic); }

  var opened = false;
  function openLetter() {
    if (opened) { return; }
    opened = true;
    document.body.classList.add('opening');
    startMusic();
    window.setTimeout(function () {
      document.body.classList.add('is-open');
      var content = $('content');
      if (content) { content.setAttribute('aria-hidden', 'false'); }
      typeLetter();
      observeReveals();
      window.setTimeout(function () {
        var paper = document.querySelector('.paper');
        if (paper) { paper.focus({ preventScroll: true }); }
        var letter = $('letter');
        if (letter) {
          letter.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
        }
      }, 320);
    }, reduced ? 0 : 820);
  }
  var openBtn = $('open-letter');
  if (openBtn) { openBtn.addEventListener('click', openLetter); }

  var overlay = $('surprise');
  var lastFocus = null;

  function openSurprise() {
    if (!overlay) { return; }
    setText('surprise-title', cfg.secret && cfg.secret.title);
    setText('surprise-message', cfg.secret && cfg.secret.message);
    lastFocus = document.activeElement;
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
    document.body.classList.add('surprise-open');
    startConfetti();
    var closeBtn = $('surprise-close');
    if (closeBtn) { closeBtn.focus({ preventScroll: true }); }
  }

  function closeSurprise() {
    if (!overlay) { return; }
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
    document.body.classList.remove('surprise-open');
    stopConfetti();
    if (lastFocus && lastFocus.focus) { lastFocus.focus({ preventScroll: true }); }
  }

  var surpriseBtn = $('surprise-btn');
  if (surpriseBtn) { surpriseBtn.addEventListener('click', openSurprise); }
  var surpriseClose = $('surprise-close');
  if (surpriseClose) { surpriseClose.addEventListener('click', closeSurprise); }
  if (overlay) {
    overlay.addEventListener('click', function (event) {
      if (event.target === overlay) { closeSurprise(); }
    });
  }
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && overlay && overlay.classList.contains('is-open')) {
      closeSurprise();
    }
  });

  var confetti = { canvas: null, ctx: null, raf: null, particles: [], start: 0 };

  function drawHeart(ctx, x, y, size, rot, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(size / 24, size / 24);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(12, 21);
    ctx.bezierCurveTo(12, 21, 2, 14.5, 2, 8.6);
    ctx.bezierCurveTo(2, 5.2, 4.6, 3, 7.6, 3);
    ctx.bezierCurveTo(9.8, 3, 11.3, 4.2, 12, 5.4);
    ctx.bezierCurveTo(12.7, 4.2, 14.2, 3, 16.4, 3);
    ctx.bezierCurveTo(19.4, 3, 22, 5.2, 22, 8.6);
    ctx.bezierCurveTo(22, 14.5, 12, 21, 12, 21);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function startConfetti() {
    var canvas = $('confetti');
    if (!canvas) { return; }
    confetti.canvas = canvas;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = canvas.clientWidth * dpr;
    canvas.height = canvas.clientHeight * dpr;
    confetti.ctx = canvas.getContext('2d');
    confetti.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (reduced) { return; }

    var w = canvas.clientWidth;
    var h = canvas.clientHeight;
    confetti.particles = [];
    for (var i = 0; i < 70; i++) {
      confetti.particles.push({
        x: Math.random() * w,
        y: -20 - Math.random() * h * 0.6,
        vy: 40 + Math.random() * 90,
        vx: -25 + Math.random() * 50,
        size: 8 + Math.random() * 14,
        rot: Math.random() * Math.PI,
        vr: -2 + Math.random() * 4,
        color: Math.random() < 0.5 ? '#c76b7c' : '#c9a05e',
        alpha: 0.5 + Math.random() * 0.5
      });
    }
    confetti.start = performance.now();
    var last = confetti.start;

    function frame(now) {
      var dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      var ctx = confetti.ctx;
      ctx.clearRect(0, 0, w, h);
      var alive = 0;
      confetti.particles.forEach(function (p) {
        p.x += p.vx * dt + Math.sin((now - confetti.start) / 600 + p.rot) * 12 * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        if (p.y < h + 40) {
          alive++;
          drawHeart(ctx, p.x, p.y, p.size, p.rot, p.color, p.alpha);
        }
      });
      if (alive > 0) {
        confetti.raf = window.requestAnimationFrame(frame);
      }
    }
    confetti.raf = window.requestAnimationFrame(frame);
  }

  function stopConfetti() {
    if (confetti.raf) {
      window.cancelAnimationFrame(confetti.raf);
      confetti.raf = null;
    }
    if (confetti.ctx && confetti.canvas) {
      confetti.ctx.clearRect(0, 0, confetti.canvas.clientWidth, confetti.canvas.clientHeight);
    }
  }

  window.addEventListener('resize', function () {
    if (overlay && overlay.classList.contains('is-open')) {
      stopConfetti();
      startConfetti();
    }
  });
})();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  });
}
