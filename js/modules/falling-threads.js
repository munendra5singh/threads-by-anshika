/* ==========================================================================
   THREADS BY ANSHIKA — Multicolour Embroidery Shower & Control System
   ==========================================================================
   Creates a vibrant, lightweight embroidery shower dominated by thin, long,
   flowing multicolour embroidery threads (75%+ of all elements), paired with
   miniature needles, flowers, leaves, hearts, floss bundles, spools, hoops,
   and scissors across 15 colours.

   Includes interactive desktop & mobile "Thread Animation" menu controls
   (ON/OFF toggle + 5-level Quantity Slider: Low to Extreme) with full
   localStorage persistence and prefers-reduced-motion support.
   ========================================================================== */

(function (global) {
  'use strict';

  const TBA = (global.TBA = global.TBA || {});
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const DEFAULT_LEVELS = {
    1: { label: 'Low', desktopInitial: 16, desktopSteady: 8, mobileInitial: 8, mobileSteady: 4 },
    2: { label: 'Medium', desktopInitial: 28, desktopSteady: 14, mobileInitial: 14, mobileSteady: 7 },
    3: { label: 'High', desktopInitial: 46, desktopSteady: 22, mobileInitial: 24, mobileSteady: 11 },
    4: { label: 'Very High', desktopInitial: 64, desktopSteady: 34, mobileInitial: 32, mobileSteady: 16 },
    5: { label: 'Extreme', desktopInitial: 86, desktopSteady: 48, mobileInitial: 42, mobileSteady: 22 },
  };

  // Full 15-colour vibrant embroidery thread palette
  const RAIN_PALETTE = [
    { name: 'red', base: '#E02438', highlight: '#FF808C', shadow: '#910E1C' },
    { name: 'pink', base: '#F06A99', highlight: '#FFB8D2', shadow: '#B23361' },
    { name: 'hot-pink', base: '#E9257A', highlight: '#FF85BC', shadow: '#940F4A' },
    { name: 'burgundy', base: '#7E1E4A', highlight: '#C95A8B', shadow: '#4A0C28' },
    { name: 'purple', base: '#7F32B8', highlight: '#C28AF0', shadow: '#4C1775' },
    { name: 'violet', base: '#8C54ED', highlight: '#CCB3FF', shadow: '#5526A8' },
    { name: 'blue', base: '#2154C9', highlight: '#7AA3FF', shadow: '#12317A' },
    { name: 'sky-blue', base: '#1E9CE6', highlight: '#85D5FF', shadow: '#0D6094' },
    { name: 'emerald-green', base: '#119461', highlight: '#6DE0B2', shadow: '#085938' },
    { name: 'leaf-green', base: '#46A32E', highlight: '#96E67E', shadow: '#266316' },
    { name: 'yellow', base: '#E4A80C', highlight: '#FFE26A', shadow: '#9B6D00' },
    { name: 'orange', base: '#EE6617', highlight: '#FFAC70', shadow: '#A13B04' },
    { name: 'turquoise', base: '#0FAEB0', highlight: '#70ECEC', shadow: '#076A6C' },
    { name: 'coral', base: '#F05E54', highlight: '#FFA8A2', shadow: '#A82E26' },
    { name: 'golden', base: '#CC9329', highlight: '#F6D788', shadow: '#875D10' },
  ];

  // Secondary embroidery objects (~24% of total items)
  const SECONDARY_TYPES = [
    'needle-thread',
    'flower',
    'leaf',
    'heart',
    'floss-bundle',
    'spool',
    'hoop',
    'scissors',
  ];

  const ALL_ITEM_TYPES = ['thread', ...SECONDARY_TYPES];

  function svgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
    return el;
  }

  function makeLinearGrad(defs, id, stops, coords = { x1: '0%', y1: '0%', x2: '100%', y2: '100%' }) {
    const grad = svgEl('linearGradient', { id, ...coords });
    stops.forEach(([offset, color, opacity]) => {
      const attrs = { offset, 'stop-color': color };
      if (opacity !== undefined) attrs['stop-opacity'] = opacity;
      grad.appendChild(svgEl('stop', attrs));
    });
    defs.appendChild(grad);
    return `url(#${id})`;
  }

  /* ------------------------------------------------------------------------
     SVG Builders (Threads + Secondary Embroidery Objects)
     ------------------------------------------------------------------------ */
  function buildThreadSvg(color, uid, variant) {
    const lengthOptions = [82, 104, 126, 148, 168];
    const height = lengthOptions[variant % lengthOptions.length];
    const width = 38 + (variant % 3) * 8;
    const thickness = Number((1.65 + (variant % 4) * 0.42).toFixed(2));

    const svg = svgEl('svg', {
      viewBox: `0 0 ${width} ${height}`,
      fill: 'none',
      class: 'rain-svg',
    });
    const defs = svgEl('defs');
    const fillGrad = makeLinearGrad(defs, `g-th-${uid}`, [
      ['0%', color.shadow],
      ['28%', color.base],
      ['52%', color.highlight],
      ['78%', color.base],
      ['100%', color.shadow],
    ]);
    svg.appendChild(defs);

    const steps = 22;
    const dir = variant % 2 === 0 ? 1 : -1;
    const curveStyle = variant % 5;
    const midX = width / 2;
    const pts = [];
    const twistPts = [];

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const y = 5 + t * (height - 12);
      let wave = 0;

      if (curveStyle === 0) {
        wave = Math.sin(t * Math.PI * 2.1) * 11;
      } else if (curveStyle === 1) {
        wave = Math.sin(t * Math.PI) * 12 + Math.sin(t * Math.PI * 3.2) * 3.5;
      } else if (curveStyle === 2) {
        wave = Math.sin(t * Math.PI * 2.8 + 0.6) * 9.5;
      } else if (curveStyle === 3) {
        wave = Math.cos(t * Math.PI * 1.9) * 8 + Math.sin(t * Math.PI * 3.6) * 4;
      } else {
        wave = Math.sin(t * Math.PI * 1.45) * 13 - Math.cos(t * Math.PI * 2.5) * 3.5;
      }

      const x = midX + dir * wave;
      const twistOffset = Math.sin(t * Math.PI * 8.5 + variant) * 1.8;
      pts.push([x, y]);
      twistPts.push([x + twistOffset, y]);
    }

    const toSmoothPath = (arr) => {
      let d = `M ${arr[0][0].toFixed(1)} ${arr[0][1].toFixed(1)}`;
      for (let i = 1; i < arr.length - 1; i++) {
        const xc = (arr[i][0] + arr[i + 1][0]) / 2;
        const yc = (arr[i][1] + arr[i + 1][1]) / 2;
        d += ` Q ${arr[i][0].toFixed(1)} ${arr[i][1].toFixed(1)}, ${xc.toFixed(1)} ${yc.toFixed(1)}`;
      }
      const last = arr[arr.length - 1];
      return `${d} L ${last[0].toFixed(1)} ${last[1].toFixed(1)}`;
    };

    const mainD = toSmoothPath(pts);
    const twistD = toSmoothPath(twistPts);
    const lastPt = pts[pts.length - 1];

    svg.appendChild(
      svgEl('path', {
        d: mainD,
        stroke: color.shadow,
        'stroke-width': (thickness + 1.0).toFixed(2),
        'stroke-linecap': 'round',
        transform: 'translate(1.2, 1.8)',
        opacity: '0.2',
      })
    );
    svg.appendChild(
      svgEl('path', {
        d: mainD,
        stroke: fillGrad,
        'stroke-width': thickness,
        'stroke-linecap': 'round',
      })
    );
    svg.appendChild(
      svgEl('path', {
        d: twistD,
        stroke: color.highlight,
        'stroke-width': (thickness * 0.42).toFixed(2),
        'stroke-linecap': 'round',
        opacity: '0.72',
      })
    );
    svg.appendChild(
      svgEl('circle', {
        cx: lastPt[0].toFixed(1),
        cy: lastPt[1].toFixed(1),
        r: (thickness * 0.58).toFixed(2),
        fill: color.highlight,
        opacity: '0.88',
      })
    );

    return { svg, w: Math.round(width * 0.85), h: Math.round(height * 0.92) };
  }

  function buildNeedleThreadSvg(color, uid) {
    const svg = svgEl('svg', { viewBox: '0 0 56 64', fill: 'none', class: 'rain-svg' });
    const defs = svgEl('defs');
    const steelGrad = makeLinearGrad(defs, `g-nd-${uid}`, [
      ['0%', '#E2E8F0'],
      ['45%', '#FFFFFF'],
      ['75%', '#94A3B8'],
      ['100%', '#64748B'],
    ]);
    const threadGrad = makeLinearGrad(defs, `g-nth-${uid}`, [
      ['0%', color.shadow],
      ['45%', color.base],
      ['75%', color.highlight],
      ['100%', color.base],
    ]);
    svg.appendChild(defs);

    svg.appendChild(
      svgEl('path', {
        d: 'M 41 13 C 54 6, 53 26, 36 28 C 20 30, 12 43, 27 52 C 36 57, 46 54, 49 60',
        stroke: threadGrad,
        'stroke-width': 2.2,
        'stroke-linecap': 'round',
      })
    );
    svg.appendChild(
      svgEl('path', {
        d: 'M 8 52 L 43 10',
        stroke: '#334155',
        'stroke-width': 3.5,
        'stroke-linecap': 'round',
        transform: 'translate(1, 1.5)',
        opacity: '0.2',
      })
    );
    svg.appendChild(
      svgEl('path', {
        d: 'M 8 52 L 43 10',
        stroke: steelGrad,
        'stroke-width': 3.0,
        'stroke-linecap': 'round',
      })
    );
    svg.appendChild(
      svgEl('ellipse', {
        cx: 40.5,
        cy: 13.2,
        rx: 1.4,
        ry: 3.1,
        transform: 'rotate(40 40.5 13.2)',
        fill: '#334155',
      })
    );
    svg.appendChild(
      svgEl('path', {
        d: 'M 39.5 13.5 C 44 10, 48 11, 47 16',
        stroke: color.highlight,
        'stroke-width': 1.7,
        'stroke-linecap': 'round',
      })
    );
    return { svg, w: 42, h: 48 };
  }

  function buildFlowerSvg(color, uid) {
    const svg = svgEl('svg', { viewBox: '0 0 48 48', fill: 'none', class: 'rain-svg' });
    const defs = svgEl('defs');
    const petalGrad = makeLinearGrad(defs, `g-fl-${uid}`, [
      ['0%', color.highlight],
      ['55%', color.base],
      ['100%', color.shadow],
    ]);
    svg.appendChild(defs);

    const group = svgEl('g', { transform: 'translate(24, 24)' });
    for (let i = 0; i < 5; i++) {
      const p = svgEl('g', { transform: `rotate(${i * 72})` });
      p.appendChild(
        svgEl('path', {
          d: 'M 0 -4 C -5.5 -10, -6.5 -18.5, 0 -20 C 6.5 -18.5, 5.5 -10, 0 -4 Z',
          fill: petalGrad,
          stroke: color.shadow,
          'stroke-width': 0.7,
        })
      );
      p.appendChild(
        svgEl('path', {
          d: 'M 0 -6 L 0 -16.5 M -2 -9 L -2.6 -15 M 2 -9 L 2.6 -15',
          stroke: color.highlight,
          'stroke-width': 0.75,
          'stroke-linecap': 'round',
          opacity: '0.75',
        })
      );
      group.appendChild(p);
    }
    group.appendChild(svgEl('circle', { cx: 0, cy: 0, r: 5.2, fill: '#EAB308', stroke: '#9A6B00', 'stroke-width': 0.8 }));
    [[-1.8, -1.5], [1.9, -1.2], [0, 2], [-1.5, 1.5], [1.6, 1.6]].forEach(([kx, ky]) => {
      group.appendChild(svgEl('circle', { cx: kx, cy: ky, r: 1.25, fill: '#FFF3B0' }));
    });
    svg.appendChild(group);
    return { svg, w: 34, h: 34 };
  }

  function buildLeafSvg(color, uid) {
    const leafColors = ['emerald-green', 'leaf-green', 'turquoise'];
    const c = leafColors.includes(color.name)
      ? color
      : RAIN_PALETTE.find((p) => p.name === (uid % 2 === 0 ? 'emerald-green' : 'leaf-green'));

    const svg = svgEl('svg', { viewBox: '0 0 42 50', fill: 'none', class: 'rain-svg' });
    const defs = svgEl('defs');
    const leftGrad = makeLinearGrad(defs, `g-lf1-${uid}`, [
      ['0%', c.highlight],
      ['100%', c.base],
    ]);
    const rightGrad = makeLinearGrad(defs, `g-lf2-${uid}`, [
      ['0%', c.base],
      ['100%', c.shadow],
    ]);
    svg.appendChild(defs);

    svg.appendChild(svgEl('path', { d: 'M 21 5 C 9 14, 7 29, 21 40 Z', fill: leftGrad }));
    svg.appendChild(svgEl('path', { d: 'M 21 5 C 33 14, 35 29, 21 40 Z', fill: rightGrad }));
    svg.appendChild(
      svgEl('path', {
        d: 'M 21 44 L 21 8 M 21 15 L 15 11 M 21 21 L 13 17 M 21 28 L 13 24 M 21 34 L 15 31 M 21 15 L 27 11 M 21 21 L 29 17 M 21 28 L 29 24 M 21 34 L 27 31',
        stroke: '#ECFDF5',
        'stroke-width': 1.05,
        'stroke-linecap': 'round',
        opacity: '0.78',
      })
    );
    return { svg, w: 30, h: 36 };
  }

  function buildHeartSvg(color, uid) {
    const svg = svgEl('svg', { viewBox: '0 0 44 42', fill: 'none', class: 'rain-svg' });
    const defs = svgEl('defs');
    const heartGrad = makeLinearGrad(defs, `g-ht-${uid}`, [
      ['0%', color.highlight],
      ['48%', color.base],
      ['100%', color.shadow],
    ]);
    svg.appendChild(defs);

    const heartPath =
      'M 22 36 C 22 36, 5 25.5, 5 14.5 C 5 9.2, 9.2 5.5, 14 5.5 C 17.5 5.5, 20.5 7.6, 22 10.5 C 23.5 7.6, 26.5 5.5, 30 5.5 C 34.8 5.5, 39 9.2, 39 14.5 C 39 25.5, 22 36, 22 36 Z';
    svg.appendChild(svgEl('path', { d: heartPath, fill: heartGrad, stroke: color.shadow, 'stroke-width': 0.9 }));
    svg.appendChild(
      svgEl('path', {
        d: 'M 9 13 L 19 8 M 8 18 L 24 11 M 10 23 L 33 12 M 14 28 L 36 17 M 18 32 L 32 24',
        stroke: color.highlight,
        'stroke-width': 1.15,
        'stroke-linecap': 'round',
        opacity: '0.72',
      })
    );
    svg.appendChild(
      svgEl('path', {
        d: heartPath,
        stroke: '#FFF7F5',
        'stroke-width': 0.9,
        'stroke-dasharray': '2.5 2.5',
        opacity: '0.68',
      })
    );
    return { svg, w: 30, h: 29 };
  }

  function buildFlossBundleSvg(color, uid) {
    const svg = svgEl('svg', { viewBox: '0 0 38 56', fill: 'none', class: 'rain-svg' });
    const defs = svgEl('defs');
    const flossGrad = makeLinearGrad(defs, `g-fb-${uid}`, [
      ['0%', color.shadow],
      ['35%', color.base],
      ['60%', color.highlight],
      ['100%', color.shadow],
    ]);
    svg.appendChild(defs);

    svg.appendChild(
      svgEl('path', {
        d: 'M 19 4 C 28 4, 29 14, 24 27 C 28 39, 27 51, 19 52 C 11 51, 10 39, 14 27 C 9 14, 10 4, 19 4 Z',
        fill: flossGrad,
        stroke: color.shadow,
        'stroke-width': 0.8,
      })
    );
    svg.appendChild(
      svgEl('path', {
        d: 'M 16 7 C 13 15, 16 22, 18 28 C 15 36, 13 44, 16 49 M 22 7 C 25 15, 22 22, 20 28 C 23 36, 25 44, 22 49',
        stroke: color.highlight,
        'stroke-width': 1,
        'stroke-linecap': 'round',
        opacity: '0.78',
      })
    );
    svg.appendChild(svgEl('rect', { x: 11.5, y: 15, width: 15, height: 5.5, rx: 1.2, fill: '#FFF7F0', stroke: '#C69329', 'stroke-width': 0.8 }));
    svg.appendChild(svgEl('rect', { x: 11.5, y: 34, width: 15, height: 5.5, rx: 1.2, fill: '#FFF7F0', stroke: '#C69329', 'stroke-width': 0.8 }));
    svg.appendChild(svgEl('line', { x1: 13, y1: 17.7, x2: 25, y2: 17.7, stroke: '#C69329', 'stroke-width': 0.8 }));
    svg.appendChild(svgEl('line', { x1: 13, y1: 36.7, x2: 25, y2: 36.7, stroke: '#C69329', 'stroke-width': 0.8 }));
    return { svg, w: 28, h: 42 };
  }

  function buildSpoolSvg(color, uid) {
    const svg = svgEl('svg', { viewBox: '0 0 44 50', fill: 'none', class: 'rain-svg' });
    const defs = svgEl('defs');
    const woodGrad = makeLinearGrad(defs, `g-spw-${uid}`, [
      ['0%', '#E5B47D'],
      ['50%', '#C4854C'],
      ['100%', '#8E5629'],
    ], { x1: '0%', y1: '0%', x2: '100%', y2: '0%' });
    const threadGrad = makeLinearGrad(defs, `g-spt-${uid}`, [
      ['0%', color.shadow],
      ['38%', color.base],
      ['65%', color.highlight],
      ['100%', color.shadow],
    ], { x1: '0%', y1: '0%', x2: '100%', y2: '0%' });
    svg.appendChild(defs);

    svg.appendChild(svgEl('path', { d: 'M 31 31 C 39 33, 41 42, 34 46', stroke: color.base, 'stroke-width': 1.7, 'stroke-linecap': 'round' }));
    svg.appendChild(svgEl('rect', { x: 11, y: 12, width: 20, height: 24, rx: 1.5, fill: threadGrad }));
    for (let y = 15; y <= 33; y += 3.5) {
      svg.appendChild(svgEl('line', { x1: 11.5, y1: y, x2: 30.5, y2: y, stroke: color.highlight, 'stroke-width': 0.85, opacity: '0.65' }));
    }
    svg.appendChild(svgEl('rect', { x: 7, y: 7, width: 28, height: 6, rx: 2.2, fill: woodGrad, stroke: '#78441E', 'stroke-width': 0.8 }));
    svg.appendChild(svgEl('rect', { x: 7, y: 35, width: 28, height: 6, rx: 2.2, fill: woodGrad, stroke: '#78441E', 'stroke-width': 0.8 }));
    return { svg, w: 32, h: 38 };
  }

  function buildHoopSvg(color, uid) {
    const svg = svgEl('svg', { viewBox: '0 0 48 54', fill: 'none', class: 'rain-svg' });
    const defs = svgEl('defs');
    const woodGrad = makeLinearGrad(defs, `g-hp-${uid}`, [
      ['0%', '#E5B47D'],
      ['50%', '#C4854C'],
      ['100%', '#8E5629'],
    ]);
    svg.appendChild(defs);

    svg.appendChild(svgEl('rect', { x: 21, y: 2.5, width: 6, height: 5.5, rx: 1.2, fill: '#D4A036', stroke: '#875C0F', 'stroke-width': 0.8 }));
    svg.appendChild(svgEl('line', { x1: 18.5, y1: 5, x2: 29.5, y2: 5, stroke: '#875C0F', 'stroke-width': 1.5, 'stroke-linecap': 'round' }));
    svg.appendChild(svgEl('circle', { cx: 24, cy: 29, r: 17, fill: '#FFF8F3' }));
    svg.appendChild(svgEl('circle', { cx: 24, cy: 29, r: 18.5, stroke: woodGrad, 'stroke-width': 4 }));
    svg.appendChild(svgEl('circle', { cx: 24, cy: 29, r: 16.5, stroke: '#8E5629', 'stroke-width': 0.7, opacity: '0.6' }));
    svg.appendChild(svgEl('path', { d: 'M 17 33 Q 24 36 31 33', stroke: '#15803D', 'stroke-width': 1.6, 'stroke-linecap': 'round' }));
    svg.appendChild(svgEl('circle', { cx: 24, cy: 27, r: 4.8, fill: color.base, stroke: color.shadow, 'stroke-width': 0.7 }));
    svg.appendChild(svgEl('path', { d: 'M 22 26.5 C 23 24.5, 26 25, 25.5 27.5 C 24.5 29, 22 28.5, 22 26.5', stroke: color.highlight, 'stroke-width': 1.1, 'stroke-linecap': 'round' }));
    return { svg, w: 36, h: 41 };
  }

  function buildScissorsSvg(color, uid) {
    const svg = svgEl('svg', { viewBox: '0 0 48 50', fill: 'none', class: 'rain-svg' });
    const defs = svgEl('defs');
    const bladeGrad = makeLinearGrad(defs, `g-scb-${uid}`, [
      ['0%', '#F8FAFC'],
      ['55%', '#CBD5E1'],
      ['100%', '#64748B'],
    ]);
    const handleGrad = makeLinearGrad(defs, `g-sch-${uid}`, [
      ['0%', '#F6D788'],
      ['55%', '#CC9329'],
      ['100%', '#875D10'],
    ]);
    svg.appendChild(defs);

    svg.appendChild(svgEl('path', { d: 'M 24 23 L 15 5 L 21 21 Z', fill: bladeGrad, stroke: '#475569', 'stroke-width': 0.7 }));
    svg.appendChild(svgEl('path', { d: 'M 24 23 L 33 5 L 27 21 Z', fill: bladeGrad, stroke: '#475569', 'stroke-width': 0.7 }));
    svg.appendChild(svgEl('path', { d: 'M 22 22 L 17 33 M 26 22 L 31 33', stroke: handleGrad, 'stroke-width': 2.6, 'stroke-linecap': 'round' }));
    svg.appendChild(svgEl('ellipse', { cx: 14.5, cy: 38.5, rx: 5, ry: 6.8, transform: 'rotate(15 14.5 38.5)', stroke: handleGrad, 'stroke-width': 2.5, fill: 'none' }));
    svg.appendChild(svgEl('ellipse', { cx: 33.5, cy: 38.5, rx: 5, ry: 6.8, transform: 'rotate(-15 33.5 38.5)', stroke: handleGrad, 'stroke-width': 2.5, fill: 'none' }));
    svg.appendChild(svgEl('circle', { cx: 24, cy: 22.5, r: 2, fill: '#875D10' }));
    svg.appendChild(svgEl('path', { d: 'M 36 42 Q 42 44 43 48', stroke: color.base, 'stroke-width': 1.8, 'stroke-linecap': 'round' }));
    return { svg, w: 34, h: 38 };
  }

  function buildItemSvg(type, color, uid, variant) {
    switch (type) {
      case 'thread':
        return buildThreadSvg(color, uid, variant);
      case 'needle-thread':
        return buildNeedleThreadSvg(color, uid);
      case 'flower':
        return buildFlowerSvg(color, uid);
      case 'leaf':
        return buildLeafSvg(color, uid);
      case 'heart':
        return buildHeartSvg(color, uid);
      case 'floss-bundle':
        return buildFlossBundleSvg(color, uid);
      case 'spool':
        return buildSpoolSvg(color, uid);
      case 'hoop':
        return buildHoopSvg(color, uid);
      case 'scissors':
        return buildScissorsSvg(color, uid);
      default:
        return buildThreadSvg(color, uid, variant);
    }
  }

  function pickSpawnLeftPercent(type, slotIndex, totalSlots, isMobile) {
    if (type !== 'thread') {
      const isLeft = slotIndex % 2 === 0;
      if (isMobile) {
        return isLeft
          ? (0.6 + Math.random() * 6.5).toFixed(2)
          : (84 + Math.random() * 8.5).toFixed(2);
      }
      const vw = global.innerWidth || 1280;
      const extraPx = Math.max(0, (vw - 1220) / 2);
      const sideSpan = Math.min(14, (extraPx / vw) * 100 + 3.2);
      return isLeft
        ? (0.5 + Math.random() * sideSpan).toFixed(2)
        : (95.5 - sideSpan + Math.random() * sideSpan).toFixed(2);
    }

    const columns = Math.max(8, Math.min(18, totalSlots));
    const col = slotIndex % columns;
    const colWidth = 94 / columns;
    const jitter = Math.random() * colWidth * 0.85;
    return (1.2 + col * colWidth + jitter).toFixed(2);
  }

  /* ------------------------------------------------------------------------
     Controller: Start / Stop / Quantity Levels / localStorage / Menu UI
     ------------------------------------------------------------------------ */
  function initEmbroideryRain() {
    const config = (global.SITE_CONFIG && global.SITE_CONFIG.threadEffects) || {};
    const storageKey = config.storageKey || 'tba-thread-prefs';
    const levels = config.levels || DEFAULT_LEVELS;
    const defaultLevel = Number(config.defaultLevel) || 3;
    const threadRatio = Number(config.threadRatio) || 0.76;

    const prefersReduced =
      global.matchMedia &&
      global.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const loadPrefs = () => {
      try {
        const raw = localStorage.getItem(storageKey);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          const lvl = Number(parsed.level);
          return {
            enabled: typeof parsed.enabled === 'boolean' ? parsed.enabled : true,
            level: lvl >= 1 && lvl <= 5 ? lvl : defaultLevel,
          };
        }
      } catch {
        // Ignore storage restrictions
      }
      return null;
    };

    const savePrefs = (nextEnabled, nextLevel) => {
      try {
        localStorage.setItem(
          storageKey,
          JSON.stringify({ enabled: Boolean(nextEnabled), level: Number(nextLevel) })
        );
      } catch {
        // Ignore storage restrictions
      }
    };

    const saved = loadPrefs();
    let currentLevel = saved ? saved.level : defaultLevel;
    // ON automatically for first-time visitors unless reduced motion or config disabled
    const defaultOn = config.enabled !== false && !prefersReduced;
    let isEnabled = saved ? (prefersReduced ? false : saved.enabled) : defaultOn;

    // Ensure layer exists (even when OFF so ON can start anytime without reload)
    let layer = document.getElementById('falling-threads-layer');
    if (!layer) {
      layer = document.createElement('div');
      layer.id = 'falling-threads-layer';
      layer.className = 'falling-threads-layer';
      layer.setAttribute('aria-hidden', 'true');
      document.body.prepend(layer);
    }

    let uidCounter = 1;
    let colorCursor = 0;
    let secondaryCursor = 0;
    let activeCount = 0;
    let isTabHidden = document.hidden;
    let initialPhaseDone = false;
    let waveTimers = [];
    let transitionTimer = null;
    let steadyInterval = null;

    const isMobileViewport = () => global.innerWidth < 768;

    const getLevelSpecs = (lvl) => {
      const spec = levels[lvl] || DEFAULT_LEVELS[3];
      const mobile = isMobileViewport();
      return {
        label: spec.label || 'High',
        initialBurst: mobile ? spec.mobileInitial : spec.desktopInitial,
        steadyMax: mobile ? spec.mobileSteady : spec.desktopSteady,
        mobile,
      };
    };

    const clearTimers = () => {
      waveTimers.forEach(clearTimeout);
      waveTimers = [];
      if (transitionTimer) {
        clearTimeout(transitionTimer);
        transitionTimer = null;
      }
      if (steadyInterval) {
        clearInterval(steadyInterval);
        steadyInterval = null;
      }
    };

    const pickItemType = (index) => {
      const mod = index % 4;
      if (mod !== 3 && Math.random() < threadRatio + 0.08) {
        return 'thread';
      }
      if (mod !== 3) return 'thread';
      const sec = SECONDARY_TYPES[secondaryCursor % SECONDARY_TYPES.length];
      secondaryCursor += 1;
      return sec;
    };

    const spawnItem = (options = {}) => {
      const { initialIndex = -1, totalSeed = 40, forceThread = false } = options;
      const { steadyMax, mobile } = getLevelSpecs(currentLevel);
      if (!isEnabled || isTabHidden) return;
      if (initialIndex < 0 && initialPhaseDone && activeCount >= steadyMax) return;

      const uid = uidCounter++;
      const type = forceThread ? 'thread' : pickItemType(uid);
      const color = RAIN_PALETTE[colorCursor % RAIN_PALETTE.length];
      colorCursor += 1;

      const { svg, w, h } = buildItemSvg(type, color, uid, uid);
      const scale = mobile
        ? (0.78 + (uid % 3) * 0.08).toFixed(2)
        : (0.86 + (uid % 4) * 0.09).toFixed(2);

      const wrapper = document.createElement('div');
      const spinMode =
        type === 'thread' || type === 'needle-thread'
          ? 'sway-only'
          : uid % 3 === 0
          ? 'spin-cw'
          : uid % 3 === 1
          ? 'spin-ccw'
          : 'sway-only';

      wrapper.className = `rain-item rain-type-${type} ${spinMode}`;
      wrapper.dataset.rainType = type;
      wrapper.dataset.threadColor = color.name;

      const leftPct =
        initialIndex >= 0
          ? pickSpawnLeftPercent(type, initialIndex, totalSeed, mobile)
          : pickSpawnLeftPercent(type, uid, 14, mobile);

      const durationSec = (
        type === 'thread'
          ? 8.8 + (uid % 5) * 1.45 + Math.random() * 1.4
          : 10.5 + (uid % 5) * 1.5 + Math.random() * 1.5
      ).toFixed(2);

      const swaySec = (2.8 + (uid % 4) * 0.65).toFixed(2);
      const swayAmp = (mobile ? 8 : 13) + (uid % 3) * 4;
      const startRot = ((uid % 2 === 0 ? 1 : -1) * (8 + (uid % 5) * 6)).toFixed(0);
      const leftNum = Number(leftPct);
      const inCenterZone = leftNum > 14 && leftNum < 82;
      const baseOpacity =
        type === 'thread' ? (inCenterZone ? 0.52 : 0.86) : 0.85;

      let delaySec = '0';
      if (initialIndex >= 0) {
        if (initialIndex < Math.floor(totalSeed * 0.48)) {
          delaySec = (-((initialIndex / (totalSeed * 0.48)) * 5.2 + Math.random() * 0.5)).toFixed(2);
        } else {
          delaySec = ((initialIndex - Math.floor(totalSeed * 0.48)) * 0.08).toFixed(2);
        }
      }

      wrapper.style.left = `${leftPct}%`;
      wrapper.style.width = `${Math.round(w * Number(scale))}px`;
      wrapper.style.height = `${Math.round(h * Number(scale))}px`;
      wrapper.style.setProperty('--fall-duration', `${durationSec}s`);
      wrapper.style.setProperty('--fall-delay', `${delaySec}s`);
      wrapper.style.setProperty('--sway-duration', `${swaySec}s`);
      wrapper.style.setProperty('--sway-amp', `${swayAmp}px`);
      wrapper.style.setProperty('--start-rot', `${startRot}deg`);
      wrapper.style.setProperty('--item-opacity', baseOpacity.toFixed(2));

      const inner = document.createElement('span');
      inner.className = 'rain-item-motion';
      inner.appendChild(svg);
      wrapper.appendChild(inner);

      activeCount += 1;

      wrapper.addEventListener(
        'animationend',
        () => {
          wrapper.remove();
          activeCount = Math.max(0, activeCount - 1);
          if (isEnabled && !isTabHidden && initialPhaseDone) {
            const latestSteady = getLevelSpecs(currentLevel).steadyMax;
            if (activeCount < latestSteady) {
              setTimeout(() => spawnItem({ initialIndex: -1 }), 120 + Math.random() * 320);
            }
          }
        },
        { once: true }
      );

      layer.appendChild(wrapper);
    };

    const startRain = (persist = false) => {
      clearTimers();
      isEnabled = true;
      initialPhaseDone = false;
      layer.hidden = false;
      layer.classList.remove('is-paused', 'is-forced-off');
      if (prefersReduced) {
        layer.classList.add('is-reduced-override');
      }

      if (persist) {
        savePrefs(true, currentLevel);
      }

      // Clear any stale elements before launching a fresh shower
      layer.innerHTML = '';
      activeCount = 0;

      const { initialBurst, mobile } = getLevelSpecs(currentLevel);

      // 1. Heavy Immediate Shower
      for (let i = 0; i < initialBurst; i++) {
        spawnItem({ initialIndex: i, totalSeed: initialBurst });
      }

      // Extra opening thread waves across first 2 seconds
      const waveCounts = Math.max(2, Math.round(initialBurst * 0.12));
      [450, 1100, 1800].forEach((ms) => {
        waveTimers.push(
          setTimeout(() => {
            if (!isEnabled || isTabHidden) return;
            for (let k = 0; k < waveCounts; k++) {
              spawnItem({ initialIndex: -1, forceThread: true });
            }
          }, ms)
        );
      });

      // 2. Smoothly transition to steady ongoing flow
      transitionTimer = setTimeout(() => {
        initialPhaseDone = true;
      }, 6500);

      steadyInterval = setInterval(() => {
        if (!isEnabled || isTabHidden || !initialPhaseDone) return;
        const latestSteady = getLevelSpecs(currentLevel).steadyMax;
        if (activeCount < latestSteady) {
          spawnItem({ initialIndex: -1 });
        }
      }, mobile ? 750 : 480);

      syncControlUI();
    };

    const stopRain = (persist = false) => {
      clearTimers();
      isEnabled = false;
      initialPhaseDone = true;
      layer.innerHTML = '';
      activeCount = 0;
      layer.hidden = true;
      layer.classList.remove('is-reduced-override');
      layer.classList.add('is-forced-off');

      if (persist) {
        savePrefs(false, currentLevel);
      }
      syncControlUI();
    };

    const setLevel = (nextLevel, persist = true) => {
      const clamped = Math.max(1, Math.min(5, Number(nextLevel) || defaultLevel));
      const prevLevel = currentLevel;
      currentLevel = clamped;

      if (persist) {
        savePrefs(isEnabled, currentLevel);
      }
      syncControlUI();

      if (!isEnabled) return;

      const { steadyMax } = getLevelSpecs(currentLevel);

      if (clamped > prevLevel) {
        // Immediately burst additional threads so the increase is felt right away
        const needed = Math.max(4, steadyMax - activeCount);
        for (let i = 0; i < needed; i++) {
          spawnItem({ initialIndex: -1, forceThread: i % 4 !== 3 });
        }
      } else if (clamped < prevLevel && activeCount > steadyMax) {
        // Trim excess items cleanly to match the lower level immediately
        const items = Array.from(layer.querySelectorAll('.rain-item'));
        const toRemove = items.slice(0, Math.max(0, items.length - steadyMax));
        toRemove.forEach((el) => el.remove());
        activeCount = layer.querySelectorAll('.rain-item').length;
      }
    };

    /* ----------------------------------------------------------------------
       Desktop & Mobile Menu Control Panel UI Wiring
       ---------------------------------------------------------------------- */
    const desktopTrigger = document.getElementById('desktop-thread-trigger');
    const desktopPanel = document.getElementById('desktop-thread-panel');
    const desktopWrap = document.getElementById('nav-thread-wrap');
    const mobileTrigger = document.getElementById('mobile-thread-trigger');
    const mobilePanel = document.getElementById('mobile-thread-panel');

    const toggleButtons = Array.from(document.querySelectorAll('[data-thread-toggle]'));
    const sliders = Array.from(document.querySelectorAll('[data-thread-slider]'));
    const tickButtons = Array.from(document.querySelectorAll('[data-thread-tick]'));
    const statusBadges = Array.from(document.querySelectorAll('[data-thread-status-badge]'));
    const levelLabels = Array.from(document.querySelectorAll('[data-thread-level-label]'));
    const reducedNotes = Array.from(document.querySelectorAll('[data-thread-reduced-note]'));

    function syncControlUI() {
      const levelSpec = getLevelSpecs(currentLevel);

      toggleButtons.forEach((btn) => {
        const isOnBtn = btn.dataset.threadToggle === 'on';
        const active = isOnBtn ? isEnabled : !isEnabled;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });

      statusBadges.forEach((badge) => {
        badge.textContent = isEnabled ? 'ON' : 'OFF';
        badge.classList.toggle('is-off', !isEnabled);
      });

      sliders.forEach((slider) => {
        slider.value = String(currentLevel);
      });

      levelLabels.forEach((el) => {
        el.textContent = levelSpec.label;
      });

      tickButtons.forEach((btn) => {
        btn.classList.toggle('is-active', Number(btn.dataset.threadTick) === currentLevel);
      });

      reducedNotes.forEach((note) => {
        note.hidden = !(prefersReduced && !isEnabled);
      });
    }

    const setDesktopPanelOpen = (open) => {
      if (!desktopTrigger || !desktopPanel) return;
      desktopPanel.hidden = !open;
      desktopTrigger.setAttribute('aria-expanded', String(open));
    };

    const setMobilePanelOpen = (open) => {
      if (!mobileTrigger || !mobilePanel) return;
      mobilePanel.hidden = !open;
      mobileTrigger.setAttribute('aria-expanded', String(open));
    };

    desktopTrigger?.addEventListener('click', (event) => {
      event.stopPropagation();
      const willOpen = desktopPanel ? desktopPanel.hidden : false;
      setDesktopPanelOpen(willOpen);
    });

    mobileTrigger?.addEventListener('click', (event) => {
      event.stopPropagation();
      const willOpen = mobilePanel ? mobilePanel.hidden : false;
      setMobilePanelOpen(willOpen);
    });

    // Close desktop popover on outside click or Escape
    document.addEventListener('click', (event) => {
      if (desktopPanel && !desktopPanel.hidden && desktopWrap && !desktopWrap.contains(event.target)) {
        setDesktopPanelOpen(false);
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && desktopPanel && !desktopPanel.hidden) {
        setDesktopPanelOpen(false);
        desktopTrigger?.focus();
      }
    });

    toggleButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const wantOn = btn.dataset.threadToggle === 'on';
        if (wantOn) {
          if (!isEnabled) startRain(true);
        } else {
          stopRain(true);
        }
      });
    });

    sliders.forEach((slider) => {
      slider.addEventListener('input', () => {
        setLevel(Number(slider.value), true);
      });
    });

    tickButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        setLevel(Number(btn.dataset.threadTick), true);
      });
    });

    document.addEventListener('visibilitychange', () => {
      isTabHidden = document.hidden;
      layer.classList.toggle('is-paused', isTabHidden);
    });

    // Initialize UI & start animation if ON
    syncControlUI();
    if (isEnabled) {
      startRain(false);
    } else {
      layer.hidden = true;
    }

    TBA.fallingThreads = {
      init: initEmbroideryRain,
      start: () => startRain(true),
      stop: () => stopRain(true),
      setLevel: (lvl) => setLevel(lvl, true),
      getState: () => ({
        enabled: isEnabled,
        level: currentLevel,
        levelLabel: getLevelSpecs(currentLevel).label,
        activeCount,
      }),
      palette: RAIN_PALETTE,
      itemTypes: ALL_ITEM_TYPES,
    };
  }

  TBA.fallingThreads = {
    init: initEmbroideryRain,
    palette: RAIN_PALETTE,
    itemTypes: ALL_ITEM_TYPES,
  };
})(window);
