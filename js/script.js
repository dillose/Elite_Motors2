
// МОБИЛЬНОЕ МЕНЮ

const menuToggle = document.getElementById("menu-toggle");
const navigation = document.getElementById("navigation");

if (menuToggle && navigation) {

    menuToggle.addEventListener("click", () => {

        const isOpen = navigation.classList.toggle("active");

        menuToggle.setAttribute("aria-expanded", isOpen);
        menuToggle.setAttribute(
            "aria-label",
            isOpen ? "Закрыть меню" : "Открыть меню"
        );

    });

    // Закрытие меню после выбора раздела

    navigation.querySelectorAll("a").forEach(link => {

        link.addEventListener("click", () => {

            navigation.classList.remove("active");
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Открыть меню");

        });

    });

}

// =========================================
// ДОПОЛНЕНИЯ — подключать ПОСЛЕ script.js
// =========================================

// ---------- ПОИСК ПО УСЛУГАМ ----------
(function () {
    const input = document.getElementById("service-search");
    const list = document.getElementById("service-list") || document.querySelector(".service-cards");
    if (!input || !list) return;

    const clearBtn = document.getElementById("service-search-clear");
    const status = document.getElementById("service-search-status");
    const empty = document.getElementById("service-empty");
    const cards = [...list.querySelectorAll(".service-card")];

    // ё = е, регистр не важен
    const norm = s => s.toLowerCase().replace(/ё/g, "е").trim();

    // Совпадение по началу слов запроса (находит «масл» → «масла»)
    const matches = (text, words) => words.every(w => text.includes(w));

    function runSearch() {
        const query = norm(input.value);
        const words = query.split(/\s+/).filter(Boolean);
        clearBtn.hidden = !query;

        let found = 0;
        cards.forEach(card => {
            if (card.dataset.group === undefined) card.dataset.group = card.getAttribute("name") || "";
            if (words.length) card.removeAttribute("name");
            else if (card.dataset.group) card.setAttribute("name", card.dataset.group);

            const title = norm(card.querySelector(".service-card-title").textContent);
            const items = [...card.querySelectorAll("li")];
            let cardHits = 0;

            items.forEach(li => {
                li.classList.remove("is-match", "is-hidden");
                if (!words.length) return;
                const text = norm(li.textContent);
                const ok = matches(text + " " + title, words);
                li.classList.toggle("is-match", ok && matches(text, words));
                if (ok) cardHits++;
            });

            if (!words.length) { card.hidden = false; return; }

            // Если совпало название категории — показываем её целиком
            const titleHit = matches(title, words);
            card.hidden = !(cardHits > 0 || titleHit);
            if (!card.hidden) {
                card.open = true;
                found += cardHits || items.length;
            }
        });
        empty.hidden = !(words.length && cards.every(c => c.hidden));
        status.textContent = !words.length ? "" :
            cards.every(c => c.hidden) ? "Ничего не найдено" : "Найдено услуг: " + found;
        if (!words.length) cards.forEach(c => (c.open = false));
    }

    input.addEventListener("input", runSearch);
    clearBtn.addEventListener("click", () => { input.value = ""; runSearch(); input.focus(); });
})();


// ---------- КНОПКА ЗВОНКА (мобильные) ----------
(function () {
    const btn = document.getElementById("call-fab-button");
    const panel = document.getElementById("call-fab-panel");
    if (!btn || !panel) return;

    const toggle = open => {
        panel.hidden = !open;
        btn.setAttribute("aria-expanded", String(open));
    };

    btn.addEventListener("click", e => { e.stopPropagation(); toggle(panel.hidden); });
    document.addEventListener("click", e => { if (!panel.contains(e.target)) toggle(false); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") toggle(false); });
})();


// ---------- ЗАКРЫТИЕ МОБИЛЬНОГО МЕНЮ ПО КЛИКУ ВНЕ И ПО ESC ----------
(function () {
    const menuToggle = document.getElementById("menu-toggle");
    const navigation = document.getElementById("navigation");
    if (!menuToggle || !navigation) return;

    const close = () => {
        navigation.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Открыть меню");
    };
    document.addEventListener("click", e => {
        if (!navigation.contains(e.target) && !menuToggle.contains(e.target)) close();
    });
    document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
})();


// ---------- ШАПКА, ПРОГРЕСС СКРОЛЛА, КНОПКА «НАВЕРХ» ----------
(function () {
    const header = document.getElementById("header");
    const bar = document.getElementById("scroll-progress");
    const topBtn = document.getElementById("to-top");
    let queued = false;

    function update() {
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        if (header) header.classList.toggle("is-scrolled", y > 20);
        if (bar) bar.style.transform = "scaleX(" + (max > 0 ? Math.min(y / max, 1) : 0) + ")";
        if (topBtn) topBtn.classList.toggle("is-visible", y > 800);
        queued = false;
    }

    window.addEventListener("scroll", () => {
        if (!queued) { queued = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
    if (topBtn) topBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
})();


// ---------- СЧЁТЧИКИ В БЛОКЕ ПРЕИМУЩЕСТВ ----------
(function () {
    const els = [...document.querySelectorAll("[data-count]")];
    if (!els.length || !("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const fmt = (el, n) => String(n).padStart(Number(el.dataset.pad) || 0, "0");

    function run(el) {
        const end = Number(el.dataset.count);
        const start = performance.now();
        const step = now => {
            const p = Math.min((now - start) / 1100, 1);
            el.textContent = fmt(el, Math.round(end * (1 - Math.pow(1 - p, 3))));
            if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    }

    const io = new IntersectionObserver(entries => entries.forEach(e => {
        if (e.isIntersecting) { run(e.target); io.unobserve(e.target); }
    }), { threshold: 0.6 });
    els.forEach(el => io.observe(el));
})();


// ---------- ОКНО «ЗАПИСАТЬСЯ» ----------
(function () {
    const dialog = document.getElementById("booking");
    if (!dialog || typeof dialog.showModal !== "function") return;

    const call = document.getElementById("booking-call");
    const tabs = [...dialog.querySelectorAll(".booking-tabs button")];

    const pick = btn => {
        tabs.forEach(t => t.classList.toggle("is-active", t === btn));
        call.href = "tel:" + btn.dataset.phone;
        call.textContent = "Позвонить " + btn.dataset.display;
    };

    tabs.forEach(btn => btn.addEventListener("click", () => pick(btn)));
    document.querySelectorAll("[data-booking]").forEach(btn =>
        btn.addEventListener("click", () => dialog.showModal())
    );
    dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
})();
