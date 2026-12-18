/* ==========================================================================
   NutriBase · animações
   GSAP 3 + ScrollTrigger + SplitText + DrawSVG (licença gratuita da GSAP).
   Tudo usa gsap.from(): sem JavaScript, o conteúdo aparece normalmente.
   Com "reduzir movimento" ligado no sistema, nada se mexe.
   ========================================================================== */
(function () {
    'use strict';

    var root = document.documentElement;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!window.gsap || reduce) {
        root.classList.remove('js-anim');
        return;
    }
    window.__nbAnim = true;

    gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin);
    gsap.defaults({ ease: 'power3.out', duration: 0.8 });
    gsap.config({ nullTargetWarn: false });

    var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
    var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
    var finePointer = window.matchMedia('(pointer: fine)').matches;

    /* ---------- Números: conta de 0 até o valor, no formato brasileiro ---------- */
    function countUp(el, opts) {
        opts = opts || {};
        // o número é o primeiro nó de texto do elemento (ex.: "26,59" antes de <small>kg/m²</small>)
        var node = Array.prototype.find.call(el.childNodes, function (n) {
            return n.nodeType === 3 && /\d/.test(n.nodeValue);
        });
        if (!node) return null;
        var raw = node.nodeValue;
        var m = raw.match(/-?\d+(?:[.,]\d+)?/);
        if (!m) return null;
        var txt = m[0];
        var decimals = (txt.split(/[.,]/)[1] || '').length;
        var target = parseFloat(txt.replace(',', '.'));
        var before = raw.slice(0, m.index), after = raw.slice(m.index + txt.length);
        var fmt = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: false });
        var obj = { v: 0 };
        node.nodeValue = before + fmt.format(0) + after;
        return gsap.to(obj, {
            v: target,
            duration: opts.duration || 1.6,
            delay: opts.delay || 0,
            ease: 'power2.out',
            scrollTrigger: opts.trigger ? { trigger: opts.trigger, start: 'top 85%', once: true } : undefined,
            onUpdate: function () { node.nodeValue = before + fmt.format(obj.v) + after; },
            onComplete: function () { node.nodeValue = raw; }
        });
    }

    /* ---------- Título dividido em linhas/palavras que sobem de dentro de uma máscara ---------- */
    function splitReveal(el, opts) {
        opts = opts || {};
        var split = SplitText.create(el, { type: 'lines,words', mask: 'lines', linesClass: 'line', autoSplit: true,
            onSplit: function (self) {
                return gsap.from(self.words, {
                    yPercent: 110,
                    rotate: 4,
                    duration: opts.duration || 0.9,
                    stagger: opts.stagger || 0.05,
                    delay: opts.delay || 0,
                    ease: 'power4.out',
                    scrollTrigger: opts.scroll ? { trigger: el, start: 'top 85%', once: true } : undefined
                });
            }
        });
        gsap.set(el, { visibility: 'visible' });
        return split;
    }

    // espera as fontes para dividir os títulos nas quebras de linha certas (no máximo 1,5 s)
    function whenFonts(fn) {
        var done = false;
        var go = function () { if (!done) { done = true; fn(); } };
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
        setTimeout(go, 1500);
        if (!document.fonts) go();
    }

    /* ---------- Comum a todas as páginas ---------- */
    // barra do topo entra deslizando
    gsap.from('.topbar', { yPercent: -100, duration: 0.7, ease: 'power3.out' });

    // barra de progresso da rolagem + sombra do topo
    gsap.to('.scroll-progress span', {
        scaleX: 1, ease: 'none',
        scrollTrigger: { start: 0, end: 'max', scrub: 0.3 }
    });
    ScrollTrigger.create({
        start: 8, end: 'max',
        onToggle: function (self) { $('.topbar').classList.toggle('is-scrolled', self.isActive); }
    });

    // mensagens (toasts) sobem do canto com um quique
    gsap.fromTo('.flash', { y: 24, autoAlpha: 0, scale: 0.96 }, { y: 0, autoAlpha: 1, scale: 1, stagger: 0.08, duration: 0.7, delay: 0.3, ease: 'back.out(1.8)', clearProps: 'transform,opacity,visibility' });

    // cabeçalhos de página (painel, pacientes, avaliações, relatório)
    $$('.page-head, .report-head').forEach(function (head) {
        var h1 = $('h1', head);
        var rest = $$(':scope > * > *:not(h1), :scope > .btn, :scope > a, :scope > button', head);
        if (h1) splitReveal(h1, { delay: 0.15 });
        gsap.set($$(':scope > *', head), { visibility: 'visible' });
        gsap.from(rest, { y: 16, autoAlpha: 0, stagger: 0.07, delay: 0.3 });
    });
    gsap.from('.back-link', { x: -12, autoAlpha: 0, duration: 0.6, delay: 0.1 });

    // ondulação ao clicar em qualquer botão
    document.addEventListener('pointerdown', function (e) {
        var btn = e.target.closest('.btn');
        if (!btn) return;
        var r = btn.getBoundingClientRect();
        var s = document.createElement('span');
        s.className = 'ripple';
        s.style.left = (e.clientX - r.left) + 'px';
        s.style.top = (e.clientY - r.top) + 'px';
        btn.appendChild(s);
        setTimeout(function () { s.remove(); }, 650);
    });

    // luz que segue o ponteiro dentro dos cartões
    if (finePointer) {
        document.addEventListener('pointermove', function (e) {
            var card = e.target.closest('.steps li, .metric, .quick-link, .ref');
            if (!card) return;
            var r = card.getBoundingClientRect();
            card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
            card.style.setProperty('--my', (e.clientY - r.top) + 'px');
        });

        // botões grandes "magnéticos"
        $$('.btn-lg').forEach(function (btn) {
            var xTo = gsap.quickTo(btn, 'x', { duration: 0.4, ease: 'power3.out' });
            var yTo = gsap.quickTo(btn, 'y', { duration: 0.4, ease: 'power3.out' });
            btn.addEventListener('pointermove', function (e) {
                var r = btn.getBoundingClientRect();
                xTo((e.clientX - r.left - r.width / 2) * 0.25);
                yTo((e.clientY - r.top - r.height / 2) * 0.35);
            });
            btn.addEventListener('pointerleave', function () { xTo(0); yTo(0); });
        });
    }

    /* ---------- Página inicial ---------- */
    var hero = $('.hero');
    if (hero) whenFonts(function () {
        var intro = gsap.timeline({ delay: 0.1 });
        var heroText = $('.hero .enter');
        gsap.set($$(':scope > *', heroText), { visibility: 'visible' });
        gsap.set('.hero-visual', { visibility: 'visible' });

        intro.from('.hero .eyebrow', { y: 14, autoAlpha: 0, duration: 0.6 });
        var heroSplit = SplitText.create('.hero h1', { type: 'lines,words', mask: 'lines', linesClass: 'line' });
        intro.from(heroSplit.words, { yPercent: 115, rotate: 5, duration: 1, stagger: 0.06, ease: 'power4.out' }, 0.1);
        intro.from('.hero h1 em', { color: getComputedStyle(root).getPropertyValue('--ink').trim(), duration: 1.2, ease: 'power2.inOut' }, 0.9)
            .from('.hero .lead', { y: 20, autoAlpha: 0 }, 0.55)
            .from('.hero-actions .btn', { y: 20, autoAlpha: 0, stagger: 0.1, ease: 'back.out(1.6)' }, 0.7)
            .from('.hero-fact', { y: 20, autoAlpha: 0 }, 0.85);
        $$('.hero-fact strong').forEach(function (el, i) {
            var t = countUp(el, { duration: 1.4 });
            if (t) intro.add(t, 0.95 + i * 0.1);
        });

        // prévia do app: entra em perspectiva, depois os números contam e o gráfico se desenha
        intro.from('.hero-visual .app-frame', { y: 80, rotateX: 18, rotateY: -12, scale: 0.92, autoAlpha: 0, duration: 1.4, ease: 'expo.out' }, 0.35)
            .from('.app-patient', { x: -16, autoAlpha: 0, duration: 0.6 }, 0.9)
            .from('.app-metric', { y: 24, autoAlpha: 0, stagger: 0.1, duration: 0.7, ease: 'back.out(1.6)' }, 1.0);
        $$('.app-metric strong').forEach(function (el, i) {
            var t = countUp(el, { duration: 1.5 });
            if (t) intro.add(t, 1.05 + i * 0.1);
        });
        intro.from('.app-metric .tag', { scale: 0, transformOrigin: '0 50%', stagger: 0.12, duration: 0.5, ease: 'back.out(2.4)' }, 1.9)
            .from('.app-chart', { y: 20, autoAlpha: 0, duration: 0.6 }, 1.25)
            .from('.app-chart .line', { drawSVG: 0, duration: 1.6, ease: 'power2.inOut' }, 1.5)
            .from('.app-chart .area', { opacity: 0, duration: 1 }, 2.2)
            .from('.app-chart .dot, .app-chart .pulse', { scale: 0, transformOrigin: 'center', duration: 0.5, ease: 'back.out(3)' }, 2.9)
            .from('.float-icon', { scale: 0, rotate: -40, autoAlpha: 0, stagger: 0.12, duration: 0.8, ease: 'back.out(2)' }, 1.6)
            .from('.float-chip', { y: 30, scale: 0.8, autoAlpha: 0, stagger: 0.18, duration: 0.8, ease: 'back.out(1.8)' }, 2.2);

        // peças flutuando sem parar (ida e volta)
        $$('.float-chip, .float-icon').forEach(function (el, i) {
            gsap.to(el, {
                y: i % 2 ? 12 : -12, rotate: i % 2 ? 3 : -3,
                duration: 2.6 + i * 0.4, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 3 + i * 0.2
            });
        });

        // a prévia acompanha o ponteiro em 3D
        if (finePointer) {
            var frame = $('.hero-visual .app-frame');
            var rx = gsap.quickTo(frame, 'rotateX', { duration: 0.8, ease: 'power3.out' });
            var ry = gsap.quickTo(frame, 'rotateY', { duration: 0.8, ease: 'power3.out' });
            var bits = $$('.float-chip, .float-icon').map(function (el, i) {
                return { x: gsap.quickTo(el, 'x', { duration: 1, ease: 'power3.out' }), k: (i % 3 + 1) * 8 };
            });
            hero.addEventListener('pointermove', function (e) {
                var nx = e.clientX / window.innerWidth - 0.5;
                var ny = e.clientY / window.innerHeight - 0.5;
                rx(-ny * 8); ry(nx * 10);
                bits.forEach(function (b) { b.x(nx * b.k * 2); });
            });
            hero.addEventListener('pointerleave', function () { rx(0); ry(0); bits.forEach(function (b) { b.x(0); }); });
        }

        // a prévia afunda um pouco ao rolar
        gsap.to('.hero-visual', {
            yPercent: 12, scale: 0.96, ease: 'none',
            scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }
        });

        // faixa rolante infinita; acelera conforme a velocidade da rolagem e pausa com o ponteiro em cima
        var track = $('.marquee-track');
        if (track) {
            var loop = gsap.to(track, { xPercent: -50, duration: 28, ease: 'none', repeat: -1 });
            ScrollTrigger.create({
                trigger: '.marquee', start: 'top bottom', end: 'bottom top',
                onUpdate: function (self) {
                    var v = Math.min(Math.abs(self.getVelocity()) / 300, 4);
                    gsap.to(loop, { timeScale: (self.direction < 0 ? -1 : 1) * (1 + v), duration: 0.2, overwrite: true });
                    gsap.to(loop, { timeScale: self.direction < 0 ? -1 : 1, duration: 1.2, delay: 0.25 });
                }
            });
            $('.marquee').addEventListener('pointerenter', function () { gsap.to(loop, { timeScale: 0, duration: 0.6 }); });
            $('.marquee').addEventListener('pointerleave', function () { gsap.to(loop, { timeScale: 1, duration: 0.6 }); });
        }

        // títulos das seções
        $$('.band-head').forEach(function (head) {
            gsap.from($('.eyebrow', head), { y: 12, autoAlpha: 0, scrollTrigger: { trigger: head, start: 'top 85%', once: true } });
            splitReveal($('h2', head), { scroll: true, delay: 0.1 });
            var p = $('p', head);
            if (p) gsap.from(p, { y: 20, autoAlpha: 0, delay: 0.35, scrollTrigger: { trigger: head, start: 'top 85%', once: true } });
        });

        // lista de cálculos: a linha de cima se estende e cada índice "embaralha" até a sigla certa
        var calc = $('.calc-list');
        if (calc) {
            var calcTl = gsap.timeline({ scrollTrigger: { trigger: calc, start: 'top 80%', once: true } });
            calcTl.fromTo(calc, { '--line': 0 }, { '--line': 1, duration: 1 })
                .from($$('li', calc), { y: 40, autoAlpha: 0, stagger: 0.12, duration: 0.8 }, 0.1);
            $$('.abbr', calc).forEach(function (el, i) {
                var final = el.textContent;
                var chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ/';
                var o = { p: 0 };
                calcTl.to(o, {
                    p: 1, duration: 0.9, ease: 'none',
                    onUpdate: function () {
                        var n = Math.floor(o.p * final.length);
                        el.textContent = final.slice(0, n) + final.slice(n).replace(/./g, function () {
                            return chars[Math.floor(Math.random() * chars.length)];
                        });
                    },
                    onComplete: function () { el.textContent = final; }
                }, 0.2 + i * 0.12);
            });
        }

        // passos: a linha se desenha junto com a rolagem e os cartões entram em sequência
        var steps = $('.steps');
        if (steps) {
            gsap.to('.steps-line span', {
                scaleX: 1, ease: 'none',
                scrollTrigger: { trigger: steps, start: 'top 85%', end: 'bottom 55%', scrub: 0.6 }
            });
            gsap.from($$('li', steps), {
                y: 60, autoAlpha: 0, rotateX: -12, transformOrigin: '50% 0%', stagger: 0.15, duration: 0.9,
                scrollTrigger: { trigger: steps, start: 'top 80%', once: true }
            });
        }

        // equipe: a foto se revela de baixo para cima e desliza mais devagar que a página
        var team = $('.team');
        if (team) {
            gsap.from('.team-photo', {
                clipPath: 'inset(100% 0% 0% 0% round 16px)', duration: 1.4, ease: 'expo.inOut',
                scrollTrigger: { trigger: team, start: 'top 75%', once: true }
            });
            gsap.fromTo('.team-photo img', { scale: 1.25, yPercent: -6 }, {
                scale: 1.05, yPercent: 6, ease: 'none',
                scrollTrigger: { trigger: team, start: 'top bottom', end: 'bottom top', scrub: true }
            });
            gsap.from('.team .eyebrow', { y: 12, autoAlpha: 0, scrollTrigger: { trigger: team, start: 'top 80%', once: true } });
            splitReveal($('.team h2'), { scroll: true });
            gsap.from('.person, .team .muted', {
                x: -30, autoAlpha: 0, stagger: 0.15, delay: 0.3,
                scrollTrigger: { trigger: team, start: 'top 75%', once: true }
            });
        }

        // fechamento: o bloco cresce ao entrar na tela
        gsap.from('.close', {
            scale: 0.9, y: 60, autoAlpha: 0, borderRadius: 48, duration: 1.1, ease: 'expo.out',
            scrollTrigger: { trigger: '.close', start: 'top 90%', once: true }
        });
        gsap.from('.close h2, .close p, .close .btn', {
            y: 24, autoAlpha: 0, stagger: 0.1, delay: 0.3,
            scrollTrigger: { trigger: '.close', start: 'top 90%', once: true }
        });
        ScrollTrigger.refresh();
    });

    /* ---------- Login e cadastro ---------- */
    var auth = $('.auth');
    if (auth) whenFonts(function () {
        gsap.set($$('.auth-form-inner > *, .auth-aside > *'), { visibility: 'visible' });
        var at = gsap.timeline({ delay: 0.15 });
        at.from('.auth-aside', { clipPath: 'inset(0% 0% 0% 100%)', duration: 1.2, ease: 'expo.inOut' }, 0)
            .from('.auth-form-inner > h1', { y: 30, autoAlpha: 0 }, 0.2)
            .from('.auth-form-inner > .lead', { y: 20, autoAlpha: 0 }, 0.3)
            .from('.auth-form .field, .auth-form button', { y: 24, autoAlpha: 0, stagger: 0.08 }, 0.4)
            .from('.auth-form .switch', { autoAlpha: 0 }, 0.8);
        var quote = SplitText.create('.auth-aside blockquote', { type: 'lines,words', mask: 'lines' });
        at.from(quote.words, { yPercent: 110, stagger: 0.04, duration: 0.9, ease: 'power4.out' }, 0.8)
            .from('.auth-aside li', { x: 30, autoAlpha: 0, stagger: 0.1 }, 1.2)
            .from('.auth-aside li i', { scale: 0, rotate: -90, stagger: 0.1, ease: 'back.out(3)' }, 1.35);
    });

    /* ---------- Painel ---------- */
    var dash = $('.dash-grid');
    if (dash) {
        gsap.from($$(':scope > *', dash), { y: 40, autoAlpha: 0, scale: 0.96, stagger: 0.12, duration: 0.9, delay: 0.35, ease: 'back.out(1.4)' });
        $$('.stat .value', dash).forEach(function (el) { countUp(el, { delay: 0.6, duration: 1.4 }); });
        gsap.from('.quick-link .ico', { scale: 0, rotate: -45, stagger: 0.12, delay: 0.7, ease: 'back.out(2.5)' });
    }

    /* ---------- Tabelas (pacientes e histórico) ---------- */
    $$('.table-wrap').forEach(function (wrap) {
        var tl = gsap.timeline({ scrollTrigger: { trigger: wrap, start: 'top 90%', once: true }, delay: 0.3 });
        tl.from(wrap, { y: 30, autoAlpha: 0, duration: 0.7 })
            .from($$('tbody tr', wrap), { x: -24, autoAlpha: 0, stagger: 0.07, duration: 0.6 }, 0.2)
            .from($$('.avatar', wrap), { scale: 0, stagger: 0.07, ease: 'back.out(2.5)', duration: 0.5 }, 0.3)
            .from($$('.tag', wrap), { scale: 0, transformOrigin: '0 50%', stagger: 0.04, ease: 'back.out(2.2)', duration: 0.45 }, 0.5);
    });
    gsap.from('.empty', { y: 30, autoAlpha: 0, delay: 0.35 });
    gsap.from('.empty i', { scale: 0, rotate: -30, delay: 0.55, ease: 'back.out(2.5)' });

    /* ---------- Formulários ---------- */
    $$('.panel').forEach(function (panel) {
        gsap.from(panel, { y: 40, autoAlpha: 0, duration: 0.9, delay: 0.35 });
        gsap.from($$('.form-section, .form-grid > .field', panel).filter(function (el) {
            return !el.closest('.form-section') || el.classList.contains('form-section');
        }), { y: 20, autoAlpha: 0, stagger: 0.07, delay: 0.5 });
    });

    // cartões de referência
    var refs = $$('.ref');
    if (refs.length) {
        gsap.from(refs, { y: 50, autoAlpha: 0, stagger: 0.12, scrollTrigger: { trigger: '.ref-grid', start: 'top 88%', once: true } });
    }
    $$('.section-block > h2').forEach(function (h) {
        gsap.from(h, { x: -20, autoAlpha: 0, scrollTrigger: { trigger: h, start: 'top 90%', once: true } });
    });

    /* ---------- Relatório ---------- */
    var metrics = $('.metrics');
    if (metrics) {
        gsap.from($$('.metric', metrics), { y: 50, autoAlpha: 0, scale: 0.95, stagger: 0.1, delay: 0.35, ease: 'back.out(1.4)' });
        $$('.metric .value', metrics).forEach(function (el, i) { countUp(el, { delay: 0.5 + i * 0.1, duration: 1.6 }); });
        gsap.from($$('.metric .tag', metrics), { scale: 0, transformOrigin: '0 50%', stagger: 0.12, delay: 1.6, ease: 'back.out(2.2)' });
        // risco elevado pisca de leve, chamando atenção
        gsap.to($$('.metric .tag-danger', metrics), { scale: 1.06, duration: 0.7, repeat: 5, yoyo: true, ease: 'sine.inOut', delay: 2.3 });
    }
    var measures = $('.measures');
    if (measures) {
        gsap.from($$('div', measures), {
            autoAlpha: 0, y: 16, stagger: { each: 0.05, grid: 'auto', from: 'start' },
            scrollTrigger: { trigger: measures, start: 'top 90%', once: true }
        });
    }
    gsap.from('.note', { y: 30, autoAlpha: 0, scrollTrigger: { trigger: '.note', start: 'top 92%', once: true } });

    /* ---------- Rodapé ---------- */
    gsap.from('.footer-grid > *', {
        y: 30, autoAlpha: 0, stagger: 0.08,
        scrollTrigger: { trigger: '.footer', start: 'top 95%', once: true }
    });

    // tudo pronto: libera os elementos escondidos pelo <head>
    // (na página inicial e no login, só depois que a entrada estiver montada)
    if (hero || auth) whenFonts(function () { root.classList.remove('js-anim'); });
    else root.classList.remove('js-anim');
    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
