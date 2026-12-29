/*
 * NoogaScout Uniform Guide, 3D version
 * A 3D field shirt (made for NoogaScout) that turns all the way around.
 * Tick ranks and awards and each one appears on its marked spot on the
 * shirt, with a floating tag that says where it goes and why.
 *
 * Patches are plain shapes and colors only, not copies of the official
 * emblem artwork. Placement follows Scouting America's Guide to Awards and
 * Insignia and the uniform inspection sheets (2024 to 2025 editions).
 * If 3D can't run, the page falls back to the illustrated guide
 * (js/uniform-guide.js).
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

window.__ug3d = 'started';

(function () {
    'use strict';
    var root = document.getElementById('uniform-guide');
    if (!root) { return; }
    var UNIT = root.getAttribute('data-unit') || 'pack';
    var UNIT_NUMBER = root.getAttribute('data-number') || '3147';
    var stillMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Hand over to the illustrated version when 3D can't run here
    function fallback() {
        if (root.classList.contains('is-2d')) { return; }
        root.classList.add('is-2d');
        root.querySelectorAll('.ug-canvas, .ug-tags, .ug-lines, .ug-loading').forEach(function (el) { el.remove(); });
        ['.ug-controls', '.ug-stage'].forEach(function (sel) {
            var el = root.querySelector(sel), fresh = el.cloneNode(sel === '.ug-stage');
            if (sel === '.ug-controls') { fresh.innerHTML = ''; }
            el.parentNode.replaceChild(fresh, el);
        });
        var s = document.createElement('script');
        s.src = root.getAttribute('data-fallback');
        document.body.appendChild(s);
    }
    var probe = document.createElement('canvas');
    if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) { fallback(); return; }
    root.classList.add('is-3d');
    var controls = root.querySelector('.ug-controls');
    var viewBtns = root.querySelector('.ug-views');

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
            return '<g transform="scale(0.86)" filter="url(#ug-soft)">' +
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
            return '<g transform="scale(0.85)" filter="url(#ug-soft)">' +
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

    function loop(color) {
        // Shoulder loop seen from above: a band about 2 inches wide (along the strap, left to right here)
        // wrapped over the full width of the epaulet (top to bottom here), darker where it bends over the edges.
        var c = LOOP_COLORS[color];
        return '<g><defs><linearGradient id="lg" x1="0" x2="0" y1="0" y2="1">' +
            '<stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".18" stop-color="#000" stop-opacity=".08"/>' +
            '<stop offset=".5" stop-color="#fff" stop-opacity=".10"/><stop offset=".82" stop-color="#000" stop-opacity=".08"/>' +
            '<stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient></defs>' +
            '<rect x="-13.5" y="-12" width="27" height="24" rx="2.5" fill="' + c + '"/>' +
            '<rect x="-13.5" y="-12" width="27" height="24" rx="2.5" fill="url(#lg)"/>' +
            '<path d="M-11.8 -11 V11 M11.8 -11 V11" stroke="rgba(0,0,0,.35)" stroke-width=".7" stroke-dasharray="1.2 .9"/>' +
            '<path d="M-13 -11.5 V11.5 M13 -11.5 V11.5" stroke="rgba(255,255,255,.18)" stroke-width=".6"/></g>';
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
                '</div>' +
                '</fieldset>';
        }
        if (u === 'scout') {
            h += '<fieldset><legend>Current rank</legend><div class="ug-chips">' +
                SCOUT_RANKS.map(function (r) { return radio('ug-rank', r.id, r.id === 'aol' ? 'Arrow of Light (Cub)' : r.name, state.rank === r.id); }).join('') + '</div></fieldset>';
            h += '<fieldset><legend>Awards and extras</legend><div class="ug-grid">' +
                (state.rank === 'aol' ? '' : check('ug-aolearned', 'Earned Arrow of Light', state.aolEarned)) +
                (state.rank === 'aol' ? '' : check('ug-oa', 'Order of the Arrow', state.oa)) +
                check('ug-medal', 'Religious emblem', state.medal) + check('ug-temp', 'Temporary patch (camp or event)', state.tempPatch) +
                '</div>' +
                (state.rank === 'aol' ? '' :
                    '<label class="ug-field">Position patch ' + select2('ug-position', POSITIONS, state.position) + '</label>' +
                    '<label class="ug-field">Sash ' + select2('ug-sash', [{ id: 'none', name: 'None' }, { id: 'merit', name: 'Merit badge sash' }, { id: 'oa', name: 'Order of the Arrow sash' }], state.sash) + '</label>') +
                '</fieldset>';
        }
        if (u === 'adult') {
            h += '<fieldset><legend>Position</legend><label class="ug-field">Position patch ' + select2('ug-role', ROLES, state.role) + '</label>' +
                '<div class="ug-grid">' + check('ug-trained', 'Trained', state.trained) + check('ug-woodbadge', 'Wood Badge', state.woodbadge) + check('ug-temp', 'Temporary patch (camp or event)', state.tempPatch) +
                '</div>' +
                '<label class="ug-field">Sash ' + select2('ug-adultsash', [{ id: 'none', name: 'None' }, { id: 'oa', name: 'Order of the Arrow sash' }], state.adultSash) + '</label></fieldset>' +
                '<fieldset><legend>Square knots</legend><div class="ug-grid">' +
                KNOTS.map(function (k) { return check('ug-knot-' + k.id, k.name, state.knots[k.id]); }).join('') + '</div></fieldset>';
        }
        controls.innerHTML = h;
    }

    controls.addEventListener('change', function (e) {
        var t = e.target, id = t.id;
        if (t.name === 'ug-uniform') { state.uniform = t.value; selected = null; buildControls(); goTo('front'); recolor(); render(); return; }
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

    // ======================================================= 3D version
    var S = 0.0019;   // meters per drawing unit (a 3 inch patch is about 38 units)

    // Where each item goes: one of the shirt's marked spots, plus a small offset (meters)
    function items3d() {
        var list = [], cub = state.uniform === 'cub';
        function add(o) { list.push(o); }

        var kRows = state.uniform === 'adult' ? Math.ceil(KNOTS.filter(function (k) { return state.knots[k.id]; }).length / 3) : 0;
        add({ id: 'crest', anchor: 'Chest_L', dx: 0, dy: Math.max(-0.01, -0.028 + (kRows - 1) * 0.021), w: 30, h: 30, svg: P.crest(), name: 'World Crest',
            where: 'Centered over the left pocket, halfway between the shoulder seam and the top of the pocket.',
            why: 'Worn by every registered youth member and adult leader to show membership in world Scouting.' });
        add({ id: 'strip', anchor: 'AbovePocket_R', dx: 0, dy: -0.006, w: 68, h: 14, svg: P.strip(cub), name: 'Program strip',
            where: 'Directly above the right pocket. Most shirts come with it sewn on.',
            why: 'Identifies the program. The name plate and any interpreter strip or jamboree patch sit above it.' });
        if (state.uniform === 'adult') add({ id: 'name', anchor: 'AbovePocket_R', dx: 0, dy: 0.026, w: 48, h: 16, svg: P.nameplate(), name: 'Name plate',
            where: 'Centered above the program strip, over the right pocket.', why: 'Optional, but handy at camp and big events.' });

        if (cub) {
            if (state.webelos) {
                add({ id: 'webelos', anchor: 'Pocket_L', dx: 0, dy: 0, w: 34, h: 40, svg: P.webelos(), name: 'Webelos badge',
                    where: 'Centered on the left pocket.', why: 'Rank badge for 4th graders. It is designed for the tan shirt but can be worn on the blue one.' });
            } else {
                // Fixed diamond on the left pocket: Lion at the top, Tiger left, Wolf right, Bear at the bottom.
                // Each rank keeps its own spot whether or not the others are earned.
                // Spacing equals the badge's half-width (13 units plus stroke, about 14.8 units of 0.0019 m) so the four touch edge to edge.
                var D = 0.028;
                var SPOT = { lion: [0, D, 'top'], tiger: [-D, 0, 'left'], wolf: [D, 0, 'right'], bear: [0, -D, 'bottom'] };
                CUB_RANKS.forEach(function (r) {
                    if (!state.cubRanks[r.id]) { return; }
                    var p = SPOT[r.id];
                    add({ id: 'cub-' + r.id, anchor: 'Pocket_L', dx: p[0], dy: p[1], w: 30, h: 30, svg: P.diamond(r.color, '#f3e2a6', 13), name: r.name + ' badge',
                        where: 'Left pocket, ' + p[2] + ' of the diamond. It keeps this spot even if other ranks are not earned.', why: 'Earned in ' + r.grade + '. Earlier rank badges stay on as new ones are added.' });
                });
            }
            if (state.cubAol) {
                add({ id: 'aol-cloth', anchor: 'Pocket_L', dx: 0, dy: -0.077, w: 38, h: 15, svg: P.aol(), name: 'Arrow of Light badge',
                    where: 'Centered below the left pocket, touching the bottom edge of the pocket.', why: 'The highest Cub Scout award. Scouts keep wearing it on the tan uniform as they move into a troop.' });
            }
            if (state.cubMedal) {
                add({ id: 'medal', anchor: 'AbovePocket_L', dx: 0, dy: -0.0065, w: 26, h: 12, svg: P.knot({ a: '#5b2a86', b: '#d9dde3' }), name: 'Religious emblem square knot',
                    where: 'Centered above the left pocket, resting right on top of the pocket flap. Other square knots go beside it in rows of three.', why: RELIGIOUS_WHY });
            }
        }

        if (state.uniform === 'scout') {
            var rk = rankById(state.rank), aolScout = state.rank === 'aol';
            if (!aolScout) {
                // Picture of the real oval badge, about 2.25 by 2.75 inches (Eagle a little larger)
                var box = rk.id === 'eagle' ? [32, 39] : [30, 37];
                add({ id: 'rank', anchor: 'Pocket_L', dx: 0, dy: 0, w: box[0], h: box[1], svg: P.ovalPhoto(rk.img, box[0], box[1]), img: rk.img, name: rk.name + ' rank badge',
                    where: 'Centered on the left pocket. Only the current rank is worn.', why: 'Shows where the Scout is on the trail to Eagle.' });
            }
            if (aolScout || state.aolEarned) {
                add({ id: 'aol', anchor: 'Pocket_L', dx: 0, dy: -0.077, w: 38, h: 15, svg: P.aol(), name: 'Arrow of Light badge',
                    where: 'Centered below the left pocket, touching the bottom edge of the pocket.', why: aolScout ? 'The highest Cub Scout award, worn below the left pocket just as on the blue shirt.' : 'Scouts who earned Arrow of Light as Cub Scouts keep wearing it on the tan uniform. Adults wear it as a square knot.' });
            }
            if (state.oa && !aolScout) {
                add({ id: 'oa', anchor: 'Flap_R', dx: 0, dy: -0.005, w: 60, h: 22.6, svg: P.ovalPhoto('oa-lodge-flap', 60, 22.6), img: 'oa-lodge-flap', name: 'Order of the Arrow lodge flap: Talidandaganu Lodge 293',
                    where: 'On the right pocket flap. It may not extend beyond the flap.', why: 'Shows membership in the Order of the Arrow, Scouting\'s honor society.' });
            }
            if (state.medal) {
                add({ id: 'medal', anchor: 'AbovePocket_L', dx: 0, dy: -0.0065, w: 26, h: 12, svg: P.knot({ a: '#5b2a86', b: '#d9dde3' }), name: 'Religious emblem square knot',
                    where: 'Centered above the left pocket, resting right on top of the pocket flap. Other square knots go beside it in rows of three.', why: RELIGIOUS_WHY });
            }
        }

        if (state.uniform === 'adult') {
            var chosen = KNOTS.filter(function (k) { return state.knots[k.id]; });
            chosen.forEach(function (k, i) {
                var row = Math.floor(i / 3), col = i % 3, inRow = Math.min(3, chosen.length - row * 3);
                add({ id: 'knot-' + k.id, anchor: 'AbovePocket_L', dx: (col - (inRow - 1) / 2) * 0.05, dy: -0.0065 + row * 0.021, w: 24, h: 12, svg: P.knot(k),
                    name: i === 0 ? 'Square knots' : k.name + ' square knot', nopin: i > 0,
                    where: 'Centered above the left pocket in rows of three, the first row resting right on top of the pocket flap.',
                    why: 'Adults wear square knots for youth awards they earned and adult recognitions. Showing: ' + chosen.map(function (x) { return x.name; }).join(', ') + '.' });
            });
            if (state.woodbadge) {
                add({ id: 'woodbadge', anchor: 'Chest_L', dx: -0.115, dy: -0.05, w: 26, h: 22, svg: '<g filter="url(#s)"><path d="M-10 -10 Q-6 0 -4 4 M10 -10 Q6 0 4 4" stroke="#6b4a2a" stroke-width="1.6" fill="none"/><rect x="-7" y="2" width="5" height="9" rx="2.5" fill="#a87a4a" stroke="#6b4a2a"/><rect x="2" y="2" width="5" height="9" rx="2.5" fill="#a87a4a" stroke="#6b4a2a"/></g>',
                    name: 'Wood Badge beads', where: 'Worn around the neck on a leather thong, with the Wood Badge neckerchief and woggle.', why: 'Earned by finishing Wood Badge, Scouting\'s advanced leadership course.' });
            }
        }

        var lc = loopColor();
        if (lc) {
            var why = LOOP_NAMES[lc] + '. The color shows the program the wearer serves in.';
            add({ id: 'loop-l', anchor: 'Epaulet_L', dx: 0.035, dy: 0, w: 27, h: 24, bend: 10, svg: loop(lc), name: 'Shoulder loops', where: 'On both shoulder straps (epaulets).', why: why });
            add({ id: 'loop-r', anchor: 'Epaulet_R', dx: -0.035, dy: 0, w: 27, h: 24, bend: 10, svg: loop(lc), name: 'Shoulder loops', nopin: true, where: 'On both shoulder straps (epaulets).', why: why });
        }

        // Left sleeve
        add({ id: 'council', anchor: 'SleeveTop_L', dx: 0, dy: 0.007, w: 54, h: 25, wrapX: 4.5, svg: P.council(), name: 'Council shoulder emblem',
            where: 'Left sleeve, position 1, snug against the shoulder seam.', why: 'Shows your local council. Ours is the Cherokee Area Council.' });
        if (state.tempPatch) {
            // Optional temporary patch, hung from the right pocket button (button center about 7 cm above the pocket's marked spot)
            add({ id: 'temp-tab', anchor: 'Pocket_R', dx: 0, dy: 0.0652, w: 7, h: 10, svg: P.hanger(), name: 'Temporary patch', nopin: true, where: 'Hangs from the right pocket button by a loop, over the right pocket. Only one at a time.', why: 'Optional. A patch from a recent camp, event or trip, like this Fall Camporee. Swap it out when there is a newer one.' });
            add({ id: 'temp', anchor: 'Pocket_R', dx: 0, dy: 0.018, w: 36, h: 42.6, svg: P.ovalPhoto('temp-patch-fall-camporee', 36, 42.6), img: 'temp-patch-fall-camporee', name: 'Temporary patch', where: 'Hangs from the right pocket button by a loop, over the right pocket. Only one at a time.', why: 'Optional. A patch from a recent camp, event or trip, like this Fall Camporee. Swap it out when there is a newer one.' });
        }
        var num = numberFor();
        add({ id: 'numerals', anchor: 'SleeveTop_L', dx: 0, dy: -0.031, w: num.length * 10 + 1, h: 17, wrapX: 4.5, svg: P.numerals(num, troopNumbers()), name: 'Unit numerals',
            where: 'Left sleeve, position 2, touching the council emblem.', why: troopNumbers() ? 'Troop number: green numbers on tan, one patch per digit, sewn edge to edge.' : 'Pack number: white numbers on red, one patch per digit, sewn edge to edge.' });
        if (state.uniform === 'scout' && state.position !== 'none' && state.rank !== 'aol') {
            var po = find(POSITIONS, state.position);
            add({ id: 'position', anchor: 'SleeveTop_L', dx: 0, dy: -0.078, w: 34, h: 34, wrapX: 4.5, svg: P.photo(po.img, 16.5), img: po.img, name: 'Position patch: ' + po.name,
                where: 'Left sleeve, position 3, directly below and touching the unit numbers. Youth and adults on the tan shirt wear it in the same spot.', why: 'Shows the leadership role the Scout holds right now.' });
        }
        if (state.uniform === 'adult') {
            var role = find(ROLES, state.role);
            add({ id: 'office', anchor: 'SleeveTop_L', dx: 0, dy: -0.078, w: 34, h: 34, wrapX: 4.5, svg: P.photo(role.img, 16.5), img: role.img, name: 'Position patch: ' + role.name,
                where: 'Left sleeve, position 3, directly below and touching the unit numbers. Youth and adults on the tan shirt wear it in the same spot.', why: 'Shows the leader\'s registered position.' });
            if (state.trained) {
                add({ id: 'trained', anchor: 'SleeveTop_L', dx: 0, dy: -0.119, w: 30, h: 12, wrapX: 4.5, svg: P.trained(), name: 'Trained emblem',
                    where: 'Directly below and touching the position patch.', why: 'Shows the leader finished the training for that position.' });
            }
        }

        // Right sleeve
        add({ id: 'flag', anchor: 'SleeveTop_R', dx: 0, dy: -0.004, w: 42, h: 24, svg: P.flag(), name: 'U.S. flag',
            where: 'Right sleeve, position 1, centered just below the shoulder seam.', why: 'Comes sewn on most shirts. Scouting America uses the standard flag, with the stars at the upper left as you look at it. The reversed flag is for military uniforms.' });
        if (state.uniform === 'scout') {
            // Each troop's own patrol patch, always shown: Poison Dart Frog for Troop 1147, Waffle for Troop 147
            var patrolImg = UNIT === 'troop1147' ? 'patrol-poison-dart-frog' : UNIT === 'troop147' ? 'patrol-waffle' : null;
            add({ id: 'patrol', anchor: 'SleeveTop_R', dx: 0, dy: -0.06, w: 32, h: 32, wrapX: 4.5, svg: patrolImg ? P.photo(patrolImg, 16) : P.patrol(state.rank === 'aol'), img: patrolImg || undefined, name: patrolImg ? (UNIT === 'troop1147' ? 'Patrol emblem: Poison Dart Frog' : 'Patrol emblem: Waffle') : state.rank === 'aol' ? 'Arrow of Light patrol emblem' : 'Patrol emblem',
                where: 'Right sleeve, centered just below the U.S. flag.', why: 'Each patrol picks its own emblem and name.' });
        }
        var kindS = sashKind();
        if (kindS !== 'none') {
            // Added last so it is laid over every patch it crosses
            add({ id: 'sash', sash: kindS, name: kindS === 'merit' ? 'Merit badge sash' : 'Order of the Arrow sash',
                where: 'Over the right shoulder, ' + (kindS === 'merit' ? 'under or over the shoulder strap, ' : 'under the shoulder strap, ') + 'diagonally across the chest to the left hip.',
                why: kindS === 'merit' ? 'Only one sash at a time, and never worn on the belt. It is for formal occasions.' : 'Order of the Arrow members, youth and adults, may wear it. Only one sash at a time, never on the belt. It is for formal occasions.' });
        }
        return list;
    }

    // ------------------------------------------------------- three.js scene
    var stageEl = root.querySelector('.ug-stage');
    var tagsEl = root.querySelector('.ug-tags');
    var linesEl = root.querySelector('.ug-lines');
    var info = root.querySelector('.ug-info');
    var controls = root.querySelector('.ug-controls');
    var viewBtns = root.querySelector('.ug-views');
    var selected = null, lastList = [], shownIds = {};

    var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.domElement.className = 'ug-canvas';
    stageEl.insertBefore(renderer.domElement, stageEl.firstChild);

    var scene = new THREE.Scene();
    var pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    var camera = new THREE.PerspectiveCamera(30, 1, 0.05, 20);
    camera.position.set(0, 0.06, 1.75);
    var orbit = new OrbitControls(camera, renderer.domElement);
    orbit.target.set(0, 0.0, 0);
    orbit.enableDamping = true;
    orbit.dampingFactor = 0.08;
    orbit.enablePan = false;
    orbit.minDistance = 0.9;
    orbit.maxDistance = 2.4;
    orbit.minPolarAngle = Math.PI * 0.30;
    orbit.maxPolarAngle = Math.PI * 0.62;
    orbit.autoRotate = !stillMotion;
    orbit.autoRotateSpeed = 0.9;
    orbit.update();

    var key = new THREE.DirectionalLight(0xfff3e0, 2.2); key.position.set(1.2, 1.6, 1.8); scene.add(key);
    var rim = new THREE.DirectionalLight(0x9fb8ff, 1.4); rim.position.set(-1.6, 0.8, -1.4); scene.add(rim);
    scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x1a2030, 0.55));

    // Soft contact shadow under the shirt
    (function () {
        var c = document.createElement('canvas'); c.width = c.height = 128;
        var g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
        gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
        var m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.35), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
        m.rotation.x = -Math.PI / 2; m.position.y = -0.42; scene.add(m);
    })();

    var shirt = null, anchors = {}, twill = null, buttonsMat = null, mixer = null, clock = new THREE.Clock();
    var patchGroup = [], sashObj = null, ray = new THREE.Raycaster();
    var texCache = {};

    function sizeTo() {
        var w = stageEl.clientWidth, h = stageEl.clientHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        linesEl.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    }
    var ro = new ResizeObserver(sizeTo);
    ro.observe(stageEl);

    // Turn a patch drawing into a texture
    function patchTexture(svg, w, h, photo) {
        var keyStr = w + 'x' + h + (photo || svg);
        if (texCache[keyStr]) { return texCache[keyStr]; }
        var scale = 8, cw = Math.ceil(w * scale), ch = Math.ceil(h * scale);
        if (photo) {
            // A picture of the real patch: draw it straight onto the texture
            var pc = document.createElement('canvas'); pc.width = cw; pc.height = ch;
            var ptex = new THREE.CanvasTexture(pc);
            ptex.colorSpace = THREE.SRGBColorSpace;
            ptex.anisotropy = renderer.capabilities.getMaxAnisotropy();
            var pim = new Image();
            pim.onload = function () { pc.getContext('2d').drawImage(pim, 0, 0, cw, ch); ptex.needsUpdate = true; };
            pim.src = patchUrl(photo);
            texCache[keyStr] = ptex;
            return ptex;
        }
        var src = '<svg xmlns="http://www.w3.org/2000/svg" width="' + cw + '" height="' + ch + '" viewBox="' + (-w / 2) + ' ' + (-h / 2) + ' ' + w + ' ' + h + '">' +
            '<defs><filter id="s" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="0.45"/></filter></defs>' +
            svg.replace(/url\(#ug-soft\)/g, 'url(#s)') + '</svg>';
        var canvas = document.createElement('canvas'); canvas.width = cw; canvas.height = ch;
        var tex = new THREE.CanvasTexture(canvas);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
        var img = new Image();
        img.onload = function () { canvas.getContext('2d').drawImage(img, 0, 0, cw, ch); tex.needsUpdate = true; };
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src);
        texCache[keyStr] = tex;
        return tex;
    }

    // Find the shirt surface at a marked spot plus offset, and return pose in the spot's own space
    var tmpQ = new THREE.Quaternion(), tmpV = new THREE.Vector3();
    function surfacePose(anchorName, dx, dy) {
        var a = anchors[anchorName];
        var q = a.getWorldQuaternion(new THREE.Quaternion());
        var n = new THREE.Vector3(0, 0, 1).applyQuaternion(q);
        var up = new THREE.Vector3(0, 1, 0).applyQuaternion(q);
        var right = new THREE.Vector3(1, 0, 0).applyQuaternion(q);
        var p = a.getWorldPosition(new THREE.Vector3()).addScaledVector(right, dx).addScaledVector(up, dy);
        ray.set(p.clone().addScaledVector(n, 0.12), n.clone().negate());
        ray.far = 0.3;
        var hits = ray.intersectObject(shirt, true);
        var pos = p, normal = n.clone();
        if (hits.length) {
            pos = hits[0].point.clone();
            if (hits[0].face) {
                var fn = hits[0].face.normal.clone().transformDirection(hits[0].object.matrixWorld);
                if (fn.dot(n) < 0) { fn.negate(); }
                normal = fn.lerp(n, 0.55).normalize();
            }
        }
        pos.addScaledVector(normal, 0.0035);
        var x = new THREE.Vector3().crossVectors(up, normal).normalize();
        var y = new THREE.Vector3().crossVectors(normal, x).normalize();
        var m = new THREE.Matrix4().makeBasis(x, y, normal);
        var wq = new THREE.Quaternion().setFromRotationMatrix(m);
        var local = a.worldToLocal(pos.clone());
        var lq = a.getWorldQuaternion(tmpQ).invert().multiply(wq);
        return { local: local, quat: lq, world: pos, normal: normal };
    }

    function clearPatches() {
        patchGroup.forEach(function (o) { o.mesh.parent.remove(o.mesh); o.mesh.geometry.dispose(); o.mesh.material.dispose(); });
        patchGroup = [];
        if (sashObj) { sashObj.parent.remove(sashObj); sashObj.traverse(function (c) { if (c.geometry) { c.geometry.dispose(); } if (c.material) { c.material.dispose(); } }); sashObj = null; }
    }

    // Sash cloth as one long picture: u runs along the sash (front hip, shoulder, back hip), v across it.
    function sashTexture(kind, L, width, frontLen) {
        var W = 4096, H = Math.max(64, Math.round(W * width / L)), pxm = W / L;
        var c = document.createElement('canvas'); c.width = W; c.height = H;
        var ctx = c.getContext('2d');
        ctx.fillStyle = kind === 'merit' ? '#4a5a30' : '#f4f2ec'; ctx.fillRect(0, 0, W, H);
        var tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
        if (kind === 'oa') {
            // The red arrow from the real sash, on the front only, head pointing up toward the right shoulder
            var img = new Image();
            img.onload = function () {
                var aw = 0.72 * width * pxm, al = aw * img.height / img.width;
                ctx.save(); ctx.translate(0.55 * frontLen * pxm, H / 2); ctx.rotate(Math.PI / 2);
                ctx.drawImage(img, -aw / 2, -al / 2, aw, al); ctx.restore();
                tex.needsUpdate = true;
            };
            img.src = patchUrl('oa-sash-arrow');
        } else {
            // Merit badges three across, starting at the shoulder and working down the front
            var r = 0.0175 * pxm, svg = '', n = 0;
            for (var k = 0; k < 14; k++) {
                var s = frontLen - 0.05 - k * 0.039;
                if (s < 0.14) { break; }
                svg += meritBadge(n++, s * pxm, H * 0.18, r) + meritBadge(n++, s * pxm, H * 0.5, r) + meritBadge(n++, s * pxm, H * 0.82, r);
            }
            var im = new Image();
            im.onload = function () { ctx.drawImage(im, 0, 0, W, H); tex.needsUpdate = true; };
            im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '">' + svg + '</svg>');
        }
        return tex;
    }
    function buildSash(kind) {
        // The sash is built as rows across its width, each edge found on the cloth itself and lifted off it,
        // so the shirt never shows through: front (right shoulder to left hip), over the shoulder, then the back.
        var g = new THREE.Group(), LIFT = 0.013;
        var width = kind === 'merit' ? 0.12 : 0.09, hw = width / 2;
        var dirXY = new THREE.Vector2(0.37, -0.64).normalize(), across = new THREE.Vector2(-dirXY.y, dirXY.x);
        function hitAt(o, dir) {
            ray.set(o, dir); ray.far = 3;
            var h = ray.intersectObject(shirt, true);
            if (!h.length) { return null; }
            var n = h[0].face ? h[0].face.normal.clone().transformDirection(h[0].object.matrixWorld) : dir.clone().negate();
            if (n.dot(dir) > 0) { n.negate(); }
            return h[0].point.clone().addScaledVector(n, LIFT);
        }
        // Each row is K+1 points across the sash, every one found on the cloth and lifted off it, so a flat strip
        // between two edge points can't sink into the curve of the chest, belly or shoulder.
        var K = 8;
        function rowAt(cx, cy, cz, mode) {
            var pts2 = [], dir = mode === 'down' ? new THREE.Vector3(0, -1, 0) : new THREE.Vector3(0, 0, -Math.sign(cz));
            for (var j = 0; j <= K; j++) {
                var off = (j / K - 0.5) * width;
                var o = mode === 'down' ? new THREE.Vector3(cx + across.x * off, 1, cz) : new THREE.Vector3(cx + across.x * off, cy + across.y * off, cz);
                var hpt = hitAt(o, dir);
                if (!hpt) { return null; }
                pts2.push(hpt);
            }
            return { c: pts2[K / 2], p: pts2 };
        }
        function sideRows(zFrom, N) {
            var rows = [];
            for (var i = 0; i <= N; i++) {
                var t = i / N;
                if (0.29 - 0.64 * t < -0.335) { break; }   // stop just above the hem, where the cloth flares
                var r = rowAt(-0.17 + 0.37 * t, 0.29 - 0.64 * t, zFrom, 'side');
                if (r) { rows.push(r); }
            }
            return rows;
        }
        var front = sideRows(1, 60), back = sideRows(-1, 60);
        var pts = front.map(function (r) { return { p: r.c }; });
        var rows = front.slice().reverse();
        if (front.length && back.length) {
            // Over the shoulder: look down from above between the top front row and the top back row
            var f0 = front[0].c, b0 = back[0].c, M = 12;
            for (var m = 1; m < M; m++) {
                var t2 = m / M, rr = rowAt(f0.x + (b0.x - f0.x) * t2, 0, f0.z + (b0.z - f0.z) * t2, 'down');
                if (rr) { rows.push(rr); }
            }
        }
        rows = rows.concat(back);
        var pos = [], idx = [], uv = [], cum = [0], C = K + 1;
        for (var s2 = 1; s2 < rows.length; s2++) { cum.push(cum[s2 - 1] + rows[s2].c.distanceTo(rows[s2 - 1].c)); }
        var L = cum[cum.length - 1] || 1, frontLen = cum[Math.max(0, front.length - 1)] || L / 2;
        for (var s = 0; s < rows.length; s++) {
            for (var j2 = 0; j2 < C; j2++) {
                var q = rows[s].p[j2];
                pos.push(q.x, q.y, q.z); uv.push(cum[s] / L, j2 / K);
                if (s > 0 && j2 < K) {
                    var a0 = (s - 1) * C + j2, b1 = s * C + j2;
                    idx.push(a0, a0 + 1, b1, a0 + 1, b1 + 1, b1);
                }
            }
        }
        var geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
        geo.setIndex(idx); geo.computeVertexNormals();
        var mat = new THREE.MeshStandardMaterial({ map: sashTexture(kind, L, width, frontLen), roughness: 0.95, side: THREE.DoubleSide,
            polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
        g.add(new THREE.Mesh(geo, mat));
        g.userData.tagPoint = pts.length ? pts[Math.round(pts.length * 0.35)].p.clone() : new THREE.Vector3(0, 0.1, 0.15);
        g.userData.normal = new THREE.Vector3(0, 0, 1);
        return g;
    }

    function render() {
        if (!shirt) { return; }
        var list = items3d();
        lastList = list;
        clearPatches();
        var now = performance.now();
        list.forEach(function (it) {
            if (it.sash) {
                sashObj = buildSash(it.sash);
                shirt.add(sashObj);
                it.obj = sashObj;
                return;
            }
            var pose = surfacePose(it.anchor, it.dx, it.dy);
            var mat = new THREE.MeshStandardMaterial({ map: patchTexture(it.svg, it.w, it.h, it.img), transparent: true, alphaTest: 0.04, roughness: 0.85, metalness: 0,
                polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
            var geo = new THREE.PlaneGeometry(it.w * S, it.h * S, it.wrapX ? 12 : 1, it.bend ? 10 : 1);
            if (it.wrapX) {
                // Curve back at the left and right edges so a wide patch hugs the round sleeve
                var pw = geo.attributes.position;
                for (var wi = 0; wi < pw.count; wi++) { var xx = pw.getX(wi); pw.setZ(wi, pw.getZ(wi) - it.wrapX * xx * xx); }
                geo.computeVertexNormals();
            }
            if (it.bend) {
                // Curve down at the edges so the loop wraps over the strap
                var pa = geo.attributes.position;
                for (var v = 0; v < pa.count; v++) { var yy = pa.getY(v); pa.setZ(v, -it.bend * yy * yy); }
                geo.computeVertexNormals();
            }
            var mesh = new THREE.Mesh(geo, mat);
            mesh.position.copy(pose.local);
            mesh.quaternion.copy(pose.quat);
            mesh.userData.born = shownIds[it.id] ? 0 : now;
            anchors[it.anchor].add(mesh);
            it.obj = mesh;
            patchGroup.push({ mesh: mesh, item: it });
        });
        var ids = {};
        list.forEach(function (it) { ids[it.id] = true; });
        shownIds = ids;
        if (selected && !ids[selected]) { selected = null; }
        buildTags();
        showInfo();
    }

    // ------------------------------------------------------------ tags
    var tagEls = [];
    function buildTags() {
        tagsEl.innerHTML = '';
        tagEls = [];
        lastList.forEach(function (it) {
            if (it.nopin) { return; }
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'ug-tag' + (it.id === selected ? ' is-sel' : '');
            b.textContent = it.name;
            b.addEventListener('click', function (e) { e.stopPropagation(); select(it.id); });
            tagsEl.appendChild(b);
            tagEls.push({ el: b, item: it });
        });
    }

    var wp = new THREE.Vector3(), wn = new THREE.Vector3(), camDir = new THREE.Vector3();
    function placeTags() {
        var w = stageEl.clientWidth, h = stageEl.clientHeight, lines = '', placed = { l: [], r: [] };
        var compact = w < 560;
        tagEls.forEach(function (t) {
            var o = t.item.obj;
            if (!o) { t.el.style.display = 'none'; return; }
            if (o.userData.tagPoint) { wp.copy(o.userData.tagPoint).applyMatrix4(shirt.matrixWorld); wn.set(0, 0, 1).transformDirection(shirt.matrixWorld); }
            else { o.getWorldPosition(wp); wn.set(0, 0, 1).applyQuaternion(o.getWorldQuaternion(tmpQ)); }
            camDir.copy(camera.position).sub(wp).normalize();
            var facing = wn.dot(camDir);
            var sp = wp.clone().project(camera);
            var x = (sp.x + 1) / 2 * w, y = (1 - sp.y) / 2 * h;
            var limit = t.item.anchor && t.item.anchor.indexOf('Epaulet') === 0 ? -0.45 : 0.18;   // shoulder loops face up
            if (facing < limit) { t.el.style.display = 'none'; return; }
            var side = x >= w / 2 ? 'r' : 'l';
            t.sx = x; t.sy = y; t.side = side; t.fade = Math.min(1, (facing - limit) / 0.25);
            placed[side].push(t);
            t.el.style.display = '';
        });
        ['l', 'r'].forEach(function (side) {
            var arr = placed[side].sort(function (a, b) { return a.sy - b.sy; }), lastY = -1e9;
            arr.forEach(function (t) {
                var ty = Math.max(t.sy - 28, lastY + (compact ? 30 : 34));
                ty = Math.min(ty, h - 90);
                lastY = ty;
                var tw = t.el.offsetWidth || 120;
                var tx = side === 'r' ? Math.min(w - tw - 8, Math.max(t.sx + 46, w * 0.68)) : Math.max(8, Math.min(t.sx - 46 - tw, w * 0.32 - tw));
                t.el.style.transform = 'translate(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px)';
                t.el.style.opacity = t.fade.toFixed(2);
                var ex = side === 'r' ? tx : tx + tw, ey = ty + 15;
                lines += '<line x1="' + t.sx.toFixed(1) + '" y1="' + t.sy.toFixed(1) + '" x2="' + ex.toFixed(1) + '" y2="' + ey.toFixed(1) + '" opacity="' + t.fade.toFixed(2) + '"' + (t.item.id === selected ? ' class="is-sel"' : '') + '/>' +
                    '<circle cx="' + t.sx.toFixed(1) + '" cy="' + t.sy.toFixed(1) + '" r="3.5" opacity="' + t.fade.toFixed(2) + '"/>';
            });
        });
        linesEl.innerHTML = lines;
    }

    // ------------------------------------------------------------ views
    var VIEWS = { front: 0, left: Math.PI / 2, back: Math.PI, right: -Math.PI / 2 };
    var turnTo = null;
    function goTo(view) {
        var az = VIEWS[view];
        if (az === undefined) { return; }
        orbit.autoRotate = false;
        turnTo = az;
    }
    function currentView() {
        var az = orbit.getAzimuthalAngle(), best = 'front', bd = 9;
        Object.keys(VIEWS).forEach(function (k) {
            var d = Math.abs(Math.atan2(Math.sin(az - VIEWS[k]), Math.cos(az - VIEWS[k])));
            if (d < bd) { bd = d; best = k; }
        });
        return best;
    }
    viewBtns.addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (b) { goTo(b.getAttribute('data-view')); }
    });
    renderer.domElement.addEventListener('pointerdown', function () { orbit.autoRotate = false; turnTo = null; });
    stageEl.addEventListener('keydown', function (e) {
        var order = ['front', 'left', 'back', 'right'], i = order.indexOf(currentView());
        if (e.key === 'ArrowRight') { goTo(order[(i + 1) % 4]); e.preventDefault(); }
        if (e.key === 'ArrowLeft') { goTo(order[(i + 3) % 4]); e.preventDefault(); }
    });

    function select(id) {
        selected = id;
        var it = null;
        lastList.forEach(function (x) { if (x.id === id) { it = x; } });
        if (it) {
            var a = it.sash ? 'Chest_L' : it.anchor;
            var view = /Sleeve.*_L/.test(a) ? 'left' : /Sleeve.*_R/.test(a) ? 'right' : a === 'UpperBack' ? 'back' : 'front';
            if (view !== currentView()) { goTo(view); }
        }
        tagEls.forEach(function (t) { t.el.classList.toggle('is-sel', t.item.id === selected); });
        showInfo();
    }

    function showInfo() {
        var it = null;
        lastList.forEach(function (x) { if (x.id === selected) { it = x; } });
        var html = '';
        if (it) {
            html += '<div class="ug-card"><h3>' + esc(it.name) + '</h3><p><strong>Where it goes:</strong> ' + esc(it.where) + '</p><p>' + esc(it.why) + '</p></div>';
        } else {
            html += '<div class="ug-card ug-hint"><h3>Tap a tag</h3><p>Each tag points to something on the uniform. Drag to turn the shirt, or use the buttons under it.</p></div>';
        }
        html += '<p class="ug-list-title">On this uniform</p><ul class="ug-list">' +
            lastList.filter(function (x) { return !x.nopin; }).map(function (x) { return '<li><button type="button" data-id="' + x.id + '"' + (x.id === selected ? ' aria-current="true"' : '') + '>' + esc(x.name) + '</button></li>'; }).join('') + '</ul>';
        info.innerHTML = html;
        info.querySelectorAll('button[data-id]').forEach(function (b) { b.addEventListener('click', function () { select(b.getAttribute('data-id')); }); });
    }

    // ------------------------------------------------------------ colors
    var COLORS = { cub: 0x2a4c8f, scout: 0xc4ad82, adult: 0xbfa77c };
    function recolor() {
        if (!twill) { return; }
        twill.color.setHex(COLORS[state.uniform]);
        buttonsMat.color.setHex(state.uniform === 'cub' ? 0x1b2f57 : 0x9c8760);
    }

    // ------------------------------------------------------------ loop
    function animate() {
        requestAnimationFrame(animate);
        var dt = Math.min(clock.getDelta(), 0.05);
        if (mixer && !stillMotion) { mixer.update(dt); }
        if (turnTo !== null) {
            var az = orbit.getAzimuthalAngle(), d = Math.atan2(Math.sin(turnTo - az), Math.cos(turnTo - az));
            var step = stillMotion ? d : d * Math.min(1, dt * 6);
            var r = Math.hypot(camera.position.x, camera.position.z), na = az + step;
            camera.position.x = Math.sin(na) * r; camera.position.z = Math.cos(na) * r;
            if (Math.abs(d) < 0.003) { turnTo = null; }
        }
        // patches pop in
        var now = performance.now();
        patchGroup.forEach(function (o) {
            var b = o.mesh.userData.born;
            if (!b) { return; }
            var t = Math.min(1, (now - b) / 450), u = t - 1, s = stillMotion ? 1 : 1 + 2.70158 * u * u * u + 1.70158 * u * u;
            o.mesh.scale.setScalar(Math.max(0.01, s));
            if (t >= 1) { o.mesh.userData.born = 0; o.mesh.scale.setScalar(1); }
        });
        orbit.update();
        renderer.render(scene, camera);
        placeTags();
        viewBtns.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-view') === currentView() ? 'true' : 'false'); });
    }

    // ------------------------------------------------------------ start
    var loading = root.querySelector('.ug-loading');
    new GLTFLoader().load(root.getAttribute('data-model'), function (gltf) {
        shirt = gltf.scene;
        scene.add(shirt);
        shirt.traverse(function (o) {
            if (o.name && o.name.indexOf('Anchor_') === 0) { anchors[o.name.slice(7)] = o; }
            if (o.isMesh) {
                if (o.material.name === 'Uniform_Twill') { twill = o.material; }
                if (o.material.name === 'Buttons') { buttonsMat = o.material; }
            }
        });
        if (gltf.animations.length) {
            mixer = new THREE.AnimationMixer(shirt);
            mixer.clipAction(gltf.animations[0]).play();
        }
        shirt.updateMatrixWorld(true);
        recolor();
        render();
        if (loading) { loading.remove(); }
        stageEl.classList.add('is-ready');
    }, function (e) {
        if (loading && e.total) { loading.textContent = 'Loading the uniform… ' + Math.round(e.loaded / e.total * 100) + '%'; }
    }, function () { fallback(); });

    buildControls();
    sizeTo();
    animate();
})();
