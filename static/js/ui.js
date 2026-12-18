/* ==========================================================================
   NutriBase · comportamento dos componentes no padrão shadcn/ui
   Toast (Sonner), Alert dialog, Dialog, Dropdown menu, Tabs, Command (Ctrl+K),
   Switch e filtro de tabela. JavaScript puro, sem dependências.
   ========================================================================== */
(function () {
    'use strict';

    var d = document;
    var $ = function (s, c) { return (c || d).querySelector(s); };
    var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
    var norm = function (s) { return (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(); };

    d.documentElement.classList.add('ui-js');

    /* ---------- Toast (Sonner) ---------- */
    var ICONS = { success: 'bi-check-circle', error: 'bi-exclamation-circle', danger: 'bi-exclamation-circle', info: 'bi-info-circle', message: 'bi-info-circle' };

    function toaster() {
        var area = $('.flash-area');
        if (!area) {
            area = d.createElement('div');
            area.className = 'flash-area';
            area.setAttribute('role', 'status');
            area.setAttribute('aria-live', 'polite');
            d.body.appendChild(area);
        }
        return area;
    }

    function dismiss(el) {
        if (!el || el.classList.contains('is-leaving')) return;
        el.classList.add('is-leaving');
        setTimeout(function () { el.remove(); }, 260);
    }

    function setupToast(el) {
        if (el.__ui) return;
        el.__ui = true;
        var close = d.createElement('button');
        close.type = 'button';
        close.className = 'flash-close';
        close.setAttribute('aria-label', 'Fechar mensagem');
        close.innerHTML = '<i class="bi bi-x-lg" aria-hidden="true"></i>';
        close.addEventListener('click', function () { dismiss(el); });
        el.appendChild(close);

        // erros ficam até a pessoa fechar; o resto some sozinho
        if (/flash-(error|danger)/.test(el.className)) return;
        var left = 5000, started, timer;
        function run() { started = Date.now(); timer = setTimeout(function () { dismiss(el); }, left); }
        function pause() { clearTimeout(timer); left -= Date.now() - started; }
        el.addEventListener('pointerenter', pause);
        el.addEventListener('pointerleave', run);
        el.addEventListener('focusin', pause);
        el.addEventListener('focusout', run);
        run();
    }

    function toast(msg, type) {
        type = type || 'success';
        var el = d.createElement('div');
        el.className = 'flash flash-' + type;
        el.innerHTML = '<i class="bi ' + (ICONS[type] || ICONS.info) + '" aria-hidden="true"></i><span></span>';
        el.querySelector('span').textContent = msg;
        toaster().appendChild(el);
        setupToast(el);
        if (window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
            gsap.fromTo(el, { y: 24, autoAlpha: 0, scale: 0.96 }, { y: 0, autoAlpha: 1, scale: 1, duration: 0.5, ease: 'back.out(1.8)', clearProps: 'transform,opacity,visibility' });
        }
        return el;
    }

    $$('.flash').forEach(setupToast);
    d.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && !$('dialog[open]')) {
            var last = $$('.flash').pop();
            if (last && last.contains(d.activeElement)) dismiss(last);
        }
    });

    /* ---------- Alert dialog: confirmação antes de excluir ---------- */
    var alertDlg;
    function confirmDialog(opts, onConfirm) {
        if (!alertDlg) {
            alertDlg = d.createElement('dialog');
            alertDlg.className = 'ui-dialog';
            alertDlg.setAttribute('role', 'alertdialog');
            alertDlg.setAttribute('aria-labelledby', 'ui-alert-title');
            alertDlg.setAttribute('aria-describedby', 'ui-alert-desc');
            alertDlg.innerHTML =
                '<h2 id="ui-alert-title"></h2><p id="ui-alert-desc"></p>' +
                '<div class="ui-dialog-footer">' +
                '<button type="button" class="btn btn-secondary" value="cancel">Cancelar</button>' +
                '<button type="button" class="btn btn-destructive" value="ok"></button></div>';
            alertDlg.addEventListener('click', function (e) {
                if (e.target === alertDlg) alertDlg.close('cancel'); // clique no fundo
                var b = e.target.closest('button[value]');
                if (b) alertDlg.close(b.value);
            });
            d.body.appendChild(alertDlg);
        }
        $('#ui-alert-title', alertDlg).textContent = opts.title;
        $('#ui-alert-desc', alertDlg).textContent = opts.text || '';
        $('[value="ok"]', alertDlg).textContent = opts.action || 'Confirmar';
        alertDlg.returnValue = '';
        alertDlg.onclose = function () { if (alertDlg.returnValue === 'ok') onConfirm(); };
        alertDlg.showModal();
        $('[value="cancel"]', alertDlg).focus(); // o foco começa na opção segura
    }

    d.addEventListener('submit', function (e) {
        var form = e.target;
        if (!form.matches('form[data-confirm]') || form.__confirmed) return;
        e.preventDefault();
        confirmDialog({
            title: form.dataset.confirm,
            text: form.dataset.confirmText,
            action: form.dataset.confirmAction
        }, function () { form.__confirmed = true; form.submit(); });
    });

    /* ---------- Dialog genérico ---------- */
    d.addEventListener('click', function (e) {
        var opener = e.target.closest('[data-dialog-open]');
        if (opener) {
            var dlg = $(opener.dataset.dialogOpen);
            if (dlg) dlg.showModal();
        }
        var closer = e.target.closest('[data-dialog-close]');
        if (closer) closer.closest('dialog').close();
        if (e.target.matches('dialog.ui-dialog:not([role="alertdialog"])')) e.target.close();
    });

    /* ---------- Dropdown menu ---------- */
    function menuItems(menu) { return $$('.ui-menu-item', menu); }
    function closeMenu(menu, focusTrigger) {
        var trig = $('.ui-menu-trigger', menu), content = $('.ui-menu-content', menu);
        if (content.hidden) return;
        content.hidden = true;
        content.classList.remove('is-open');
        trig.setAttribute('aria-expanded', 'false');
        if (focusTrigger) trig.focus();
    }
    function openMenu(menu, focusLast) {
        var trig = $('.ui-menu-trigger', menu), content = $('.ui-menu-content', menu);
        $$('.ui-menu').forEach(function (m) { if (m !== menu) closeMenu(m); });
        content.hidden = false;
        content.classList.add('is-open');
        trig.setAttribute('aria-expanded', 'true');
        var items = menuItems(menu);
        (focusLast ? items[items.length - 1] : items[0]).focus();
    }
    $$('.ui-menu').forEach(function (menu) {
        var trig = $('.ui-menu-trigger', menu), content = $('.ui-menu-content', menu);
        trig.addEventListener('click', function () {
            content.hidden ? openMenu(menu) : closeMenu(menu, true);
        });
        trig.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); openMenu(menu, e.key === 'ArrowUp'); }
        });
        content.addEventListener('keydown', function (e) {
            var items = menuItems(menu), i = items.indexOf(d.activeElement);
            if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
            else if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
            else if (e.key === 'Home') { e.preventDefault(); items[0].focus(); }
            else if (e.key === 'End') { e.preventDefault(); items[items.length - 1].focus(); }
            else if (e.key === 'Escape') { e.preventDefault(); closeMenu(menu, true); }
            else if (e.key === 'Tab') { closeMenu(menu); }
        });
    });
    d.addEventListener('pointerdown', function (e) {
        $$('.ui-menu').forEach(function (m) { if (!m.contains(e.target)) closeMenu(m); });
    });

    /* ---------- Tabs ---------- */
    $$('.ui-tabs').forEach(function (tabs) {
        var triggers = $$('.ui-tabs-trigger', tabs);
        function select(t, focus) {
            triggers.forEach(function (x) {
                var on = x === t;
                x.setAttribute('aria-selected', on);
                x.tabIndex = on ? 0 : -1;
                d.getElementById(x.getAttribute('aria-controls')).hidden = !on;
            });
            if (focus) t.focus();
        }
        triggers.forEach(function (t, i) {
            t.addEventListener('click', function () { select(t); });
            t.addEventListener('keydown', function (e) {
                var n = triggers.length;
                if (e.key === 'ArrowRight') { e.preventDefault(); select(triggers[(i + 1) % n], true); }
                if (e.key === 'ArrowLeft') { e.preventDefault(); select(triggers[(i - 1 + n) % n], true); }
                if (e.key === 'Home') { e.preventDefault(); select(triggers[0], true); }
                if (e.key === 'End') { e.preventDefault(); select(triggers[n - 1], true); }
            });
        });
        select(triggers.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0] || triggers[0]);
    });

    /* ---------- Switch ---------- */
    d.addEventListener('click', function (e) {
        var sw = e.target.closest('button.ui-switch[role="switch"]');
        if (sw) sw.setAttribute('aria-checked', sw.getAttribute('aria-checked') !== 'true');
    });

    /* ---------- Command (Ctrl+K) ---------- */
    var cmd = $('#ui-command');
    if (cmd) {
        var input = $('input', cmd);
        var items = $$('.ui-command-item', cmd);
        var groups = $$('.ui-command-group', cmd);
        var empty = $('.ui-command-empty', cmd);
        var visible = items;
        var active = 0;

        function paint() {
            items.forEach(function (it) { it.setAttribute('aria-selected', 'false'); });
            var cur = visible[active];
            if (cur) {
                cur.setAttribute('aria-selected', 'true');
                input.setAttribute('aria-activedescendant', cur.id);
                cur.scrollIntoView({ block: 'nearest' });
            } else {
                input.removeAttribute('aria-activedescendant');
            }
        }
        function filter() {
            var q = norm(input.value);
            visible = items.filter(function (it) {
                var show = !q || norm(it.textContent + ' ' + (it.dataset.keywords || '')).indexOf(q) !== -1;
                it.hidden = !show;
                return show;
            });
            groups.forEach(function (g) {
                g.hidden = !visible.some(function (it) { return it.dataset.group === g.dataset.group; });
            });
            empty.hidden = visible.length > 0;
            active = 0;
            paint();
        }
        function openCmd() {
            if (cmd.open) return;
            input.value = '';
            filter();
            cmd.showModal();
            input.focus();
        }
        input.addEventListener('input', filter);
        input.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowDown') { e.preventDefault(); active = Math.min(active + 1, visible.length - 1); paint(); }
            if (e.key === 'ArrowUp') { e.preventDefault(); active = Math.max(active - 1, 0); paint(); }
            if (e.key === 'Enter' && visible[active]) { e.preventDefault(); visible[active].click(); }
        });
        items.forEach(function (it) {
            it.addEventListener('pointermove', function () {
                var i = visible.indexOf(it);
                if (i !== active) { active = i; paint(); }
            });
        });
        d.addEventListener('keydown', function (e) {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); cmd.open ? cmd.close() : openCmd(); }
        });
        $$('[data-command-open]').forEach(function (b) { b.addEventListener('click', openCmd); });
        var mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
        $$('[data-mod]').forEach(function (k) { k.textContent = mac ? '⌘' : 'Ctrl'; });
    }

    /* ---------- Filtro de tabela (padrão Data Table) ---------- */
    $$('[data-table-filter]').forEach(function (inp) {
        var table = $(inp.dataset.tableFilter);
        if (!table) return;
        var rows = $$('tbody tr', table);
        var count = inp.closest('.table-toolbar') && $('.count', inp.closest('.table-toolbar'));
        var emptyRow = d.createElement('tr');
        emptyRow.className = 'table-empty-row';
        emptyRow.hidden = true;
        emptyRow.innerHTML = '<td colspan="' + $$('thead th', table).length + '"></td>';
        $('tbody', table).appendChild(emptyRow);
        inp.addEventListener('input', function () {
            var q = norm(inp.value), n = 0;
            rows.forEach(function (r) {
                var show = !q || norm(r.textContent).indexOf(q) !== -1;
                r.hidden = !show;
                if (show) n++;
            });
            emptyRow.hidden = n > 0;
            emptyRow.firstChild.textContent = 'Nenhum paciente encontrado para "' + inp.value.trim() + '".';
            if (count) count.textContent = n + ' de ' + rows.length;
        });
    });

    /* ---------- Vitrine: botões que disparam toast ---------- */
    d.addEventListener('click', function (e) {
        var b = e.target.closest('[data-toast]');
        if (b) toast(b.dataset.toast, b.dataset.toastType);
    });

    window.nbUI = { toast: toast, confirm: confirmDialog, dismiss: dismiss };
})();
