/* Rotating photo gallery for unit pages.
   Fades to the next photo every few seconds, with arrows and dots.
   Stops rotating on hover or keyboard focus, and never rotates on its own
   for visitors whose device asks for reduced motion. */
(function () {
    'use strict';
    var DELAY = 6000;
    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    document.querySelectorAll('.gallery').forEach(function (g) {
        var slides = g.querySelectorAll('.slide');
        if (slides.length < 2) { return; }
        var dotsBox = g.querySelector('.g-dots');
        var current = 0, timer = null, paused = false;

        // Show photos in a fresh order on each visit
        var order = Array.prototype.map.call(slides, function (_, i) { return i; });
        for (var i = order.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1)), t = order[i]; order[i] = order[j]; order[j] = t;
        }

        var dots = order.map(function (_, n) {
            var b = document.createElement('button');
            b.type = 'button';
            b.setAttribute('aria-label', 'Photo ' + (n + 1) + ' of ' + order.length);
            b.addEventListener('click', function () { show(n); restart(); });
            dotsBox.appendChild(b);
            return b;
        });

        function show(n) {
            current = (n + order.length) % order.length;
            slides.forEach(function (s, k) { s.classList.toggle('is-on', k === order[current]); });
            dots.forEach(function (d, k) { if (k === current) { d.setAttribute('aria-current', 'true'); } else { d.removeAttribute('aria-current'); } });
            var nextImg = slides[order[(current + 1) % order.length]].querySelector('img');
            if (nextImg) { nextImg.loading = 'eager'; }   // load the next photo early
        }
        function restart() {
            clearInterval(timer);
            if (!still && !paused) { timer = setInterval(function () { show(current + 1); }, DELAY); }
        }

        g.querySelector('.g-prev').addEventListener('click', function () { show(current - 1); restart(); });
        g.querySelector('.g-next').addEventListener('click', function () { show(current + 1); restart(); });
        g.addEventListener('mouseenter', function () { paused = true; restart(); });
        g.addEventListener('mouseleave', function () { paused = false; restart(); });
        g.addEventListener('focusin', function () { paused = true; restart(); });
        g.addEventListener('focusout', function () { paused = false; restart(); });
        g.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowLeft') { show(current - 1); restart(); }
            if (e.key === 'ArrowRight') { show(current + 1); restart(); }
        });
        document.addEventListener('visibilitychange', function () { if (document.hidden) { clearInterval(timer); } else { restart(); } });

        show(0);
        restart();
    });
})();
