/* ============================================================
   ESQUADRIART — main.js
   Sem dependências externas. Tudo com JavaScript puro.
   Lê os dados de js/config.js (window.ESQ_CONFIG).
   ============================================================ */
(function () {
  'use strict';

  var CFG = window.ESQ_CONFIG || {};
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------------------------------------------------------
     1. CONTATO / LINKS A PARTIR DA CONFIGURAÇÃO
     --------------------------------------------------------- */
  function waUrl(msg) {
    var texto = msg || CFG.whatsappMensagem || 'Olá! Vim pelo site da Esquadriart e gostaria de um orçamento.';
    return 'https://wa.me/' + (CFG.whatsapp || '5548998412454') + '?text=' + encodeURIComponent(texto);
  }

  function applyConfig() {
    // Links de WhatsApp
    $$('[data-wa]').forEach(function (el) {
      var custom = el.getAttribute('data-wa-msg');
      el.setAttribute('href', waUrl(custom));
      el.setAttribute('target', '_blank');
      el.setAttribute('rel', 'noopener');
    });

    // Instagram
    $$('[data-instagram]').forEach(function (el) { el.href = CFG.instagram; });
    $$('a[href*="instagram.com"]').forEach(function (el) {
      if (CFG.instagram) el.href = CFG.instagram;
    });
    $$('[data-instagram-handle]').forEach(function (el) { el.textContent = CFG.instagramHandle; });

    // Telefone em texto e links tel:
    $$('[data-telefone]').forEach(function (el) { el.textContent = CFG.telefone; });
    $$('a[href^="tel:"]').forEach(function (el) {
      el.href = 'tel:+' + String(CFG.whatsapp || '').replace(/\D/g, '');
      if (/\(/.test(el.textContent)) el.textContent = CFG.telefone;
    });

    // Horário
    var hor = $('#horarioTexto');
    if (hor && CFG.horario) hor.textContent = CFG.horario;
    $$('[data-horario]').forEach(function (el) { el.textContent = CFG.horario; });

    // Experiência (texto editável em config.js)
    $$('[data-experiencia]').forEach(function (el) {
      el.textContent = CFG.anosExperiencia || 'Mais de 30 anos';
    });

    // Nota do Google + quantidade de avaliações
    var nota = Number(CFG.googleAvaliacao || 5).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    var qtd = parseInt(CFG.googleAvaliacaoQtd || 0, 10);
    var qtdTxt = qtd + (qtd === 1 ? ' avaliação' : ' avaliações');
    $$('[data-google-nota]').forEach(function (el) { el.textContent = nota; });
    $$('[data-google-qtd]').forEach(function (el) { el.textContent = qtdTxt; });
    $$('[data-google-text]').forEach(function (el) {
      el.textContent = nota + (qtd > 0 ? ' · ' + qtdTxt + ' no Google' : ' no Google');
    });

    // Ano do rodapé
    var ano = $('#ano');
    if (ano) ano.textContent = new Date().getFullYear();

    // Endereço
    $$('[data-endereco]').forEach(function (el) {
      el.textContent = (CFG.endereco || '') + ' · ' + (CFG.cidade || '');
    });
  }

  /* ---------------------------------------------------------
     2. HEADER + MENU MOBILE
     --------------------------------------------------------- */
  function header() {
    var h = $('#header');
    var burger = $('#burger');
    var nav = $('#nav');
    var ticking = false;

    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        h.classList.toggle('is-scrolled', window.scrollY > 24);
        ticking = false;
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (burger && nav) {
      burger.addEventListener('click', function () {
        var open = nav.classList.toggle('is-open');
        burger.setAttribute('aria-expanded', String(open));
        burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
      });
      nav.addEventListener('click', function (e) {
        if (e.target.closest('a')) {
          nav.classList.remove('is-open');
          burger.setAttribute('aria-expanded', 'false');
        }
      });
    }
  }

  /* ---------------------------------------------------------
     3. HERO: painéis de vidro + reflexo seguindo o mouse
     --------------------------------------------------------- */
  function hero() {
    // Reveal dos painéis após o carregamento
    window.addEventListener('load', function () {
      setTimeout(function () { document.body.classList.add('loaded'); }, reduce ? 0 : 260);
    });
    // Caso o load já tenha passado
    if (document.readyState === 'complete') {
      setTimeout(function () { document.body.classList.add('loaded'); }, reduce ? 0 : 260);
    }

    var heroEl = $('.hero');
    var reflect = $('#heroReflect');
    if (!heroEl || !reflect || reduce) return;

    function setLight(x, y) {
      reflect.style.setProperty('--mx', x + '%');
      reflect.style.setProperty('--my', y + '%');
    }

    heroEl.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var r = heroEl.getBoundingClientRect();
      setLight(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100);
    });

    // Giroscópio no celular
    window.addEventListener('deviceorientation', function (e) {
      if (e.gamma == null) return;
      var x = 50 + Math.max(-45, Math.min(45, e.gamma));
      var y = 30 + Math.max(-30, Math.min(30, (e.beta || 0) - 45) * 0.6);
      setLight(x, y);
    }, { passive: true });

    // Fallback: scroll move a luz na vertical
    window.addEventListener('scroll', function () {
      var r = heroEl.getBoundingClientRect();
      if (r.bottom < 0) return;
      var p = Math.max(0, Math.min(1, -r.top / r.height));
      if (window.matchMedia('(hover: none)').matches) setLight(62, 25 + p * 55);
    }, { passive: true });
  }

  /* ---------------------------------------------------------
     4. CURSOR LUPA DE VIDRO
     --------------------------------------------------------- */
  function cursorLens() {
    if (reduce || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var lens = document.createElement('div');
    lens.className = 'cursor-lens';
    lens.setAttribute('aria-hidden', 'true');
    document.body.appendChild(lens);

    var x = -100, y = -100, cx = -100, cy = -100, raf = null;

    function loop() {
      cx += (x - cx) * 0.22;
      cy += (y - cy) * 0.22;
      lens.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)';
      raf = requestAnimationFrame(loop);
    }

    document.addEventListener('pointermove', function (e) {
      x = e.clientX; y = e.clientY;
      lens.classList.add('is-visible');
      if (!raf) loop();
    }, { passive: true });

    document.addEventListener('pointerover', function (e) {
      var t = e.target;
      lens.classList.toggle('is-hover', !!(t.closest && t.closest('a, button, img, .tilt, input, select, textarea, summary')));
    });

    document.addEventListener('pointerleave', function () { lens.classList.remove('is-visible'); });
  }

  /* ---------------------------------------------------------
     5. MICROINTERAÇÕES: tilt 3D, brilho, botões magnéticos
     --------------------------------------------------------- */
  function micro() {
    if (reduce) return;

    // Tilt + glow
    $$('.tilt').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'touch') return;
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;
        card.style.setProperty('--tx', (px * 100) + '%');
        card.style.setProperty('--ty', (py * 100) + '%');
        card.style.transform = 'perspective(800px) rotateX(' + ((0.5 - py) * 6).toFixed(2) + 'deg) rotateY(' + ((px - 0.5) * 6).toFixed(2) + 'deg) translateY(-2px)';
      });
      card.addEventListener('pointerleave', function () { card.style.transform = ''; });
    });

    // Botões magnéticos
    $$('.btn').forEach(function (btn) {
      btn.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'touch') return;
        var r = btn.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) * 0.18;
        var dy = (e.clientY - (r.top + r.height / 2)) * 0.28;
        btn.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + (dy - 2).toFixed(1) + 'px)';
      });
      btn.addEventListener('pointerleave', function () { btn.style.transform = ''; });
    });
  }

  /* ---------------------------------------------------------
     6. REVEAL NO SCROLL
     --------------------------------------------------------- */
  function reveal() {
    var els = $$('.reveal');
    if (reduce || !('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------------------------------------------------------
     7. CONTADORES ANIMADOS
     --------------------------------------------------------- */
  function counters() {
    var nums = $$('.counter');
    if (!nums.length) return;

    function fmt(v, dec) {
      return v.toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
    }
    function animate(el) {
      var target = parseFloat(el.getAttribute('data-count')) || 0;
      var dec = parseInt(el.getAttribute('data-decimals') || '0', 10);
      var prefix = el.getAttribute('data-prefix') || '';
      var suffix = el.getAttribute('data-suffix') || '';
      if (reduce) { el.textContent = prefix + fmt(target, dec) + suffix; return; }
      var start = null, dur = 1500;
      function tick(ts) {
        if (!start) start = ts;
        var p = Math.min(1, (ts - start) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = prefix + fmt(target * eased, dec) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
    if (!('IntersectionObserver' in window)) { nums.forEach(animate); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { animate(en.target); io.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    nums.forEach(function (n) { io.observe(n); });
  }

  /* ---------------------------------------------------------
     8. LUZ DIA / NOITE
     --------------------------------------------------------- */
  function diaNoite() {
    var box = $('#diaNoite');
    var btn = $('#diaNoiteBtn');
    if (!box || !btn) return;
    btn.addEventListener('click', function () {
      var night = box.classList.toggle('is-night');
      btn.setAttribute('aria-pressed', String(night));
    });
  }

  /* ---------------------------------------------------------
     9. GALERIA: filtro + lightbox com zoom
     --------------------------------------------------------- */
  function galeria() {
    var items = $$('.gal-item');
    var filtros = $$('.filtro');
    var lb = $('#lightbox');
    var lbImg = $('#lbImg');
    var current = [];
    var index = 0;
    var lastFocus = null;

    filtros.forEach(function (f) {
      f.addEventListener('click', function () {
        filtros.forEach(function (o) { o.classList.remove('is-active'); o.setAttribute('aria-selected', 'false'); });
        f.classList.add('is-active');
        f.setAttribute('aria-selected', 'true');
        var cat = f.getAttribute('data-filter');
        items.forEach(function (it) {
          var cats = (it.getAttribute('data-cat') || '').split(/\s+/);
          var show = cat === 'all' || cats.indexOf(cat) !== -1;
          it.classList.toggle('is-hidden', !show);
        });
      });
    });

    function visibleList() {
      return items.filter(function (it) { return !it.classList.contains('is-hidden'); })
        .map(function (it) { return $('img', it); });
    }
    // Usa a versão grande (data-full) e pré-carrega vizinhas para não piscar
    function fullSrc(img) { return img.getAttribute('data-full') || img.src; }
    function preload(i) {
      if (!current.length) return;
      var img = new Image();
      img.src = fullSrc(current[(i + current.length) % current.length]);
    }
    function open(i) {
      current = visibleList();
      index = i;
      lastFocus = document.activeElement;
      lbImg.src = fullSrc(current[index]);
      lbImg.alt = current[index].alt;
      preload(index + 1); preload(index - 1);
      lb.hidden = false;
      requestAnimationFrame(function () { lb.classList.add('is-open'); });
      document.body.classList.add('is-locked');
      $('#lbClose').focus();
    }
    function close() {
      lb.classList.remove('is-open');
      document.body.classList.remove('is-locked');
      setTimeout(function () { lb.hidden = true; }, 320);
      if (lastFocus) lastFocus.focus();
    }
    function move(d) {
      if (!current.length) return;
      index = (index + d + current.length) % current.length;
      lbImg.style.opacity = '0';
      setTimeout(function () {
        lbImg.src = fullSrc(current[index]);
        lbImg.alt = current[index].alt;
        preload(index + 1); preload(index - 1);
        lbImg.style.opacity = '1';
      }, 140);
    }

    items.forEach(function (it, i) {
      var btn = $('.gal-open', it);
      if (!btn) return;
      btn.addEventListener('click', function () {
        var list = visibleList();
        open(list.indexOf($('img', it)));
      });
    });

    $('#lbClose').addEventListener('click', close);
    $('#lbPrev').addEventListener('click', function () { move(-1); });
    $('#lbNext').addEventListener('click', function () { move(1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') move(-1);
      if (e.key === 'ArrowRight') move(1);
    });
  }

  /* ---------------------------------------------------------
     10. ANTES / DEPOIS
     --------------------------------------------------------- */
  function antesDepois() {
    var wrap = $('#baWrap');
    var after = $('#baAfter');
    var handle = $('#baHandle');
    if (!wrap || !after || !handle) return;
    var dragging = false;

    function setPos(p) {
      p = Math.max(0, Math.min(100, p));
      after.style.clipPath = 'inset(0 0 0 ' + p + '%)';
      handle.style.left = p + '%';
      handle.setAttribute('aria-valuenow', Math.round(p));
      handle.setAttribute('aria-valuetext', Math.round(p) + '%');
    }
    function fromEvent(e) {
      var r = wrap.getBoundingClientRect();
      var clientX = e.touches ? e.touches[0].clientX : e.clientX;
      setPos(((clientX - r.left) / r.width) * 100);
    }

    wrap.addEventListener('pointerdown', function (e) {
      dragging = true;
      wrap.setPointerCapture && wrap.setPointerCapture(e.pointerId);
      fromEvent(e);
    });
    wrap.addEventListener('pointermove', function (e) { if (dragging) fromEvent(e); });
    window.addEventListener('pointerup', function () { dragging = false; });
    window.addEventListener('pointercancel', function () { dragging = false; });

    handle.addEventListener('keydown', function (e) {
      var v = parseFloat(handle.getAttribute('aria-valuenow')) || 50;
      if (e.key === 'ArrowLeft') { setPos(v - 4); e.preventDefault(); }
      if (e.key === 'ArrowRight') { setPos(v + 4); e.preventDefault(); }
      if (e.key === 'Home') { setPos(0); e.preventDefault(); }
      if (e.key === 'End') { setPos(100); e.preventDefault(); }
    });

    setPos(50);
  }

  /* ---------------------------------------------------------
     11. CONFIGURADOR DE ESQUADRIA (SVG em tempo real)
     --------------------------------------------------------- */
  var TIPOS = {
    'janela-correr':  'Janela de correr',
    'maxim-ar':       'Maxim-ar',
    'porta-giro':     'Porta de giro',
    'porta-pivotante':'Porta pivotante',
    'porta-correr':   'Porta de correr',
    'fachada':        'Fachada de vidro',
    'guarda-corpo':   'Guarda-corpo',
    'box':            'Box de banheiro',
    'fechamento':     'Fechamento de sacada'
  };
  var CORES = { preto: 'Preto', branco: 'Branco', bronze: 'Bronze', fosco: 'Fosco / Anodizado' };
  var COR_HEX = { preto: '#14161a', branco: '#eef1f5', bronze: '#6b4a2e', fosco: '#9aa1a8' };
  var VIDROS = { incolor: 'Incolor', fume: 'Fumê', verde: 'Verde', reflecta: 'Reflecta', laminado: 'Laminado' };
  var VIDRO_COR = {
    incolor:  { base: 'rgba(196,226,252,.30)', hi: 'rgba(255,255,255,.45)' },
    fume:     { base: 'rgba(30,32,38,.62)',    hi: 'rgba(255,255,255,.18)' },
    verde:    { base: 'rgba(110,190,150,.32)', hi: 'rgba(255,255,255,.35)' },
    reflecta: { base: 'rgba(120,155,205,.66)', hi: 'rgba(255,255,255,.55)' },
    laminado: { base: 'rgba(214,232,246,.42)', hi: 'rgba(255,255,255,.5)' }
  };

  function configurador() {
    var form = $('#configForm');
    var draw = $('#cfgDraw');
    var resumo = $('#cfgResumo');
    if (!form || !draw) return;

    function val(name) {
      var el = form.querySelector('input[name="' + name + '"]:checked');
      return el ? el.value : '';
    }
    function num(id, def) {
      var el = $(id);
      var v = parseFloat(el && el.value);
      return isNaN(v) ? def : Math.max(40, Math.min(1200, v));
    }

    function glassFill(kind, idSuffix) {
      var c = VIDRO_COR[kind] || VIDRO_COR.incolor;
      return 'fill="' + c.base + '"';
    }

    function frame(x, y, w, h, cor, thick) {
      thick = thick || 8;
      return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="none" stroke="' + cor + '" stroke-width="' + thick + '" rx="1.5"/>';
    }
    function glass(x, y, w, h, kind, extra) {
      var c = VIDRO_COR[kind] || VIDRO_COR.incolor;
      return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c.base + '" ' + (extra || '') + '>' +
        '<animate attributeName="fill-opacity" values="0.9;1;0.9" dur="6s" repeatCount="indefinite"/>' +
        '</rect>' +
        '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="url(#shine)" opacity=".35"/>';
    }
    function handle(x, y, cor) {
      return '<rect x="' + (x - 1.5) + '" y="' + y + '" width="3" height="18" rx="1.5" fill="' + cor + '"/>';
    }

    function build(tipo, cor, vidro, L, A) {
      // Proporção dentro de uma área útil
      var maxW = 210, maxH = 220;
      var ratio = L / A;
      var w, h;
      if (ratio >= 1) { w = maxW; h = Math.min(maxH, maxW / ratio); }
      else { h = maxH; w = Math.min(maxW, maxH * ratio); }
      w = Math.max(70, w); h = Math.max(70, h);
      var x = (320 - w) / 2;
      var y = (320 - h) / 2;
      var t = 8;
      var s = '';

      // Fundo de ambiente (parede clara) para as cores ficarem legíveis
      s += '<rect x="0" y="0" width="320" height="320" fill="url(#wallGrad)"/>';
      s += '<rect x="0" y="286" width="320" height="34" fill="#aebccf" opacity=".55"/>';
      s += '<rect x="' + (x - 14) + '" y="' + (y - 8) + '" width="' + (w + 28) + '" height="' + (h + 34) + '" fill="#0B1F4B" opacity=".13" rx="3"/>';

      if (tipo === 'janela-correr' || tipo === 'porta-correr' || tipo === 'fechamento') {
        var panes = tipo === 'fechamento' ? 3 : 2;
        s += frame(x, y, w, h, cor, t);
        var innerW = w - t, each = innerW / panes;
        for (var i = 0; i < panes; i++) {
          var gx = x + t / 2 + each * i + (i === 0 ? 0 : 0);
          s += glass(gx + 2, y + t / 2 + 2, each - 4, h - t - 4, vidro);
          s += '<rect x="' + (gx + 2) + '" y="' + (y + t / 2 + 2) + '" width="' + (each - 4) + '" height="' + (h - t - 4) + '" fill="none" stroke="' + cor + '" stroke-width="3"/>';
        }
        // sobreposição central
        s += '<rect x="' + (x + w / 2 - 6) + '" y="' + (y + t / 2) + '" width="5" height="' + (h - t) + '" fill="' + cor + '" opacity=".9"/>';
        s += handle(x + w / 2 - 16, y + h / 2 - 9, cor);
        if (tipo === 'porta-correr' || tipo === 'fechamento') s += '<rect x="' + (x + 4) + '" y="' + (y + h - 6) + '" width="' + (w - 8) + '" height="3" fill="' + cor + '"/>';
      } else if (tipo === 'maxim-ar') {
        s += frame(x, y, w, h, cor, t);
        s += glass(x + t / 2 + 2, y + t / 2 + 2, w - t - 4, h - t - 4, vidro);
        s += '<line x1="' + (x + t / 2) + '" y1="' + (y + h * 0.38) + '" x2="' + (x + w - t / 2) + '" y2="' + (y + h * 0.38) + '" stroke="' + cor + '" stroke-width="3"/>';
        s += '<path d="M' + (x + w / 2 - 20) + ' ' + (y + h * 0.62) + ' h40" stroke="' + cor + '" stroke-width="3" stroke-linecap="round"/>';
        s += handle(x + w / 2 - 1.5, y + h * 0.55, cor);
      } else if (tipo === 'porta-giro' || tipo === 'porta-pivotante' || tipo === 'box') {
        var pivot = tipo === 'porta-pivotante';
        var inset = pivot ? 0 : t;
        s += frame(x, y, w, h, cor, t);
        var dx = pivot ? x + t / 2 + 6 : x + t / 2 + 2;
        var dw = w - t - (pivot ? 14 : 4);
        s += glass(dx, y + t / 2 + 2, dw, h - t - 4, vidro);
        s += '<rect x="' + dx + '" y="' + (y + t / 2 + 2) + '" width="' + dw + '" height="' + (h - t - 4) + '" fill="none" stroke="' + cor + '" stroke-width="3"/>';
        s += handle(dx + dw - 14, y + h / 2 - 9, cor);
        if (pivot) s += '<rect x="' + (x + w / 2 - 3) + '" y="' + (y - 6) + '" width="6" height="' + (h + 12) + '" fill="' + cor + '" opacity=".85"/>';
        if (tipo === 'box') {
          s += '<rect x="' + (x + w / 2) + '" y="' + (y + t / 2) + '" width="3" height="' + (h - t) + '" fill="' + cor + '"/>';
          s += '<rect x="' + (x + 10) + '" y="' + (y + h - 7) + '" width="' + (w - 20) + '" height="3" fill="' + cor + '" opacity=".7"/>';
        }
      } else if (tipo === 'fachada') {
        s += frame(x, y, w, h, cor, t);
        var cols = 2, rows = 3;
        var cw = (w - t) / cols, ch = (h - t) / rows;
        for (var r = 0; r < rows; r++) {
          for (var c2 = 0; c2 < cols; c2++) {
            var gx2 = x + t / 2 + cw * c2, gy2 = y + t / 2 + ch * r;
            s += glass(gx2 + 2, gy2 + 2, cw - 4, ch - 4, vidro);
            s += '<rect x="' + (gx2 + 2) + '" y="' + (gy2 + 2) + '" width="' + (cw - 4) + '" height="' + (ch - 4) + '" fill="none" stroke="' + cor + '" stroke-width="2.5"/>';
          }
        }
        s += '<line x1="' + (x + w / 2) + '" y1="' + y + '" x2="' + (x + w / 2) + '" y2="' + (y + h) + '" stroke="' + cor + '" stroke-width="5"/>';
        s += '<line x1="' + x + '" y1="' + (y + h / 3) + '" x2="' + (x + w) + '" y2="' + (y + h / 3) + '" stroke="' + cor + '" stroke-width="4"/>';
        s += '<line x1="' + x + '" y1="' + (y + 2 * h / 3) + '" x2="' + (x + w) + '" y2="' + (y + 2 * h / 3) + '" stroke="' + cor + '" stroke-width="4"/>';
      } else if (tipo === 'guarda-corpo') {
        var baseY = y + h;
        var gtop = y + 30;
        s += frame(x, gtop, w, baseY - gtop, cor, 5);
        s += glass(x + 4, gtop + 6, w - 8, baseY - gtop - 14, vidro);
        s += '<rect x="' + (x - 8) + '" y="' + (gtop - 8) + '" width="' + (w + 16) + '" height="7" rx="3" fill="' + cor + '"/>';
        var posts = 3;
        for (var p2 = 0; p2 <= posts; p2++) {
          var px = x + (w / posts) * p2;
          s += '<rect x="' + (px - 2.5) + '" y="' + gtop + '" width="5" height="' + (baseY - gtop) + '" fill="' + cor + '"/>';
        }
        s += '<rect x="' + (x - 10) + '" y="' + (baseY - 3) + '" width="' + (w + 20) + '" height="6" fill="' + cor + '"/>';
      }
      return s;
    }

    function update() {
      var tipo = val('tipo'), cor = val('cor'), vidro = val('vidro');
      var L = num('#cfgLargura', 150), A = num('#cfgAltura', 150);
      draw.innerHTML = build(tipo, COR_HEX[cor], vidro, L, A);

      // Resumo
      var medidas = L + ' × ' + A + ' cm';
      if (resumo) {
        resumo.innerHTML = [TIPOS[tipo], CORES[cor], VIDROS[vidro], medidas].map(function (t) {
          return '<li>' + t + '</li>';
        }).join('');
      }

      // Dica de medida
      var hint = $('#cfgHint');
      if (hint) {
        hint.textContent = L >= 400
          ? 'Para medidas grandes recomendamos vidro temperado e vistoria no local.'
          : 'Medidas aproximadas. A medida final é tirada no local.';
      }

      // Guarda no form para o envio
      form.dataset.resumo = 'Tipo: ' + TIPOS[tipo] + '\nPerfil: ' + CORES[cor] + '\nVidro: ' + VIDROS[vidro] + '\nMedidas aproximadas: ' + medidas;
    }

    form.addEventListener('change', update);
    form.addEventListener('input', update);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = (CFG.whatsappMensagem || 'Olá! Vim pelo site da Esquadriart e gostaria de um orçamento.') +
        '\n\nConfiguração:\n' + (form.dataset.resumo || '');
      window.open(waUrl(msg), '_blank', 'noopener');
    });

    update();
  }

  /* ---------------------------------------------------------
     12. STORYTELLING (montagem da esquadria no scroll)
     --------------------------------------------------------- */
  function storytelling() {
    var steps = $$('.story-step');
    var parts = {
      1: ['stPerfil'],
      2: ['stVidro', 'stDiv'],
      3: ['stFerragem'],
      4: ['stAcab']
    };
    var label = $('#storyLabel');
    var labels = { 1: 'Perfil', 2: 'Vidro', 3: 'Ferragem', 4: 'Acabamento' };

    function activate(n) {
      steps.forEach(function (s) { s.classList.toggle('is-active', +s.getAttribute('data-step') === n); });
      Object.keys(parts).forEach(function (k) {
        parts[k].forEach(function (id) {
          var el = document.getElementById(id);
          if (el) el.classList.toggle('is-on', +k <= n);
        });
      });
      if (label) label.textContent = labels[n] || 'Perfil';
    }

    if (reduce || !('IntersectionObserver' in window)) {
      $$('.st-part').forEach(function (p) { p.classList.add('is-on'); });
      steps.forEach(function (s) { s.classList.add('is-active'); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) activate(+en.target.getAttribute('data-step'));
      });
    }, { rootMargin: (window.innerWidth < 900 ? '-52% 0px -30% 0px' : '-42% 0px -42% 0px'), threshold: 0 });

    steps.forEach(function (s) { io.observe(s); });
    activate(1);
  }

  /* ---------------------------------------------------------
     13. CARROSSEL DE DEPOIMENTOS
     --------------------------------------------------------- */
  function carrossel() {
    var box = $('#carrossel');
    var track = $('#carrosselTrack');
    var dots = $('#carrosselDots');
    if (!box || !track || !dots) return;
    var slides = $$('.depoimento', track);
    var i = 0, timer = null;

    slides.forEach(function (_, k) {
      var b = document.createElement('button');
      b.setAttribute('aria-label', 'Depoimento ' + (k + 1));
      b.addEventListener('click', function () { go(k); });
      dots.appendChild(b);
    });

    function go(n) {
      i = (n + slides.length) % slides.length;
      track.style.transform = 'translateX(-' + i * 100 + '%)';
      $$('button', dots).forEach(function (d, k) { d.classList.toggle('is-active', k === i); });
    }
    function auto() {
      if (reduce) return;
      timer = setInterval(function () { go(i + 1); }, 6000);
    }

    box.addEventListener('pointerenter', function () { clearInterval(timer); });
    box.addEventListener('pointerleave', auto);

    // Swipe no celular
    var sx = 0;
    box.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1));
    }, { passive: true });

    go(0);
    auto();
  }

  /* ---------------------------------------------------------
     14. FAQ: manter apenas um aberto
     --------------------------------------------------------- */
  function faq() {
    var accs = $$('.acc');
    accs.forEach(function (d) {
      d.addEventListener('toggle', function () {
        if (!d.open) return;
        accs.forEach(function (o) { if (o !== d) o.open = false; });
      });
    });
  }

  /* ---------------------------------------------------------
     15. FORMULÁRIO -> WHATSAPP
     --------------------------------------------------------- */
  function formContato() {
    var form = $('#contatoForm');
    var note = $('#formNote');
    if (!form) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nome = $('#fNome').value.trim();
      var tel = $('#fTel').value.trim();
      var servico = $('#fServico').value;
      var msg = $('#fMsg').value.trim();

      if (nome.length < 2) { note.textContent = 'Informe seu nome.'; $('#fNome').focus(); return; }
      if (tel.replace(/\D/g, '').length < 8) { note.textContent = 'Informe um WhatsApp válido.'; $('#fTel').focus(); return; }

      var texto = 'Olá! Vim pelo site da Esquadriart e gostaria de um orçamento.\n\n' +
        'Nome: ' + nome + '\n' +
        'WhatsApp: ' + tel + '\n' +
        'Serviço: ' + servico +
        (msg ? '\nMensagem: ' + msg : '');

      note.textContent = 'Abrindo o WhatsApp...';
      window.open(waUrl(texto), '_blank', 'noopener');
      setTimeout(function () { note.textContent = 'Se o WhatsApp não abriu, chame no (48) 99841-2454.'; }, 2500);
    });
  }

  /* ---------------------------------------------------------
     BOOT
     --------------------------------------------------------- */
  applyConfig();
  header();
  hero();
  cursorLens();
  micro();
  reveal();
  counters();
  diaNoite();
  galeria();
  antesDepois();
  configurador();
  storytelling();
  carrossel();
  faq();
  formContato();
})();
