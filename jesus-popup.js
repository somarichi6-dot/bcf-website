/* ==========================================================
   BCF full-screen Jesus pop-up (painting version).
   Turns your existing "Jesus loves you" pop-up (id="love") into a
   full-screen moment: the painting fills the screen, with the title,
   the verse and the Continue button at the bottom.

   - On a phone the painting fills the whole screen.
   - On a laptop it stands in the middle at full height, with a soft
     blurred glow of the same picture filling the sides.

   Everything else keeps working: the X button, the "Continue" button,
   the once-per-visit rule, and the welcome pop-up that follows.

   Setup: put this line in index.html just before </body>,
   AFTER the existing pop-up scripts:
       <script src="jesus-popup.js"></script>
   and put jesus-portrait.jpg in your images folder.
========================================================== */
(function () {
    "use strict";

    var IMAGE = "images/jesus-portrait.jpg";
    var FALLBACK_QUIET_MS = 9000; // if Virtue never greets (script missing), open after this long with no other pop-up open
    var ALT = "Jesus, with light shining from his heart";

    function build() {
        var overlay = document.getElementById("love");
        if (!overlay) return;                                   // pop-up not on this page
        var box = overlay.querySelector(".welcome-box");
        if (!box) return;

        overlay.classList.add("jesus-overlay");
        box.classList.add("jesus-full");

        var backdrop = document.createElement("div");           // soft blurred glow behind (shows on wide screens)
        backdrop.className = "jesus-backdrop";
        backdrop.setAttribute("aria-hidden", "true");
        backdrop.style.backgroundImage = 'url("' + IMAGE + '")';

        var photo = document.createElement("img");             // the painting
        photo.className = "jesus-photo";
        photo.alt = ALT;
        photo.decoding = "async";
        photo.src = IMAGE;

        var scrim = document.createElement("div");             // dark fade so the words are easy to read
        scrim.className = "jesus-scrim";
        scrim.setAttribute("aria-hidden", "true");

        box.insertBefore(scrim, box.firstChild);
        box.insertBefore(photo, box.firstChild);
        box.insertBefore(backdrop, box.firstChild);

        // picture missing or in the wrong folder: fall back to the plain heart pop-up
        var probe = new Image();
        probe.onerror = function () {
            box.classList.add("jesus-noimg");
            backdrop.style.display = "none";
            photo.style.display = "none";
            scrim.style.display = "none";
        };
        probe.src = IMAGE;

        // ORDER: welcome pop-up first, then Virtue says hello, then Jesus last.
        // Needs the one-line change in index.html (window.bcfOpenLove = openBox;).
        // Without it, nothing is rearranged and the pop-ups open as before.
        if (typeof window.bcfOpenLove === "function") {
            // 1. the welcome pop-up opens first, like it did originally
            if (typeof window.bcfOpenWelcome === "function") {
                var openWelcome = window.bcfOpenWelcome;
                window.bcfOpenWelcome = undefined;      // so closing Jesus later never opens it a second time
                setTimeout(openWelcome, 300);
            }

            // 2. Jesus waits: until Virtue has greeted, and never while another pop-up is open
            var greeted = false;
            var opened = false;
            var quietSince = null;
            document.addEventListener("bcf:virtue-greeted", function () { greeted = true; });
            var timer = setInterval(function () {
                if (opened) { clearInterval(timer); return; }
                var busy = document.documentElement.classList.contains("no-scroll");
                var now = Date.now();
                if (busy) { quietSince = null; return; }
                if (quietSince === null) quietSince = now;
                if (greeted || now - quietSince >= FALLBACK_QUIET_MS) {
                    opened = true;
                    clearInterval(timer);
                    window.bcfOpenLove();
                }
            }, 500);
        }
    }

    var css = "" +
        ".welcome-overlay.jesus-overlay{padding:0;background:#050b1f;-webkit-backdrop-filter:none;backdrop-filter:none}" +
        ".welcome-overlay.jesus-overlay .welcome-box.love-box.jesus-full{" +
            "position:relative;width:100%;max-width:none;height:100%;max-height:none;margin:0;border:0;border-radius:0;box-shadow:none;animation:none;overflow:hidden;" +
            "padding:0 20px clamp(26px,6vh,60px);display:flex;flex-direction:column;align-items:center;justify-content:flex-end;text-align:center;" +
            "background:#050b1f}" +
        ".jesus-full>*{position:relative;z-index:2}" +
        ".jesus-full>.jesus-backdrop{position:absolute;z-index:0;top:0;right:0;bottom:0;left:0;background-size:cover;background-position:center;" +
            "filter:blur(26px) brightness(.7) saturate(1.15);transform:scale(1.2)}" +
        ".jesus-full>.jesus-photo{position:absolute;z-index:1;top:0;bottom:0;left:50%;height:100%;width:auto;max-width:none;transform:translateX(-50%);" +
            "-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 9%,#000 91%,transparent 100%);mask-image:linear-gradient(90deg,transparent 0,#000 9%,#000 91%,transparent 100%);" +
            "animation:jesusPhotoIn 1.4s ease both}" +
        "@media (max-aspect-ratio:4/7){.jesus-full>.jesus-photo{left:0;width:100%;height:100%;transform:none;object-fit:cover;object-position:50% 0;-webkit-mask-image:none;mask-image:none}}" +
        ".jesus-full>.jesus-scrim{position:absolute;z-index:1;left:0;right:0;bottom:0;height:58%;pointer-events:none;" +
            "background:linear-gradient(to top,rgba(5,11,31,.96) 0%,rgba(5,11,31,.82) 38%,rgba(5,11,31,0) 100%)}" +
        "@keyframes jesusPhotoIn{from{opacity:0}to{opacity:1}}" +
        ".jesus-full>.welcome-close{position:absolute;z-index:4;top:14px;right:14px;background:rgba(0,0,0,.5);color:#fff}" +
        ".jesus-full .love-heart{display:none}" +
        ".jesus-full .love-title{font-size:clamp(32px,6.5vw,60px);line-height:1.05;margin:0 0 12px;text-shadow:0 2px 18px rgba(0,0,0,.6)}" +
        ".jesus-full .love-verse{max-width:min(640px,94%);font-size:clamp(15px,2.2vw,18px);margin:0 auto 6px;text-shadow:0 1px 10px rgba(0,0,0,.6)}" +
        ".jesus-full .love-ref{margin-bottom:16px}" +
        ".jesus-full .btn{margin-bottom:4px}" +
        ".jesus-full .love-title,.jesus-full .love-verse,.jesus-full .love-ref,.jesus-full .btn{animation:jesusTextUp .9s ease .7s both}" +
        "@keyframes jesusTextUp{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}" +
        ".jesus-full.jesus-noimg{justify-content:center;background:linear-gradient(180deg,#050b1f,#0b1f4d 65%,#14306f)}" +
        ".jesus-full.jesus-noimg .love-heart{display:block}" +
        "@media (max-height:640px){.jesus-full .love-title{font-size:clamp(26px,6vw,40px);margin-bottom:6px}.jesus-full .love-verse{font-size:14px}.jesus-full .love-ref{margin-bottom:10px}}" +
        "@media (prefers-reduced-motion:reduce){.jesus-full>.jesus-photo,.jesus-full .love-title,.jesus-full .love-verse,.jesus-full .love-ref,.jesus-full .btn{animation:none}}";

    var style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", build);
    } else {
        build();
    }
})();
