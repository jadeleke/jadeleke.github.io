// Animated explanatory figures. Each scene is a pure function of time, so it can be
// paused, replayed, or shown as a finished still when motion is reduced.
(function researchFigures() {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const DURATION = 9;
  const root = document.documentElement;
  const clamp = value => Math.min(1, Math.max(0, value));
  const span = (t, from, to) => { const p = clamp((t - from) / (to - from)); return p * p * (3 - 2 * p); };
  const mix = (a, b, p) => a + (b - a) * p;

  function add(parent, tag, attributes, text) {
    const node = document.createElementNS(NS, tag);
    Object.entries(attributes || {}).forEach(([key, value]) => node.setAttribute(key, value));
    if (text !== undefined) node.textContent = text;
    parent.append(node);
    return node;
  }
  const set = (node, name, value) => node.setAttribute(name, value);

  const scenes = {
    chain: {
      title: 'Tamper evidence in a hash chain',
      caption: 'Changing block 2 changes its hash, so block 3 no longer points to it. Hiding the change would mean recomputing every later block.',
      build(svg) {
        // Truncated SHA-256 values of block contents joined to the previous hash.
        const hashes = ['a9f9', '4959', '5973', '3d11', '1c4e'];
        const blocks = [0, 1, 2, 3].map(i => {
          const g = add(svg, 'g');
          const box = add(g, 'rect', { x: 0, y: 0, width: 94, height: 124, rx: 5, class: 'fig-box' });
          add(g, 'text', { x: 12, y: 27, class: 'fig-label' }, `Block ${i + 1}`);
          const data = add(g, 'text', { x: 12, y: 54, class: 'fig-note' }, 'data');
          add(g, 'text', { x: 12, y: 80, class: 'fig-note' }, 'prev');
          add(g, 'text', { x: 45, y: 80, class: 'fig-code' }, i ? hashes[i - 1] : '0000');
          add(g, 'text', { x: 12, y: 106, class: 'fig-note' }, 'hash');
          const hash = add(g, 'text', { x: 45, y: 106, class: 'fig-code' }, hashes[i]);
          return { g, box, data, hash };
        });
        const links = [0, 1, 2].map(i => add(svg, 'line', { x1: 109 + i * 116, x2: 131 + i * 116, y1: 160, y2: 160, class: 'fig-link' }));
        const cross = add(svg, 'path', { d: 'M229 144l14 32m0-32l-14 32', class: 'fig-bad-line' });
        const note = add(svg, 'text', { x: 236, y: 268, class: 'fig-label fig-bad-text', 'text-anchor': 'middle' }, 'link does not verify');
        const later = add(svg, 'text', { x: 178, y: 66, class: 'fig-label fig-bad-text', 'text-anchor': 'middle' }, 'altered');
        return t => {
          const tampered = t > 3.6;
          blocks.forEach((block, i) => {
            const p = span(t, i * .5, i * .5 + .6);
            set(block.g, 'transform', `translate(${15 + i * 116} ${mix(128, 98, p)})`);
            set(block.g, 'opacity', p * (i > 1 ? mix(1, .45, span(t, 5.2, 6)) : 1));
          });
          links.forEach((line, i) => set(line, 'x2', mix(109 + i * 116, 131 + i * 116, span(t, i * .5 + .7, i * .5 + 1))));
          set(blocks[1].box, 'class', tampered ? 'fig-box fig-box-bad' : 'fig-box');
          blocks[1].data.textContent = tampered ? 'data′' : 'data';
          // The digest visibly settles on its new value.
          blocks[1].hash.textContent = !tampered ? hashes[1] : t < 4.4 ? ((Math.floor(t * 24) * 7919) % 65536).toString(16).padStart(4, '0') : hashes[4];
          blocks[1].hash.classList.toggle('fig-bad-text', tampered);
          set(later, 'opacity', span(t, 3.6, 4));
          set(cross, 'opacity', span(t, 4.6, 4.9));
          set(links[1], 'opacity', 1 - span(t, 4.5, 4.8));
          set(note, 'opacity', span(t, 4.8, 5.2));
        };
      }
    },
    adversarial: {
      title: 'An adversarial perturbation',
      caption: 'A small change δ, kept within the permitted radius ε, moves an input across the decision boundary and changes the model’s prediction.',
      build(svg) {
        const edge = y => 258 + 42 * Math.sin(y / 58);
        let path = '';
        for (let y = 14; y <= 306; y += 6) path += `${path ? 'L' : 'M'}${edge(y).toFixed(1)} ${y}`;
        const area = add(svg, 'path', { d: `${path}L466 302L466 14Z`, class: 'fig-region' });
        const samples = [[52, 62], [98, 40], [150, 76], [72, 118], [40, 176], [104, 170], [66, 236], [130, 262], [172, 236], [96, 286], [204, 44], [190, 284],
          [338, 52], [392, 36], [430, 84], [356, 104], [412, 142], [440, 200], [376, 196], [332, 258], [394, 268], [438, 282], [310, 292], [352, 158]];
        const points = samples.map(([x, y]) => x < edge(y)
          ? add(svg, 'circle', { cx: x, cy: y, r: 6, class: 'fig-a' })
          : add(svg, 'rect', { x: x - 5.5, y: y - 5.5, width: 11, height: 11, class: 'fig-b' }));
        const line = add(svg, 'path', { d: path, class: 'fig-boundary', pathLength: 1, 'stroke-dasharray': 1 });
        add(svg, 'text', { x: 20, y: 28, class: 'fig-label' }, 'Class A');
        add(svg, 'text', { x: 460, y: 28, class: 'fig-label', 'text-anchor': 'end' }, 'Class B');
        const ball = add(svg, 'circle', { cx: 214, cy: 168, r: 76, class: 'fig-ball' });
        const radius = add(svg, 'text', { x: 140, y: 110, class: 'fig-math' }, 'ε');
        const origin = add(svg, 'circle', { cx: 214, cy: 168, r: 8, class: 'fig-ghost' });
        const arrow = add(svg, 'line', { x1: 214, y1: 168, x2: 214, y2: 168, class: 'fig-bad-line' });
        const input = add(svg, 'circle', { r: 8, class: 'fig-a' });
        const x = add(svg, 'text', { x: 194, y: 192, class: 'fig-math' }, 'x');
        const moved = add(svg, 'text', { x: 299, y: 142, class: 'fig-math fig-bad-text' }, 'x + δ');
        return t => {
          points.forEach((point, i) => set(point, 'opacity', span(t, i * .04, i * .04 + .4)));
          set(line, 'stroke-dashoffset', 1 - span(t, .8, 2.2));
          set(area, 'opacity', span(t, 1.8, 2.6));
          const seen = span(t, 2.6, 3);
          [origin, input, x].forEach(node => set(node, 'opacity', seen));
          set(ball, 'r', 76 * span(t, 3.1, 3.9));
          set(radius, 'opacity', span(t, 3.6, 4));
          const p = span(t, 4.4, 6), cx = mix(214, 284, p), cy = mix(168, 154, p);
          set(input, 'cx', cx); set(input, 'cy', cy);
          set(arrow, 'x2', cx); set(arrow, 'y2', cy);
          set(arrow, 'opacity', p > 0 ? 1 : 0);
          set(input, 'class', cx > edge(cy) ? 'fig-bad' : 'fig-a');
          set(moved, 'opacity', span(t, 5.8, 6.3));
        };
      }
    },
    states: {
      title: 'Checking a safety property',
      caption: 'Starting from s₀, the checker visits every reachable state. Guards block both transitions into the unsafe state, so the safety property holds.',
      build(svg) {
        const nodes = [[44, 160, 0], [134, 88, 1], [134, 232, 1], [226, 48, 2], [226, 160, 2], [226, 272, 2], [322, 100, 3], [322, 220, 3]];
        const edges = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 4], [2, 5], [3, 6], [4, 6], [4, 7], [5, 7]];
        const at = level => .6 + level * 1.25;
        function trim(a, b, inset) {
          const length = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / length, uy = (b[1] - a[1]) / length;
          return [a[0] + ux * inset, a[1] + uy * inset, b[0] - ux * inset, b[1] - uy * inset];
        }
        const unsafe = [432, 160];
        const walked = edges.map(([from, to]) => {
          const [x1, y1, x2, y2] = trim(nodes[from], nodes[to], 21);
          add(svg, 'line', { x1, y1, x2, y2, class: 'fig-edge' });
          return { line: add(svg, 'line', { x1, y1, x2: x1, y2: y1, class: 'fig-link' }), x1, y1, x2, y2, start: at(nodes[from][2]) + .35 };
        });
        const guards = [6, 7].map(index => {
          const [x1, y1, x2, y2] = trim(nodes[index], unsafe, 24);
          add(svg, 'line', { x1, y1, x2, y2, class: 'fig-edge fig-dashed' });
          const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, length = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / length * 15, ny = (x2 - x1) / length * 15;
          return add(svg, 'line', { x1: mx - nx, y1: my - ny, x2: mx + nx, y2: my + ny, class: 'fig-guard' });
        });
        const states = nodes.map(([cx, cy], i) => {
          const circle = add(svg, 'circle', { cx, cy, r: 20, class: 'fig-state' });
          const label = add(svg, 'text', { x: cx, y: cy + 5, class: 'fig-state-label', 'text-anchor': 'middle' }, 's' + '₀₁₂₃₄₅₆₇'[i]);
          const pulse = add(svg, 'circle', { cx, cy, r: 20, class: 'fig-pulse' });
          return { circle, label, pulse, start: at(nodes[i][2]) };
        });
        add(svg, 'circle', { cx: unsafe[0], cy: unsafe[1], r: 24, class: 'fig-unsafe' });
        add(svg, 'text', { x: unsafe[0], y: unsafe[1] + 46, class: 'fig-label fig-bad-text', 'text-anchor': 'middle' }, 'unsafe');
        const result = add(svg, 'text', { x: 466, y: 304, class: 'fig-label', 'text-anchor': 'end' });
        return t => {
          let visited = 0;
          walked.forEach(edge => {
            const p = span(t, edge.start, edge.start + .85);
            set(edge.line, 'x2', mix(edge.x1, edge.x2, p)); set(edge.line, 'y2', mix(edge.y1, edge.y2, p));
            set(edge.line, 'opacity', p > 0 ? 1 : 0);
          });
          states.forEach(state => {
            const reached = t >= state.start, p = clamp((t - state.start) / .8);
            if (reached) visited++;
            state.circle.classList.toggle('is-visited', reached);
            state.label.classList.toggle('is-visited', reached);
            set(state.pulse, 'r', 20 + 16 * p);
            set(state.pulse, 'opacity', reached ? (1 - p) * .7 : 0);
          });
          guards.forEach(guard => set(guard, 'opacity', mix(.35, 1, span(t, 5, 5.5))));
          result.textContent = t > 5.6 ? '8 of 8 states satisfy P' : `${visited} of 8 states checked`;
        };
      }
    }
  };

  const mounted = [];
  let previous = 0, frame = 0;
  const siteMotion = () => root.dataset.motion !== 'paused' && !document.hidden;

  function mount(figure) {
    const stage = figure.querySelector('.figure-stage');
    const caption = figure.querySelector('[data-figure-caption]');
    const control = figure.querySelector('[data-figure-control]');
    const state = { time: 0, playing: true, visible: false, draw: null, onEnd: null, onTime: null };
    state.show = name => {
      const scene = scenes[name];
      if (!scene) return;
      figure.dataset.figure = name;
      const svg = document.createElementNS(NS, 'svg');
      set(svg, 'viewBox', '0 0 480 320');
      set(svg, 'role', 'img');
      set(svg, 'aria-label', `${scene.title}. ${scene.caption}`);
      state.draw = scene.build(svg);
      state.time = 0;
      stage.replaceChildren(svg);
      if (caption) caption.textContent = scene.caption;
      state.refresh();
    };
    state.refresh = () => {
      const allowed = root.dataset.motion !== 'paused';
      state.draw?.(allowed ? state.time : DURATION);
      state.onTime?.(allowed ? state.time / DURATION : 1);
      if (control) {
        control.hidden = !allowed;
        control.textContent = state.playing ? 'Pause' : 'Play';
        control.setAttribute('aria-label', `${state.playing ? 'Pause' : 'Play'} figure animation`);
      }
    };
    control?.addEventListener('click', () => { state.playing = !state.playing; state.refresh(); start(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(entries => {
        state.visible = entries[entries.length - 1].isIntersecting;
        start();
      }, { threshold: .25 }).observe(stage);
    } else state.visible = true;
    mounted.push(state);
    state.show(figure.dataset.figure);
    figure.hidden = false;
    return state;
  }

  function tick(now) {
    frame = 0;
    const delta = Math.min(.1, (now - previous) / 1000 || 0);
    previous = now;
    let active = false;
    if (siteMotion()) mounted.forEach(state => {
      if (!state.playing || !state.visible) return;
      active = true;
      state.time += delta;
      if (state.time >= DURATION) {
        state.time = 0;
        if (state.onEnd) { state.onEnd(); return; }
      }
      state.draw(state.time);
      state.onTime?.(state.time / DURATION);
    });
    if (active) frame = requestAnimationFrame(tick);
  }
  function start() {
    if (frame) return;
    previous = performance.now();
    frame = requestAnimationFrame(tick);
  }

  document.querySelectorAll('[data-figure]').forEach(figure => {
    const state = mount(figure);
    const explorer = figure.closest('[data-explorer]');
    if (!explorer) return;
    const areas = [...explorer.querySelectorAll('.area')];
    let guided = true;
    function select(area) {
      areas.forEach(item => {
        const active = item === area;
        item.dataset.active = String(active);
        item.style.setProperty('--progress', 0);
        item.querySelector('button').setAttribute('aria-pressed', String(active));
      });
      state.onTime = progress => area.style.setProperty('--progress', guided ? progress : 1);
      state.show(area.dataset.scene);
    }
    areas.forEach(area => area.querySelector('button').addEventListener('click', () => {
      guided = false;
      state.onEnd = null;
      state.playing = true;
      select(area);
      start();
    }));
    // The tour advances on its own until the visitor chooses a topic.
    state.onEnd = () => select(areas[(areas.findIndex(area => area.dataset.active === 'true') + 1) % areas.length]);
    select(areas[0]);
  });
  new MutationObserver(() => { mounted.forEach(state => state.refresh()); start(); })
    .observe(root, { attributes: true, attributeFilter: ['data-motion', 'data-page-hidden'] });
})();

// Recompute the career chain so its caption states something actually checked.
(async function verifyChain() {
  const chain = document.querySelector('[data-chain]');
  const status = document.querySelector('[data-chain-status]');
  if (!chain || !status || !window.crypto?.subtle) return;
  let previous = '0'.repeat(64);
  for (const block of chain.querySelectorAll('[data-hash]')) {
    const fields = [...block.querySelectorAll('[data-field]')].map(node => node.textContent.trim());
    const bytes = new TextEncoder().encode([previous, ...fields].join('|'));
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
    previous = [...digest].map(byte => byte.toString(16).padStart(2, '0')).join('');
    if (previous !== block.dataset.hash) return;
  }
  status.textContent += ' Your browser has just recomputed and verified all six.';
})();
