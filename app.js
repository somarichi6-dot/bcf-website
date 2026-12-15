/* ==========================================================
   BCF: the one script for the home page.
   - phone menu (the three-line button)
   - header shadow and the highlighted menu link
   - sections fade in as you scroll
   - pop-ups, in this order:  1. welcome (with fireworks)
                              2. Virtue says hello (avatar.js)
                              3. Jesus, full screen, last
   Keep this line in index.html just before avatar.js:
       <script src="app.js"></script>
========================================================== */
(function () {
    "use strict";

    var html = document.documentElement;
    var reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    function $(selector, root) { return (root || document).querySelector(selector); }
    function $all(selector, root) { return Array.prototype.slice.call((root || document).querySelectorAll(selector)); }


    /* ---------- 1. PHONE MENU ---------- */
    var toggle = $("#menuToggle");
    var links = $("#navLinks");

    function setMenu(open) {
        if (!toggle || !links) return;
        links.classList.toggle("open", open);
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
        toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
        var icon = $("i", toggle);
        if (icon) icon.className = open ? "fa-solid fa-xmark" : "fa-solid fa-bars";
    }

    if (toggle && links) {
        toggle.addEventListener("click", function () {
            setMenu(!links.classList.contains("open"));
        });
        links.addEventListener("click", function (e) {
            var t = e.target;
            while (t && t !== links && t.tagName !== "A") t = t.parentNode;
            if (t && t.tagName === "A") setMenu(false);
        });
        document.addEventListener("click", function (e) {
            if (!links.classList.contains("open")) return;
            var t = e.target;
            while (t) {
                if (t === links || t === toggle) return;
                t = t.parentNode;
            }
            setMenu(false);
        });
        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape") setMenu(false);
        });
    }


    /* ---------- 2. HEADER SHADOW ---------- */
    var header = $("header");
    function onScroll() {
        if (header) header.classList.toggle("scrolled", (window.pageYOffset || html.scrollTop) > 8);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();


    /* ---------- 3. SCROLL EFFECTS ---------- */
    if ("IntersectionObserver" in window) {
        // highlight the menu link of the section you are reading
        var menuLinks = $all("#navLinks a[href^='#']");
        var spy = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                menuLinks.forEach(function (a) {
                    a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id);
                });
            });
        }, { rootMargin: "-45% 0px -50% 0px" });
        $all("main section[id]").forEach(function (s) { spy.observe(s); });

        // sections fade in (skipped for people who prefer less motion)
        if (!reduceMotion) {
            var targets = $all(
                ".section-heading, .card, .tile, .pillar, .event, .leader, .gallery-item, .coming-card, .coming h3, " +
                ".socials, .contact-card, .contact-list, .dept-join, .events-more, .gallery-more, .prayer-box > .btn"
            );
            var reveal = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (!entry.isIntersecting) return;
                    var el = entry.target;
                    el.classList.add("in");
                    reveal.unobserve(el);
                    // clean up afterwards so hover effects work normally again
                    setTimeout(function () {
                        el.classList.remove("reveal", "in");
                        el.style.transitionDelay = "";
                    }, 1100);
                });
            }, { threshold: 0.12 });
            targets.forEach(function (el, i) {
                el.classList.add("reveal");
                el.style.transitionDelay = (i % 4) * 80 + "ms";
                reveal.observe(el);
            });
        }
    }


    /* ---------- 4. POP-UPS ---------- */
    function fire(el, name) {
        try { el.dispatchEvent(new CustomEvent(name)); } catch (e) {}
    }

    function openModal(m) {
        if (!m || m.classList.contains("is-open")) return;
        m.hidden = false;
        requestAnimationFrame(function () { m.classList.add("is-open"); });
        html.classList.add("no-scroll");
        var first = $("[data-close]", m);
        if (first && first.focus) first.focus({ preventScroll: true });
        fire(m, "modal:open");
    }

    function closeModal(m) {
        if (!m || !m.classList.contains("is-open")) return;
        m.classList.remove("is-open");
        setTimeout(function () { m.hidden = true; }, 300);
        if (!$all(".modal.is-open").length) html.classList.remove("no-scroll");
        fire(m, "modal:close");
    }

    $all(".modal").forEach(function (m) {
        $all("[data-close]", m).forEach(function (btn) {
            btn.addEventListener("click", function () { closeModal(m); });
        });
        if (m.id === "welcome") {
            m.addEventListener("click", function (e) { if (e.target === m) closeModal(m); });   // tap outside closes
        }
    });
    document.addEventListener("keydown", function (e) {
        if (e.key !== "Escape") return;
        var open = $all(".modal.is-open");
        if (open.length) closeModal(open[open.length - 1]);
    });


    /* ---------- 5. FIREWORKS (behind the welcome pop-up) ---------- */
    function makeFireworks(canvas) {
        if (!canvas || !canvas.getContext || reduceMotion) return { start: function () {}, stop: function () {} };
        var ctx = canvas.getContext("2d");
        var colors = ["#4f8dff", "#8ab8ff", "#e6c18d", "#d9d9d9", "#38bdf8"];
        var rockets = [], particles = [], raf = null, endAt = 0, nextLaunch = 0, w = 0, h = 0;

        function resize() {
            var dpr = window.devicePixelRatio || 1;
            w = canvas.clientWidth;
            h = canvas.clientHeight;
            canvas.width = w * dpr;
            canvas.height = h * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
        function launch() {
            rockets.push({
                x: w * (0.15 + Math.random() * 0.7), y: h,
                ty: h * (0.15 + Math.random() * 0.3),
                vy: -(6 + Math.random() * 2),
                color: colors[Math.floor(Math.random() * colors.length)]
            });
        }
        function explode(r) {
            var count = w < 600 ? 45 : 75;
            for (var i = 0; i < count; i++) {
                var a = Math.random() * Math.PI * 2, s = 1.5 + Math.random() * 4;
                particles.push({
                    x: r.x, y: r.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
                    life: 70 + Math.random() * 40, max: 110,
                    color: Math.random() < 0.7 ? r.color : "#ffffff"
                });
            }
        }
        function stop() {
            if (raf) cancelAnimationFrame(raf);
            raf = null;
            rockets = [];
            particles = [];
            ctx.clearRect(0, 0, w, h);
        }
        function loop(now) {
            ctx.globalCompositeOperation = "destination-out";
            ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
            ctx.fillRect(0, 0, w, h);
            ctx.globalCompositeOperation = "lighter";

            if (now < endAt && now >= nextLaunch) { launch(); nextLaunch = now + 450 + Math.random() * 450; }

            for (var i = rockets.length - 1; i >= 0; i--) {
                var r = rockets[i];
                r.y += r.vy;
                ctx.fillStyle = r.color;
                ctx.beginPath(); ctx.arc(r.x, r.y, 2.5, 0, Math.PI * 2); ctx.fill();
                if (r.y <= r.ty) { explode(r); rockets.splice(i, 1); }
            }
            for (var j = particles.length - 1; j >= 0; j--) {
                var p = particles[j];
                p.vx *= 0.985; p.vy = p.vy * 0.985 + 0.05;
                p.x += p.vx; p.y += p.vy; p.life--;
                if (p.life <= 0) { particles.splice(j, 1); continue; }
                ctx.globalAlpha = Math.max(p.life / p.max, 0);
                ctx.fillStyle = p.color;
                ctx.beginPath(); ctx.arc(p.x, p.y, 2, 0, Math.PI * 2); ctx.fill();
            }
            ctx.globalAlpha = 1;

            if (now >= endAt && !rockets.length && !particles.length) { stop(); return; }
            raf = requestAnimationFrame(loop);
        }
        function start() {
            if (raf) return;
            resize();
            var now = performance.now();
            endAt = now + 6000;             // fireworks keep launching for 6 seconds
            nextLaunch = now + 200;
            raf = requestAnimationFrame(loop);
        }
        return { start: start, stop: stop };
    }


    /* ---------- 6. THE ORDER: welcome, then Virtue, then Jesus ---------- */
    var welcome = $("#welcome");
    var love = $("#love");

    var seen = false;
    try { seen = sessionStorage.getItem("bcfWelcome") === "1"; } catch (e) {}
    function markSeen() { try { sessionStorage.setItem("bcfWelcome", "1"); } catch (e) {} }

    if (welcome) {
        var fw = makeFireworks($("#fireworks"));
        welcome.addEventListener("modal:open", fw.start);
        welcome.addEventListener("modal:close", fw.stop);
    }

    if (love) {
        var photo = $(".jesus-photo", love);
        if (photo) photo.addEventListener("error", function () { love.classList.add("no-photo"); });   // picture missing: plain look
        love.addEventListener("modal:close", markSeen);
    }

    // Virtue (avatar.js) announces her first hello with this event
    var greeted = false;
    document.addEventListener("bcf:virtue-greeted", function () { greeted = true; });

    function openJesusAfterVirtue() {
        if (!love) return;
        var opened = false, quietSince = null;
        var timer = setInterval(function () {
            if (opened) { clearInterval(timer); return; }
            var busy = $all(".modal.is-open").length > 0;
            var now = Date.now();
            if (busy) { quietSince = null; return; }          // never open on top of another pop-up
            if (quietSince === null) quietSince = now;
            // after Virtue has greeted, or (if her script is missing) after a quiet 9 seconds
            if (greeted || now - quietSince >= 9000) {
                opened = true;
                clearInterval(timer);
                openModal(love);
            }
        }, 500);
    }

    if (!seen) {
        if (welcome) {
            setTimeout(function () { openModal(welcome); }, 300);
            welcome.addEventListener("modal:close", function () { markSeen(); openJesusAfterVirtue(); });
        } else {
            openJesusAfterVirtue();
        }
    }
})();
