/* ==========================================================================
   NutriBase · frutas animadas
   Ilustrações em SVG (no traço do logo) + GSAP: frutas flutuando que dá para
   arrastar e arremessar, explosão de frutas nos cliques, frutas caindo no
   bloco final, bolhas de frutas no login e uma laranja rolando nos passos.
   Com "reduzir movimento", as frutas aparecem paradas e nada explode.
   ========================================================================== */
(function () {
    'use strict';

    var INK = '#1f3038';
    var S = 'stroke="' + INK + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';

    /* ---------- Desenhos (viewBox 0 0 64 64) ---------- */
    var FRUTAS = {
        melancia:
            '<path d="M5 22 A27 27 0 0 0 59 22 Z" fill="#2bbfac" ' + S + '/>' +
            '<path d="M11 22 A21 21 0 0 0 53 22 Z" fill="#f2545b"/>' +
            '<path d="M5 22 H59" ' + S + ' fill="none"/>' +
            '<ellipse cx="22" cy="31" rx="1.8" ry="3" fill="' + INK + '" transform="rotate(-20 22 31)"/>' +
            '<ellipse cx="32" cy="36" rx="1.8" ry="3" fill="' + INK + '"/>' +
            '<ellipse cx="42" cy="31" rx="1.8" ry="3" fill="' + INK + '" transform="rotate(20 42 31)"/>',
        maca:
            '<path d="M32 19 C23 11 9 16 10 31 C11 47 22 58 32 54 C42 58 53 47 54 31 C55 16 41 11 32 19 Z" fill="#e8484f" ' + S + '/>' +
            '<path d="M32 19 C32 13 34 9 37 6" fill="none" ' + S + '/>' +
            '<path d="M35 13 C40 5 50 6 51 6 C49 14 41 17 35 13 Z" fill="#5dbb63" ' + S + '/>' +
            '<ellipse cx="20" cy="28" rx="3.5" ry="6" fill="#fff" opacity=".45" transform="rotate(20 20 28)"/>',
        laranja:
            '<circle cx="32" cy="32" r="26" fill="#f7a530" ' + S + '/>' +
            '<circle cx="32" cy="32" r="20.5" fill="#ffc75a"/>' +
            '<g stroke="#f7a530" stroke-width="2.4" stroke-linecap="round">' +
            '<path d="M32 13 V51"/><path d="M13 32 H51"/><path d="M18.6 18.6 L45.4 45.4"/><path d="M45.4 18.6 L18.6 45.4"/></g>' +
            '<circle cx="32" cy="32" r="3.2" fill="#fff3d6"/>',
        morango:
            '<path d="M32 58 C18 50 8 37 12 25 C15 17 24 17 32 21 C40 17 49 17 52 25 C56 37 46 50 32 58 Z" fill="#ef4b55" ' + S + '/>' +
            '<path d="M19 19 L27 21 L32 11 L37 21 L45 19 L39 26 L32 23 L25 26 Z" fill="#5dbb63" ' + S + '/>' +
            '<g fill="#ffe08a"><ellipse cx="22" cy="32" rx="1.4" ry="2.2"/><ellipse cx="32" cy="31" rx="1.4" ry="2.2"/><ellipse cx="42" cy="32" rx="1.4" ry="2.2"/>' +
            '<ellipse cx="27" cy="41" rx="1.4" ry="2.2"/><ellipse cx="37" cy="41" rx="1.4" ry="2.2"/><ellipse cx="32" cy="49" rx="1.4" ry="2.2"/></g>',
        abacate:
            '<path d="M32 5 C42 5 46 17 48 27 C54 44 46 59 32 59 C18 59 10 44 16 27 C18 17 22 5 32 5 Z" fill="#4d8b3a" ' + S + '/>' +
            '<path d="M32 11 C39 11 42 21 43 29 C47 42 42 53 32 53 C22 53 17 42 21 29 C22 21 25 11 32 11 Z" fill="#d6e78a"/>' +
            '<circle cx="32" cy="39" r="8.5" fill="#9a6340" ' + S + '/>' +
            '<ellipse cx="29" cy="36" rx="2" ry="3" fill="#fff" opacity=".35"/>',
        limao:
            '<circle cx="32" cy="32" r="26" fill="#5fae3a" ' + S + '/>' +
            '<circle cx="32" cy="32" r="20.5" fill="#c4e57f"/>' +
            '<g stroke="#5fae3a" stroke-width="2.4" stroke-linecap="round">' +
            '<path d="M32 13 V51"/><path d="M13 32 H51"/><path d="M18.6 18.6 L45.4 45.4"/><path d="M45.4 18.6 L18.6 45.4"/></g>' +
            '<circle cx="32" cy="32" r="3.2" fill="#f1fadc"/>',
        cereja:
            '<path d="M21 41 C24 26 33 15 45 8 M43 41 C40 28 41 17 45 8" fill="none" ' + S + '/>' +
            '<path d="M45 8 C51 4 58 7 59 9 C54 13 48 12 45 8 Z" fill="#5dbb63" ' + S + '/>' +
            '<circle cx="20" cy="46" r="11" fill="#d7263d" ' + S + '/>' +
            '<circle cx="44" cy="46" r="11" fill="#d7263d" ' + S + '/>' +
            '<ellipse cx="16" cy="42" rx="2.5" ry="3.5" fill="#fff" opacity=".45"/><ellipse cx="40" cy="42" rx="2.5" ry="3.5" fill="#fff" opacity=".45"/>',
        banana:
            '<path d="M9 17 C13 45 38 57 56 44 C58 42 57 37 54 39 C40 47 22 40 18 17 C17 12 9 12 9 17 Z" fill="#ffd23f" ' + S + '/>' +
            '<path d="M18 21 C22 38 36 46 50 42" fill="none" stroke="#e0a800" stroke-width="2.2" stroke-linecap="round"/>' +
            '<path d="M9 17 L8 11 L14 12" fill="#8a6a2b" ' + S + '/>',
        kiwi:
            '<circle cx="32" cy="32" r="26" fill="#8b6b3d" ' + S + '/>' +
            '<circle cx="32" cy="32" r="21" fill="#9fcf5a"/>' +
            '<ellipse cx="32" cy="32" rx="8" ry="6" fill="#f4f1d0"/>' +
            '<g fill="' + INK + '"><circle cx="32" cy="20" r="1.5"/><circle cx="41" cy="23" r="1.5"/><circle cx="44" cy="32" r="1.5"/><circle cx="41" cy="41" r="1.5"/>' +
            '<circle cx="32" cy="44" r="1.5"/><circle cx="23" cy="41" r="1.5"/><circle cx="20" cy="32" r="1.5"/><circle cx="23" cy="23" r="1.5"/></g>',
        pera:
            '<path d="M32 14 C26 14 25 22 24 28 C16 34 14 44 18 51 C23 59 41 59 46 51 C50 44 48 34 40 28 C39 22 38 14 32 14 Z" fill="#b5d84a" ' + S + '/>' +
            '<path d="M32 14 C32 10 33 7 35 5" fill="none" ' + S + '/>' +
            '<path d="M34 10 C38 4 45 5 46 6 C44 11 38 12 34 10 Z" fill="#5dbb63" ' + S + '/>' +
            '<ellipse cx="25" cy="44" rx="3" ry="5" fill="#fff" opacity=".4"/>'
    };
    var NOMES = Object.keys(FRUTAS);

    function svg(nome) {
        return '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">' + FRUTAS[nome] + '</svg>';
    }
    function make(nome, size, cls) {
        var el = document.createElement('span');
        el.className = 'fruta' + (cls ? ' ' + cls : '');
        el.setAttribute('aria-hidden', 'true');
        el.style.width = el.style.height = size + 'px';
        el.innerHTML = svg(nome);
        return el;
    }
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

    var $ = function (s, c) { return (c || document).querySelector(s); };
    var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

    // ícones de fruta pedidos no HTML: <span data-fruta="maca"></span>
    $$('[data-fruta]').forEach(function (el) {
        var nome = FRUTAS[el.dataset.fruta] ? el.dataset.fruta : 'maca';
        el.innerHTML = svg(nome);
        el.setAttribute('aria-hidden', 'true');
    });

    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var hasGsap = !!window.gsap;
    var small = window.matchMedia('(max-width: 820px)').matches;
    var finePointer = window.matchMedia('(pointer: fine)').matches;

    /* ---------- Campo de frutas no topo da página inicial ---------- */
    var hero = $('.hero');
    var campo = [];
    if (hero) {
        var layer = document.createElement('div');
        layer.className = 'fruit-field';
        layer.setAttribute('aria-hidden', 'true');
        // x/y em % do hero; d = profundidade (paralaxe); m = aparece no celular
        var POS = [
            { f: 'melancia', x: 22, y: 1, s: 60, d: 1.2, r: -14 },
            { f: 'morango', x: 44, y: 5, s: 46, d: 0.8, r: 12, m: 1 },
            { f: 'laranja', x: 91, y: 3, s: 58, d: 1.4, r: 0, m: 1 },
            { f: 'abacate', x: 45, y: 76, s: 52, d: 1.0, r: 18 },
            { f: 'cereja', x: 39, y: 62, s: 46, d: 0.7, r: -10 },
            { f: 'banana', x: 30, y: 93, s: 58, d: 1.3, r: 8 },
            { f: 'kiwi', x: 93, y: 84, s: 48, d: 0.9, r: 0, m: 1 },
            { f: 'limao', x: 58, y: 92, s: 40, d: 0.6, r: 0 },
            { f: 'pera', x: 94, y: 38, s: 44, d: 1.1, r: -12 },
            { f: 'maca', x: 36, y: 3, s: 40, d: 0.5, r: 10 }
        ];
        POS.forEach(function (p) {
            if (small && !p.m) return;
            var pos = document.createElement('span');
            pos.className = 'fruit-pos';
            pos.style.left = p.x + '%';
            pos.style.top = p.y + '%';
            var mouse = document.createElement('span');
            mouse.className = 'fruit-mouse';
            var drag = document.createElement('span');
            drag.className = 'fruit-drag';
            var fl = make(p.f, small ? Math.round(p.s * 0.75) : p.s, 'fruit-float');
            fl.style.transform = 'rotate(' + p.r + 'deg)';
            drag.appendChild(fl);
            mouse.appendChild(drag);
            pos.appendChild(mouse);
            layer.appendChild(pos);
            campo.push({ pos: pos, mouse: mouse, drag: drag, fl: fl, p: p });
        });
        hero.insertBefore(layer, hero.firstChild);
    }

    if (!hasGsap || reduce) return;   // daqui para baixo é só movimento

    var plugins = [Physics2DPlugin];
    if (window.Draggable) plugins.push(Draggable);
    if (window.InertiaPlugin) plugins.push(InertiaPlugin);
    if (window.ScrollTrigger) plugins.push(ScrollTrigger);
    gsap.registerPlugin.apply(gsap, plugins);

    /* ---------- Explosão de frutas (coordenadas da janela) ---------- */
    var burstLayer = document.createElement('div');
    burstLayer.className = 'fruit-burst';
    burstLayer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(burstLayer);
    var live = 0;

    function burst(x, y, n, opts) {
        opts = opts || {};
        n = Math.min(n || 10, 40 - live);
        for (var i = 0; i < n; i++) {
            var size = rnd(opts.min || 20, opts.max || 34);
            var el = make(opts.only || pick(NOMES), size);
            el.style.left = (x - size / 2) + 'px';
            el.style.top = (y - size / 2) + 'px';
            burstLayer.appendChild(el);
            live++;
            var angle = opts.angle != null ? opts.angle + rnd(-opts.spread, opts.spread) : rnd(-150, -30);
            gsap.fromTo(el, { scale: 0.2, rotation: rnd(-90, 90) }, {
                scale: 1,
                rotation: '+=' + rnd(-540, 540),
                physics2D: { velocity: rnd(opts.vmin || 380, opts.vmax || 720), angle: angle, gravity: opts.gravity || 1300 },
                duration: opts.duration || 1.5,
                ease: 'none',
                onComplete: (function (e) { return function () { e.remove(); live--; }; })(el)
            });
            gsap.to(el, { autoAlpha: 0, duration: 0.4, delay: (opts.duration || 1.5) - 0.4 });
        }
    }
    window.nbFrutas = { burst: burst };

    // todo botão solta um punhado de frutas no clique
    document.addEventListener('pointerdown', function (e) {
        var btn = e.target.closest('.btn');
        if (!btn) return;
        burst(e.clientX, e.clientY, btn.classList.contains('btn-lg') ? 12 : 7);
    });

    // mensagem de sucesso comemora com uma chuva de frutas
    var ok = $('.flash-success');
    if (ok) {
        setTimeout(function () {
            var r = ok.getBoundingClientRect();
            burst(r.left + 24, r.top + r.height / 2, 10, { angle: -60, spread: 35 });
            burst(r.right - 24, r.top + r.height / 2, 10, { angle: -120, spread: 35 });
        }, 700);
    }

    /* ---------- Página inicial: frutas vivas ---------- */
    if (campo.length) {
        campo.forEach(function (c, i) {
            // entram estourando depois do título
            gsap.from(c.drag, { scale: 0, rotation: rnd(-120, 120), duration: 1.1, delay: 1.1 + i * 0.09, ease: 'elastic.out(1, 0.5)' });
            // flutuam sem parar
            gsap.to(c.fl, {
                y: rnd(-18, -9) * (i % 2 ? -1 : 1), rotation: c.p.r + rnd(-10, 10),
                duration: rnd(2.4, 3.8), ease: 'sine.inOut', repeat: -1, yoyo: true, delay: rnd(0, 1.2)
            });
            // sobem em velocidades diferentes ao rolar
            if (window.ScrollTrigger) {
                gsap.to(c.pos, {
                    y: -160 * c.p.d, rotation: (i % 2 ? 1 : -1) * 40 * c.p.d, ease: 'none',
                    scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }
                });
            }
            // mexem quando o mouse passa
            c.fl.addEventListener('pointerenter', function () {
                gsap.fromTo(c.drag, { scale: 1 }, { scale: 1.25, duration: 0.18, yoyo: true, repeat: 1, ease: 'power2.out' });
                gsap.fromTo(c.drag, { rotation: 0 }, { rotation: 0, keyframes: { rotation: [0, -16, 14, -8, 4, 0] }, duration: 0.6 });
            });
            // dá para arrastar e arremessar; um clique estoura a fruta
            if (window.Draggable) {
                Draggable.create(c.drag, {
                    type: 'x,y', bounds: hero, inertia: !!window.InertiaPlugin, edgeResistance: 0.65,
                    onPress: function () { gsap.to(c.fl, { scale: 1.15, duration: 0.2 }); },
                    onRelease: function () { gsap.to(c.fl, { scale: 1, duration: 0.4, ease: 'back.out(3)' }); },
                    onClick: function (e) {
                        var r = c.fl.getBoundingClientRect();
                        burst(r.left + r.width / 2, r.top + r.height / 2, 9, { only: c.p.f, min: 14, max: 24 });
                        gsap.timeline()
                            .to(c.drag, { scale: 0, duration: 0.15, ease: 'power2.in' })
                            .to(c.drag, { scale: 1, duration: 0.9, delay: 0.6, ease: 'elastic.out(1, 0.45)' });
                    }
                });
            }
        });

        // seguem o mouse com profundidade
        if (finePointer) {
            var movers = campo.map(function (c) {
                return { x: gsap.quickTo(c.mouse, 'x', { duration: 1.2, ease: 'power3.out' }),
                         y: gsap.quickTo(c.mouse, 'y', { duration: 1.2, ease: 'power3.out' }), d: c.p.d };
            });
            hero.addEventListener('pointermove', function (e) {
                var nx = e.clientX / window.innerWidth - 0.5, ny = e.clientY / window.innerHeight - 0.5;
                movers.forEach(function (m) { m.x(-nx * 40 * m.d); m.y(-ny * 30 * m.d); });
            });
        }
    }

    /* ---------- Faixa rolante: as frutas giram ---------- */
    $$('.marquee .mq-fruta').forEach(function (el, i) {
        gsap.to(el, { rotation: i % 2 ? -360 : 360, duration: 6, ease: 'none', repeat: -1 });
    });

    /* ---------- Passos: uma laranja rola pela linha conforme a rolagem ---------- */
    var track = $('.steps-track');
    if (track && window.ScrollTrigger) {
        var roller = $('.steps-roller', track);
        var size = roller.offsetWidth || 40;
        gsap.to(roller, {
            x: function () { return track.offsetWidth - size; },
            rotation: function () { return ((track.offsetWidth - size) / (Math.PI * size)) * 360; },
            ease: 'none',
            scrollTrigger: { trigger: '.steps', start: 'top 85%', end: 'bottom 55%', scrub: 0.6, invalidateOnRefresh: true }
        });
    }

    /* ---------- Bloco final: frutas caem e quicam ---------- */
    var close = $('.close');
    if (close && window.ScrollTrigger) {
        var pile = document.createElement('div');
        pile.className = 'close-fruits';
        pile.setAttribute('aria-hidden', 'true');
        var monte = small ? ['maca', 'laranja', 'morango'] : ['melancia', 'maca', 'laranja', 'abacate', 'morango', 'cereja', 'kiwi'];
        var drops = monte.map(function (nome, i) {
            var el = make(nome, small ? 40 : rnd(48, 64));
            el.style.left = (small ? 12 + i * 30 : i * 13) + '%';
            el.style.bottom = (i % 2 ? 8 : -6) + 'px';
            pile.appendChild(el);
            return el;
        });
        close.appendChild(pile);
        var tl = gsap.timeline({ scrollTrigger: { trigger: close, start: 'top 75%', once: true } });
        drops.forEach(function (el, i) {
            tl.from(el, { y: -420, rotation: rnd(-200, 200), duration: 1.1, ease: 'bounce.out' }, 0.25 + i * 0.12);
        });
        tl.add(function () {
            drops.forEach(function (el, i) {
                gsap.to(el, { y: -6, rotation: '+=' + (i % 2 ? 6 : -6), duration: rnd(1.6, 2.4), repeat: -1, yoyo: true, ease: 'sine.inOut' });
            });
        });
        drops.forEach(function (el) {
            el.addEventListener('pointerenter', function () {
                gsap.fromTo(el, { y: 0 }, { y: -40, duration: 0.3, yoyo: true, repeat: 1, ease: 'power2.out' });
            });
        });
    }

    /* ---------- Login e cadastro: frutas sobem como bolhas ---------- */
    var aside = $('.auth-aside');
    if (aside && getComputedStyle(aside).display !== 'none') {
        var bolhas = document.createElement('div');
        bolhas.className = 'aside-fruits';
        bolhas.setAttribute('aria-hidden', 'true');
        aside.insertBefore(bolhas, aside.firstChild);
        var soltar = function () {
            if (document.hidden || bolhas.childElementCount > 14) return;
            var sz = rnd(28, 58);
            var el = make(pick(NOMES), sz);
            el.style.left = rnd(4, 92) + '%';
            bolhas.appendChild(el);
            var h = aside.offsetHeight + 120;
            gsap.fromTo(el, { y: 60, autoAlpha: 0, rotation: rnd(-60, 60) }, {
                y: -h, rotation: '+=' + rnd(-180, 180), duration: rnd(7, 12), ease: 'none',
                onComplete: function () { el.remove(); }
            });
            gsap.to(el, { autoAlpha: rnd(0.55, 0.95), duration: 1 });
            gsap.to(el, { x: rnd(-40, 40), duration: rnd(1.5, 2.5), repeat: -1, yoyo: true, ease: 'sine.inOut' });
        };
        for (var k = 0; k < 6; k++) setTimeout(soltar, k * 350);
        setInterval(soltar, 1100);
    }

    /* ---------- Painel: melancia no cartão de pacientes ---------- */
    var stat = $('.stat-feature');
    if (stat) {
        var m = make('melancia', 92, 'stat-fruta');
        stat.appendChild(m);
        gsap.from(m, { y: 80, rotation: -40, duration: 1.2, delay: 0.9, ease: 'back.out(1.6)' });
        gsap.to(m, { rotation: 10, y: -6, duration: 2.6, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: 2.1 });
    }

    /* ---------- Estados vazios: uma maçã quicando ---------- */
    $$('.empty').forEach(function (box) {
        var a = make('maca', 48, 'empty-fruta');
        var icon = $('i', box);
        if (icon) icon.replaceWith(a); else box.insertBefore(a, box.firstChild);
        gsap.to(a, { y: -18, duration: 0.45, repeat: -1, yoyo: true, ease: 'power2.out' });
        gsap.to(a, { scaleY: 0.9, scaleX: 1.08, transformOrigin: '50% 100%', duration: 0.45, repeat: -1, yoyo: true, ease: 'power2.in', delay: 0.45 });
    });

    /* ---------- Rodapé: melancia espiando ---------- */
    var footer = $('.footer');
    if (footer && window.ScrollTrigger) {
        var peek = make('melancia', 84, 'footer-peek');
        footer.appendChild(peek);
        gsap.fromTo(peek, { yPercent: 100, rotation: 20 }, {
            yPercent: 28, rotation: -8, duration: 1, ease: 'back.out(2)',
            scrollTrigger: { trigger: footer, start: 'top 85%', toggleActions: 'play none none reverse' }
        });
        peek.addEventListener('pointerenter', function () {
            gsap.fromTo(peek, { rotation: -8 }, { keyframes: { rotation: [-8, 12, -14, 6, -8] }, duration: 0.7 });
        });
        peek.addEventListener('click', function () {
            var r = peek.getBoundingClientRect();
            burst(r.left + r.width / 2, r.top + 10, 14);
        });
    }
})();
