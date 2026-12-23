/*
 * NoogaScout night sky
 * Draws the real sky over Ooltewah, Tennessee on a canvas, looking north,
 * and turns it like a time lapse around the North Star.
 * Star positions come from js/stars-data.js (window.NOOGA_STARS).
 * Stays sharp on any screen, pauses in hidden tabs, and holds still
 * for visitors whose device asks for reduced motion.
 */
(function () {
    'use strict';

    var canvas = document.getElementById('night-sky');
    if (!canvas || !canvas.getContext || !window.NOOGA_STARS) { return; }
    var ctx = canvas.getContext('2d');

    // ---- Settings -------------------------------------------------------
    var LAT = 35.07;            // Ooltewah / Apison, degrees north
    var LON = -85.06;           // degrees east (west is negative)
    var SPEED = 360;            // sky time runs 360x real time: one full turn about every 4 minutes
    var FOV = 110;              // degrees across the longer side of the screen
    var POLE_Y = 0.32;          // where the North Star sits, as a share of screen height
    var MAX_FPS = 30;           // smooth enough for a slow sky, easy on phone batteries
    var MILKY_WAY_STARS = 5000; // faint dots that make the Milky Way band
    var MILKY_WAY_GLOWS = 140;  // soft glow patches along the band
    var FAINT_STARS = 6000;     // dim background stars across the whole sky

    var D2R = Math.PI / 180;
    var sinLat = Math.sin(LAT * D2R), cosLat = Math.cos(LAT * D2R);
    var reduceMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

    // ---- Star color from B-V index --------------------------------------
    var COLOR_STOPS = [
        [-0.4, [155, 176, 255]], [0.0, [202, 216, 255]], [0.4, [248, 247, 255]],
        [0.6, [255, 244, 234]], [1.0, [255, 214, 165]], [1.5, [255, 184, 120]], [2.0, [255, 156, 96]]
    ];
    function bvColor(bv) {
        for (var i = 1; i < COLOR_STOPS.length; i++) {
            if (bv <= COLOR_STOPS[i][0]) {
                var a = COLOR_STOPS[i - 1], b = COLOR_STOPS[i];
                var t = (bv - a[0]) / (b[0] - a[0]);
                return [0, 1, 2].map(function (k) { return Math.round(a[1][k] + (b[1][k] - a[1][k]) * t); });
            }
        }
        return COLOR_STOPS[COLOR_STOPS.length - 1][1].slice();
    }

    // ---- Star sprites: one soft dot per color, drawn once ----------------
    var SPRITE = 64, BUCKETS = 12, sprites = [];
    for (var s = 0; s < BUCKETS; s++) {
        var c = bvColor(-0.4 + 2.4 * s / (BUCKETS - 1));
        var sc = document.createElement('canvas');
        sc.width = sc.height = SPRITE;
        var g = sc.getContext('2d');
        var grad = g.createRadialGradient(SPRITE / 2, SPRITE / 2, 0, SPRITE / 2, SPRITE / 2, SPRITE / 2);
        grad.addColorStop(0, 'rgba(255,255,255,1)');
        grad.addColorStop(0.12, 'rgba(' + c + ',0.95)');
        grad.addColorStop(0.3, 'rgba(' + c + ',0.35)');
        grad.addColorStop(1, 'rgba(' + c + ',0)');
        g.fillStyle = grad;
        g.fillRect(0, 0, SPRITE, SPRITE);
        sprites.push(sc);
    }
    function bucketOf(bv) {
        return Math.max(0, Math.min(BUCKETS - 1, Math.round((bv + 0.4) / 2.4 * (BUCKETS - 1))));
    }

    // ---- Catalog stars ---------------------------------------------------
    var raw = window.NOOGA_STARS, stars = [];
    for (var i = 0; i < raw.length; i += 4) {
        var ra = raw[i] / 10 * D2R, dec = raw[i + 1] / 10 * D2R, mag = raw[i + 2] / 10, bv = raw[i + 3] / 100;
        stars.push({
            cra: Math.cos(ra), sra: Math.sin(ra), cdec: Math.cos(dec), sdec: Math.sin(dec),
            size: Math.max(1.1, 5.2 - mag * 0.75),               // sprite size in CSS pixels
            alpha: Math.min(1, Math.max(0.18, 1.05 - mag * 0.14)),
            sprite: sprites[bucketOf(bv)],
            tw: 0.6 + Math.random() * 1.8, ph: Math.random() * 6.283  // twinkle speed and phase
        });
    }

    // ---- Milky Way: faint stars and glow placed along the galactic plane --
    // Galactic to equatorial (J2000)
    var RA_NGP = 192.85948 * D2R, DEC_NGP = 27.12825 * D2R, L_NCP = 122.93192 * D2R;
    function galToEq(l, b) {
        var sb = Math.sin(b), cb = Math.cos(b), d = L_NCP - l;
        var sdec = sb * Math.sin(DEC_NGP) + cb * Math.cos(DEC_NGP) * Math.cos(d);
        var dec = Math.asin(sdec);
        var ra = RA_NGP + Math.atan2(cb * Math.sin(d), sb * Math.cos(DEC_NGP) - cb * Math.sin(DEC_NGP) * Math.cos(d));
        return [ra, dec];
    }
    function gauss() {
        var u = 1 - Math.random(), v = Math.random();
        return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283 * v);
    }
    function galacticLongitude() {
        // more stars toward the galactic center (l = 0)
        var l = (Math.random() * 2 - 1) * Math.PI;
        return Math.random() < 0.45 ? l * Math.random() : l;
    }
    var dust = [];
    for (var m = 0; m < MILKY_WAY_STARS; m++) {
        var l = galacticLongitude();
        var width = 0.07 + 0.06 * Math.cos(l / 2);                // band is wider toward the center
        var eq = galToEq(l, gauss() * width);
        dust.push({
            cra: Math.cos(eq[0]), sra: Math.sin(eq[0]), cdec: Math.cos(eq[1]), sdec: Math.sin(eq[1]),
            alpha: 0.12 + Math.random() * 0.35, size: 0.5 + Math.random() * 0.7
        });
    }
    // Faint stars spread over the whole sky, the ones you only see far from town
    for (var f = 0; f < FAINT_STARS; f++) {
        var fra = Math.random() * 6.283, fdec = Math.asin(Math.random() * 2 - 1);
        dust.push({
            cra: Math.cos(fra), sra: Math.sin(fra), cdec: Math.cos(fdec), sdec: Math.sin(fdec),
            alpha: 0.08 + Math.random() * 0.3, size: 0.5 + Math.random() * 0.6
        });
    }
    var glows = [];
    for (var n = 0; n < MILKY_WAY_GLOWS; n++) {
        var gl = galacticLongitude();
        var eg = galToEq(gl, gauss() * 0.05);
        var center = Math.cos(gl / 2);                             // 1 at galactic center, 0 opposite
        glows.push({
            cra: Math.cos(eg[0]), sra: Math.sin(eg[0]), cdec: Math.cos(eg[1]), sdec: Math.sin(eg[1]),
            rad: (5 + 5 * center) * D2R, a: 0.025 + 0.03 * center,
            col: center > 0.6 ? '255,236,210' : '200,214,255'
        });
    }

    // ---- Time: start from tonight's real sky ------------------------------
    var start = Date.now(), perfStart = performance.now();
    function siderealRadians(ms) {
        var jd = ms / 86400000 + 2440587.5;
        var gmst = 280.46061837 + 360.98564736629 * (jd - 2451545.0);
        return ((gmst + LON) % 360) * D2R;
    }

    // ---- Screen setup -----------------------------------------------------
    var W = 0, H = 0, dpr = 1, scale = 1, cx = 0, cy = 0;
    // Camera looks north, centered on the celestial pole (altitude = latitude)
    var fwd = [0, cosLat, sinLat], up = [0, -sinLat, cosLat];
    function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        W = window.innerWidth; H = window.innerHeight;
        canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
        canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        scale = (Math.max(W, H) / 2) / (2 * Math.tan(FOV / 4 * D2R));
        cx = W / 2; cy = H * POLE_Y;
        draw(lastT);
    }

    // Project a sky object to the screen. Returns false when it is out of view.
    var px = 0, py = 0, alt = 0;
    function project(o, cosL, sinL) {
        var cosH = cosL * o.cra + sinL * o.sra;          // hour angle H = LST - RA
        var sinH = sinL * o.cra - cosL * o.sra;
        var east = -o.cdec * sinH;
        var north = o.sdec * cosLat - o.cdec * cosH * sinLat;
        var upz = o.sdec * sinLat + o.cdec * cosH * cosLat;
        alt = upz;
        if (upz < -0.05) { return false; }               // below the horizon
        var Z = north * fwd[1] + upz * fwd[2];
        if (Z < -0.3) { return false; }                  // behind the viewer
        var Y = north * up[1] + upz * up[2];
        var k = 2 / (1 + Z) * scale;                     // stereographic projection
        px = cx + east * k; py = cy - Y * k;
        return px > -40 && px < W + 40 && py > -40 && py < H + 40;
    }

    // ---- Shooting stars ----------------------------------------------------
    var meteor = null, nextMeteor = 6000 + Math.random() * 10000;
    function drawMeteor(t) {
        if (!meteor && t > nextMeteor) {
            var ang = (200 + Math.random() * 60) * D2R;
            meteor = { x: W * (0.2 + Math.random() * 0.7), y: H * (0.05 + Math.random() * 0.3),
                dx: Math.cos(ang), dy: -Math.sin(ang), len: 120 + Math.random() * 120, t0: t, dur: 900 };
        }
        if (!meteor) { return; }
        var p = (t - meteor.t0) / meteor.dur;
        if (p >= 1) { meteor = null; nextMeteor = t + 8000 + Math.random() * 14000; return; }
        var hx = meteor.x + meteor.dx * meteor.len * 2 * p, hy = meteor.y + meteor.dy * meteor.len * 2 * p;
        var tx = hx - meteor.dx * meteor.len, ty = hy - meteor.dy * meteor.len;
        var fade = Math.sin(p * Math.PI);
        var lg = ctx.createLinearGradient(hx, hy, tx, ty);
        lg.addColorStop(0, 'rgba(255,255,255,' + 0.85 * fade + ')');
        lg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.strokeStyle = lg; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(tx, ty); ctx.stroke();
    }

    // ---- Drawing ------------------------------------------------------------
    var lastT = 0;
    function draw(t) {
        var still = reduceMotion && reduceMotion.matches;
        var skyTime = still ? start : start + t * SPEED;
        var lst = siderealRadians(skyTime);
        var cosL = Math.cos(lst), sinL = Math.sin(lst);
        ctx.clearRect(0, 0, W, H);

        // Milky Way glow
        ctx.globalCompositeOperation = 'lighter';
        for (var a = 0; a < glows.length; a++) {
            var gw = glows[a];
            if (!project(gw, cosL, sinL)) { continue; }
            var r = gw.rad * scale * 2;
            var rg = ctx.createRadialGradient(px, py, 0, px, py, r);
            rg.addColorStop(0, 'rgba(' + gw.col + ',' + gw.a * Math.min(1, alt * 4 + 0.3) + ')');
            rg.addColorStop(1, 'rgba(' + gw.col + ',0)');
            ctx.fillStyle = rg;
            ctx.fillRect(px - r, py - r, r * 2, r * 2);
        }
        // Milky Way faint stars
        ctx.fillStyle = '#dfe6ff';
        for (var b = 0; b < dust.length; b++) {
            var d = dust[b];
            if (!project(d, cosL, sinL)) { continue; }
            ctx.globalAlpha = d.alpha;
            ctx.fillRect(px, py, d.size, d.size);
        }
        // Catalog stars, with twinkle that grows near the horizon like real air
        var tsec = t / 1000;
        for (var c2 = 0; c2 < stars.length; c2++) {
            var st = stars[c2];
            if (!project(st, cosL, sinL)) { continue; }
            var horizon = Math.max(0, Math.min(1, alt * 3));  // dimmer low in the sky
            var twinkle = still ? 1 : 0.82 + 0.18 * Math.sin(tsec * st.tw * (2 - horizon) + st.ph);
            ctx.globalAlpha = st.alpha * twinkle * (0.35 + 0.65 * horizon);
            var sz = st.size * 2.2;
            ctx.drawImage(st.sprite, px - sz / 2, py - sz / 2, sz, sz);
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
        if (!still) { drawMeteor(t); }
    }

    var lastFrame = 0;
    function frame(now) {
        if (reduceMotion && reduceMotion.matches) { return; }
        if (now - lastFrame >= 1000 / MAX_FPS - 2) {
            lastFrame = now;
            lastT = now - perfStart;
            draw(lastT);
        }
        requestAnimationFrame(frame);
    }

    window.addEventListener('resize', resize);
    if (reduceMotion && reduceMotion.addEventListener) {
        reduceMotion.addEventListener('change', function () {
            if (reduceMotion.matches) { draw(lastT); } else { requestAnimationFrame(frame); }
        });
    }
    resize();
    requestAnimationFrame(frame);
})();
