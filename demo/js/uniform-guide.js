/*
 * NoogaScout Uniform Guide
 * An illustrated uniform that turns (front, left sleeve, back, right sleeve).
 * Pick a uniform, tick ranks and awards, and each one appears in its place.
 * Pins point to each item; tap one to learn where it goes and why.
 *
 * Patches are plain shapes and colors only. They are not copies of the
 * official emblem artwork.
 * Placement follows Scouting America's Guide to Awards and Insignia and the
 * uniform inspection sheets (2024 to 2025 editions).
 */
(function () {
    'use strict';
    var root = document.getElementById('uniform-guide');
    if (!root) { return; }

    var UNIT = root.getAttribute('data-unit') || 'pack';          // pack, troop147, troop1147
    var UNIT_NUMBER = root.getAttribute('data-number') || '3147';
    var stillMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ---------------------------------------------------------------- data
    var CUB_RANKS = [
        { id: 'lion', name: 'Lion', grade: 'kindergarten', color: '#e8b21c' },
        { id: 'tiger', name: 'Tiger', grade: '1st grade', color: '#ef7d1d' },
        { id: 'wolf', name: 'Wolf', grade: '2nd grade', color: '#d23b30' },
        { id: 'bear', name: 'Bear', grade: '3rd grade', color: '#3a86c8' }
    ];
    var SCOUT_RANKS = [
        { id: 'aol', name: 'Arrow of Light Scout', short: 'AOL' },
        { id: 'scout', name: 'Scout', short: 'S', img: 'rank-scout' },
        { id: 'tenderfoot', name: 'Tenderfoot', short: 'T', img: 'rank-tenderfoot' },
        { id: 'second', name: 'Second Class', short: '2C', img: 'rank-second-class' },
        { id: 'first', name: 'First Class', short: '1C', img: 'rank-first-class' },
        { id: 'star', name: 'Star', short: '', img: 'rank-star' },
        { id: 'life', name: 'Life', short: '', img: 'rank-life' },
        { id: 'eagle', name: 'Eagle Scout', short: '', img: 'rank-eagle' }
    ];
    // Youth leadership position patches (both troops). img is the file in assets/patches.
    var POSITIONS = [
        { id: 'none', name: 'None' },
        { id: 'spl', name: 'Senior Patrol Leader', img: 'senior-patrol-leader' },
        { id: 'aspl', name: 'Assistant Senior Patrol Leader', img: 'assistant-senior-patrol-leader' },
        { id: 'pl', name: 'Patrol Leader', img: 'patrol-leader' },
        { id: 'apl', name: 'Assistant Patrol Leader', img: 'assistant-patrol-leader' },
        { id: 'troopguide', name: 'Troop Guide', img: 'troop-guide' },
        { id: 'instructor', name: 'Instructor', img: 'instructor' },
        { id: 'denchief', name: 'Den Chief', img: 'den-chief' },
        { id: 'jasm', name: 'Junior Assistant Scoutmaster', img: 'junior-assistant-scoutmaster' },
        { id: 'scribe', name: 'Scribe', img: 'scribe' },
        { id: 'qm', name: 'Quartermaster', img: 'quartermaster' },
        { id: 'librarian', name: 'Librarian', img: 'librarian' },
        { id: 'bugler', name: 'Bugler', img: 'bugler' },
        { id: 'chaplainaide', name: 'Chaplain Aide', img: 'chaplain-aide' },
        { id: 'historian', name: 'Troop Historian', img: 'troop-historian' },
        { id: 'webmaster', name: 'Webmaster', img: 'webmaster' },
        { id: 'oeg', name: 'Outdoor Ethics Guide', img: 'outdoor-ethics-guide' }
    ];
    // Adult position patches: the pack's on the Pack pages, the troops' on both Troop pages.
    var ROLES = UNIT === 'pack' ? [
        { id: 'cubmaster', name: 'Cubmaster', loop: 'blue', img: 'cubmaster' },
        { id: 'acm', name: 'Assistant Cubmaster', loop: 'blue', img: 'assistant-cubmaster' },
        { id: 'denleader', name: 'Den Leader', loop: 'blue', img: 'den-leader' },
        { id: 'adl', name: 'Assistant Den Leader', loop: 'blue', img: 'assistant-den-leader' },
        { id: 'packcc', name: 'Pack Committee Chair', loop: 'blue', img: 'pack-committee-chair' },
        { id: 'packcom', name: 'Pack Committee', loop: 'blue', img: 'pack-committee' }
    ] : [
        { id: 'scoutmaster', name: 'Scoutmaster', loop: 'green', img: 'scoutmaster' },
        { id: 'asm', name: 'Assistant Scoutmaster', loop: 'green', img: 'assistant-scoutmaster' },
        { id: 'troopcc', name: 'Troop Committee Chair', loop: 'green', img: 'troop-committee-chair' },
        { id: 'troopcom', name: 'Troop Committee', loop: 'green', img: 'troop-committee' },
        { id: 'chaplain', name: 'Chaplain', loop: 'green', img: 'chaplain' },
        { id: 'urec', name: 'Unit Religious Emblems Coordinator', loop: 'green', img: 'religious-emblems-coordinator' }
    ];
    // Folder the site lives in, taken from the model's address (assets/models/...)
    var BASE = (root.getAttribute('data-model') || 'assets/models/field-shirt.glb').replace(/assets\/models\/.*$/, '');
    function patchUrl(img) { return BASE + 'assets/patches/' + img + '.webp'; }
    var KNOTS = [
        { id: 'eagle', name: 'Eagle Scout', a: '#b3202a', b: '#ffffff', c: '#1f3f8f' },
        { id: 'aol', name: 'Arrow of Light', a: '#2a5db0', b: '#e8c34a' },
        { id: 'relyouth', name: 'Religious Emblem (youth)', a: '#6b3fa0', b: '#e9e3f5' },
        { id: 'reladult', name: 'Religious Emblem (adult)', a: '#e9e3f5', b: '#6b3fa0' },
        { id: 'sta', name: "Scouter's Training Award", a: '#2e7d4f', b: '#e8c34a' },
        { id: 'dam', name: 'District Award of Merit', a: '#1f3f8f', b: '#e8c34a' }
    ];
    var RELIGIOUS_WHY = 'Earned through a faith-based program, for example the United Methodist God and Me, God and Family, God and Church or God and Life emblems. Every faith shares the same youth knot: a silver knot on purple. The faith\'s own medal can be worn instead on formal occasions.';
    var LOOP_COLORS = { blue: '#2a5db0', green: '#5a6b2e', silver: '#b9c0c8', gold: '#c9a227' };
    var LOOP_NAMES = { blue: 'Blue loops: Cub Scouting, including Webelos and Arrow of Light Scouts in the tan shirt', green: 'Olive green loops: Scouts BSA (all members of a troop)', silver: 'Silver loops: council, district and chartered organization representatives' };
    var NECKERCHIEF = { lion: '#e8b21c', tiger: '#ef7d1d', wolf: '#f2c51c', bear: '#73b5e6' };
    var UNIT_COLOR = { pack: '#1f4f9c', troop147: '#a3141e', troop1147: '#5b2a86' };

    var SHIRT = {
        cub: { fill: '#24447f', dark: '#16305c', light: '#3a5d9c', stitch: '#0f2347' },
        tan: { fill: '#c6b086', dark: '#a58f66', light: '#dccaa2', stitch: '#8c7650' }
    };

    // --------------------------------------------------------------- state
    var state = {
        uniform: UNIT === 'pack' ? 'cub' : 'scout',
        cubRanks: { lion: true, tiger: true, wolf: false, bear: false },
        webelos: false, cubAol: false, den: '3', denner: false, cubMedal: false,
        rank: UNIT === 'pack' ? 'aol' : 'first', aolEarned: true, patrol: true, position: 'none',
        oa: false, sash: 'none', medal: false, kerchief: true,
        role: UNIT === 'pack' ? 'cubmaster' : 'scoutmaster', trained: true,
        knots: { eagle: true }, woodbadge: false, adultOa: false, tempPatch: false, adultSash: 'none'
    };
    var selected = null, lastIds = {};

    // ------------------------------------------------------------- helpers
    function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    function rankById(id) { for (var i = 0; i < SCOUT_RANKS.length; i++) { if (SCOUT_RANKS[i].id === id) { return SCOUT_RANKS[i]; } } return null; }
    function find(list, id) { for (var i = 0; i < list.length; i++) { if (list[i].id === id) { return list[i]; } } return list[0]; }
    function isTan() { return state.uniform !== 'cub'; }
    // The unit number follows the page: 3147 on the Pack pages, 147 on Troop 147's, 1147 on Troop 1147's, for every uniform.
    // The sash being worn: Scouts may wear either sash; adults only the Order of the Arrow sash.
    function sashKind() {
        if (state.uniform === 'scout' && state.rank !== 'aol') { return state.sash; }
        if (state.uniform === 'adult') { return state.adultSash === 'oa' ? 'oa' : 'none'; }
        return 'none';
    }
    function numberFor() { return UNIT_NUMBER; }
    function troopNumbers() { return UNIT !== 'pack'; }   // troops: green on tan; the pack: white on red
    function loopColor() {
        if (state.uniform === 'adult') { return find(ROLES, state.role).loop; }
        if (state.uniform === 'scout') { return state.rank === 'aol' ? 'blue' : 'green'; }
        return null;
    }

    // ------------------------------------------------------ patch drawings
    // Each returns SVG centered on 0,0. The "soft" filter keeps them gentle.
    function stitched(shape, fill, edge) {
        return '<g filter="url(#ug-soft)">' + shape.replace('FILL', fill).replace('EDGE', edge) + '</g>';
    }
    var P = {
        diamond: function (fill, edge, s) {
            s = s || 17;
            return stitched('<path d="M0 -' + s + ' L' + s + ' 0 L0 ' + s + ' L-' + s + ' 0 Z" fill="FILL" stroke="EDGE" stroke-width="2.5"/>', fill, edge) +
                '<path d="M0 -' + (s - 6) + ' L' + (s - 6) + ' 0 L0 ' + (s - 6) + ' L-' + (s - 6) + ' 0 Z" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1.2"/>';
        },
        oval: function (fill, edge, w, h) {
            return stitched('<ellipse rx="' + w + '" ry="' + h + '" fill="FILL" stroke="EDGE" stroke-width="2.5"/>', fill, edge) +
                '<ellipse rx="' + (w - 6) + '" ry="' + (h - 6) + '" fill="none" stroke="rgba(255,255,255,.3)" stroke-width="1.2"/>';
        },
        circle: function (fill, edge, r, text, ink) {
            return stitched('<circle r="' + r + '" fill="FILL" stroke="EDGE" stroke-width="2.5"/>', fill, edge) +
                '<circle r="' + (r - 5) + '" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="1"/>' +
                (text ? '<text y="3.5" text-anchor="middle" font-size="' + (text.length > 2 ? 7.5 : 10) + '" font-weight="700" fill="' + (ink || '#3d2f12') + '" font-family="Arial,sans-serif">' + esc(text) + '</text>' : '');
        },
        star: function () {
            return P.circle('#d9c79c', '#b48a1e', 16) +
                '<path d="M0 -10 L2.9 -3.1 L10 -3.1 L4.3 1.2 L6.4 8.1 L0 4 L-6.4 8.1 L-4.3 1.2 L-10 -3.1 L-2.9 -3.1 Z" fill="#c99a1e" filter="url(#ug-soft)"/>';
        },
        heart: function () {
            return stitched('<path d="M0 14 C-20 0 -18 -16 -8 -15 C-4 -15 -1 -12 0 -9 C1 -12 4 -15 8 -15 C18 -16 20 0 0 14 Z" fill="FILL" stroke="EDGE" stroke-width="2.5"/>', '#b3202a', '#d4a52a');
        },
        eagle: function () {
            return stitched('<rect x="-20" y="-13" width="40" height="26" rx="6" fill="FILL" stroke="EDGE" stroke-width="2.5"/>', '#b3202a', '#e8e8e8') +
                '<g filter="url(#ug-soft)"><rect x="-13" y="-3" width="26" height="4" fill="#ffffff"/><rect x="-13" y="2" width="26" height="4" fill="#1f3f8f"/></g>';
        },
        aol: function () {
            // Tan strip with a blue border, gold rising sun with rays, gold arrow pointing right.
            var cx = 0, cy = 3.5, top = -5.6;
            var rays = [162, 138, 114, 90, 66, 42, 18].map(function (a) {
                var r = a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), t = Math.min(13, (cy - top) / s);
                return 'M' + (cx + 5.8 * c).toFixed(2) + ' ' + (cy - 5.8 * s).toFixed(2) + ' L' + (cx + t * c).toFixed(2) + ' ' + (cy - t * s).toFixed(2);
            }).join(' ');
            var fl = [-14.6, -12.3, -10].map(function (x) { return 'M' + x + ' 3.5 L' + (x - 2.2) + ' 1.5 M' + x + ' 3.5 L' + (x - 2.2) + ' 5.5'; }).join(' ');
            return '<g transform="scale(1.05)" filter="url(#ug-soft)">' +
                '<rect x="-22" y="-8.7" width="44" height="17.4" rx="1.2" fill="#cdb27a"/>' +
                '<rect x="-20.6" y="-7.3" width="41.2" height="14.6" rx="1" fill="#c4a674" stroke="#2f5fc4" stroke-width="2.2"/>' +
                '<path d="M-4.8 3.5 A4.8 4.8 0 0 1 4.8 3.5" fill="none" stroke="#f2b42a" stroke-width="1.1"/>' +
                '<path d="' + rays + '" stroke="#f2b42a" stroke-width="1.3"/>' +
                '<path d="M-16.5 3.5 H14" stroke="#f2b42a" stroke-width="1.1"/>' +
                '<path d="' + fl + '" stroke="#f2b42a" stroke-width="1" fill="none"/>' +
                '<path d="M13.4 1.1 L18.4 3.5 L13.4 5.9 L14.6 3.5 Z" fill="#f2b42a"/></g>';
        },
        aolPin: function () {
            return '<g filter="url(#ug-soft)"><circle r="6" fill="#e0c25a" stroke="#8a6a12" stroke-width="1.2"/><path d="M-4 0 H3 M1 -2 L4 0 L1 2" stroke="#6d530d" stroke-width="1.2" fill="none"/></g>';
        },
        webelos: function () {
            // Upright tan oval with a darker edge, gold diamond outline, blue fleur-de-lis with a gold center petal.
            return '<g transform="scale(1.2)" filter="url(#ug-soft)">' +
                '<ellipse rx="16" ry="20" fill="#cbb68c" stroke="#9a7b50" stroke-width="2.6"/>' +
                '<path d="M0 -14.5 L13 0 L0 14.5 L-13 0 Z" fill="none" stroke="#e3a82a" stroke-width="1.5"/>' +
                '<path d="M-0.8 2 C-3 -3 -9.5 -4.5 -11 0 C-11.6 2.3 -10 4.6 -8.4 3.8 C-8.9 2.2 -8 1.2 -6.6 1.6 C-4.8 2.2 -3.4 4 -2.6 6.4 Z" fill="#6f9bd1"/>' +
                '<path d="M0.8 2 C3 -3 9.5 -4.5 11 0 C11.6 2.3 10 4.6 8.4 3.8 C8.9 2.2 8 1.2 6.6 1.6 C4.8 2.2 3.4 4 2.6 6.4 Z" fill="#6f9bd1"/>' +
                '<path d="M0 -5 C2.2 -2 3.2 2 2.7 5 C2.3 7.5 1.2 9.5 0 11.5 C-1.2 9.5 -2.3 7.5 -2.7 5 C-3.2 2 -2.2 -2 0 -5 Z" fill="#5f8dc8"/>' +
                '<path d="M0 -12.5 C2.6 -8.5 3.1 -4.2 1.7 -1.2 L0 2.2 L-1.7 -1.2 C-3.1 -4.2 -2.6 -8.5 0 -12.5 Z" fill="#e3a82a"/>' +
                '<path d="M0 6.2 C1.1 7.6 1.1 9 0 10.6 C-1.1 9 -1.1 7.6 0 6.2 Z" fill="#e3a82a"/></g>';
        },
        crest: function () {
            // Round navy badge with a purple edge, a white rope ring tied in a square knot at the bottom, white fleur-de-lis.
            var W = '#f4f4f6';
            return '<g filter="url(#ug-soft)">' +
                '<circle r="13.6" fill="#2b2a72" stroke="#6b2d9c" stroke-width="1.3"/>' +
                // rope ring, open at the bottom where the knot is
                '<path d="M-4.9 9.4 A10.6 10.6 0 1 1 4.9 9.4" fill="none" stroke="' + W + '" stroke-width="1.15"/>' +
                // square knot at the bottom
                '<path d="M-4.9 9.4 C-2.6 9.3 -0.6 9.3 0.6 9.45 C2.7 9.7 2.7 11.6 0.6 11.75 C-1 11.85 -2.8 12 -4.1 12.7 M4.9 9.4 C2.6 9.3 0.6 9.3 -0.6 9.45 C-2.7 9.7 -2.7 11.6 -0.6 11.75 C1 11.85 2.8 12 4.1 12.7" fill="none" stroke="' + W + '" stroke-width="0.95"/>' +
                // fleur-de-lis
                '<path d="M0 -9.2 C2.2 -6.4 2.6 -2.6 1.2 1.2 L0 4 L-1.2 1.2 C-2.6 -2.6 -2.2 -6.4 0 -9.2 Z" fill="' + W + '"/>' +
                '<path d="M0 -6.6 V0.8" stroke="#2b2a72" stroke-width="0.5"/>' +
                '<path d="M-1.2 1.6 C-3 -1.4 -6.6 -3.6 -8 -1.4 C-8.8 0 -8.2 1.6 -6.9 1.9 C-7.4 0.6 -6.7 -0.4 -5.6 -0.1 C-4 0.4 -3.1 2.4 -2.4 4.2 Z" fill="' + W + '"/>' +
                '<path d="M1.2 1.6 C3 -1.4 6.6 -3.6 8 -1.4 C8.8 0 8.2 1.6 6.9 1.9 C7.4 0.6 6.7 -0.4 5.6 -0.1 C4 0.4 3.1 2.4 2.4 4.2 Z" fill="' + W + '"/>' +
                '<rect x="-3.4" y="1.4" width="6.8" height="1.3" rx="0.6" fill="' + W + '"/>' +
                '<path d="M-0.9 2.7 L0 6.6 L0.9 2.7 Z M-1.5 2.7 C-1.8 4.2 -3 5.3 -4.2 5.3 C-3.5 4.5 -2.9 3.6 -2.7 2.7 Z M1.5 2.7 C1.8 4.2 3 5.3 4.2 5.3 C3.5 4.5 2.9 3.6 2.7 2.7 Z" fill="' + W + '"/>' +
                '<circle cx="-6.4" cy="-1.6" r="0.45" fill="#2b2a72"/><circle cx="6.4" cy="-1.6" r="0.45" fill="#2b2a72"/>' +
                '</g>';
        },
        nameplate: function () {
            return '<g><rect x="-22" y="-6" width="44" height="12" rx="2" fill="#141414"/><rect x="-22" y="-6" width="44" height="3" rx="1" fill="rgba(255,255,255,.15)"/>' +
                '<text y="3" text-anchor="middle" font-size="7" fill="#fff" font-family="Arial,sans-serif" letter-spacing=".4">YOUR NAME</text></g>';
        },
        strip: function (cub) {
            // The words are squeezed to fit inside the border whatever font the browser has.
            var word = cub ? 'CUB SCOUTS' : 'SCOUTING AMERICA', fit = cub ? 44 : 56;
            return stitched('<rect x="-32" y="-5.5" width="64" height="11" rx="2" fill="FILL" stroke="EDGE" stroke-width="1.5"/>', cub ? '#24447f' : '#d6c398', cub ? '#e8c34a' : '#b3202a') +
                '<text y="2.6" text-anchor="middle" font-size="' + (cub ? 6.4 : 5.6) + '" font-weight="700" fill="' + (cub ? '#e8c34a' : '#b3202a') + '" font-family="Arial,sans-serif" textLength="' + fit + '" lengthAdjust="spacingAndGlyphs">' + word + '</text>';
        },
        flag: function () {
            // U.S. flag, 10:19 proportions: 13 stripes, canton over the top 7 stripes, 50 stars (rows of 6 and 5).
            // Scouting America wears it in standard orientation: stars at the upper left as you look at it.
            var W = 38, H = 20, x0 = -W / 2, y0 = -H / 2, sh = H / 13, cw = W * 0.4, chh = sh * 7;
            var s = '<g><rect x="' + x0 + '" y="' + y0 + '" width="' + W + '" height="' + H + '" fill="#fff"/>';
            for (var i = 0; i < 13; i += 2) { s += '<rect x="' + x0 + '" y="' + (y0 + i * sh).toFixed(3) + '" width="' + W + '" height="' + sh.toFixed(3) + '" fill="#b22234"/>'; }
            s += '<rect x="' + x0 + '" y="' + y0 + '" width="' + cw + '" height="' + chh.toFixed(3) + '" fill="#3c3b6e"/>';
            var star = function (cx, cy, r) {
                var p = '';
                for (var k = 0; k < 10; k++) {
                    var a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.38 : r;
                    p += (k ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(3) + ' ' + (cy + Math.sin(a) * rr).toFixed(3);
                }
                return p + 'Z';
            };
            var d = '';
            for (var row = 0; row < 9; row++) {
                var n = row % 2 ? 5 : 6;
                for (var c = 0; c < n; c++) {
                    d += star(x0 + cw / 12 * (row % 2 ? 2 * c + 2 : 2 * c + 1), y0 + chh / 10 * (row + 1), 0.42);
                }
            }
            s += '<path d="' + d + '" fill="#fff"/>';
            return s + '<rect x="' + (x0 - 1) + '" y="' + (y0 - 1) + '" width="' + (W + 2) + '" height="' + (H + 2) + '" rx="1" fill="none" stroke="#e9e4d6" stroke-width="1.5"/></g>';
        },
        fdl: function (x, y, s) {
            return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" fill="#e6c41f">' +
                '<path d="M0 -5 C1.4 -3.4 1.5 -1.2 0.6 0.8 L0 2 L-0.6 0.8 C-1.5 -1.2 -1.4 -3.4 0 -5 Z"/>' +
                '<path d="M-0.6 0.6 C-1.5 -1 -3.6 -2 -4.2 -0.6 C-4.5 0.3 -4 1 -3.4 1 C-3.6 0.3 -3.2 -0.2 -2.6 0.1 C-1.9 0.5 -1.5 1.3 -1.2 2.2 Z"/>' +
                '<path d="M0.6 0.6 C1.5 -1 3.6 -2 4.2 -0.6 C4.5 0.3 4 1 3.4 1 C3.6 0.3 3.2 -0.2 2.6 0.1 C1.9 0.5 1.5 1.3 1.2 2.2 Z"/>' +
                '<rect x="-1.8" y="1" width="3.6" height="0.9" rx="0.4"/><path d="M-0.6 1.9 L0 4 L0.6 1.9 Z"/></g>';
        },
        council: function () {
            // Cherokee Area Council shoulder patch: red barn under a yellow sun, trees, grass, arched red council name.
            var shape = 'M-26 -2 Q-25 -7 -18 -8.8 Q0 -13.6 18 -8.8 Q25 -7 26 -2 L22 9 Q21.2 11 18.6 11 L-18.6 11 Q-21.2 11 -22 9 Z';
            var tree = function (cx, cy, r, f) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + f + '"/>'; };
            var trees = [[-23, 2.6, 3], [-19.5, 1.2, 3.2], [-15.5, 2.2, 3], [-12, 1.6, 3], [-9.4, 3, 2.4], [12.8, 1.8, 2.6], [16.2, 0.8, 3], [19.8, 1.8, 3], [23.4, 2.8, 2.8]]
                .map(function (t, i) { return tree(t[0], t[1], t[2], i % 2 ? '#2e8a3c' : '#1f6b2e'); }).join('');
            var sheep = [[1.2, 7.6], [2.8, 7.9], [4.4, 7.6], [6, 7.9]].map(function (p) { return '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="0.9" ry="0.6" fill="#e9e9e9"/>'; }).join('');
            return '<g filter="url(#ug-soft)">' +
                '<defs><clipPath id="ug-csp"><path d="' + shape + '"/></clipPath>' +
                '<path id="ug-csp-arc" d="M-22.4 -1.2 Q0 -13.4 22.4 -1.2"/></defs>' +
                '<g clip-path="url(#ug-csp)">' +
                '<rect x="-27" y="-14" width="54" height="26" fill="#a9cdea"/>' +
                '<circle cx="0" cy="-9.4" r="4.2" fill="#f2e046"/>' +
                trees +
                '<rect x="-27" y="5.6" width="54" height="7" fill="#3cb04c"/>' +
                '<g transform="translate(0 1.3)">' +
                '<rect x="-10.5" y="-0.6" width="14.2" height="7.6" fill="#8b1c25"/>' +
                '<path d="M-11.2 -0.4 L-5.6 -7.4 L6.6 -7.4 L3.6 -0.4 Z" fill="#1e1e22"/>' +
                '<path d="M3.6 -0.4 L6.6 -7.4 L11.6 -0.4 V7 H3.6 Z" fill="#9b222c"/>' +
                '<rect x="6.2" y="2.2" width="3.2" height="4.8" fill="#4a4a4e"/>' +
                '<text x="-1.6" y="-4.2" text-anchor="middle" font-size="2.5" font-weight="700" font-style="italic" fill="#fff" font-family="Arial,sans-serif">SEE</text>' +
                '<text x="-2.6" y="-1.3" text-anchor="middle" font-size="2" font-weight="700" font-style="italic" fill="#fff" font-family="Arial,sans-serif">ROCK CITY</text>' +
                sheep + '</g>' + P.fdl(-15, 1.4, 0.6) + P.fdl(16.6, 1.2, 0.6) +
                '</g>' +
                '<text font-size="3" font-weight="700" fill="#d3222b" font-family="Arial,sans-serif" letter-spacing=".15"><textPath href="#ug-csp-arc" startOffset="50%" text-anchor="middle">CHEROKEE AREA COUNCIL</textPath></text>' +
                '<path d="' + shape + '" fill="none" stroke="#7a1820" stroke-width="1.8"/>' +
                '<path d="' + shape + '" fill="none" stroke="rgba(255,255,255,.25)" stroke-width=".5" stroke-dasharray="0.9 0.9"/></g>';
        },
        numerals: function (num, troop) {
            // One patch per digit, sewn edge to edge, with a border stitched just inside the edge.
            // Pack: white number on red. Troop (Scout tan): green number on tan.
            var w = 10, s = '', x0 = -(num.length * w) / 2 + w / 2;
            var bg = troop ? '#d2bd8f' : '#b51f2a', edge = troop ? '#2f5a32' : '#8e1620', ink = troop ? '#2f5a32' : '#f2f2f2';
            for (var i = 0; i < num.length; i++) {
                s += '<g transform="translate(' + (x0 + i * w) + ' 0)"><rect x="-5" y="-8" width="10" height="16" rx="0.6" fill="' + bg + '" stroke="' + edge + '" stroke-width=".6"/>' +
                    '<rect x="-3.9" y="-6.9" width="7.8" height="13.8" rx="0.4" fill="none" stroke="' + edge + '" stroke-width=".7"/>' +
                    '<text y="4.4" text-anchor="middle" font-size="12" font-weight="900" fill="' + ink + '" font-family="Arial Black,Arial,sans-serif">' + num[i] + '</text></g>';
            }
            return s;
        },
        den: function (n) {
            return '<g><rect x="-7" y="-8" width="14" height="16" rx="2" fill="#e8c34a"/><text y="4.5" text-anchor="middle" font-size="12" font-weight="700" fill="#16305c" font-family="Arial,sans-serif">' + esc(n) + '</text></g>';
        },
        flap: function (fill, edge) {
            return stitched('<path d="M-34 -10 H34 V2 L0 12 L-34 2 Z" fill="FILL" stroke="EDGE" stroke-width="2"/>', fill, edge);
        },
        medal: function () {
            return '<g filter="url(#ug-soft)"><rect x="-5" y="-12" width="10" height="9" fill="#6b3fa0"/><rect x="-1" y="-12" width="2" height="9" fill="#e9e3f5"/><circle cy="4" r="6" fill="#d9dde3" stroke="#8a8f96" stroke-width="1"/></g>';
        },
        knot: function (k) {
            // Square knot strip: two interlocked bights, two rope ends on each side
            var rope = k.b, edge = 'rgba(0,0,0,.4)';
            var A = 'M-10.5 -1.7 H0.4 C4.4 -1.7 4.4 1.7 0.4 1.7 H-10.5';   // left rope, bends back at the right
            var B = 'M10.5 -1.7 H-0.4 C-4.4 -1.7 -4.4 1.7 -0.4 1.7 H10.5';  // right rope, bends back at the left
            var over = 'M-0.8 1.7 H1.2 C2.6 1.7 3.6 1.1 3.9 0.2';             // left rope passes back over the right one
            function strand(d, w) { return '<path d="' + d + '" stroke="' + edge + '" stroke-width="' + (w + 0.8) + '" fill="none" stroke-linecap="round"/><path d="' + d + '" stroke="' + rope + '" stroke-width="' + w + '" fill="none" stroke-linecap="round"/>'; }
            return '<g filter="url(#ug-soft)"><rect x="-12" y="-5" width="24" height="10" rx="1.2" fill="' + k.a + '" stroke="' + rope + '" stroke-width=".8"/>' +
                (k.c ? '<rect x="-11.6" y="2.6" width="23.2" height="2" fill="' + k.c + '"/>' : '') +
                strand(A, 1.3) + strand(B, 1.3) + strand(over, 1.3) + '</g>';
        },
        ovalPhoto: function (img, w, h) {
            // Picture of a real oval rank badge
            return '<image href="' + patchUrl(img) + '" x="' + (-w / 2) + '" y="' + (-h / 2) + '" width="' + w + '" height="' + h + '"/>';
        },
        hanger: function () {
            // Button tab: a short loop over the pocket button that the temporary patch hangs from
            return '<g><rect x="-3.4" y="-4.2" width="6.8" height="9.4" rx="1.6" fill="#3a3a3a" fill-opacity=".85"/>' +
                '<rect x="-2.4" y="-3.2" width="4.8" height="7.4" rx="1" fill="none" stroke="rgba(255,255,255,.3)" stroke-width=".5"/>' +
                '<circle cy="-1.4" r="2.3" fill="#e2d8bf" stroke="#9c8c66" stroke-width=".6"/></g>';
        },
        photo: function (img, r) {
            // Picture of the real patch, cut to a circle
            return '<image href="' + patchUrl(img) + '" x="' + (-r) + '" y="' + (-r) + '" width="' + (2 * r) + '" height="' + (2 * r) + '"/>';
        },
        trained: function () {
            return '<g><rect x="-14" y="-4.5" width="28" height="9" rx="1.5" fill="#d6c398" stroke="#b3202a" stroke-width="1.2"/><text y="3" text-anchor="middle" font-size="6" font-weight="700" fill="#b3202a" font-family="Arial,sans-serif">TRAINED</text></g>';
        },
        flapColor: function () { return P.flap('#1f3f8f', '#e8c34a'); },
        patrol: function (aol) { return P.circle(aol ? '#2a5db0' : '#d6c398', aol ? '#e8c34a' : '#2e7d4f', 14, 'PATROL', aol ? '#fff' : '#2e7d4f'); }
    };

    // ------------------------------------------------------------ items
    // Every item: view (front, left, back, right), x, y, svg, name, where, why.
    function items() {
        var list = [], cub = state.uniform === 'cub', tan = isTan();
        function add(o) { list.push(o); }

        // Front of shirt (viewer's right is the wearer's LEFT side)
        var kRows = state.uniform === 'adult' ? Math.ceil(KNOTS.filter(function (k) { return state.knots[k.id]; }).length / 3) : 0;
        add({ id: 'crest', view: 'front', x: 253, y: Math.min(165, 181.3 - (kRows - 1) * 11), svg: P.crest(), name: 'World Crest',
            where: 'Centered over the left pocket, halfway between the shoulder seam and the top of the pocket.',
            why: 'Worn by every registered youth member and adult leader to show membership in world Scouting.' });
        add({ id: 'strip', view: 'front', x: 147, y: 197, svg: P.strip(cub), name: 'Program strip',
            where: 'Directly above the right pocket. Most shirts come with it sewn on.',
            why: 'Identifies the program. The name plate and any interpreter strip or jamboree patch sit above it.' });
        if (state.uniform === 'adult') add({ id: 'name', view: 'front', x: 147, y: 182, svg: P.nameplate(), name: 'Name plate',
            where: 'Centered above the program strip, over the right pocket.',
            why: 'Optional, but handy at camp and big events.' });

        if (cub) {
            // Fixed diamond on the left pocket: Lion at the top, Tiger left, Wolf right, Bear at the bottom.
            // Spacing equals the badge's half-width (14 plus stroke) so the four touch edge to edge.
            var D = 15.6;
            var SPOT = { lion: [0, -D, 'top'], tiger: [-D, 0, 'left'], wolf: [D, 0, 'right'], bear: [0, D, 'bottom'] };
            if (state.webelos) {
                add({ id: 'webelos', view: 'front', x: 253, y: 258, svg: P.webelos(), name: 'Webelos badge',
                    where: 'Centered on the left pocket.', why: 'Rank badge for 4th graders. It is designed for the tan shirt but can be worn on the blue one.' });
            } else {
                CUB_RANKS.forEach(function (r) {
                    if (!state.cubRanks[r.id]) { return; }
                    var p = SPOT[r.id];
                    add({ id: 'cub-' + r.id, view: 'front', x: 253 + p[0], y: 258 + p[1], svg: P.diamond(r.color, '#f3e2a6', 14), name: r.name + ' badge',
                        where: 'Left pocket, ' + p[2] + ' of the diamond. It keeps this spot even if other ranks are not earned.', why: 'Earned in ' + r.grade + '. Earlier rank badges stay on as new ones are added.' });
                });
            }
            if (state.cubAol) {
                add({ id: 'aol-cloth', view: 'front', x: 253, y: 310, svg: P.aol(), name: 'Arrow of Light badge',
                    where: 'Centered below the left pocket, touching the bottom edge of the pocket.', why: 'The highest Cub Scout award. Scouts keep wearing it on the tan uniform as they move into a troop.' });
            }
            if (state.cubMedal) {
                add({ id: 'medal', view: 'front', x: 253, y: 203, svg: P.knot({ a: '#5b2a86', b: '#d9dde3' }), name: 'Religious emblem square knot',
                    where: 'Centered above the left pocket, resting right on top of the pocket flap. Other square knots go beside it in rows of three.', why: RELIGIOUS_WHY });
            }
            if (state.denner) {
                add({ id: 'denner', view: 'front', x: 270, y: 108, svg: '<path d="M-22 -24 C-8 -2 6 10 12 28 M-18 -26 C-4 -4 10 8 16 26" stroke="#e8c34a" stroke-width="3" fill="none" stroke-linecap="round" filter="url(#ug-soft)"/>', name: 'Denner cord',
                    where: 'Over the left shoulder, under the shoulder strap.', why: 'Double cord for the den chief helper (denner), single cord for the assistant denner.' });
            }
            if (state.kerchief) {
                var top = 'lion';
                CUB_RANKS.forEach(function (r) { if (state.cubRanks[r.id]) { top = r.id; } });
                add({ id: 'kerchief', view: 'front', x: 200, y: 112, z: -1, svg: kerchiefFront(state.webelos ? 'plaid' : NECKERCHIEF[top]), name: 'Neckerchief and slide',
                    where: 'Rolled, worn around the collar and held with a slide.', why: state.webelos ? 'Webelos wear a plaid neckerchief.' : 'Each Cub Scout rank has its own neckerchief color. This shows the ' + find(CUB_RANKS, top).name + ' color.' });
            }
        }

        if (state.uniform === 'scout') {
            var rk = rankById(state.rank), aolScout = state.rank === 'aol';
            if (!aolScout) {
                // Picture of the real oval badge (Eagle a little larger)
                var badge = rk.id === 'eagle' ? P.ovalPhoto(rk.img, 38, 47) : P.ovalPhoto(rk.img, 36, 44);
                add({ id: 'rank', view: 'front', x: 253, y: 258, svg: badge, name: rk.name + ' rank badge',
                    where: 'Centered on the left pocket. Only the current rank is worn.', why: 'Shows where the Scout is on the trail to Eagle.' });
            }
            if (aolScout || state.aolEarned) {
                add({ id: 'aol', view: 'front', x: 253, y: 310, svg: P.aol(), name: 'Arrow of Light badge',
                    where: 'Centered below the left pocket, touching the bottom edge of the pocket.', why: aolScout ? 'The highest Cub Scout award, worn below the left pocket just as on the blue shirt.' : 'Scouts who earned Arrow of Light as Cub Scouts keep wearing it on the tan uniform, even as adults (as a square knot).' });
            }
            if (state.oa && !aolScout) {
                add({ id: 'oa', view: 'front', x: 147, y: 221.5, svg: P.ovalPhoto('oa-lodge-flap', 62, 23.4), img: 'oa-lodge-flap', name: 'Order of the Arrow lodge flap: Talidandaganu Lodge 293',
                    where: 'On the right pocket flap. It may not extend beyond the flap.', why: 'Shows membership in the Order of the Arrow, Scouting\'s honor society.' });
            }
            if (state.medal) {
                add({ id: 'medal', view: 'front', x: 253, y: 203, svg: P.knot({ a: '#5b2a86', b: '#d9dde3' }), name: 'Religious emblem square knot',
                    where: 'Centered above the left pocket, resting right on top of the pocket flap. Other square knots go beside it in rows of three.', why: RELIGIOUS_WHY });
            }
            if (state.kerchief) {
                add({ id: 'kerchief', view: 'front', x: 200, y: 112, z: -1, svg: kerchiefFront(aolScout ? UNIT_COLOR.pack : UNIT_COLOR[UNIT] || UNIT_COLOR.troop147), name: 'Neckerchief and slide',
                    where: 'Rolled, worn around the collar and held with a slide.', why: 'Each troop picks its own neckerchief. The color here is a stand-in.' });
            }
        }

        if (state.uniform === 'adult') {
            var chosen = KNOTS.filter(function (k) { return state.knots[k.id]; });
            chosen.forEach(function (k, i) {
                var row = Math.floor(i / 3), col = i % 3, inRow = Math.min(3, chosen.length - row * 3);
                add({ id: 'knot-' + k.id, view: 'front', x: 253 + (col - (inRow - 1) / 2) * 24, y: 203 - row * 11, svg: P.knot(k), name: k.name + ' square knot',
                    where: 'Centered above the left pocket in rows of three, the first row resting right on top of the pocket flap.', why: 'Adults wear square knots in place of the youth awards they earned or the adult recognitions they received.' });
            });
            if (state.woodbadge) {
                add({ id: 'woodbadge', view: 'front', x: 200, y: 140, z: 2, svg: woodBadge(), name: 'Wood Badge beads',
                    where: 'Worn around the neck on a leather thong, with the Wood Badge neckerchief and woggle.', why: 'Earned by finishing Wood Badge, Scouting\'s advanced leadership course.' });
            } else if (state.kerchief) {
                add({ id: 'kerchief', view: 'front', x: 200, y: 112, z: -1, svg: kerchiefFront(UNIT_COLOR[UNIT]), name: 'Neckerchief and slide',
                    where: 'Optional for adults. Leaders often match the unit neckerchief.', why: 'The color here is a stand-in for your unit\'s own neckerchief.' });
            }
        }

        // Shoulder loops (tan shirt only)
        var lc = loopColor();
        if (lc) {
            var loopInfo = { name: 'Shoulder loops', where: 'On both shoulder straps (epaulets).', why: LOOP_NAMES[lc] + '. The color shows the program the wearer serves in.' };
            add(Object.assign({ id: 'loop-l', view: 'front', x: 278, y: 83, svg: loop(lc, 1) }, loopInfo));
            add(Object.assign({ id: 'loop-r', view: 'front', x: 122, y: 83, svg: loop(lc, -1), nopin: true }, loopInfo));
        }

        // Left sleeve (wearer's left)
        add({ id: 'council', view: 'left', x: 200, y: 130, svg: P.council(), name: 'Council shoulder emblem',
            where: 'Left sleeve, position 1, snug against the shoulder seam.', why: 'Shows your local council. Ours is the Cherokee Area Council.' });
        if (state.tempPatch) {
            // Optional temporary patch, hung from the right pocket button (button at 147, 226)
            add({ id: 'temp-tab', view: 'front', x: 147, y: 230, svg: P.hanger(), name: 'Temporary patch', nopin: true, where: 'Hangs from the right pocket button by a loop, over the right pocket. Only one at a time.', why: 'Optional. A patch from a recent camp, event or trip, like this Fall Camporee. Swap it out when there is a newer one.' });
            add({ id: 'temp', view: 'front', x: 147, y: 258, svg: P.ovalPhoto('temp-patch-fall-camporee', 42, 49.7), img: 'temp-patch-fall-camporee', name: 'Temporary patch', where: 'Hangs from the right pocket button by a loop, over the right pocket. Only one at a time.', why: 'Optional. A patch from a recent camp, event or trip, like this Fall Camporee. Swap it out when there is a newer one.' });
        }
        add({ id: 'numerals', view: 'left', x: 200, y: 150, svg: P.numerals(numberFor(), troopNumbers()), name: 'Unit numerals',
            where: 'Left sleeve, position 2, touching the council emblem.', why: troopNumbers() ? 'Troop number: green numbers on tan, one patch per digit, sewn edge to edge.' : 'Pack number: white numbers on red, one patch per digit, sewn edge to edge.' });
        if (state.uniform === 'scout' && state.position !== 'none' && state.rank !== 'aol') {
            var po = find(POSITIONS, state.position);
            add({ id: 'position', view: 'left', x: 200, y: 175, svg: P.photo(po.img, 16.5), img: po.img, name: 'Position patch: ' + po.name,
                where: 'Left sleeve, position 3, directly below and touching the unit numbers. Youth and adults on the tan shirt wear it in the same spot.', why: 'Shows the leadership role the Scout holds right now.' });
        }
        if (state.uniform === 'adult') {
            var role = find(ROLES, state.role);
            add({ id: 'office', view: 'left', x: 200, y: 175, svg: P.photo(role.img, 16.5), img: role.img, name: 'Position patch: ' + role.name,
                where: 'Left sleeve, position 3, directly below and touching the unit numbers. Youth and adults on the tan shirt wear it in the same spot.', why: 'Shows the leader\'s registered position.' });
            if (state.trained) {
                add({ id: 'trained', view: 'left', x: 200, y: 196.5, svg: P.trained(), name: 'Trained emblem',
                    where: 'Directly below and touching the position patch.', why: 'Shows the leader finished the training for that position.' });
            }
        }

        // Right sleeve (wearer's right)
        add({ id: 'flag', view: 'right', x: 200, y: 134, svg: P.flag(), name: 'U.S. flag',
            where: 'Right sleeve, position 1, centered just below the shoulder seam.', why: 'Comes sewn on most shirts. Scouting America uses the standard flag, with the stars at the upper left as you look at it. The reversed flag is for military uniforms.' });
        if (state.uniform === 'scout') {
            // Each troop's own patrol patch, always shown: Poison Dart Frog for Troop 1147, Waffle for Troop 147
            var patrolImg = UNIT === 'troop1147' ? 'patrol-poison-dart-frog' : UNIT === 'troop147' ? 'patrol-waffle' : null;
            add({ id: 'patrol', view: 'right', x: 200, y: 164, svg: patrolImg ? P.photo(patrolImg, 16) : P.patrol(state.rank === 'aol'), img: patrolImg || undefined, name: patrolImg ? (UNIT === 'troop1147' ? 'Patrol emblem: Poison Dart Frog' : 'Patrol emblem: Waffle') : state.rank === 'aol' ? 'Arrow of Light patrol emblem' : 'Patrol emblem',
                where: 'Right sleeve, centered just below the U.S. flag.', why: 'Each patrol picks its own emblem and name.' });
        }

        var kindS = sashKind();
        if (kindS !== 'none') {
            add({ id: 'sash', view: 'front', x: 182, y: 262, z: 5, svg: sashFront(kindS), name: kindS === 'merit' ? 'Merit badge sash' : 'Order of the Arrow sash',
                where: 'Over the right shoulder, ' + (kindS === 'merit' ? 'under or over the shoulder strap, ' : 'under the shoulder strap, ') + 'diagonally across the chest to the left hip.',
                why: kindS === 'merit' ? 'Only one sash at a time, and never worn on the belt. It is for formal occasions.' : 'Order of the Arrow members, youth and adults, may wear it. Only one sash at a time, never on the belt. It is for formal occasions.' });
        }
        // Back
        if (kindS !== 'none') {
            add({ id: 'sash-back', view: 'back', x: 218, y: 262, svg: sashBack(kindS), name: kindS === 'merit' ? 'Merit badge sash' : 'Order of the Arrow sash', nopin: true,
                where: 'Crosses from the right shoulder to the left hip.', why: 'Merit badges may go on the back of the sash once the front is full.' });
        }

        return list.sort(function (a, b) { return (a.z || 0) - (b.z || 0); });
    }

    // A generic merit badge drawn in simple shapes: i picks the design, r is the radius.
    var MERIT_DESIGNS = [
        ['#c0392b', '<path d="M-2 -6h4v4h4v4h-4v4h-4v-4h-4v-4h4z" fill="#e8d34a"/>'],
        ['#8ec5ea', '<path d="M0 -6 L0 4 L-5 4 Z M1 -4 L1 4 L5 4 Z" fill="#fff"/><path d="M-6 5.5 H6" stroke="#2a5db0" stroke-width="1.5"/>'],
        ['#e8e2c8', '<path d="M-4 -4 H4 L5 5 H-5 Z" fill="#a0602a"/><path d="M-4.5 0 H4.5" stroke="#d9534f" stroke-width="1.2"/>'],
        ['#6aa0e0', '<rect x="-6" y="-3" width="12" height="8" rx="1.5" fill="#333"/><circle cx="0" cy="1" r="2.5" fill="#9cc"/>'],
        ['#e8c34a', '<path d="M-6 1 L6 -2 L6 0 L-6 3 Z M-1 -4 L1 3 L-1 3 Z" fill="#fff"/><path d="M-5 5 L5 2" stroke="#c0392b" stroke-width="1.2"/>'],
        ['#e67e22', '<path d="M-3 -6 V6 M3 -6 V6 M1.5 -6 V-1 M4.5 -6 V-1" stroke="#eee" stroke-width="1.4"/>'],
        ['#3b7fd1', '<path d="M-6 3 q3 -2 6 0 t6 0" stroke="#fff" stroke-width="1.4" fill="none"/><circle cx="-2" cy="-2" r="1.6" fill="#f2c9a0"/><path d="M-1 -1 L5 -3" stroke="#f2c9a0" stroke-width="1.4"/>'],
        ['#f2efe2', '<path d="M-6 5 L0 -5 L6 5 Z" fill="#2e7d4f"/><path d="M0 -5 L0 5" stroke="#fff" stroke-width=".8"/>'],
        ['#c0392b', '<path d="M-3 -4 Q-3 -6 0 -6 Q3 -6 3 -4 L4 3 H-4 Z" fill="#e8c34a"/><circle cy="4.5" r="1.2" fill="#a07a1a"/>'],
        ['#2e7d4f', '<circle r="4.5" fill="none" stroke="#e8d9a0" stroke-width="1.8"/><circle r="2" fill="none" stroke="#e8d9a0" stroke-width="1.4"/>'],
        ['#f0d24a', '<path d="M2.5 -4 Q0 -5.5 -2.5 -4 Q-3.5 -1.5 0 0 Q3.5 1.5 2.5 4 Q0 5.5 -2.5 4 M0 -6.5 V6.5" stroke="#2e7d4f" stroke-width="1.5" fill="none"/>'],
        ['#f4f4f4', '<path d="M-4 3 A5 5 0 0 1 -2 -4 M2 -4 A5 5 0 0 1 4 3 M3 4.5 H-3" stroke="#2e7d4f" stroke-width="1.6" fill="none"/>']
    ];
    function meritBadge(i, x, y, r) {
        var d = MERIT_DESIGNS[i % MERIT_DESIGNS.length], edge = i % 3 === 0 ? '#c8c8d0' : '#b6c24a';
        return '<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') scale(' + (r / 10).toFixed(4) + ')"><circle r="10" fill="' + d[0] + '" stroke="' + edge + '" stroke-width="1.8"/>' + d[1] + '</g>';
    }

    function loop(color, dir) {
        // Seen from the front: the band wrapped over the strap near the shoulder seam, about 2 inches wide
        return '<g transform="rotate(' + (dir * 21) + ')" filter="url(#ug-soft)"><rect x="-13" y="-6" width="26" height="12" rx="2" fill="' + LOOP_COLORS[color] + '"/>' +
            '<rect x="-13" y="-6" width="26" height="3.5" rx="1.5" fill="rgba(255,255,255,.18)"/><rect x="-13" y="3" width="26" height="3" rx="1.5" fill="rgba(0,0,0,.25)"/>' +
            '<path d="M-12 -5 V5 M12 -5 V5" stroke="rgba(0,0,0,.3)" stroke-width=".6" stroke-dasharray="1 .8"/></g>';
    }
    function kerchiefFront(color) {
        var fill = color === 'plaid' ? 'url(#ug-plaid)' : color;
        return '<g filter="url(#ug-soft)"><path d="M-36 -46 Q0 -30 36 -46 L28 -34 Q0 -18 -28 -34 Z" fill="' + fill + '" opacity=".95"/>' +
            '<path d="M-10 -24 L-24 52 L-6 46 Z M10 -24 L24 52 L6 46 Z" fill="' + fill + '"/>' +
            '<path d="M-10 -24 L-24 52 M10 -24 L24 52" stroke="rgba(0,0,0,.18)" stroke-width="1.5"/>' +
            '<ellipse cx="0" cy="-14" rx="11" ry="9" fill="#d8b04a" stroke="#8a6a12" stroke-width="1.5"/></g>';
    }
    // Sash centerline runs from the right shoulder (-90, -187) down to the left hip (100, 199).
    // OA sash 44 wide (about 4 inches); merit badge sash 60 wide with three badges across.
    var SASH_T = [-90, -187], SASH_B = [100, 199], SASH_LEN = 430.2, SASH_D = [190 / 430.2, 386 / 430.2], SASH_N = [386 / 430.2, -190 / 430.2];
    function sashPoly(hw, mirror) {
        var m = mirror ? -1 : 1, T = SASH_T, B = SASH_B, n = SASH_N;
        var q = [[T[0] - n[0] * hw, T[1] - n[1] * hw], [T[0] + n[0] * hw, T[1] + n[1] * hw], [B[0] + n[0] * hw, B[1] + n[1] * hw], [B[0] - n[0] * hw, B[1] - n[1] * hw]];
        return 'M' + q.map(function (v) { return (m * v[0]).toFixed(1) + ' ' + v[1].toFixed(1); }).join(' L') + ' Z';
    }
    function sashFront(kind) {
        var merit = kind === 'merit', c = merit ? '#4a5a30' : '#f4f1ea', T = SASH_T, d = SASH_D, nv = SASH_N;
        var s = '<g filter="url(#ug-soft)"><path d="' + sashPoly(merit ? 30 : 22) + '" fill="' + c + '" stroke="rgba(0,0,0,.2)"/>';
        if (merit) {
            // Merit badges three across, from the shoulder down
            var n = 0;
            for (var k = 0; k < 13; k++) {
                var a = 28 + k * 19;
                for (var col = -1; col <= 1; col++) {
                    s += meritBadge(n++, T[0] + d[0] * a + nv[0] * 19 * col, T[1] + d[1] * a + nv[1] * 19 * col, 8.6);
                }
            }
            s += '</g>';
        } else {
            // The red arrow from the real sash, head pointing up toward the right shoulder
            var aw = 31.7, al = aw * 5.8, cx = T[0] + d[0] * 132, cy = T[1] + d[1] * 132;
            s += '</g><g transform="translate(' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ') rotate(-26.2)"><image href="' + patchUrl('oa-sash-arrow') + '" x="' + (-aw / 2) + '" y="' + (-al / 2) + '" width="' + aw + '" height="' + al.toFixed(1) + '"/></g>';
        }
        return s;
    }
    function sashBack(kind) {
        var merit = kind === 'merit';
        return '<g filter="url(#ug-soft)"><path d="' + sashPoly(merit ? 30 : 22, true) + '" fill="' + (merit ? '#4a5a30' : '#f4f1ea') + '" stroke="rgba(0,0,0,.2)"/></g>';
    }
    function woodBadge() {
        return '<g filter="url(#ug-soft)"><path d="M-30 -78 Q-14 -10 -8 8 M30 -78 Q14 -10 8 8" stroke="#6b4a2a" stroke-width="2" fill="none"/>' +
            '<rect x="-12" y="6" width="6" height="16" rx="3" fill="#a87a4a" stroke="#6b4a2a"/><rect x="6" y="6" width="6" height="16" rx="3" fill="#a87a4a" stroke="#6b4a2a"/></g>';
    }

    // ------------------------------------------------------ shirt drawings
    function shirtFront(c, tan) {
        return '<g filter="url(#ug-fabric)">' +
            // sleeves and body
            '<path d="M160 58 Q132 66 108 78 Q70 104 42 196 Q62 210 86 214 L98 168 Q96 320 100 468 Q200 478 300 468 Q304 320 302 168 L314 214 Q338 210 358 196 Q330 104 292 78 Q268 66 240 58 Q220 70 200 92 Q180 70 160 58 Z" fill="' + c.fill + '"/>' +
            '<path d="M160 58 Q132 66 108 78 Q70 104 42 196 Q62 210 86 214 L98 168 Q96 320 100 468 Q200 478 300 468 Q304 320 302 168 L314 214 Q338 210 358 196 Q330 104 292 78 Q268 66 240 58 Q220 70 200 92 Q180 70 160 58 Z" fill="url(#ug-shade)"/>' +
            '</g>' +
            // seams and sleeve hems
            '<path d="M108 78 Q100 124 98 168 M292 78 Q300 124 302 168" stroke="' + c.dark + '" stroke-width="2" fill="none"/>' +
            '<path d="M46 184 Q64 198 88 202 M354 184 Q336 198 312 202" stroke="' + c.stitch + '" stroke-width="1.2" stroke-dasharray="3 3" fill="none"/>' +
            // epaulets
            '<path d="M158 66 L112 84 L116 94 L160 76 Z M242 66 L288 84 L284 94 L240 76 Z" fill="' + c.dark + '" opacity=".55"/>' +
            // placket and buttons
            '<path d="M194 92 V468 M206 92 V468" stroke="' + c.dark + '" stroke-width="1.5"/>' +
            [126, 176, 226, 276, 326, 376, 426].map(function (y) { return '<circle cx="200" cy="' + y + '" r="3.2" fill="' + c.light + '" stroke="' + c.stitch + '"/>'; }).join('') +
            // pockets
            pocket(147, c) + pocket(253, c) +
            // collar
            '<path d="M160 58 Q178 74 200 92 L176 108 Q160 86 150 64 Z" fill="' + c.light + '" stroke="' + c.dark + '" stroke-width="1.5"/>' +
            '<path d="M240 58 Q222 74 200 92 L224 108 Q240 86 250 64 Z" fill="' + c.light + '" stroke="' + c.dark + '" stroke-width="1.5"/>' +
            '<path d="M160 58 Q200 46 240 58" stroke="' + c.dark + '" stroke-width="3" fill="none"/>';
    }
    function pocket(cx, c) {
        return '<g><rect x="' + (cx - 34) + '" y="212" width="68" height="88" rx="4" fill="' + c.fill + '" stroke="' + c.dark + '" stroke-width="1.5"/>' +
            '<rect x="' + (cx - 34) + '" y="212" width="68" height="88" rx="4" fill="url(#ug-pocket)"/>' +
            '<path d="M' + cx + ' 222 V300" stroke="' + c.dark + '" stroke-width="1" opacity=".6"/>' +
            '<rect x="' + (cx - 30) + '" y="216" width="60" height="80" rx="3" fill="none" stroke="' + c.stitch + '" stroke-width="1" stroke-dasharray="3 3"/>' +
            '<path d="M' + (cx - 35) + ' 208 H' + (cx + 35) + ' V222 L' + cx + ' 234 L' + (cx - 35) + ' 222 Z" fill="' + c.light + '" stroke="' + c.dark + '" stroke-width="1.5"/>' +
            '<circle cx="' + cx + '" cy="226" r="3" fill="' + c.light + '" stroke="' + c.stitch + '"/></g>';
    }
    function shirtBack(c) {
        return '<g filter="url(#ug-fabric)">' +
            '<path d="M160 58 Q132 66 108 78 Q70 104 42 196 Q62 210 86 214 L98 168 Q96 320 100 468 Q200 478 300 468 Q304 320 302 168 L314 214 Q338 210 358 196 Q330 104 292 78 Q268 66 240 58 Q200 66 160 58 Z" fill="' + c.fill + '"/>' +
            '<path d="M160 58 Q132 66 108 78 Q70 104 42 196 Q62 210 86 214 L98 168 Q96 320 100 468 Q200 478 300 468 Q304 320 302 168 L314 214 Q338 210 358 196 Q330 104 292 78 Q268 66 240 58 Q200 66 160 58 Z" fill="url(#ug-shade)"/></g>' +
            '<path d="M108 78 Q100 124 98 168 M292 78 Q300 124 302 168" stroke="' + c.dark + '" stroke-width="2" fill="none"/>' +
            '<path d="M104 120 Q200 132 296 120" stroke="' + c.dark + '" stroke-width="1.5" fill="none"/>' +
            '<path d="M104 124 Q200 136 296 124" stroke="' + c.stitch + '" stroke-width="1" stroke-dasharray="3 3" fill="none"/>' +
            '<path d="M200 136 V468" stroke="' + c.dark + '" stroke-width="1" opacity=".35"/>' +
            '<path d="M158 66 L112 84 L116 94 L160 76 Z M242 66 L288 84 L284 94 L240 76 Z" fill="' + c.dark + '" opacity=".55"/>' +
            '<path d="M160 58 Q200 44 240 58 L238 70 Q200 58 162 70 Z" fill="' + c.light + '" stroke="' + c.dark + '" stroke-width="1.5"/>';
    }
    // Side view: front of shirt faces viewer's left. mirror=true flips it for the right sleeve view.
    function shirtSide(c, mirror) {
        var torso = 'M152 72 Q178 56 214 58 Q246 62 260 82 Q268 150 266 300 Q266 400 262 466 Q236 476 204 474 Q170 476 148 466 Q140 380 140 300 Q138 200 142 140 Q144 96 152 72 Z';
        var sleeve = 'M166 94 Q200 80 238 94 Q256 150 258 246 Q206 262 152 246 Q150 150 166 94 Z';
        return '<g' + (mirror ? ' transform="translate(400 0) scale(-1 1)"' : '') + '>' +
            '<g filter="url(#ug-fabric)">' +
            '<path d="' + torso + '" fill="' + c.fill + '"/>' +
            '<path d="' + torso + '" fill="url(#ug-shade-side)"/></g>' +
            // folds on the torso
            '<path d="M168 300 Q172 380 166 460 M236 290 Q240 380 236 462" stroke="' + c.dark + '" stroke-width="1.2" fill="none" opacity=".35"/>' +
            // front placket edge and buttons
            '<path d="M150 110 Q142 300 150 468" stroke="' + c.dark + '" stroke-width="1.4" fill="none" opacity=".7"/>' +
            [150, 200, 250, 300, 350, 400, 446].map(function (y) { return '<circle cx="' + (147 + (y - 300) * (y - 300) / 9000) + '" cy="' + y + '" r="2.6" fill="' + c.light + '" stroke="' + c.stitch + '"/>'; }).join('') +
            // shadow the sleeve casts on the torso
            '<path d="M150 236 Q206 264 260 236 L262 262 Q206 292 150 262 Z" fill="#000" opacity=".22" filter="url(#ug-blur)"/>' +
            // sleeve
            '<g filter="url(#ug-fabric)"><path d="' + sleeve + '" fill="' + c.fill + '"/>' +
            '<path d="' + sleeve + '" fill="url(#ug-sleeve)"/></g>' +
            '<path d="' + sleeve + '" fill="none" stroke="' + c.dark + '" stroke-width="2"/>' +
            '<path d="M154 232 Q206 248 256 232" stroke="' + c.stitch + '" stroke-width="1.2" stroke-dasharray="3 3" fill="none"/>' +
            '<path d="M168 104 Q200 92 236 104" stroke="' + c.stitch + '" stroke-width="1" stroke-dasharray="3 3" fill="none"/>' +
            // standing collar and epaulet
            '<path d="M152 72 Q166 52 200 52 Q230 54 246 66 L240 80 Q214 66 186 68 Q164 72 158 86 Z" fill="' + c.light + '" stroke="' + c.dark + '" stroke-width="1.5"/>' +
            '<path d="M180 74 L234 80 L232 91 L180 87 Z" fill="' + c.dark + '" opacity=".6"/>' +
            '</g>';
    }

    // ------------------------------------------------------------- render
    var VIEWS = [
        { id: 'front', angle: 0, label: 'Front' },
        { id: 'left', angle: 90, label: 'Left sleeve' },
        { id: 'back', angle: 180, label: 'Back' },
        { id: 'right', angle: 270, label: 'Right sleeve' }
    ];

    function faceSVG(view, list) {
        var c = state.uniform === 'cub' ? SHIRT.cub : SHIRT.tan;
        var base = view === 'front' ? shirtFront(c) : view === 'back' ? shirtBack(c) : shirtSide(c, view === 'right');
        var inView = list.filter(function (it) { return it.view === view; });
        var pins = 0;
        var art = inView.map(function (it) {
            var pop = lastIds[it.id] ? '' : ' ug-pop';
            return '<g class="ug-item' + pop + (selected === it.id ? ' is-sel' : '') + '" data-id="' + it.id + '" transform="translate(' + it.x + ' ' + it.y + ')"><g class="ug-inner">' + it.svg + '</g></g>';
        }).join('');
        var pinLayer = inView.filter(function (it) { return !it.nopin; }).map(function (it) {
            pins++;
            var right = it.x >= 200 ? 1 : -1;
            var hx = it.x + right * (48 + (pins % 2) * 10), hy = it.y - 26 - (pins % 3) * 6;
            return '<g class="ug-pin' + (selected === it.id ? ' is-sel' : '') + '" data-id="' + it.id + '" tabindex="0" role="button" aria-label="' + esc(it.name) + '" style="animation-delay:' + (-pins * 0.7) + 's">' +
                '<line x1="' + it.x + '" y1="' + it.y + '" x2="' + hx + '" y2="' + hy + '"/>' +
                '<circle class="ug-dot" cx="' + it.x + '" cy="' + it.y + '" r="2.5"/>' +
                '<circle class="ug-halo" cx="' + hx + '" cy="' + hy + '" r="11"/>' +
                '<circle class="ug-head" cx="' + hx + '" cy="' + hy + '" r="7.5"/>' +
                '<circle class="ug-hit" cx="' + hx + '" cy="' + hy + '" r="16"/></g>';
        }).join('');
        return '<svg viewBox="0 0 400 490" class="ug-face" data-view="' + view + '" aria-hidden="' + (view === currentView() ? 'false' : 'true') + '">' +
            '<ellipse cx="200" cy="478" rx="130" ry="10" fill="rgba(0,0,0,.35)" filter="url(#ug-blur)"/>' +
            base + art + '<g class="ug-pins">' + pinLayer + '</g></svg>';
    }

    var stage = root.querySelector('.ug-turn');
    var info = root.querySelector('.ug-info');
    var controls = root.querySelector('.ug-controls');
    var viewBtns = root.querySelector('.ug-views');
    var angle = 0, target = 0, dragging = false, lastList = [];

    function currentView() {
        var a = ((Math.round(angle / 90) * 90) % 360 + 360) % 360;
        for (var i = 0; i < VIEWS.length; i++) { if (VIEWS[i].angle === a) { return VIEWS[i].id; } }
        return 'front';
    }

    function render() {
        var list = items();
        lastList = list;
        stage.innerHTML = VIEWS.map(function (v) { return faceSVG(v.id, list); }).join('');
        var ids = {};
        list.forEach(function (it) { ids[it.id] = true; });
        lastIds = ids;
        if (selected && !ids[selected]) { selected = null; }
        place();
        showInfo();
    }

    function place() {
        var faces = stage.querySelectorAll('.ug-face');
        var cv = currentView();
        faces.forEach(function (f, i) {
            var d = ((angle - VIEWS[i].angle) % 360 + 540) % 360 - 180;   // -180..180
            var op = Math.max(0, Math.min(1, (53 - Math.abs(d)) / 16));
            f.style.opacity = op;
            f.style.visibility = op > 0 ? 'visible' : 'hidden';
            f.style.transform = 'rotateY(' + d + 'deg)';
            f.style.filter = 'brightness(' + (1 - Math.min(Math.abs(d), 60) / 220).toFixed(3) + ')';
            f.style.pointerEvents = (VIEWS[i].id === cv) ? 'auto' : 'none';
        });
        viewBtns.querySelectorAll('button').forEach(function (b) {
            if (b.getAttribute('data-view') === cv) { b.setAttribute('aria-pressed', 'true'); } else { b.setAttribute('aria-pressed', 'false'); }
        });
    }

    // Spin animation toward the target angle, with a gentle idle sway
    var swayT = 0, lastNow = 0;
    function tick(now) {
        var dt = lastNow ? Math.min(50, now - lastNow) : 16;
        lastNow = now;
        if (!dragging) {
            var diff = target - angle;
            if (Math.abs(diff) > 0.05) {
                angle += diff * Math.min(1, dt / 140);
            } else {
                angle = target;
                if (!stillMotion) { swayT += dt / 1000; angle = target + Math.sin(swayT * 0.8) * 7; }
            }
            place();
        }
        requestAnimationFrame(tick);
    }

    function goTo(viewId) {
        var v = find(VIEWS, viewId);
        var base = Math.round(angle / 360) * 360;
        var cands = [base + v.angle - 360, base + v.angle, base + v.angle + 360];
        target = cands.reduce(function (best, a) { return Math.abs(a - angle) < Math.abs(best - angle) ? a : best; });
        swayT = 0;
        if (stillMotion) { angle = target; place(); }
    }

    // Dragging to spin
    var turnBox = root.querySelector('.ug-stage');
    var startX = 0, startAngle = 0, moved = false;
    turnBox.addEventListener('pointerdown', function (e) {
        moved = false;
        if (e.target.closest && e.target.closest('.ug-pin')) { return; }
        dragging = true; startX = e.clientX; startAngle = angle;
        turnBox.setPointerCapture(e.pointerId);
        turnBox.classList.add('is-drag');
    });
    turnBox.addEventListener('pointermove', function (e) {
        if (!dragging) { return; }
        var dx = e.clientX - startX;
        if (Math.abs(dx) > 3) { moved = true; }
        angle = startAngle + dx * 0.45;
        place();
    });
    function endDrag() {
        if (!dragging) { return; }
        dragging = false;
        turnBox.classList.remove('is-drag');
        target = Math.round(angle / 90) * 90;
        swayT = 0;
        render();
    }
    turnBox.addEventListener('pointerup', endDrag);
    turnBox.addEventListener('pointercancel', endDrag);
    turnBox.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') { target -= 90; swayT = 0; e.preventDefault(); setTimeout(render, 450); }
        if (e.key === 'ArrowRight') { target += 90; swayT = 0; e.preventDefault(); setTimeout(render, 450); }
    });

    // Pins
    stage.addEventListener('click', function (e) {
        var pin = e.target.closest ? e.target.closest('.ug-pin, .ug-item') : null;
        if (!pin || moved) { return; }
        select(pin.getAttribute('data-id'));
    });
    stage.addEventListener('keydown', function (e) {
        if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('ug-pin')) {
            e.preventDefault(); select(e.target.getAttribute('data-id'));
        }
    });

    function select(id) {
        selected = id;
        var it = null;
        lastList.forEach(function (x) { if (x.id === id) { it = x; } });
        if (it && it.view !== currentView()) { goTo(it.view); setTimeout(render, stillMotion ? 0 : 450); }
        render();
    }

    function showInfo() {
        var cv = currentView();
        var here = lastList.filter(function (it) { return it.view === cv && !it.nopin; });
        var it = null;
        lastList.forEach(function (x) { if (x.id === selected) { it = x; } });
        var html = '';
        if (it) {
            html += '<div class="ug-card"><p class="ug-card-kicker">' + esc(find(VIEWS, it.view).label) + '</p><h3>' + esc(it.name) + '</h3>' +
                '<p><strong>Where it goes:</strong> ' + esc(it.where) + '</p><p>' + esc(it.why) + '</p></div>';
        } else {
            html += '<div class="ug-card ug-hint"><h3>Tap a pin</h3><p>Each pin points to something on the uniform. Drag the uniform or use the view buttons to turn it.</p></div>';
        }
        html += '<p class="ug-list-title">On the ' + esc(find(VIEWS, cv).label.toLowerCase()) + '</p><ul class="ug-list">' +
            here.map(function (x) { return '<li><button type="button" data-id="' + x.id + '"' + (x.id === selected ? ' aria-current="true"' : '') + '>' + esc(x.name) + '</button></li>'; }).join('') +
            (here.length ? '' : '<li class="ug-none">Nothing here for this uniform.</li>') + '</ul>';
        info.innerHTML = html;
        info.querySelectorAll('button[data-id]').forEach(function (b) { b.addEventListener('click', function () { select(b.getAttribute('data-id')); }); });
    }

    // ----------------------------------------------------------- controls
    function check(id, label, on) { return '<label class="ug-check"><input type="checkbox" id="' + id + '"' + (on ? ' checked' : '') + '><span>' + esc(label) + '</span></label>'; }
    function radio(name, id, label, on) { return '<label class="ug-chip"><input type="radio" name="' + name + '" value="' + id + '"' + (on ? ' checked' : '') + '><span>' + esc(label) + '</span></label>'; }
    function select2(id, list, val) { return '<select id="' + id + '">' + list.map(function (o) { return '<option value="' + o.id + '"' + (o.id === val ? ' selected' : '') + '>' + esc(o.name) + '</option>'; }).join('') + '</select>'; }

    function buildControls() {
        var u = state.uniform, h = '';
        h += '<fieldset class="ug-uniforms"><legend>Choose a uniform</legend>' +
            radio('ug-uniform', 'cub', 'Cub Scout blue', u === 'cub') +
            radio('ug-uniform', 'scout', 'Scout tan', u === 'scout') +
            radio('ug-uniform', 'adult', 'Adult leader tan', u === 'adult') + '</fieldset>';
        if (u === 'cub') {
            h += '<fieldset><legend>Ranks earned</legend><div class="ug-grid">' +
                CUB_RANKS.map(function (r) { return check('ug-cub-' + r.id, r.name + ' (' + r.grade + ')', state.cubRanks[r.id]); }).join('') +
                check('ug-webelos', 'Webelos (4th grade)', state.webelos) + '</div></fieldset>' +
                '<fieldset><legend>Awards and extras</legend><div class="ug-grid">' +
                check('ug-cubaol', 'Arrow of Light earned', state.cubAol) +
                check('ug-cubmedal', 'Religious emblem', state.cubMedal) + check('ug-temp', 'Temporary patch (camp or event)', state.tempPatch) +
                check('ug-denner', 'Denner cord', state.denner) +
                check('ug-kerchief', 'Neckerchief', state.kerchief) + '</div>' +
                '</fieldset>';
        }
        if (u === 'scout') {
            h += '<fieldset><legend>Current rank</legend><div class="ug-chips">' +
                SCOUT_RANKS.map(function (r) { return radio('ug-rank', r.id, r.id === 'aol' ? 'Arrow of Light (Cub)' : r.name, state.rank === r.id); }).join('') + '</div></fieldset>';
            h += '<fieldset><legend>Awards and extras</legend><div class="ug-grid">' +
                (state.rank === 'aol' ? '' : check('ug-aolearned', 'Earned Arrow of Light', state.aolEarned)) +
                (state.rank === 'aol' ? '' : check('ug-oa', 'Order of the Arrow', state.oa)) +
                check('ug-medal', 'Religious emblem', state.medal) + check('ug-temp', 'Temporary patch (camp or event)', state.tempPatch) +
                check('ug-kerchief', 'Neckerchief', state.kerchief) + '</div>' +
                (state.rank === 'aol' ? '' :
                    '<label class="ug-field">Position patch ' + select2('ug-position', POSITIONS, state.position) + '</label>' +
                    '<label class="ug-field">Sash ' + select2('ug-sash', [{ id: 'none', name: 'None' }, { id: 'merit', name: 'Merit badge sash' }, { id: 'oa', name: 'Order of the Arrow sash' }], state.sash) + '</label>') +
                '</fieldset>';
        }
        if (u === 'adult') {
            h += '<fieldset><legend>Position</legend><label class="ug-field">Position patch ' + select2('ug-role', ROLES, state.role) + '</label>' +
                '<div class="ug-grid">' + check('ug-trained', 'Trained', state.trained) + check('ug-woodbadge', 'Wood Badge', state.woodbadge) + check('ug-temp', 'Temporary patch (camp or event)', state.tempPatch) +
                check('ug-kerchief', 'Neckerchief', state.kerchief) + '</div>' +
                '<label class="ug-field">Sash ' + select2('ug-adultsash', [{ id: 'none', name: 'None' }, { id: 'oa', name: 'Order of the Arrow sash' }], state.adultSash) + '</label></fieldset>' +
                '<fieldset><legend>Square knots</legend><div class="ug-grid">' +
                KNOTS.map(function (k) { return check('ug-knot-' + k.id, k.name, state.knots[k.id]); }).join('') + '</div></fieldset>';
        }
        controls.innerHTML = h;
    }

    controls.addEventListener('change', function (e) {
        var t = e.target, id = t.id;
        if (t.name === 'ug-uniform') { state.uniform = t.value; selected = null; buildControls(); goTo('front'); render(); return; }
        if (t.name === 'ug-rank') { state.rank = t.value; buildControls(); }
        if (id.indexOf('ug-cub-') === 0) { state.cubRanks[id.slice(7)] = t.checked; }
        if (id.indexOf('ug-knot-') === 0) { state.knots[id.slice(8)] = t.checked; }
        var map = { 'ug-webelos': 'webelos', 'ug-cubaol': 'cubAol', 'ug-cubmedal': 'cubMedal', 'ug-denner': 'denner', 'ug-kerchief': 'kerchief',
            'ug-aolearned': 'aolEarned', 'ug-oa': 'oa', 'ug-medal': 'medal', 'ug-trained': 'trained', 'ug-woodbadge': 'woodbadge', 'ug-adultoa': 'adultOa', 'ug-temp': 'tempPatch' };
        if (map[id]) { state[map[id]] = t.checked; }
        if (id === 'ug-den') { state.den = t.value; }
        if (id === 'ug-position') { state.position = t.value; }
        if (id === 'ug-sash') { state.sash = t.value; }
        if (id === 'ug-adultsash') { state.adultSash = t.value; }
        if (id === 'ug-role') { state.role = t.value; }
        render();
    });

    viewBtns.addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (!b) { return; }
        goTo(b.getAttribute('data-view'));
        setTimeout(render, stillMotion ? 0 : 450);
    });

    buildControls();
    render();
    requestAnimationFrame(tick);
})();
