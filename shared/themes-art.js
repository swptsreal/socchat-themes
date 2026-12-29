(function initSocchatThemesArt(globalScope) {
  function encodeSvg(svg) {
    const compact = svg
      .replace(/\s+/g, " ")
      .replace(/>\s+</g, "><")
      .trim();
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(compact)}`;
  }

  function clampAlpha(v) {
    return Math.max(0.15, Math.min(1, Number(v) || 0.75)).toFixed(2);
  }

  // Reusable minimalist 2D vector motif builders
  const MOTIFS = {
    snowflake(x, y, r, color, strokeW = 1.4, opacity = 0.7) {
      const d = (r * 0.707).toFixed(1);
      const b = (r * 0.42).toFixed(1);
      const c = (r * 0.25).toFixed(1);
      return `<g transform="translate(${x},${y})" stroke="${color}" stroke-width="${strokeW}" stroke-linecap="round" fill="none" opacity="${opacity}">
        <line x1="0" y1="${-r}" x2="0" y2="${r}"/>
        <line x1="${-r}" y1="0" x2="${r}" y2="0"/>
        <line x1="${-d}" y1="${-d}" x2="${d}" y2="${d}"/>
        <line x1="${d}" y1="${-d}" x2="${-d}" y2="${d}"/>
        <polyline points="${-c},${-r + Number(c)} 0,${-b} ${c},${-r + Number(c)}"/>
        <polyline points="${-c},${r - Number(c)} 0,${b} ${c},${r - Number(c)}"/>
        <polyline points="${-r + Number(c)},${-c} ${-b},0 ${-r + Number(c)},${c}"/>
        <polyline points="${r - Number(c)},${-c} ${b},0 ${r - Number(c)},${c}"/>
        <circle cx="0" cy="0" r="${(r * 0.16).toFixed(1)}" fill="${color}" stroke="none"/>
      </g>`;
    },

    star4(x, y, r, color, opacity = 0.85) {
      const inner = (r * 0.24).toFixed(1);
      return `<path d="M ${x} ${y - r} Q ${x} ${y - Number(inner)} ${x + Number(inner)} ${y - Number(inner)} Q ${x} ${y} ${x + r} ${y} Q ${x} ${y} ${x + Number(inner)} ${y + Number(inner)} Q ${x} ${y + Number(inner)} ${x} ${y + r} Q ${x} ${y + Number(inner)} ${x - Number(inner)} ${y + Number(inner)} Q ${x} ${y} ${x - r} ${y} Q ${x} ${y} ${x - Number(inner)} ${y - Number(inner)} Q ${x} ${y - Number(inner)} ${x} ${y - r} Z" fill="${color}" opacity="${opacity}"/>`;
    },

    pineTree(x, y, w, h, color, opacity = 0.7) {
      return `<g transform="translate(${x},${y})" fill="${color}" opacity="${opacity}">
        <polygon points="0,${-h} ${-w * 0.34},${-h * 0.56} ${w * 0.34},${-h * 0.56}"/>
        <polygon points="0,${-h * 0.76} ${-w * 0.44},${-h * 0.28} ${w * 0.44},${-h * 0.28}"/>
        <polygon points="0,${-h * 0.48} ${-w * 0.52},0 ${w * 0.52},0"/>
      </g>`;
    },

    ornament(x, y, len, r, fill, lineColor, accentColor, opacity = 0.85) {
      return `<g opacity="${opacity}">
        <line x1="${x}" y1="${y}" x2="${x}" y2="${y + len}" stroke="${lineColor}" stroke-width="1.2"/>
        <rect x="${x - 3}" y="${y + len - 2}" width="6" height="4" rx="1" fill="${accentColor}"/>
        <circle cx="${x}" cy="${y + len + r}" r="${r}" fill="${fill}"/>
        <path d="M ${x - r * 0.75} ${y + len + r} Q ${x} ${y + len + r - r * 0.45} ${x + r * 0.75} ${y + len + r}" fill="none" stroke="${accentColor}" stroke-width="1.2" opacity="0.75"/>
      </g>`;
    },

    lantern(x, y, len, rx, ry, bodyColor, goldColor, opacity = 0.88) {
      const cy = y + len + ry;
      return `<g opacity="${opacity}">
        <line x1="${x}" y1="${y}" x2="${x}" y2="${y + len}" stroke="${goldColor}" stroke-width="1.3"/>
        <rect x="${x - rx * 0.35}" y="${y + len - 2}" width="${rx * 0.7}" height="4" rx="1.5" fill="${goldColor}"/>
        <ellipse cx="${x}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${bodyColor}"/>
        <ellipse cx="${x}" cy="${cy}" rx="${(rx * 0.52).toFixed(1)}" ry="${ry}" fill="none" stroke="${goldColor}" stroke-width="1" opacity="0.65"/>
        <line x1="${x}" y1="${cy - ry}" x2="${x}" y2="${cy + ry}" stroke="${goldColor}" stroke-width="1" opacity="0.55"/>
        <rect x="${x - rx * 0.32}" y="${cy + ry - 2}" width="${rx * 0.64}" height="4" rx="1.5" fill="${goldColor}"/>
        <line x1="${x}" y1="${cy + ry + 2}" x2="${x}" y2="${cy + ry + 18}" stroke="${goldColor}" stroke-width="1.5" stroke-linecap="round"/>
        <circle cx="${x}" cy="${cy + ry + 7}" r="2.2" fill="${goldColor}"/>
      </g>`;
    },

    blossom(x, y, r, petalColor, centerColor, opacity = 0.9) {
      let petals = "";
      for (let i = 0; i < 5; i++) {
        const angle = i * 72 - 18;
        petals += `<ellipse cx="0" cy="${(-r * 0.58).toFixed(1)}" rx="${(r * 0.36).toFixed(1)}" ry="${(r * 0.52).toFixed(1)}" transform="rotate(${angle})" fill="${petalColor}"/>`;
      }
      return `<g transform="translate(${x},${y})" opacity="${opacity}">
        ${petals}
        <circle cx="0" cy="0" r="${(r * 0.22).toFixed(1)}" fill="${centerColor}"/>
      </g>`;
    },

    cloudSwirl(x, y, scale, color, opacity = 0.55) {
      return `<path d="M 0 12 C 12 12 14 2 24 2 C 34 2 38 12 48 12 C 58 12 62 4 72 6 C 80 8 80 18 68 18 L 10 18 C -2 18 -4 12 0 12 Z" transform="translate(${x},${y}) scale(${scale})" fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round" opacity="${opacity}"/>`;
    },

    mapleLeaf(x, y, size, rot, color, veinColor, opacity = 0.82) {
      const s = size / 24;
      return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s.toFixed(2)})" opacity="${opacity}">
        <path d="M 0 -22 L 4 -11 L 16 -14 L 10 -3 L 20 3 L 9 6 L 11 15 L 1 9 L 0 21 L -1 9 L -11 15 L -9 6 L -20 3 L -10 -3 L -16 -14 L -4 -11 Z" fill="${color}"/>
        <path d="M 0 18 L 0 -14 M 0 -3 L 11 -8 M 0 -3 L -11 -8 M 0 3 L 12 2 M 0 3 L -12 2" stroke="${veinColor}" stroke-width="1.1" stroke-linecap="round" opacity="0.5"/>
      </g>`;
    },

    ginkgoLeaf(x, y, size, rot, color, opacity = 0.78) {
      const s = size / 22;
      return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s.toFixed(2)})" opacity="${opacity}">
        <path d="M 0 14 L 0 4 C -14 2 -18 -10 -12 -16 C -7 -19 -2 -14 0 -10 C 2 -14 7 -19 12 -16 C 18 -10 14 2 0 4 Z" fill="${color}"/>
      </g>`;
    },

    holly(x, y, scale, green, red, opacity = 0.82) {
      return `<g transform="translate(${x},${y}) scale(${scale})" opacity="${opacity}">
        <path d="M 0 0 C -8 -10 -18 -8 -24 -2 C -19 4 -15 8 -14 13 C -7 9 -2 6 0 0 Z" fill="${green}"/>
        <path d="M 0 0 C 8 -10 18 -8 24 -2 C 19 4 15 8 14 13 C 7 9 2 6 0 0 Z" fill="${green}"/>
        <circle cx="-3.5" cy="1" r="3.2" fill="${red}"/>
        <circle cx="3.5" cy="1" r="3.2" fill="${red}"/>
        <circle cx="0" cy="-3.2" r="3.2" fill="${red}"/>
      </g>`;
    },

    giftBox(x, y, w, h, boxColor, ribbonColor, opacity = 0.86) {
      const lidH = Math.max(5, Math.round(h * 0.24));
      const ribW = Math.max(4, Math.round(w * 0.18));
      return `<g transform="translate(${x},${y})" opacity="${opacity}">
        <rect x="0" y="${lidH}" width="${w}" height="${h - lidH}" rx="3" fill="${boxColor}"/>
        <rect x="-2" y="0" width="${w + 4}" height="${lidH}" rx="2.5" fill="${boxColor}"/>
        <rect x="${(w - ribW) / 2}" y="0" width="${ribW}" height="${h}" fill="${ribbonColor}"/>
        <rect x="0" y="${lidH + (h - lidH - ribW) / 2}" width="${w}" height="${ribW}" fill="${ribbonColor}"/>
        <path d="M ${w / 2} 0 C ${w / 2 - 12} -10 ${w / 2 - 14} 2 ${w / 2} 0 C ${w / 2 + 12} -10 ${w / 2 + 14} 2 ${w / 2} 0 Z" fill="none" stroke="${ribbonColor}" stroke-width="2.2" stroke-linecap="round"/>
      </g>`;
    },

    snowHouse(x, y, scale, wallColor, roofColor, snowColor, windowColor, doorColor, opacity = 0.85) {
      return `<g transform="translate(${x},${y}) scale(${scale})" opacity="${opacity}">
        <!-- Chimney & gentle curling smoke -->
        <rect x="44" y="-44" width="11" height="22" rx="1.5" fill="${roofColor}"/>
        <path d="M 49 -48 Q 44 -58 52 -66 Q 58 -73 53 -82" fill="none" stroke="${snowColor}" stroke-width="2" stroke-linecap="round" opacity="0.72"/>
        <!-- House body -->
        <rect x="0" y="-22" width="66" height="44" rx="3" fill="${wallColor}"/>
        <!-- Roof & crisp white snow blanket -->
        <polygon points="-8,-20 33,-52 74,-20" fill="${roofColor}"/>
        <path d="M -9,-19 L 33,-53 L 75,-19 C 68,-14 60,-20 52,-15 C 44,-11 36,-17 28,-14 C 19,-11 10,-18 2,-14 C -3,-12 -7,-16 -9,-19 Z" fill="${snowColor}"/>
        <!-- Cozy door & glowing warm windows -->
        <rect x="26" y="-2" width="14" height="24" rx="2" fill="${doorColor}"/>
        <rect x="8" y="-10" width="12" height="12" rx="2" fill="${windowColor}"/>
        <rect x="46" y="-10" width="12" height="12" rx="2" fill="${windowColor}"/>
        <line x1="14" y1="-10" x2="14" y2="2" stroke="${wallColor}" stroke-width="1"/>
        <line x1="8" y1="-4" x2="20" y2="-4" stroke="${wallColor}" stroke-width="1"/>
        <line x1="52" y1="-10" x2="52" y2="2" stroke="${wallColor}" stroke-width="1"/>
        <line x1="46" y1="-4" x2="58" y2="-4" stroke="${wallColor}" stroke-width="1"/>
      </g>`;
    },

    christmasTree(x, y, w, h, green, snow, red, starColor, opacity = 0.85) {
      return `<g transform="translate(${x},${y})" opacity="${opacity}">
        <rect x="${-w * 0.08}" y="${-h * 0.12}" width="${w * 0.16}" height="${h * 0.14}" rx="1.5" fill="${green}" opacity="0.7"/>
        <polygon points="0,${-h} ${-w * 0.34},${-h * 0.56} ${w * 0.34},${-h * 0.56}" fill="${green}"/>
        <polygon points="0,${-h * 0.78} ${-w * 0.44},${-h * 0.30} ${w * 0.44},${-h * 0.30}" fill="${green}"/>
        <polygon points="0,${-h * 0.52} ${-w * 0.52},${-h * 0.08} ${w * 0.52},${-h * 0.08}" fill="${green}"/>
        <!-- Snow-dusted bough tips -->
        <path d="M ${-w * 0.18} ${-h * 0.76} Q 0 ${-h * 0.70} ${w * 0.18} ${-h * 0.76}" fill="none" stroke="${snow}" stroke-width="2.4" stroke-linecap="round" opacity="0.85"/>
        <path d="M ${-w * 0.28} ${-h * 0.46} Q 0 ${-h * 0.40} ${w * 0.28} ${-h * 0.46}" fill="none" stroke="${snow}" stroke-width="2.4" stroke-linecap="round" opacity="0.82"/>
        <!-- Tiny red & snow ornaments -->
        <circle cx="${-w * 0.12}" cy="${-h * 0.62}" r="3.2" fill="${red}"/>
        <circle cx="${w * 0.16}" cy="${-h * 0.40}" r="3.4" fill="${red}"/>
        <circle cx="${-w * 0.22}" cy="${-h * 0.22}" r="3.4" fill="${red}"/>
        <circle cx="${w * 0.12}" cy="${-h * 0.18}" r="3" fill="${snow}"/>
        <circle cx="${-w * 0.04}" cy="${-h * 0.36}" r="2.6" fill="${snow}"/>
        ${MOTIFS.star4(0, -h - 4, 8, starColor, 0.95)}
      </g>`;
    },

    snowman(x, y, scale, snowWhite, snowShadow, red, green, opacity = 0.88) {
      return `<g transform="translate(${x},${y}) scale(${scale})" opacity="${opacity}">
        <circle cx="0" cy="-14" r="15" fill="${snowWhite}" stroke="${snowShadow}" stroke-width="1.2"/>
        <circle cx="0" cy="-35" r="10.5" fill="${snowWhite}" stroke="${snowShadow}" stroke-width="1.2"/>
        <!-- Festive red scarf -->
        <rect x="-9" y="-27" width="18" height="4.5" rx="2.2" fill="${red}"/>
        <path d="M 4 -24 L 9 -14 L 5 -13 L 1 -23 Z" fill="${red}"/>
        <!-- Cozy top hat -->
        <rect x="-10" y="-46" width="20" height="3" rx="1.5" fill="${green}"/>
        <rect x="-6.5" y="-56" width="13" height="11" rx="2" fill="${green}"/>
        <rect x="-6.5" y="-48" width="13" height="2.4" fill="${red}"/>
        <!-- Eyes & buttons -->
        <circle cx="-3.2" cy="-37" r="1.2" fill="${green}"/>
        <circle cx="3.2" cy="-37" r="1.2" fill="${green}"/>
        <polygon points="0,-35 7,-33.5 0,-32" fill="${red}"/>
        <circle cx="0" cy="-17" r="1.5" fill="${red}"/>
        <circle cx="0" cy="-11" r="1.5" fill="${red}"/>
      </g>`;
    },

    wreath(x, y, r, green, red, snow, opacity = 0.85) {
      return `<g transform="translate(${x},${y})" opacity="${opacity}">
        <circle cx="0" cy="0" r="${r}" fill="none" stroke="${green}" stroke-width="${(r * 0.36).toFixed(1)}"/>
        <circle cx="0" cy="0" r="${r}" fill="none" stroke="${snow}" stroke-width="1.4" stroke-dasharray="3 9" opacity="0.8"/>
        <circle cx="${(-r * 0.72).toFixed(1)}" cy="${(-r * 0.68).toFixed(1)}" r="2.6" fill="${red}"/>
        <circle cx="${(r * 0.82).toFixed(1)}" cy="${(-r * 0.45).toFixed(1)}" r="2.6" fill="${red}"/>
        <circle cx="${(r * 0.68).toFixed(1)}" cy="${(r * 0.72).toFixed(1)}" r="2.6" fill="${red}"/>
        <circle cx="${(-r * 0.76).toFixed(1)}" cy="${(r * 0.56).toFixed(1)}" r="2.6" fill="${red}"/>
        <!-- Red ribbon bow at bottom -->
        <path d="M 0 ${r - 2} L -9 ${r + 8} L -4 ${r + 2} L 0 ${r + 6} L 4 ${r + 2} L 9 ${r + 8} Z" fill="${red}"/>
        <circle cx="0" cy="${r}" r="3.4" fill="${red}"/>
      </g>`;
    },

    candyCane(x, y, scale, rot, whiteColor, redColor, opacity = 0.84) {
      return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${scale})" opacity="${opacity}">
        <path d="M 0 24 L 0 -6 C 0 -16 14 -16 14 -6" fill="none" stroke="${whiteColor}" stroke-width="6.5" stroke-linecap="round"/>
        <path d="M 0 24 L 0 -6 C 0 -16 14 -16 14 -6" fill="none" stroke="${redColor}" stroke-width="6.5" stroke-linecap="round" stroke-dasharray="5 7"/>
      </g>`;
    },

    stocking(x, y, scale, rot, redColor, whiteColor, greenColor, opacity = 0.84) {
      return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${scale})" opacity="${opacity}">
        <path d="M -8 -14 L 8 -14 L 8 6 C 8 15 17 15 17 22 C 17 28 8 29 -2 27 C -9 26 -11 20 -8 12 Z" fill="${redColor}"/>
        <rect x="-10" y="-20" width="20" height="8" rx="3.5" fill="${whiteColor}"/>
        <line x1="-6" y1="2" x2="6" y2="2" stroke="${greenColor}" stroke-width="2" opacity="0.7"/>
      </g>`;
    },

    bellPair(x, y, scale, goldColor, redColor, greenColor, opacity = 0.85) {
      return `<g transform="translate(${x},${y}) scale(${scale})" opacity="${opacity}">
        <g transform="rotate(-18)">
          <path d="M -10 12 C -10 -4 -6 -10 0 -10 C 6 -10 10 -4 10 12 Z" fill="${goldColor}"/>
          <circle cx="0" cy="14" r="3" fill="${redColor}"/>
        </g>
        <g transform="translate(14, 2) rotate(18)">
          <path d="M -10 12 C -10 -4 -6 -10 0 -10 C 6 -10 10 -4 10 12 Z" fill="${goldColor}"/>
          <circle cx="0" cy="14" r="3" fill="${redColor}"/>
        </g>
        ${MOTIFS.holly(7, -10, 0.72, greenColor, redColor, 0.95)}
      </g>`;
    },

    banhChung(x, y, size, leafGreen, leafDark, tieGold, opacity = 0.88) {
      const r = Math.max(4, Math.round(size * 0.12));
      const pad = Math.round(size * 0.28);
      return `<g transform="translate(${x},${y})" opacity="${opacity}">
        <rect x="0" y="0" width="${size}" height="${size}" rx="${r}" fill="${leafGreen}"/>
        <path d="M ${r} ${size} L ${size - r} ${size} Q ${size} ${size} ${size} ${size - r} L ${size} ${size * 0.48} Q ${size * 0.55} ${size * 0.62} 0 ${size * 0.55} L 0 ${size - r} Q 0 ${size} ${r} ${size} Z" fill="${leafDark}" opacity="0.28"/>
        <rect x="2" y="2" width="${size - 4}" height="${size - 4}" rx="${Math.max(3, r - 1)}" fill="none" stroke="${leafDark}" stroke-width="1.2" opacity="0.45"/>
        <!-- Traditional golden bamboo strips (lạt buộc) -->
        <rect x="${pad}" y="0" width="3.2" height="${size}" fill="${tieGold}"/>
        <rect x="${size - pad - 3.2}" y="0" width="3.2" height="${size}" fill="${tieGold}"/>
        <rect x="0" y="${pad}" width="${size}" height="3.2" fill="${tieGold}"/>
        <rect x="0" y="${size - pad - 3.2}" width="${size}" height="3.2" fill="${tieGold}"/>
      </g>`;
    },

    watermelon(x, y, scale, rindGreen, rindDark, fleshRed, creamColor, opacity = 0.88) {
      return `<g transform="translate(${x},${y}) scale(${scale})" opacity="${opacity}">
        <!-- Whole plump Tết watermelon -->
        <circle cx="0" cy="0" r="22" fill="${rindGreen}"/>
        <path d="M -10 -20 Q -14 0 -10 20 M 0 -22 L 0 22 M 10 -20 Q 14 0 10 20" fill="none" stroke="${rindDark}" stroke-width="2.4" opacity="0.48"/>
        <!-- Fresh red slice beside it -->
        <g transform="translate(18, 10) rotate(-14)">
          <path d="M -20 0 A 20 20 0 0 0 20 0 Z" fill="${rindGreen}"/>
          <path d="M -17 0 A 17 17 0 0 0 17 0 Z" fill="${creamColor}"/>
          <path d="M -14.5 0 A 14.5 14.5 0 0 0 14.5 0 Z" fill="${fleshRed}"/>
          <circle cx="-6" cy="5.5" r="1.3" fill="#2c1810"/>
          <circle cx="0" cy="8" r="1.3" fill="#2c1810"/>
          <circle cx="6" cy="5.5" r="1.3" fill="#2c1810"/>
        </g>
      </g>`;
    },

    coupletScroll(x, y, w, h, lines, redBg, goldColor, textColor, opacity = 0.88) {
      const lineStep = (h - 28) / Math.max(1, lines.length);
      const fontSize = Math.max(10, Math.min(13.5, Math.round(w * 0.34)));
      const textEls = lines
        .map((word, idx) => {
          const ty = Math.round(24 + idx * lineStep + lineStep * 0.45);
          return `<text x="${w / 2}" y="${ty}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="${fontSize}" font-weight="700" fill="${textColor}">${word}</text>`;
        })
        .join("");
      return `<g transform="translate(${x},${y})" opacity="${opacity}">
        <!-- Hanging string & top/bottom wooden-gold rods -->
        <path d="M ${w * 0.25} 0 L ${w / 2} -12 L ${w * 0.75} 0" fill="none" stroke="${goldColor}" stroke-width="1.4"/>
        <rect x="-4" y="-2" width="${w + 8}" height="5" rx="2.5" fill="${goldColor}"/>
        <rect x="0" y="3" width="${w}" height="${h}" rx="2" fill="${redBg}"/>
        <rect x="3.5" y="6.5" width="${w - 7}" height="${h - 7}" rx="1.5" fill="none" stroke="${goldColor}" stroke-width="1.1" opacity="0.82"/>
        ${textEls}
        <rect x="-4" y="${h + 2}" width="${w + 8}" height="5" rx="2.5" fill="${goldColor}"/>
        <line x1="${w / 2}" y1="${h + 7}" x2="${w / 2}" y2="${h + 22}" stroke="${goldColor}" stroke-width="1.6" stroke-linecap="round"/>
        <circle cx="${w / 2}" cy="${h + 12}" r="2.2" fill="${redBg}" stroke="${goldColor}" stroke-width="1"/>
      </g>`;
    },

    firecrackerString(x, y, count, redColor, goldColor, sparkColor, opacity = 0.86) {
      let pieces = "";
      for (let i = 0; i < count; i++) {
        const py = 26 + i * 15;
        const side = i % 2 === 0 ? -1 : 1;
        const angle = side * 34;
        const cx = side * 9;
        pieces += `<g transform="translate(${cx},${py}) rotate(${angle})">
          <rect x="-8" y="-3.5" width="16" height="7" rx="1.8" fill="${redColor}"/>
          <rect x="-5" y="-3.5" width="2.2" height="7" fill="${goldColor}"/>
          <rect x="2.8" y="-3.5" width="2.2" height="7" fill="${goldColor}"/>
        </g>`;
      }
      const bottomY = 26 + count * 15;
      return `<g transform="translate(${x},${y})" opacity="${opacity}">
        <!-- Top festive red-gold diamond knot -->
        <line x1="0" y1="0" x2="0" y2="${bottomY + 6}" stroke="${goldColor}" stroke-width="1.5"/>
        <polygon points="0,4 11,15 0,26 -11,15" fill="${redColor}" stroke="${goldColor}" stroke-width="1.3"/>
        <circle cx="0" cy="15" r="3" fill="${goldColor}"/>
        ${pieces}
        <!-- Subtle spark at bottom fuse -->
        ${MOTIFS.star4(0, bottomY + 10, 6.5, sparkColor, 0.92)}
        <circle cx="-7" cy="${bottomY + 14}" r="1.8" fill="${goldColor}" opacity="0.8"/>
        <circle cx="8" cy="${bottomY + 12}" r="1.5" fill="${sparkColor}" opacity="0.75"/>
      </g>`;
    },

    luckyEnvelope(x, y, w, h, rot, redColor, goldColor, opacity = 0.88) {
      return `<g transform="translate(${x},${y}) rotate(${rot})" opacity="${opacity}">
        <rect x="0" y="0" width="${w}" height="${h}" rx="4" fill="${redColor}" stroke="${goldColor}" stroke-width="1.1"/>
        <path d="M 1 4 Q ${w / 2} ${h * 0.34} ${w - 1} 4" fill="none" stroke="${goldColor}" stroke-width="1.3"/>
        <circle cx="${w / 2}" cy="${h * 0.44}" r="${(w * 0.2).toFixed(1)}" fill="${goldColor}"/>
        <rect x="${(w / 2 - w * 0.07).toFixed(1)}" y="${(h * 0.44 - w * 0.07).toFixed(1)}" width="${(w * 0.14).toFixed(1)}" height="${(w * 0.14).toFixed(1)}" fill="${redColor}"/>
      </g>`;
    },

    goldCoin(x, y, r, goldColor, holeColor, opacity = 0.78) {
      const sq = (r * 0.56).toFixed(1);
      return `<g transform="translate(${x},${y})" opacity="${opacity}">
        <circle cx="0" cy="0" r="${r}" fill="${goldColor}"/>
        <circle cx="0" cy="0" r="${(r * 0.78).toFixed(1)}" fill="none" stroke="${holeColor}" stroke-width="0.9" opacity="0.5"/>
        <rect x="${(-Number(sq) / 2).toFixed(1)}" y="${(-Number(sq) / 2).toFixed(1)}" width="${sq}" height="${sq}" fill="${holeColor}"/>
      </g>`;
    },

    kumquatPot(x, y, scale, potColor, goldColor, leafGreen, leafDark, fruitGold, fruitOrange, opacity = 0.88) {
      return `<g transform="translate(${x},${y}) scale(${scale})" opacity="${opacity}">
        <!-- Lush round kumquat foliage canopy -->
        <circle cx="0" cy="-42" r="24" fill="${leafGreen}"/>
        <circle cx="-14" cy="-32" r="15" fill="${leafDark}" opacity="0.85"/>
        <circle cx="15" cy="-31" r="15" fill="${leafGreen}"/>
        <circle cx="0" cy="-54" r="16" fill="${leafGreen}"/>
        <!-- Trunk -->
        <rect x="-3.2" y="-22" width="6.4" height="22" fill="#7c5338"/>
        <!-- Bright golden-orange kumquats -->
        <circle cx="-12" cy="-46" r="4.2" fill="${fruitOrange}"/>
        <circle cx="6" cy="-54" r="4" fill="${fruitGold}"/>
        <circle cx="15" cy="-38" r="4.4" fill="${fruitOrange}"/>
        <circle cx="-4" cy="-34" r="4.2" fill="${fruitGold}"/>
        <circle cx="-18" cy="-30" r="3.8" fill="${fruitGold}"/>
        <circle cx="8" cy="-26" r="3.8" fill="${fruitOrange}"/>
        <circle cx="-1" cy="-60" r="3.5" fill="${fruitOrange}"/>
        <!-- Ceramic festive red/terracotta pot with gold rim -->
        <path d="M -20 0 L 20 0 L 15 24 L -15 24 Z" fill="${potColor}"/>
        <rect x="-22" y="-3" width="44" height="5.5" rx="2.5" fill="${goldColor}"/>
        <circle cx="0" cy="12" r="4.5" fill="none" stroke="${goldColor}" stroke-width="1.2" opacity="0.8"/>
      </g>`;
    },

    sakuraBlossom(x, y, r, petalColor, innerColor, stamenColor, opacity = 0.88) {
      let petals = "";
      for (let i = 0; i < 5; i++) {
        const angle = i * 72 - 18;
        petals += `<path d="M 0 0 C ${(-r * 0.44).toFixed(1)} ${(-r * 0.34).toFixed(1)} ${(-r * 0.46).toFixed(1)} ${(-r * 0.90).toFixed(1)} ${(-r * 0.14).toFixed(1)} ${(-r).toFixed(1)} L 0 ${(-r * 0.78).toFixed(1)} L ${(r * 0.14).toFixed(1)} ${(-r).toFixed(1)} C ${(r * 0.46).toFixed(1)} ${(-r * 0.90).toFixed(1)} ${(r * 0.44).toFixed(1)} ${(-r * 0.34).toFixed(1)} 0 0 Z" transform="rotate(${angle})" fill="${petalColor}"/>`;
      }
      return `<g transform="translate(${x},${y})" opacity="${opacity}">
        ${petals}
        <circle cx="0" cy="0" r="${(r * 0.22).toFixed(1)}" fill="${innerColor}"/>
        <circle cx="0" cy="${(-r * 0.28).toFixed(1)}" r="1.2" fill="${stamenColor}"/>
        <circle cx="${(r * 0.26).toFixed(1)}" cy="${(-r * 0.08).toFixed(1)}" r="1.2" fill="${stamenColor}"/>
        <circle cx="${(-r * 0.26).toFixed(1)}" cy="${(-r * 0.08).toFixed(1)}" r="1.2" fill="${stamenColor}"/>
        <circle cx="${(r * 0.16).toFixed(1)}" cy="${(r * 0.22).toFixed(1)}" r="1.2" fill="${stamenColor}"/>
        <circle cx="${(-r * 0.16).toFixed(1)}" cy="${(r * 0.22).toFixed(1)}" r="1.2" fill="${stamenColor}"/>
      </g>`;
    },

    springLeaf(x, y, size, rot, color, opacity = 0.78) {
      const s = size / 20;
      return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s.toFixed(2)})" opacity="${opacity}">
        <path d="M 0 10 C -8 4 -8 -6 0 -14 C 8 -6 8 4 0 10 Z" fill="${color}"/>
        <line x1="0" y1="10" x2="0" y2="-10" stroke="#ffffff" stroke-width="0.9" opacity="0.45"/>
      </g>`;
    },

    furinChime(x, y, scale, glassColor, rimColor, paperColor, accentColor, opacity = 0.86) {
      return `<g transform="translate(${x},${y}) scale(${scale})" opacity="${opacity}">
        <line x1="0" y1="-22" x2="0" y2="0" stroke="${rimColor}" stroke-width="1.4"/>
        <!-- Translucent glass bell dome -->
        <path d="M -16 14 C -16 -2 -9 -10 0 -10 C 9 -10 16 -2 16 14 C 10 18 -10 18 -16 14 Z" fill="${glassColor}" stroke="${rimColor}" stroke-width="1.3"/>
        <path d="M -9 2 Q -7 -5 -2 -6" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity="0.72"/>
        <!-- Clapper string & bead -->
        <line x1="0" y1="6" x2="0" y2="28" stroke="${rimColor}" stroke-width="1.1"/>
        <circle cx="0" cy="18" r="2.8" fill="${accentColor}"/>
        <!-- Fluttering tanzaku paper strip -->
        <path d="M -7 26 L 7 26 Q 10 48 5 68 L -9 66 Q -5 48 -7 26 Z" fill="${paperColor}" stroke="${rimColor}" stroke-width="0.9"/>
        <circle cx="-1" cy="40" r="2.4" fill="${accentColor}" opacity="0.75"/>
      </g>`;
    },

    mtFuji(x, y, w, h, bodyColor, snowColor, mistColor, opacity = 0.72) {
      const hw = w / 2;
      const topW = w * 0.14;
      return `<g transform="translate(${x},${y})" opacity="${opacity}">
        <path d="M ${-hw} 0 Q ${-hw * 0.42} ${-h * 0.42} ${-topW} ${-h} L ${topW} ${-h} Q ${hw * 0.42} ${-h * 0.42} ${hw} 0 Z" fill="${bodyColor}"/>
        <!-- Graceful scalloped snow cap -->
        <path d="M ${-topW} ${-h} L ${topW} ${-h} Q ${hw * 0.24} ${-h * 0.72} ${hw * 0.30} ${-h * 0.62} Q ${hw * 0.16} ${-h * 0.56} ${hw * 0.08} ${-h * 0.66} Q 0 ${-h * 0.56} ${-hw * 0.09} ${-h * 0.66} Q ${-hw * 0.18} ${-h * 0.56} ${-hw * 0.30} ${-h * 0.62} Q ${-hw * 0.24} ${-h * 0.72} ${-topW} ${-h} Z" fill="${snowColor}"/>
        <!-- Soft pastel mist cloud across base -->
        <path d="M ${-hw * 0.92} ${-h * 0.12} Q ${-hw * 0.4} ${-h * 0.26} ${hw * 0.08} ${-h * 0.14} Q ${hw * 0.55} ${-h * 0.26} ${hw * 0.96} ${-h * 0.10} L ${hw * 0.96} 4 L ${-hw * 0.92} 4 Z" fill="${mistColor}" opacity="0.7"/>
      </g>`;
    },

    toriiGate(x, y, scale, coralRed, darkTrim, opacity = 0.85) {
      return `<g transform="translate(${x},${y}) scale(${scale})" opacity="${opacity}">
        <!-- Vertical pillars -->
        <rect x="-24" y="-50" width="7" height="50" rx="1.5" fill="${coralRed}"/>
        <rect x="17" y="-50" width="7" height="50" rx="1.5" fill="${coralRed}"/>
        <!-- Stone bases -->
        <rect x="-26" y="-4" width="11" height="4" rx="1" fill="${darkTrim}"/>
        <rect x="15" y="-4" width="11" height="4" rx="1" fill="${darkTrim}"/>
        <!-- Lower lintel (Nuki) -->
        <rect x="-32" y="-39" width="64" height="5.5" rx="2" fill="${coralRed}"/>
        <!-- Center tablet (Gakuzuka) -->
        <rect x="-4" y="-52" width="8" height="14" rx="1" fill="${darkTrim}"/>
        <!-- Curved upper roof beam (Kasagi) -->
        <path d="M -42 -58 Q 0 -49 42 -58 L 38 -50 Q 0 -43 -38 -50 Z" fill="${coralRed}"/>
        <path d="M -43 -59 Q 0 -51 43 -59 L 41 -55 Q 0 -48 -41 -55 Z" fill="${darkTrim}"/>
      </g>`;
    },

    chochinLantern(x, y, scale, bodyColor, capColor, ribColor, opacity = 0.86) {
      return `<g transform="translate(${x},${y}) scale(${scale})" opacity="${opacity}">
        <line x1="0" y1="-22" x2="0" y2="-14" stroke="${capColor}" stroke-width="1.4"/>
        <rect x="-9" y="-14" width="18" height="4.5" rx="1.5" fill="${capColor}"/>
        <ellipse cx="0" cy="8" rx="17" ry="22" fill="${bodyColor}"/>
        <path d="M -15 0 Q 0 4 15 0 M -17 8 Q 0 12 17 8 M -15 16 Q 0 20 15 16" fill="none" stroke="${ribColor}" stroke-width="1" opacity="0.55"/>
        <rect x="-8" y="27" width="16" height="4.5" rx="1.5" fill="${capColor}"/>
        <line x1="0" y1="31.5" x2="0" y2="44" stroke="${ribColor}" stroke-width="1.4" stroke-linecap="round"/>
      </g>`;
    },

    toroLantern(x, y, scale, stoneColor, glowColor, opacity = 0.82) {
      return `<g transform="translate(${x},${y}) scale(${scale})" opacity="${opacity}">
        <!-- Base & pedestal -->
        <rect x="-14" y="-5" width="28" height="5" rx="2" fill="${stoneColor}"/>
        <rect x="-5" y="-24" width="10" height="20" fill="${stoneColor}"/>
        <!-- Light chamber -->
        <rect x="-10" y="-38" width="20" height="14" rx="2" fill="${stoneColor}"/>
        <rect x="-6" y="-35" width="12" height="9" rx="1.5" fill="${glowColor}" opacity="0.88"/>
        <!-- Curved pagoda roof -->
        <path d="M -20 -37 Q 0 -52 20 -37 L 15 -34 L -15 -34 Z" fill="${stoneColor}"/>
        <circle cx="0" cy="-47" r="3.2" fill="${stoneColor}"/>
      </g>`;
    },

    sakuraPondRipples(x, y, scale, waterColor, petalColor, opacity = 0.76) {
      return `<g transform="translate(${x},${y}) scale(${scale})" opacity="${opacity}">
        <ellipse cx="0" cy="0" rx="54" ry="11" fill="none" stroke="${waterColor}" stroke-width="1.5"/>
        <ellipse cx="8" cy="4" rx="34" ry="7" fill="none" stroke="${waterColor}" stroke-width="1.2" opacity="0.75"/>
        <ellipse cx="-20" cy="-2" rx="5.5" ry="2.6" transform="rotate(-12 -20 -2)" fill="${petalColor}"/>
        <ellipse cx="24" cy="4" rx="5" ry="2.4" transform="rotate(18 24 4)" fill="${petalColor}"/>
      </g>`;
    },

    arcticDeer(x, y, scale, bodyColor, antlerColor, opacity = 0.82) {
      return `<g transform="translate(${x},${y}) scale(${scale})" opacity="${opacity}">
        <!-- Graceful standing Arctic stag silhouette -->
        <ellipse cx="0" cy="-24" rx="18" ry="8.5" fill="${bodyColor}"/>
        <!-- Slender legs -->
        <path d="M -12 -18 L -15 0 M -7 -17 L -8 0 M 9 -18 L 11 0 M 14 -18 L 17 0" stroke="${bodyColor}" stroke-width="2.8" stroke-linecap="round"/>
        <!-- Short tail -->
        <path d="M -17 -26 L -22 -28" stroke="${bodyColor}" stroke-width="3" stroke-linecap="round"/>
        <!-- Neck & noble head looking slightly upward -->
        <path d="M 11 -28 L 19 -44 L 30 -44 L 29 -39 L 20 -37 L 15 -22 Z" fill="${bodyColor}"/>
        <!-- Delicate branched antlers -->
        <path d="M 19 -44 L 15 -58 M 17 -51 L 11 -54 M 21 -44 L 24 -59 M 23 -52 L 29 -55 M 23 -55 L 26 -62" fill="none" stroke="${antlerColor}" stroke-width="1.6" stroke-linecap="round"/>
      </g>`;
    },

    nordicCabin(x, y, scale, wallColor, roofColor, snowColor, windowGlow, opacity = 0.86) {
      return `<g transform="translate(${x},${y}) scale(${scale})" opacity="${opacity}">
        <!-- Chimney & soft curling smoke -->
        <rect x="18" y="-56" width="9" height="22" rx="1.5" fill="${roofColor}"/>
        <path d="M 22 -60 Q 17 -70 25 -78 Q 31 -86 25 -96" fill="none" stroke="${snowColor}" stroke-width="1.8" stroke-linecap="round" opacity="0.68"/>
        <!-- Steep Nordic A-frame timber cabin -->
        <polygon points="-38,0 0,-60 38,0" fill="${wallColor}"/>
        <!-- Deep snow-covered steep roof slopes -->
        <path d="M -42,0 L 0,-64 L 42,0 L 34,0 L 0,-52 L -34,0 Z" fill="${roofColor}"/>
        <path d="M -43,-1 L 0,-66 L 43,-1 L 37,1 L 0,-55 L -37,1 Z" fill="${snowColor}"/>
        <!-- Warm glowing loft triangle window & lower panes -->
        <polygon points="-9,-34 0,-48 9,-34" fill="${windowGlow}" opacity="0.92"/>
        <rect x="-13" y="-24" width="11" height="12" rx="1.5" fill="${windowGlow}" opacity="0.90"/>
        <rect x="2" y="-24" width="11" height="12" rx="1.5" fill="${windowGlow}" opacity="0.90"/>
        <rect x="-5" y="-10" width="10" height="10" rx="1" fill="${roofColor}" opacity="0.75"/>
      </g>`;
    },

    frostedPineBranch(x, y, scale, flipX, needleColor, snowColor, opacity = 0.78) {
      const sx = flipX ? -scale : scale;
      return `<g transform="translate(${x},${y}) scale(${sx},${scale})" opacity="${opacity}">
        <path d="M 0 0 Q 42 12 86 30" fill="none" stroke="${needleColor}" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M 14 4 L 22 -10 M 24 7 L 36 -8 M 38 12 L 50 -2 M 54 18 L 66 5 M 18 6 L 10 20 M 32 10 L 24 26 M 48 16 L 40 32 M 64 22 L 58 36" stroke="${needleColor}" stroke-width="2" stroke-linecap="round"/>
        <!-- Snow frost highlights resting on upper needles -->
        <path d="M 16 1 Q 36 6 58 15" fill="none" stroke="${snowColor}" stroke-width="2.6" stroke-linecap="round" opacity="0.88"/>
        <path d="M 48 12 Q 66 19 82 27" fill="none" stroke="${snowColor}" stroke-width="2.2" stroke-linecap="round" opacity="0.82"/>
      </g>`;
    },

    icicleRow(x, y, totalW, count, iceColor, highlightColor, opacity = 0.65) {
      let spikes = "";
      const step = totalW / count;
      for (let i = 0; i < count; i++) {
        const ix = i * step;
        const h = 10 + ((i * 19) % 22);
        const w = Math.max(5, step * 0.48);
        spikes += `<polygon points="${ix.toFixed(1)},0 ${(ix + w).toFixed(1)},0 ${(ix + w * 0.5).toFixed(1)},${h}" fill="${iceColor}"/>
          <line x1="${(ix + w * 0.35).toFixed(1)}" y1="2" x2="${(ix + w * 0.48).toFixed(1)}" y2="${(h * 0.72).toFixed(1)}" stroke="${highlightColor}" stroke-width="0.9" opacity="0.7"/>`;
      }
      return `<g transform="translate(${x},${y})" opacity="${opacity}">
        <rect x="0" y="0" width="${totalW}" height="3" rx="1.5" fill="${highlightColor}" opacity="0.75"/>
        ${spikes}
      </g>`;
    },

    streetLamp(x, y, scale, ironColor, glowColor, opacity = 0.84) {
      return `<g transform="translate(${x},${y}) scale(${scale})" opacity="${opacity}">
        <!-- Warm glowing lamp halo -->
        <circle cx="0" cy="-118" r="24" fill="${glowColor}" opacity="0.26"/>
        <circle cx="0" cy="-118" r="13" fill="${glowColor}" opacity="0.45"/>
        <!-- Slender vintage iron post & base -->
        <rect x="-7" y="-8" width="14" height="8" rx="2" fill="${ironColor}"/>
        <rect x="-2.4" y="-104" width="4.8" height="98" fill="${ironColor}"/>
        <path d="M -8 -98 Q 0 -104 8 -98" fill="none" stroke="${ironColor}" stroke-width="2" stroke-linecap="round"/>
        <!-- Vintage glass lantern head -->
        <polygon points="-9,-106 9,-106 12,-124 -12,-124" fill="${glowColor}" opacity="0.90" stroke="${ironColor}" stroke-width="1.6"/>
        <path d="M -15 -124 Q 0 -136 15 -124 Z" fill="${ironColor}"/>
        <circle cx="0" cy="-134" r="2.6" fill="${ironColor}"/>
      </g>`;
    },

    parkBench(x, y, scale, woodColor, ironColor, leafColor, opacity = 0.85) {
      return `<g transform="translate(${x},${y}) scale(${scale})" opacity="${opacity}">
        <!-- Backrest wooden slats -->
        <rect x="-42" y="-36" width="84" height="7" rx="2" fill="${woodColor}"/>
        <rect x="-42" y="-26" width="84" height="7" rx="2" fill="${woodColor}"/>
        <!-- Seat wooden slat -->
        <rect x="-45" y="-14" width="90" height="6" rx="2" fill="${woodColor}"/>
        <!-- Curved cast-iron legs & armrests -->
        <path d="M -36 -38 L -36 0 M 36 -38 L 36 0 M -44 -20 L -36 -20 M 36 -20 L 44 -20" stroke="${ironColor}" stroke-width="3" stroke-linecap="round"/>
        <path d="M -36 -14 L -40 0 M 36 -14 L 40 0" stroke="${ironColor}" stroke-width="2.6" stroke-linecap="round"/>
        <!-- Tiny fallen leaf resting on bench -->
        <ellipse cx="22" cy="-16" rx="5.5" ry="2.6" transform="rotate(-14 22 -16)" fill="${leafColor}"/>
      </g>`;
    },

    cuteSquirrel(x, y, scale, furColor, bellyColor, acornColor, opacity = 0.88) {
      return `<g transform="translate(${x},${y}) scale(${scale})" opacity="${opacity}">
        <!-- Big fluffy curled squirrel tail -->
        <path d="M 6 -6 C 28 -4 34 -34 18 -46 C 8 -54 -4 -44 2 -32 C 8 -22 14 -24 12 -14 C 10 -8 6 -6 6 -6 Z" fill="${furColor}"/>
        <!-- Rounded body & soft cream belly -->
        <ellipse cx="-4" cy="-14" rx="12" ry="14" fill="${furColor}"/>
        <ellipse cx="-9" cy="-13" rx="6" ry="10" fill="${bellyColor}" opacity="0.85"/>
        <!-- Head & perky ear -->
        <circle cx="-8" cy="-31" r="9.5" fill="${furColor}"/>
        <polygon points="-5,-38 -1,-47 4,-36" fill="${furColor}"/>
        <circle cx="-12" cy="-32" r="1.5" fill="#2c1c14"/>
        <circle cx="-17" cy="-30" r="1.4" fill="#2c1c14"/>
        <!-- Little paws holding an autumn acorn -->
        <circle cx="-16" cy="-19" r="5" fill="${acornColor}"/>
        <path d="M -21 -21 Q -16 -26 -11 -21 Z" fill="#5e3c28"/>
        <ellipse cx="-11" cy="-19" rx="4.5" ry="2.4" fill="${furColor}"/>
        <!-- Foot -->
        <ellipse cx="-6" cy="-1" rx="7" ry="2.8" fill="${furColor}"/>
      </g>`;
    },

    acorn(x, y, scale, rot, capColor, bodyColor, opacity = 0.82) {
      return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${scale})" opacity="${opacity}">
        <path d="M -8 -2 C -8 10 -3 15 0 17 C 3 15 8 10 8 -2 Z" fill="${bodyColor}"/>
        <path d="M -10 -1 C -10 -9 10 -9 10 -1 Z" fill="${capColor}"/>
        <line x1="0" y1="-8" x2="2" y2="-13" stroke="${capColor}" stroke-width="2" stroke-linecap="round"/>
      </g>`;
    },

    mushroom(x, y, scale, capColor, stemColor, spotColor, opacity = 0.84) {
      return `<g transform="translate(${x},${y}) scale(${scale})" opacity="${opacity}">
        <rect x="-4.5" y="-14" width="9" height="14" rx="3" fill="${stemColor}"/>
        <path d="M -15 -13 C -15 -27 15 -27 15 -13 Z" fill="${capColor}"/>
        <circle cx="-5" cy="-19" r="2.2" fill="${spotColor}" opacity="0.85"/>
        <circle cx="4" cy="-21" r="1.8" fill="${spotColor}" opacity="0.85"/>
        <circle cx="7" cy="-16" r="1.5" fill="${spotColor}" opacity="0.8"/>
      </g>`;
    },

    warmTeaCup(x, y, scale, cupColor, steamColor, accentColor, opacity = 0.84) {
      return `<g transform="translate(${x},${y}) scale(${scale})" opacity="${opacity}">
        <!-- Curling warm steam wisps -->
        <path d="M -6 -24 Q -10 -32 -4 -39 M 2 -26 Q -2 -34 4 -42 M 9 -24 Q 6 -31 11 -37" fill="none" stroke="${steamColor}" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/>
        <!-- Saucer -->
        <ellipse cx="0" cy="4" rx="22" ry="4" fill="${accentColor}" opacity="0.55"/>
        <!-- Cup body & handle -->
        <path d="M 14 -14 C 24 -14 24 -2 14 -2" fill="none" stroke="${cupColor}" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M -16 -18 L 16 -18 L 13 -1 C 12 3 6 4 0 4 C -6 4 -12 3 -13 -1 Z" fill="${cupColor}"/>
        <ellipse cx="0" cy="-18" rx="16" ry="3.2" fill="${accentColor}"/>
      </g>`;
    }
  };

  // Gentle 2D artistic color palettes for BOTH light and dark SocChat modes
  const ART_PALETTES = {
    christmas: {
      light: {
        bg: "#f9fcff",
        bgAlt: "#eaf3fa",
        panelBg: "#f4f9fd",
        white: "#ffffff",
        green: "#2f7d57",
        red: "#d64541",
        snowBlue: "#86b5dc",
        houseBlue: "#72a6d1",
        houseRoof: "#4e81ad",
        snowHill: "#d8eaf7",
        warmLight: "#f0b94f"
      },
      dark: {
        bg: "#0f1a24",
        bgAlt: "#12212f",
        panelBg: "#12202c",
        white: "#eef6fc",
        green: "#3f966b",
        red: "#df5a55",
        snowBlue: "#7cb1de",
        houseBlue: "#365a7a",
        houseRoof: "#27445e",
        snowHill: "#1c3144",
        warmLight: "#f4c868"
      }
    },
    winter: {
      light: {
        bg: "#f7fafd",
        bgAlt: "#eef4fa",
        canvasTop: "#e4eef7",
        canvasMid: "#edf4fb",
        panelBg: "#eff5fb",
        panelBgAlt: "#e6eff8",
        primary: "#7baad0",
        secondary: "#9ec4e2",
        accent: "#4a7fa8",
        pine: "#5c8aa8",
        aurora1: "#5dc4b6",
        aurora2: "#7eb5e6",
        aurora3: "#9e98dc",
        cabinWood: "#6c86a0",
        cabinRoof: "#466582",
        warmGlow: "#f5cd79",
        white: "#ffffff",
        soft: "#d6e6f4"
      },
      dark: {
        bg: "#0d1722",
        bgAlt: "#132130",
        canvasTop: "#142230",
        canvasMid: "#101b27",
        panelBg: "#121e2a",
        panelBgAlt: "#172635",
        primary: "#6396be",
        secondary: "#87b5d8",
        accent: "#9ec9eb",
        pine: "#365a75",
        aurora1: "#4fc4b4",
        aurora2: "#5e9ee0",
        aurora3: "#8f8ad8",
        cabinWood: "#2d4862",
        cabinRoof: "#1e3449",
        warmGlow: "#f7d484",
        white: "#e8f3fc",
        soft: "#1c3044"
      }
    },
    tet: {
      light: {
        bg: "#fdf7f0",
        bgAlt: "#f7ece0",
        panelBg: "#fbf3ea",
        primary: "#cc4238",
        secondary: "#e68b9f",
        accent: "#e0a832",
        leafGreen: "#438256",
        leafDark: "#2f6240",
        kumquatOrange: "#eb832d",
        cream: "#fffaf2",
        soft: "#ebd7c3",
        dot: "#e0a832"
      },
      dark: {
        bg: "#1f1113",
        bgAlt: "#261518",
        panelBg: "#221316",
        primary: "#d6544a",
        secondary: "#df8599",
        accent: "#eab950",
        leafGreen: "#4d9464",
        leafDark: "#376d49",
        kumquatOrange: "#ef9242",
        cream: "#fcebd6",
        soft: "#3a2124",
        dot: "#eab950"
      }
    },
    sakura: {
      light: {
        bg: "#fdfbfc",
        bgAlt: "#f9f2f5",
        canvasTop: "#f5ecf0",
        canvasMid: "#faf4f7",
        panelBg: "#faf3f6",
        panelBgAlt: "#f4eaee",
        primary: "#df94b0",
        secondary: "#f3cfe0",
        deepPink: "#c46b8d",
        branch: "#8c7072",
        leaf: "#6ca086",
        skyBlue: "#b3cfe8",
        fujiBlue: "#a4b9d4",
        toriiCoral: "#d47276",
        stone: "#9ca3b0",
        sunMoon: "#f9dfe9",
        warmGlow: "#f5d792",
        white: "#ffffff",
        soft: "#f0e3e9"
      },
      dark: {
        bg: "#171319",
        bgAlt: "#1e1821",
        canvasTop: "#221b25",
        canvasMid: "#1c161f",
        panelBg: "#1e1820",
        panelBgAlt: "#241d27",
        primary: "#de9ab4",
        secondary: "#f0d0de",
        deepPink: "#c47496",
        branch: "#967d87",
        leaf: "#5c8c79",
        skyBlue: "#667c9c",
        fujiBlue: "#45506d",
        toriiCoral: "#cf7075",
        stone: "#76798f",
        sunMoon: "#efe0ba",
        warmGlow: "#f2da9b",
        white: "#f6eef2",
        soft: "#2d2332"
      }
    },
    autumn: {
      light: {
        bg: "#fcf9f3",
        bgAlt: "#f7efe3",
        canvasTop: "#f2e6d6",
        canvasMid: "#f8f0e4",
        panelBg: "#f8f1e7",
        panelBgAlt: "#f1e4d4",
        primary: "#c96838",
        secondary: "#dda03a",
        accent: "#b55236",
        branch: "#7f5c49",
        iron: "#5e4c44",
        olive: "#788c63",
        sunMoon: "#f7ddb5",
        warmGlow: "#f5c96b",
        cream: "#fffaf2",
        soft: "#ead8c0"
      },
      dark: {
        bg: "#16110e",
        bgAlt: "#1d1612",
        canvasTop: "#221a14",
        canvasMid: "#1b1410",
        panelBg: "#1e1612",
        panelBgAlt: "#251c16",
        primary: "#cf7342",
        secondary: "#dfb050",
        accent: "#b85c3e",
        branch: "#8c6954",
        iron: "#5c4d45",
        olive: "#6c805a",
        sunMoon: "#f2d69f",
        warmGlow: "#f5cc74",
        cream: "#f5e9d8",
        soft: "#33261e"
      }
    }
  };

  function buildChristmasSvg(slot, p, a) {
    if (slot === "chat" || slot === "thumb") {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${p.bgAlt}"/>
            <stop offset="52%" stop-color="${p.bg}"/>
            <stop offset="100%" stop-color="${p.bgAlt}"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="720" fill="url(#g)"/>
        <g opacity="${a}">
          <!-- Evergreen pine garland arcs & twinkling lights at upper corners -->
          <path d="M -20 34 Q 155 114 345 18" fill="none" stroke="${p.green}" stroke-width="5.5" stroke-linecap="round" opacity="0.72"/>
          <path d="M 855 18 Q 1045 114 1220 34" fill="none" stroke="${p.green}" stroke-width="5.5" stroke-linecap="round" opacity="0.72"/>
          <path d="M 10 26 Q 158 124 332 14" fill="none" stroke="${p.snowBlue}" stroke-width="1.3" stroke-dasharray="3 8" opacity="0.65"/>
          <path d="M 868 14 Q 1042 124 1190 26" fill="none" stroke="${p.snowBlue}" stroke-width="1.3" stroke-dasharray="3 8" opacity="0.65"/>
          <!-- Holly leaves & red berries along top corners -->
          ${MOTIFS.holly(42, 46, 0.9, p.green, p.red, 0.85)}
          ${MOTIFS.holly(274, 42, 0.78, p.green, p.red, 0.8)}
          ${MOTIFS.holly(926, 42, 0.78, p.green, p.red, 0.8)}
          ${MOTIFS.holly(1158, 46, 0.9, p.green, p.red, 0.85)}
          <!-- Hanging festive red, white & snow-blue ornaments -->
          ${MOTIFS.ornament(92, 62, 34, 14, p.red, p.snowBlue, p.white, 0.86)}
          ${MOTIFS.ornament(164, 76, 48, 12, p.white, p.snowBlue, p.red, 0.88)}
          ${MOTIFS.ornament(226, 58, 28, 10, p.snowBlue, p.green, p.white, 0.82)}
          ${MOTIFS.ornament(974, 58, 28, 10, p.snowBlue, p.green, p.white, 0.82)}
          ${MOTIFS.ornament(1036, 76, 48, 12, p.red, p.snowBlue, p.white, 0.86)}
          ${MOTIFS.ornament(1108, 62, 34, 14, p.white, p.snowBlue, p.red, 0.88)}
          <!-- Gentle twinkling stars & crisp snowflakes -->
          ${MOTIFS.star4(360, 62, 9, p.warmLight, 0.78)}
          ${MOTIFS.star4(840, 62, 9, p.warmLight, 0.78)}
          ${MOTIFS.snowflake(72, 224, 16, p.snowBlue, 1.3, 0.52)}
          ${MOTIFS.snowflake(1126, 232, 16, p.snowBlue, 1.3, 0.52)}
          ${MOTIFS.snowflake(296, 152, 10, p.snowBlue, 1.1, 0.38)}
          ${MOTIFS.snowflake(904, 156, 10, p.snowBlue, 1.1, 0.38)}
          <!-- Soft light-blue snow hills along bottom corners -->
          <path d="M -20 720 L -20 650 Q 170 606 390 676 Q 600 720 820 674 Q 1040 604 1220 648 L 1220 720 Z" fill="${p.snowHill}" opacity="0.72"/>
          <path d="M -20 720 Q 160 664 350 720 Z" fill="${p.white}" opacity="0.52"/>
          <path d="M 850 720 Q 1040 662 1220 720 Z" fill="${p.white}" opacity="0.52"/>
          <!-- Bottom-left: cozy light-blue snow house & pine trees -->
          ${MOTIFS.pineTree(42, 686, 44, 88, p.green, 0.65)}
          ${MOTIFS.snowHouse(66, 680, 1.05, p.houseBlue, p.houseRoof, p.white, p.warmLight, p.red, 0.88)}
          ${MOTIFS.snowHouse(154, 692, 0.72, p.snowBlue, p.houseRoof, p.white, p.warmLight, p.red, 0.82)}
          ${MOTIFS.pineTree(228, 704, 34, 68, p.green, 0.58)}
          <!-- Bottom-right: decorated Christmas tree, red gifts & cute mini snowman -->
          ${MOTIFS.christmasTree(1118, 706, 74, 138, p.green, p.white, p.red, p.warmLight, 0.86)}
          ${MOTIFS.giftBox(1048, 676, 30, 26, p.red, p.white, 0.88)}
          ${MOTIFS.giftBox(1082, 684, 24, 20, p.houseBlue, p.red, 0.86)}
          ${MOTIFS.snowman(1018, 706, 0.86, p.white, p.snowBlue, p.red, p.green, 0.88)}
          ${MOTIFS.pineTree(1170, 708, 40, 78, p.green, 0.58)}
        </g>
      </svg>`;
    }
    if (slot === "sidebar") {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 760" preserveAspectRatio="xMidYMid slice">
        <rect width="360" height="760" fill="${p.panelBg}"/>
        <g opacity="${a}">
          <path d="M -10 20 Q 112 68 232 10" fill="none" stroke="${p.green}" stroke-width="4" stroke-linecap="round" opacity="0.62"/>
          ${MOTIFS.ornament(48, 34, 24, 10, p.red, p.snowBlue, p.white, 0.78)}
          ${MOTIFS.ornament(114, 42, 34, 9, p.white, p.snowBlue, p.red, 0.8)}
          ${MOTIFS.candyCane(310, 44, 0.85, 20, p.white, p.red, 0.78)}
          ${MOTIFS.holly(296, 56, 0.65, p.green, p.red, 0.78)}
          ${MOTIFS.snowflake(316, 370, 12, p.snowBlue, 1.2, 0.36)}
          <path d="M -10 760 Q 175 692 370 760 Z" fill="${p.snowHill}" opacity="0.72"/>
          ${MOTIFS.pineTree(46, 748, 40, 76, p.green, 0.58)}
          ${MOTIFS.snowHouse(78, 738, 0.74, p.houseBlue, p.houseRoof, p.white, p.warmLight, p.red, 0.82)}
          ${MOTIFS.giftBox(278, 720, 28, 24, p.red, p.white, 0.82)}
          ${MOTIFS.pineTree(326, 752, 34, 66, p.green, 0.52)}
        </g>
      </svg>`;
    }
    if (slot === "rightPanel") {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 760" preserveAspectRatio="xMidYMid slice">
        <rect width="360" height="760" fill="${p.panelBg}"/>
        <g opacity="${a}">
          ${MOTIFS.bellPair(292, 42, 0.9, p.warmLight, p.red, p.green, 0.78)}
          ${MOTIFS.snowflake(54, 72, 14, p.snowBlue, 1.2, 0.44)}
          ${MOTIFS.stocking(54, 694, 0.9, -14, p.red, p.white, p.green, 0.76)}
          <path d="M -10 760 Q 185 696 370 760 Z" fill="${p.snowHill}" opacity="0.7"/>
          ${MOTIFS.christmasTree(300, 750, 52, 96, p.green, p.white, p.red, p.warmLight, 0.78)}
          ${MOTIFS.giftBox(234, 724, 24, 20, p.red, p.white, 0.8)}
        </g>
      </svg>`;
    }
    if (slot === "sidebarTop") {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 220" preserveAspectRatio="xMidYMid slice">
        <rect width="360" height="220" fill="${p.panelBg}"/>
        <g opacity="${a}">
          ${MOTIFS.wreath(304, 52, 22, p.green, p.red, p.white, 0.8)}
          ${MOTIFS.snowflake(252, 34, 10, p.snowBlue, 1.1, 0.45)}
          ${MOTIFS.star4(334, 174, 7, p.warmLight, 0.65)}
        </g>
      </svg>`;
    }
    if (slot === "header" || slot === "page") {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice">
        <rect width="1280" height="800" fill="${p.bgAlt}"/>
        <g opacity="${a}">
          <path d="M -10 24 Q 95 52 210 10" fill="none" stroke="${p.green}" stroke-width="4" opacity="0.58"/>
          <path d="M 1070 10 Q 1185 52 1290 24" fill="none" stroke="${p.green}" stroke-width="4" opacity="0.58"/>
          <circle cx="54" cy="34" r="3.5" fill="${p.red}" opacity="0.8"/>
          <circle cx="116" cy="33" r="3.5" fill="${p.white}" opacity="0.9"/>
          <circle cx="172" cy="22" r="3.5" fill="${p.warmLight}" opacity="0.85"/>
          <circle cx="1108" cy="22" r="3.5" fill="${p.warmLight}" opacity="0.85"/>
          <circle cx="1164" cy="33" r="3.5" fill="${p.white}" opacity="0.9"/>
          <circle cx="1226" cy="34" r="3.5" fill="${p.red}" opacity="0.8"/>
          ${MOTIFS.holly(28, 22, 0.65, p.green, p.red, 0.72)}
          ${MOTIFS.holly(1252, 22, 0.65, p.green, p.red, 0.72)}
          ${MOTIFS.snowflake(46, 440, 14, p.snowBlue, 1.2, 0.34)}
          ${MOTIFS.snowflake(1234, 620, 14, p.snowBlue, 1.2, 0.34)}
        </g>
      </svg>`;
    }
    // thread subtle tile
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
      <rect width="240" height="240" fill="${p.panelBg}"/>
      <g opacity="${(Number(a) * 0.42).toFixed(2)}">
        ${MOTIFS.snowflake(52, 54, 10, p.snowBlue, 1.1, 0.62)}
        ${MOTIFS.holly(184, 66, 0.55, p.green, p.red, 0.58)}
        ${MOTIFS.candyCane(176, 178, 0.6, 24, p.white, p.red, 0.56)}
        ${MOTIFS.star4(60, 184, 6, p.warmLight, 0.65)}
      </g>
    </svg>`;
  }

  function buildWinterSvg(slot, p, a) {
    if (slot === "chat" || slot === "thumb") {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="wg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${p.bgAlt}"/>
            <stop offset="52%" stop-color="${p.bg}"/>
            <stop offset="100%" stop-color="${p.bgAlt}"/>
          </linearGradient>
          <linearGradient id="waur" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="${p.aurora1}" stop-opacity="0"/>
            <stop offset="35%" stop-color="${p.aurora1}" stop-opacity="0.34"/>
            <stop offset="68%" stop-color="${p.aurora2}" stop-opacity="0.30"/>
            <stop offset="100%" stop-color="${p.aurora3}" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="720" fill="url(#wg)"/>
        <g opacity="${a}">
          <!-- Subtle 2D Aurora Borealis shimmer ribbon across upper-right sky -->
          <path d="M 520 96 Q 690 22 860 76 Q 1020 124 1200 44 L 1200 132 Q 1020 198 850 144 Q 680 96 520 156 Z" fill="url(#waur)"/>
          <!-- Crescent silver moon & tiny winter stars -->
          <circle cx="1042" cy="112" r="34" fill="${p.white}" opacity="0.72"/>
          <circle cx="1054" cy="104" r="30" fill="${p.bgAlt}" opacity="0.92"/>
          ${MOTIFS.star4(944, 66, 7, p.aurora1, 0.62)}
          ${MOTIFS.star4(878, 108, 5, p.accent, 0.55)}
          ${MOTIFS.star4(292, 74, 6, p.primary, 0.52)}

          <!-- Frosted pine branches & geometric crystal snowflakes framing upper corners -->
          ${MOTIFS.frostedPineBranch(-6, 16, 1.15, false, p.pine, p.white, 0.78)}
          ${MOTIFS.frostedPineBranch(1206, 16, 1.15, true, p.pine, p.white, 0.78)}
          ${MOTIFS.snowflake(106, 94, 24, p.accent, 1.4, 0.56)}
          ${MOTIFS.snowflake(192, 54, 13, p.primary, 1.2, 0.48)}
          ${MOTIFS.snowflake(60, 186, 11, p.primary, 1.1, 0.42)}
          ${MOTIFS.snowflake(1122, 184, 20, p.accent, 1.3, 0.52)}

          <!-- Multi-layer Nordic snowy mountain ridges along far bottom -->
          <path d="M -20 720 L -20 634 L 96 576 L 210 628 L 320 598 L 440 662 L 600 694 L 780 658 L 930 592 L 1068 624 L 1168 574 L 1220 610 L 1220 720 Z" fill="${p.soft}" opacity="0.55"/>
          <path d="M -20 720 L -20 662 Q 190 622 410 684 Q 650 726 920 666 Q 1080 634 1220 664 L 1220 720 Z" fill="${p.secondary}" opacity="0.28"/>
          <path d="M -20 720 Q 170 668 360 720 Z" fill="${p.white}" opacity="0.45"/>
          <path d="M 860 720 Q 1040 664 1220 720 Z" fill="${p.white}" opacity="0.45"/>

          <!-- Bottom-left: Snow-laden pine cluster + serene Arctic stag -->
          ${MOTIFS.pineTree(48, 706, 48, 102, p.pine, 0.62)}
          ${MOTIFS.pineTree(96, 712, 36, 74, p.accent, 0.50)}
          ${MOTIFS.arcticDeer(174, 704, 1.02, p.cabinRoof, p.accent, 0.78)}
          ${MOTIFS.pineTree(238, 716, 26, 52, p.pine, 0.42)}

          <!-- Bottom-right: Cozy Nordic snow cabin + frozen lake reflections -->
          <ellipse cx="972" cy="702" rx="74" ry="12" fill="${p.secondary}" opacity="0.32"/>
          <line x1="934" y1="702" x2="1010" y2="702" stroke="${p.white}" stroke-width="1.4" opacity="0.65"/>
          ${MOTIFS.nordicCabin(1078, 704, 1.0, p.cabinWood, p.cabinRoof, p.white, p.warmGlow, 0.86)}
          ${MOTIFS.pineTree(1152, 708, 44, 92, p.pine, 0.60)}
          ${MOTIFS.pineTree(1012, 712, 30, 62, p.accent, 0.46)}
        </g>
      </svg>`;
    }
    if (slot === "sidebar") {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 760" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="wsg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${p.panelBg}"/>
            <stop offset="100%" stop-color="${p.panelBgAlt}"/>
          </linearGradient>
        </defs>
        <rect width="360" height="760" fill="url(#wsg)"/>
        <g opacity="${a}">
          ${MOTIFS.frostedPineBranch(-6, 14, 0.95, false, p.pine, p.white, 0.72)}
          ${MOTIFS.snowflake(306, 62, 18, p.accent, 1.3, 0.48)}
          ${MOTIFS.snowflake(302, 390, 12, p.primary, 1.1, 0.32)}
          <path d="M -10 760 L -10 704 L 78 666 L 176 704 L 274 672 L 370 702 L 370 760 Z" fill="${p.soft}" opacity="0.62"/>
          ${MOTIFS.pineTree(46, 752, 38, 74, p.pine, 0.52)}
          ${MOTIFS.arcticDeer(124, 748, 0.78, p.cabinRoof, p.accent, 0.72)}
          ${MOTIFS.pineTree(314, 752, 36, 68, p.pine, 0.48)}
        </g>
      </svg>`;
    }
    if (slot === "rightPanel") {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 760" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="wrg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${p.panelBg}"/>
            <stop offset="100%" stop-color="${p.panelBgAlt}"/>
          </linearGradient>
        </defs>
        <rect width="360" height="760" fill="url(#wrg)"/>
        <g opacity="${a}">
          ${MOTIFS.icicleRow(190, 0, 170, 9, p.secondary, p.white, 0.62)}
          <circle cx="58" cy="54" r="18" fill="${p.white}" opacity="0.65"/>
          <circle cx="65" cy="49" r="16" fill="${p.panelBg}" opacity="0.92"/>
          ${MOTIFS.snowflake(304, 112, 14, p.accent, 1.2, 0.46)}
          <path d="M -10 760 Q 180 698 370 760 Z" fill="${p.soft}" opacity="0.62"/>
          ${MOTIFS.nordicCabin(286, 748, 0.82, p.cabinWood, p.cabinRoof, p.white, p.warmGlow, 0.82)}
          ${MOTIFS.pineTree(52, 752, 36, 70, p.pine, 0.50)}
          ${MOTIFS.pineTree(92, 756, 26, 52, p.accent, 0.40)}
        </g>
      </svg>`;
    }
    if (slot === "sidebarTop") {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 220" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="wtg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${p.panelBg}"/>
            <stop offset="100%" stop-color="${p.panelBgAlt}"/>
          </linearGradient>
        </defs>
        <rect width="360" height="220" fill="url(#wtg)"/>
        <g opacity="${a}">
          ${MOTIFS.frostedPineBranch(366, 12, 0.85, true, p.pine, p.white, 0.70)}
          ${MOTIFS.snowflake(304, 58, 22, p.accent, 1.3, 0.52)}
          ${MOTIFS.star4(258, 34, 6, p.aurora1, 0.55)}
        </g>
      </svg>`;
    }
    if (slot === "header" || slot === "page") {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="whg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${p.canvasTop}"/>
            <stop offset="50%" stop-color="${p.canvasMid}"/>
            <stop offset="100%" stop-color="${p.canvasTop}"/>
          </linearGradient>
        </defs>
        <rect width="1280" height="800" fill="url(#whg)"/>
        <g opacity="${a}">
          ${MOTIFS.icicleRow(0, 0, 150, 7, p.secondary, p.white, 0.45)}
          ${MOTIFS.icicleRow(1130, 0, 150, 7, p.secondary, p.white, 0.45)}
          ${MOTIFS.snowflake(54, 34, 14, p.accent, 1.2, 0.52)}
          ${MOTIFS.snowflake(1226, 34, 14, p.accent, 1.2, 0.52)}
          ${MOTIFS.snowflake(48, 690, 18, p.primary, 1.2, 0.32)}
          ${MOTIFS.snowflake(1230, 660, 16, p.primary, 1.2, 0.32)}
        </g>
      </svg>`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
      <rect width="240" height="240" fill="${p.panelBg}"/>
      <g opacity="${(Number(a) * 0.42).toFixed(2)}">
        ${MOTIFS.snowflake(58, 62, 11, p.primary, 1.1, 0.58)}
        ${MOTIFS.snowflake(184, 180, 9, p.accent, 1, 0.48)}
        ${MOTIFS.star4(178, 56, 5.5, p.aurora1, 0.52)}
      </g>
    </svg>`;
  }

  function buildTetSvg(slot, p, a) {
    if (slot === "chat" || slot === "thumb") {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${p.bg}"/>
            <stop offset="100%" stop-color="${p.bgAlt}"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="720" fill="url(#g)"/>
        <g opacity="${a}">
          <!-- Top-left: Hoa đào branch + red lantern + Vietnamese red scroll ("An Khang") -->
          <path d="M -10 18 Q 112 46 258 104 M 92 46 Q 154 22 214 12 M 142 66 Q 176 112 212 140" fill="none" stroke="${p.primary}" stroke-width="3.2" stroke-linecap="round" opacity="0.62"/>
          ${MOTIFS.blossom(90, 44, 15, p.secondary, p.accent, 0.88)}
          ${MOTIFS.blossom(154, 72, 18, p.secondary, p.accent, 0.90)}
          ${MOTIFS.blossom(218, 92, 13, p.secondary, p.accent, 0.85)}
          ${MOTIFS.blossom(186, 22, 12, p.secondary, p.accent, 0.80)}
          ${MOTIFS.blossom(198, 134, 11, p.secondary, p.accent, 0.78)}
          ${MOTIFS.lantern(112, 48, 30, 17, 21, p.primary, p.accent, 0.86)}
          ${MOTIFS.coupletScroll(22, 116, 40, 112, ["An", "Khang"], p.primary, p.accent, p.cream, 0.86)}

          <!-- Top-right: Hoa mai vàng branch + red firecracker string (tràng pháo) + Vietnamese scroll ("Như Ý") -->
          <path d="M 1210 18 Q 1088 46 944 106 M 1106 46 Q 1044 22 986 14 M 1058 66 Q 1024 112 988 142" fill="none" stroke="${p.primary}" stroke-width="3.2" stroke-linecap="round" opacity="0.62"/>
          ${MOTIFS.blossom(1106, 44, 16, p.accent, p.primary, 0.90)}
          ${MOTIFS.blossom(1042, 72, 19, p.accent, p.primary, 0.92)}
          ${MOTIFS.blossom(980, 94, 14, p.accent, p.primary, 0.86)}
          ${MOTIFS.blossom(1012, 22, 13, p.accent, p.primary, 0.82)}
          ${MOTIFS.blossom(998, 136, 12, p.accent, p.primary, 0.80)}
          ${MOTIFS.firecrackerString(1152, 68, 7, p.primary, p.accent, p.cream, 0.86)}
          ${MOTIFS.coupletScroll(1082, 116, 40, 112, ["Như", "Ý"], p.primary, p.accent, p.cream, 0.84)}

          <!-- Bottom-left: Bánh chưng xanh + Tết watermelon + auspicious cloud -->
          <path d="M -20 720 Q 170 656 360 720 Z" fill="${p.soft}" opacity="0.52"/>
          ${MOTIFS.cloudSwirl(24, 616, 1.15, p.accent, 0.45)}
          ${MOTIFS.banhChung(36, 646, 56, p.leafGreen, p.leafDark, p.accent, 0.88)}
          ${MOTIFS.banhChung(84, 662, 42, p.leafGreen, p.leafDark, p.accent, 0.84)}
          ${MOTIFS.watermelon(168, 682, 0.96, p.leafGreen, p.leafDark, p.primary, p.cream, 0.86)}

          <!-- Bottom-right: Chậu quất mini + bao lì xì xếp quạt + đồng xu cổ -->
          <path d="M 840 720 Q 1030 656 1220 720 Z" fill="${p.soft}" opacity="0.52"/>
          ${MOTIFS.cloudSwirl(1040, 614, 1.15, p.accent, 0.45)}
          ${MOTIFS.kumquatPot(1134, 676, 1.05, p.primary, p.accent, p.leafGreen, p.leafDark, p.accent, p.kumquatOrange, 0.88)}
          ${MOTIFS.luckyEnvelope(1026, 650, 34, 48, -14, p.primary, p.accent, 0.88)}
          ${MOTIFS.luckyEnvelope(1050, 656, 34, 48, 8, p.primary, p.accent, 0.86)}
          ${MOTIFS.goldCoin(1002, 694, 11, p.accent, p.bgAlt, 0.80)}

          <!-- Subtle floating petals & stars near upper-mid corners -->
          <ellipse cx="300" cy="172" rx="5.5" ry="3" transform="rotate(26 300 172)" fill="${p.secondary}" opacity="0.55"/>
          <ellipse cx="900" cy="178" rx="5.5" ry="3" transform="rotate(-24 900 178)" fill="${p.accent}" opacity="0.58"/>
          ${MOTIFS.star4(360, 56, 7.5, p.accent, 0.58)}
          ${MOTIFS.star4(840, 56, 7.5, p.accent, 0.58)}
        </g>
      </svg>`;
    }
    if (slot === "sidebar") {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 760" preserveAspectRatio="xMidYMid slice">
        <rect width="360" height="760" fill="${p.panelBg}"/>
        <g opacity="${a}">
          <!-- Top: Hoa đào + hoa mai + mini tràng pháo -->
          <path d="M -8 18 Q 92 48 188 96 M 88 46 Q 134 22 178 14" fill="none" stroke="${p.primary}" stroke-width="2.6" stroke-linecap="round" opacity="0.58"/>
          ${MOTIFS.blossom(70, 44, 13, p.secondary, p.accent, 0.82)}
          ${MOTIFS.blossom(132, 70, 15, p.accent, p.primary, 0.84)}
          ${MOTIFS.blossom(180, 94, 10, p.secondary, p.accent, 0.78)}
          ${MOTIFS.firecrackerString(318, 12, 5, p.primary, p.accent, p.cream, 0.80)}
          <!-- Bottom: Bánh chưng xanh + dưa hấu mini + mây lành -->
          <path d="M -10 760 Q 180 700 370 760 Z" fill="${p.soft}" opacity="0.52"/>
          ${MOTIFS.banhChung(24, 696, 46, p.leafGreen, p.leafDark, p.accent, 0.84)}
          ${MOTIFS.watermelon(102, 728, 0.72, p.leafGreen, p.leafDark, p.primary, p.cream, 0.80)}
          ${MOTIFS.cloudSwirl(210, 718, 1.05, p.accent, 0.48)}
          ${MOTIFS.goldCoin(312, 726, 9, p.accent, p.panelBg, 0.72)}
        </g>
      </svg>`;
    }
    if (slot === "rightPanel") {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 760" preserveAspectRatio="xMidYMid slice">
        <rect width="360" height="760" fill="${p.panelBg}"/>
        <g opacity="${a}">
          <!-- Top: Đèn lồng + câu đối Việt mini ("Thịnh Vượng") -->
          ${MOTIFS.lantern(52, 10, 26, 14, 17, p.primary, p.accent, 0.82)}
          ${MOTIFS.coupletScroll(296, 22, 38, 104, ["Thịnh", "Vượng"], p.primary, p.accent, p.cream, 0.82)}
          ${MOTIFS.blossom(246, 36, 12, p.accent, p.primary, 0.76)}
          <!-- Bottom: Chậu quất + bao lì xì -->
          <path d="M -10 760 Q 180 704 370 760 Z" fill="${p.soft}" opacity="0.5"/>
          ${MOTIFS.kumquatPot(298, 722, 0.9, p.primary, p.accent, p.leafGreen, p.leafDark, p.accent, p.kumquatOrange, 0.84)}
          ${MOTIFS.luckyEnvelope(34, 698, 30, 42, -10, p.primary, p.accent, 0.82)}
          ${MOTIFS.goldCoin(82, 730, 9, p.accent, p.panelBg, 0.72)}
        </g>
      </svg>`;
    }
    if (slot === "sidebarTop") {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 220" preserveAspectRatio="xMidYMid slice">
        <rect width="360" height="220" fill="${p.panelBg}"/>
        <g opacity="${a}">
          ${MOTIFS.luckyEnvelope(286, 18, 28, 38, -10, p.primary, p.accent, 0.82)}
          ${MOTIFS.luckyEnvelope(306, 24, 28, 38, 12, p.primary, p.accent, 0.84)}
          ${MOTIFS.blossom(258, 36, 11, p.accent, p.primary, 0.76)}
          ${MOTIFS.goldCoin(326, 178, 9, p.accent, p.panelBg, 0.72)}
        </g>
      </svg>`;
    }
    if (slot === "header" || slot === "page") {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice">
        <rect width="1280" height="800" fill="${p.bgAlt}"/>
        <g opacity="${a}">
          ${MOTIFS.cloudSwirl(18, 18, 0.95, p.accent, 0.45)}
          ${MOTIFS.cloudSwirl(1172, 18, 0.95, p.accent, 0.45)}
          ${MOTIFS.blossom(112, 26, 10, p.secondary, p.accent, 0.65)}
          ${MOTIFS.blossom(1164, 26, 10, p.accent, p.primary, 0.68)}
          ${MOTIFS.blossom(46, 730, 13, p.secondary, p.accent, 0.50)}
          ${MOTIFS.blossom(1234, 730, 13, p.accent, p.primary, 0.50)}
        </g>
      </svg>`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
      <rect width="240" height="240" fill="${p.panelBg}"/>
      <g opacity="${(Number(a) * 0.42).toFixed(2)}">
        ${MOTIFS.blossom(52, 56, 9.5, p.accent, p.primary, 0.62)}
        ${MOTIFS.blossom(184, 62, 8.5, p.secondary, p.accent, 0.58)}
        ${MOTIFS.goldCoin(64, 180, 8, p.accent, p.panelBg, 0.55)}
        ${MOTIFS.cloudSwirl(130, 168, 0.8, p.accent, 0.48)}
      </g>
    </svg>`;
  }

  function buildSakuraSvg(slot, p, a) {
    if (slot === "chat" || slot === "thumb") {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${p.bg}"/>
            <stop offset="100%" stop-color="${p.bgAlt}"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="720" fill="url(#g)"/>
        <g opacity="${a}">
          <!-- Serene spring sun (light) / Yozakura moon (dark) behind wispy clouds -->
          <circle cx="965" cy="132" r="56" fill="${p.sunMoon}" opacity="0.72"/>
          ${MOTIFS.cloudSwirl(875, 148, 1.15, p.skyBlue, 0.42)}
          ${MOTIFS.cloudSwirl(245, 72, 0.95, p.skyBlue, 0.36)}

          <!-- Top-left: Lush blooming sakura branch with V-notched blossoms & fresh spring leaves -->
          <path d="M -10 22 Q 118 54 278 118 M 78 48 Q 144 22 214 12 M 146 74 Q 180 128 224 156" fill="none" stroke="${p.branch}" stroke-width="3.2" stroke-linecap="round" opacity="0.7"/>
          ${MOTIFS.springLeaf(106, 36, 15, -34, p.leaf, 0.72)}
          ${MOTIFS.springLeaf(232, 92, 13, 28, p.leaf, 0.68)}
          ${MOTIFS.sakuraBlossom(64, 44, 18, p.primary, p.secondary, p.deepPink, 0.88)}
          ${MOTIFS.sakuraBlossom(132, 72, 22, p.secondary, p.primary, p.deepPink, 0.90)}
          ${MOTIFS.sakuraBlossom(198, 92, 16, p.primary, p.white, p.deepPink, 0.86)}
          ${MOTIFS.sakuraBlossom(264, 118, 13, p.secondary, p.primary, p.deepPink, 0.82)}
          ${MOTIFS.sakuraBlossom(184, 22, 14, p.primary, p.secondary, p.deepPink, 0.82)}
          ${MOTIFS.sakuraBlossom(214, 150, 12, p.secondary, p.primary, p.deepPink, 0.78)}

          <!-- Top-right: Sakura branch + Furin glass wind chime -->
          <path d="M 1210 20 Q 1084 54 932 114 M 1110 48 Q 1044 24 982 14 M 1054 74 Q 1018 124 980 152" fill="none" stroke="${p.branch}" stroke-width="3.2" stroke-linecap="round" opacity="0.7"/>
          ${MOTIFS.springLeaf(1092, 34, 15, 36, p.leaf, 0.72)}
          ${MOTIFS.springLeaf(966, 94, 13, -28, p.leaf, 0.68)}
          ${MOTIFS.furinChime(1148, 86, 0.96, p.skyBlue, p.branch, p.secondary, p.deepPink, 0.86)}
          ${MOTIFS.sakuraBlossom(1126, 46, 18, p.primary, p.secondary, p.deepPink, 0.88)}
          ${MOTIFS.sakuraBlossom(1062, 72, 22, p.secondary, p.primary, p.deepPink, 0.90)}
          ${MOTIFS.sakuraBlossom(998, 94, 16, p.primary, p.white, p.deepPink, 0.86)}
          ${MOTIFS.sakuraBlossom(942, 114, 13, p.secondary, p.primary, p.deepPink, 0.80)}
          ${MOTIFS.sakuraBlossom(988, 146, 12, p.primary, p.secondary, p.deepPink, 0.78)}

          <!-- Bottom-left: Serene Mt. Fuji silhouette + Coral Torii gate behind pastel mist -->
          ${MOTIFS.mtFuji(146, 720, 320, 132, p.fujiBlue, p.white, p.soft, 0.62)}
          ${MOTIFS.toriiGate(86, 714, 0.96, p.toriiCoral, p.branch, 0.82)}
          ${MOTIFS.sakuraBlossom(184, 696, 11, p.primary, p.white, p.deepPink, 0.72)}

          <!-- Bottom-right: Tranquil spring pond ripples + Toro stone lantern -->
          <path d="M 810 720 Q 1015 656 1220 720 Z" fill="${p.soft}" opacity="0.52"/>
          ${MOTIFS.sakuraPondRipples(1018, 694, 1.12, p.skyBlue, p.primary, 0.78)}
          ${MOTIFS.toroLantern(1142, 712, 1.05, p.stone, p.warmGlow, 0.82)}

          <!-- Drifting sakura petals -->
          <ellipse cx="316" cy="186" rx="6" ry="3.2" transform="rotate(30 316 186)" fill="${p.primary}" opacity="0.58"/>
          <ellipse cx="866" cy="212" rx="6" ry="3.2" transform="rotate(-26 866 212)" fill="${p.primary}" opacity="0.58"/>
          <ellipse cx="268" cy="606" rx="5.5" ry="3" transform="rotate(18 268 606)" fill="${p.primary}" opacity="0.5"/>
          <ellipse cx="920" cy="614" rx="5.5" ry="3" transform="rotate(-34 920 614)" fill="${p.primary}" opacity="0.5"/>
        </g>
      </svg>`;
    }
    if (slot === "sidebar") {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 760" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${p.panelBg}"/>
            <stop offset="100%" stop-color="${p.panelBgAlt}"/>
          </linearGradient>
        </defs>
        <rect width="360" height="760" fill="url(#sg)"/>
        <g opacity="${a}">
          <!-- Top: Sakura branch + spring leaves -->
          <path d="M -8 22 Q 98 54 206 102 M 88 50 Q 140 24 192 16" fill="none" stroke="${p.branch}" stroke-width="2.6" stroke-linecap="round" opacity="0.62"/>
          ${MOTIFS.springLeaf(118, 36, 13, -30, p.leaf, 0.68)}
          ${MOTIFS.sakuraBlossom(64, 44, 15, p.primary, p.secondary, p.deepPink, 0.84)}
          ${MOTIFS.sakuraBlossom(132, 72, 17, p.secondary, p.primary, p.deepPink, 0.86)}
          ${MOTIFS.sakuraBlossom(196, 98, 12, p.primary, p.white, p.deepPink, 0.80)}
          <ellipse cx="304" cy="240" rx="5" ry="2.8" transform="rotate(34 304 240)" fill="${p.primary}" opacity="0.45"/>
          <!-- Bottom: Minimalist Mt. Fuji + floating petals -->
          ${MOTIFS.mtFuji(182, 760, 290, 102, p.fujiBlue, p.white, p.soft, 0.56)}
          ${MOTIFS.sakuraBlossom(54, 728, 11, p.primary, p.white, p.deepPink, 0.70)}
          ${MOTIFS.sakuraBlossom(306, 732, 10, p.secondary, p.primary, p.deepPink, 0.68)}
        </g>
      </svg>`;
    }
    if (slot === "rightPanel") {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 760" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="rg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${p.panelBg}"/>
            <stop offset="100%" stop-color="${p.panelBgAlt}"/>
          </linearGradient>
        </defs>
        <rect width="360" height="760" fill="url(#rg)"/>
        <g opacity="${a}">
          <!-- Top: Pink Chochin paper lantern + sakura twig -->
          <path d="M 368 18 Q 282 44 204 82" fill="none" stroke="${p.branch}" stroke-width="2.4" stroke-linecap="round" opacity="0.6"/>
          ${MOTIFS.chochinLantern(308, 46, 0.92, p.secondary, p.branch, p.primary, 0.84)}
          ${MOTIFS.sakuraBlossom(242, 62, 14, p.primary, p.white, p.deepPink, 0.82)}
          ${MOTIFS.springLeaf(214, 78, 12, 26, p.leaf, 0.68)}
          <!-- Bottom: Mini Torii gate + spring pond ripples -->
          <path d="M -10 760 Q 180 704 370 760 Z" fill="${p.soft}" opacity="0.5"/>
          ${MOTIFS.toriiGate(68, 752, 0.84, p.toriiCoral, p.branch, 0.80)}
          ${MOTIFS.sakuraPondRipples(254, 736, 0.92, p.skyBlue, p.primary, 0.74)}
        </g>
      </svg>`;
    }
    if (slot === "sidebarTop") {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 220" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="tg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${p.panelBg}"/>
            <stop offset="100%" stop-color="${p.panelBgAlt}"/>
          </linearGradient>
        </defs>
        <rect width="360" height="220" fill="url(#tg)"/>
        <g opacity="${a}">
          <path d="M 368 16 Q 300 36 244 68" fill="none" stroke="${p.branch}" stroke-width="2.2" opacity="0.58"/>
          ${MOTIFS.furinChime(314, 40, 0.78, p.skyBlue, p.branch, p.secondary, p.deepPink, 0.84)}
          ${MOTIFS.sakuraBlossom(268, 52, 12, p.primary, p.secondary, p.deepPink, 0.82)}
          ${MOTIFS.sakuraBlossom(242, 70, 9, p.secondary, p.primary, p.deepPink, 0.76)}
        </g>
      </svg>`;
    }
    if (slot === "header" || slot === "page") {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="hg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${p.canvasTop}"/>
            <stop offset="50%" stop-color="${p.canvasMid}"/>
            <stop offset="100%" stop-color="${p.canvasTop}"/>
          </linearGradient>
        </defs>
        <rect width="1280" height="800" fill="url(#hg)"/>
        <g opacity="${a}">
          <path d="M -8 10 Q 70 28 148 16" fill="none" stroke="${p.branch}" stroke-width="2.2" opacity="0.48"/>
          <path d="M 1288 10 Q 1210 28 1132 16" fill="none" stroke="${p.branch}" stroke-width="2.2" opacity="0.48"/>
          ${MOTIFS.sakuraBlossom(46, 26, 13, p.primary, p.white, p.deepPink, 0.72)}
          ${MOTIFS.sakuraBlossom(118, 22, 10, p.secondary, p.primary, p.deepPink, 0.70)}
          ${MOTIFS.sakuraBlossom(1234, 26, 13, p.primary, p.white, p.deepPink, 0.72)}
          ${MOTIFS.sakuraBlossom(1162, 22, 10, p.secondary, p.primary, p.deepPink, 0.70)}
          <ellipse cx="52" cy="680" rx="6" ry="3.2" transform="rotate(28 52 680)" fill="${p.primary}" opacity="0.52"/>
          <ellipse cx="1228" cy="640" rx="6" ry="3.2" transform="rotate(-24 1228 640)" fill="${p.primary}" opacity="0.52"/>
        </g>
      </svg>`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
      <rect width="240" height="240" fill="${p.panelBg}"/>
      <g opacity="${(Number(a) * 0.42).toFixed(2)}">
        ${MOTIFS.sakuraBlossom(56, 58, 10, p.primary, p.white, p.deepPink, 0.62)}
        ${MOTIFS.springLeaf(184, 62, 11, 24, p.leaf, 0.5)}
        <ellipse cx="180" cy="176" rx="5.5" ry="3" transform="rotate(30 180 176)" fill="${p.primary}" opacity="0.55"/>
        <path d="M 38 184 Q 68 172 96 184" fill="none" stroke="${p.skyBlue}" stroke-width="1.2" opacity="0.5"/>
      </g>
    </svg>`;
  }

  function buildAutumnSvg(slot, p, a) {
    if (slot === "chat" || slot === "thumb") {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="ag" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${p.bg}"/>
            <stop offset="100%" stop-color="${p.bgAlt}"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="720" fill="url(#ag)"/>
        <g opacity="${a}">
          <!-- Harvest sun (light) / golden autumn moon (dark) behind wispy breeze lines -->
          <circle cx="996" cy="136" r="56" fill="${p.sunMoon}" opacity="0.68"/>
          ${MOTIFS.cloudSwirl(904, 152, 1.1, p.secondary, 0.38)}
          <path d="M 38 228 Q 168 202 276 242" fill="none" stroke="${p.secondary}" stroke-width="1.4" stroke-linecap="round" opacity="0.45"/>
          <path d="M 918 258 Q 1038 232 1158 266" fill="none" stroke="${p.secondary}" stroke-width="1.4" stroke-linecap="round" opacity="0.45"/>

          <!-- Top-left: Autumn maple & ginkgo bough -->
          <path d="M -10 24 Q 112 52 256 112 M 78 48 Q 146 24 214 14" fill="none" stroke="${p.branch}" stroke-width="3" stroke-linecap="round" opacity="0.68"/>
          ${MOTIFS.mapleLeaf(76, 68, 30, -24, p.primary, p.bg, 0.84)}
          ${MOTIFS.ginkgoLeaf(154, 46, 25, 18, p.secondary, 0.84)}
          ${MOTIFS.mapleLeaf(224, 96, 22, 26, p.accent, p.bg, 0.78)}
          ${MOTIFS.ginkgoLeaf(186, 134, 18, -32, p.secondary, 0.72)}
          ${MOTIFS.mapleLeaf(46, 146, 18, 20, p.accent, p.bg, 0.72)}

          <!-- Top-right: Sweeping maple & ginkgo bough -->
          <path d="M 1210 22 Q 1088 52 946 108 M 1112 46 Q 1046 22 982 14" fill="none" stroke="${p.branch}" stroke-width="3" stroke-linecap="round" opacity="0.68"/>
          ${MOTIFS.mapleLeaf(1122, 72, 30, 26, p.accent, p.bg, 0.84)}
          ${MOTIFS.ginkgoLeaf(1046, 48, 25, -18, p.secondary, 0.84)}
          ${MOTIFS.mapleLeaf(976, 98, 22, -24, p.primary, p.bg, 0.78)}
          ${MOTIFS.ginkgoLeaf(1148, 152, 20, -24, p.secondary, 0.74)}

          <!-- Soft layered autumn hills along bottom -->
          <path d="M -20 720 Q 220 638 490 720 Z" fill="${p.soft}" opacity="0.62"/>
          <path d="M 720 720 Q 980 636 1220 720 Z" fill="${p.soft}" opacity="0.62"/>

          <!-- Bottom-left: Vintage glowing street lamp + wooden park bench & fallen leaves -->
          ${MOTIFS.streetLamp(64, 706, 0.96, p.iron, p.warmGlow, 0.85)}
          ${MOTIFS.parkBench(164, 712, 1.0, p.branch, p.iron, p.secondary, 0.84)}
          ${MOTIFS.mapleLeaf(106, 706, 18, 32, p.primary, p.bg, 0.74)}
          ${MOTIFS.ginkgoLeaf(228, 706, 16, -24, p.secondary, 0.74)}

          <!-- Bottom-right: Cute Con Sóc squirrel with acorn + mushrooms + acorns + autumn leaves -->
          ${MOTIFS.cuteSquirrel(1098, 706, 1.08, p.primary, p.cream, p.secondary, 0.88)}
          ${MOTIFS.mushroom(1022, 710, 0.92, p.accent, p.cream, p.sunMoon, 0.82)}
          ${MOTIFS.mushroom(1044, 712, 0.66, p.secondary, p.cream, p.cream, 0.78)}
          ${MOTIFS.acorn(1152, 698, 0.92, 20, p.branch, p.secondary, 0.84)}
          ${MOTIFS.mapleLeaf(972, 694, 22, -34, p.primary, p.bg, 0.72)}
          ${MOTIFS.ginkgoLeaf(1168, 672, 18, 28, p.secondary, 0.72)}
        </g>
      </svg>`;
    }
    if (slot === "sidebar") {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 760" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="asg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${p.panelBg}"/>
            <stop offset="100%" stop-color="${p.panelBgAlt}"/>
          </linearGradient>
        </defs>
        <rect width="360" height="760" fill="url(#asg)"/>
        <g opacity="${a}">
          <!-- Top: Maple & ginkgo twig -->
          <path d="M -8 18 Q 92 46 196 92" fill="none" stroke="${p.branch}" stroke-width="2.4" stroke-linecap="round" opacity="0.62"/>
          ${MOTIFS.mapleLeaf(66, 56, 24, -22, p.primary, p.panelBg, 0.80)}
          ${MOTIFS.ginkgoLeaf(132, 46, 20, 22, p.secondary, 0.80)}
          ${MOTIFS.ginkgoLeaf(308, 92, 18, -28, p.secondary, 0.62)}
          <!-- Bottom: Soft hill + adorable mini squirrel & acorn -->
          <path d="M -10 760 Q 180 698 370 760 Z" fill="${p.soft}" opacity="0.62"/>
          ${MOTIFS.cuteSquirrel(292, 748, 0.9, p.primary, p.cream, p.secondary, 0.84)}
          ${MOTIFS.acorn(236, 738, 0.78, -18, p.branch, p.secondary, 0.80)}
          ${MOTIFS.mushroom(54, 750, 0.8, p.accent, p.cream, p.sunMoon, 0.78)}
          ${MOTIFS.mapleLeaf(98, 742, 18, 28, p.primary, p.panelBg, 0.70)}
        </g>
      </svg>`;
    }
    if (slot === "rightPanel") {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 760" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="arg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${p.panelBg}"/>
            <stop offset="100%" stop-color="${p.panelBgAlt}"/>
          </linearGradient>
        </defs>
        <rect width="360" height="760" fill="url(#arg)"/>
        <g opacity="${a}">
          <!-- Top: Autumn twig & golden leaf -->
          <path d="M 368 18 Q 278 44 198 84" fill="none" stroke="${p.branch}" stroke-width="2.4" stroke-linecap="round" opacity="0.62"/>
          ${MOTIFS.mapleLeaf(294, 52, 24, 24, p.accent, p.panelBg, 0.80)}
          ${MOTIFS.ginkgoLeaf(232, 64, 19, -22, p.secondary, 0.78)}
          <!-- Bottom: Street lamp & cozy park bench -->
          <path d="M -10 760 Q 180 700 370 760 Z" fill="${p.soft}" opacity="0.62"/>
          ${MOTIFS.streetLamp(52, 752, 0.78, p.iron, p.warmGlow, 0.80)}
          ${MOTIFS.parkBench(268, 752, 0.82, p.branch, p.iron, p.secondary, 0.80)}
          ${MOTIFS.ginkgoLeaf(140, 744, 16, 20, p.secondary, 0.68)}
        </g>
      </svg>`;
    }
    if (slot === "sidebarTop") {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 220" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="atg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${p.panelBg}"/>
            <stop offset="100%" stop-color="${p.panelBgAlt}"/>
          </linearGradient>
        </defs>
        <rect width="360" height="220" fill="url(#atg)"/>
        <g opacity="${a}">
          ${MOTIFS.warmTeaCup(308, 66, 0.82, p.primary, p.secondary, p.branch, 0.82)}
          ${MOTIFS.ginkgoLeaf(254, 34, 17, -20, p.secondary, 0.74)}
          ${MOTIFS.mapleLeaf(332, 182, 15, 22, p.accent, p.panelBg, 0.65)}
        </g>
      </svg>`;
    }
    if (slot === "header" || slot === "page") {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="ahg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${p.canvasTop}"/>
            <stop offset="50%" stop-color="${p.canvasMid}"/>
            <stop offset="100%" stop-color="${p.canvasTop}"/>
          </linearGradient>
        </defs>
        <rect width="1280" height="800" fill="url(#ahg)"/>
        <g opacity="${a}">
          ${MOTIFS.ginkgoLeaf(46, 28, 19, -22, p.secondary, 0.68)}
          ${MOTIFS.mapleLeaf(102, 24, 15, 18, p.primary, p.canvasTop, 0.62)}
          ${MOTIFS.mapleLeaf(1232, 28, 19, 22, p.primary, p.canvasTop, 0.68)}
          ${MOTIFS.ginkgoLeaf(1176, 24, 15, -18, p.secondary, 0.62)}
          ${MOTIFS.mapleLeaf(46, 700, 20, 28, p.primary, p.canvasTop, 0.40)}
          ${MOTIFS.ginkgoLeaf(1232, 680, 20, -24, p.secondary, 0.40)}
        </g>
      </svg>`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
      <rect width="240" height="240" fill="${p.panelBg}"/>
      <g opacity="${(Number(a) * 0.42).toFixed(2)}">
        ${MOTIFS.ginkgoLeaf(58, 60, 16, 18, p.secondary, 0.60)}
        ${MOTIFS.mapleLeaf(182, 178, 16, -24, p.primary, p.panelBg, 0.56)}
        ${MOTIFS.acorn(180, 62, 0.65, 16, p.branch, p.secondary, 0.52)}
      </g>
    </svg>`;
  }

  const BUILDERS = {
    christmas: buildChristmasSvg,
    winter: buildWinterSvg,
    tet: buildTetSvg,
    sakura: buildSakuraSvg,
    autumn: buildAutumnSvg
  };

  function getThemeSvgUri(themeId, slot, mode = "light", artOpacity = 0.78) {
    const builder = BUILDERS[themeId];
    const paletteSet = ART_PALETTES[themeId];
    if (!builder || !paletteSet) return "";
    const palette = mode === "dark" ? paletteSet.dark : paletteSet.light;
    const svg = builder(slot, palette, clampAlpha(artOpacity));
    return encodeSvg(svg);
  }

  function getSantaSleighSvgUri(mode = "light") {
    const p = mode === "dark" ? ART_PALETTES.christmas.dark : ART_PALETTES.christmas.light;
    const deerMain = mode === "dark" ? "#b6855c" : "#a9744d";
    const deerBack = mode === "dark" ? "#966c49" : "#8f603e";
    const skin = "#fbd6be";
    const runner = p.warmLight;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 116">
      <!-- Subtle wind & sparkle trail behind sleigh -->
      <path d="M 4 72 Q 18 68 30 72" fill="none" stroke="${p.snowBlue}" stroke-width="2" stroke-linecap="round" opacity="0.55"/>
      <path d="M 10 86 Q 24 84 36 86" fill="none" stroke="${p.white}" stroke-width="1.8" stroke-linecap="round" opacity="0.65"/>

      <!-- Reins connecting sleigh to reindeer -->
      <path d="M 118 58 Q 154 74 196 58" fill="none" stroke="${runner}" stroke-width="1.5" opacity="0.85"/>
      <path d="M 118 62 Q 178 80 246 56" fill="none" stroke="${runner}" stroke-width="1.5" opacity="0.9"/>

      <!-- Sleigh runners -->
      <path d="M 28 100 L 116 100 C 128 100 134 92 132 82" fill="none" stroke="${runner}" stroke-width="3.2" stroke-linecap="round"/>
      <line x1="46" y1="86" x2="46" y2="100" stroke="${runner}" stroke-width="2.6" stroke-linecap="round"/>
      <line x1="98" y1="86" x2="98" y2="100" stroke="${runner}" stroke-width="2.6" stroke-linecap="round"/>

      <!-- Gift sack & mini gifts in back of sleigh -->
      <ellipse cx="47" cy="56" rx="18" ry="15" fill="${p.green}"/>
      <rect x="34" y="42" width="13" height="12" rx="2" transform="rotate(-12 40 48)" fill="${p.snowBlue}"/>
      <rect x="39" y="42" width="3" height="12" transform="rotate(-12 40 48)" fill="${p.red}"/>
      <rect x="48" y="38" width="12" height="12" rx="2" transform="rotate(10 54 44)" fill="${p.white}"/>
      <rect x="52.5" y="38" width="3" height="12" transform="rotate(10 54 44)" fill="${p.red}"/>

      <!-- Santa Claus (facing right) -->
      <g>
        <!-- Santa body -->
        <path d="M 66 72 C 66 52 78 46 88 46 C 98 46 104 54 104 72 Z" fill="${p.red}"/>
        <rect x="82" y="48" width="5" height="22" rx="2" fill="${p.white}"/>
        <!-- Waving arm -->
        <path d="M 96 54 Q 108 46 114 38" fill="none" stroke="${p.red}" stroke-width="6.5" stroke-linecap="round"/>
        <circle cx="115" cy="37" r="3.6" fill="${p.white}"/>
        <!-- Head & rosy cheek -->
        <circle cx="87" cy="36" r="9.5" fill="${skin}"/>
        <circle cx="91" cy="37" r="1.8" fill="${p.red}" opacity="0.5"/>
        <circle cx="91" cy="33.5" r="1.3" fill="#23313d"/>
        <!-- Fluffy white beard -->
        <path d="M 79 38 C 78 48 86 54 94 50 C 99 47 99 40 94 37 C 90 40 84 40 79 38 Z" fill="${p.white}"/>
        <!-- Santa hat swept back in the breeze -->
        <path d="M 78 30 C 78 20 88 18 96 27 C 87 26 82 28 78 30 Z" fill="${p.red}"/>
        <path d="M 80 24 Q 70 18 63 25 Q 72 28 79 29 Z" fill="${p.red}"/>
        <rect x="77" y="27" width="20" height="4.5" rx="2.2" fill="${p.white}"/>
        <circle cx="62" cy="25" r="3.6" fill="${p.white}"/>
      </g>

      <!-- Classic red sleigh body with crisp white trim -->
      <path d="M 24 62 C 26 84 42 90 66 90 L 106 90 C 118 90 124 80 122 66 L 114 66 C 112 74 104 76 92 74 L 62 74 C 48 74 38 66 32 58 Z" fill="${p.red}"/>
      <path d="M 24 61 C 32 61 42 72 60 72 L 94 72 C 106 72 114 69 118 64" fill="none" stroke="${p.white}" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M 38 82 L 106 82" stroke="${runner}" stroke-width="1.6" stroke-linecap="round" opacity="0.85"/>

      <!-- Back Reindeer (slightly higher for depth) -->
      <g transform="translate(154, 34) scale(0.92)">
        <ellipse cx="22" cy="30" rx="18" ry="8.5" fill="${deerBack}"/>
        <circle cx="4" cy="25" r="3.2" fill="${p.white}"/>
        <!-- Prancing legs -->
        <path d="M 10 35 L 2 48 M 15 36 L 12 50 M 32 35 L 44 46 M 36 33 L 49 39" stroke="${deerBack}" stroke-width="3.4" stroke-linecap="round"/>
        <!-- Neck & Head -->
        <path d="M 34 26 L 44 12 L 54 14 L 52 20 L 42 22 L 38 30 Z" fill="${deerBack}"/>
        <!-- Collar -->
        <path d="M 35 23 L 42 26" stroke="${p.green}" stroke-width="3.4" stroke-linecap="round"/>
        <!-- Antlers -->
        <path d="M 44 12 L 42 2 M 42 7 L 37 4 M 44 12 L 48 3 M 47 7 L 51 5" fill="none" stroke="${runner}" stroke-width="1.6" stroke-linecap="round"/>
      </g>

      <!-- Lead Reindeer (Rudolph with glowing red nose!) -->
      <g transform="translate(208, 42)">
        <ellipse cx="24" cy="30" rx="19" ry="9" fill="${deerMain}"/>
        <circle cx="4" cy="25" r="3.4" fill="${p.white}"/>
        <!-- Prancing legs -->
        <path d="M 11 36 L 2 50 M 17 37 L 13 52 M 34 35 L 47 47 M 38 33 L 52 38" stroke="${deerMain}" stroke-width="3.6" stroke-linecap="round"/>
        <!-- Neck & Head -->
        <path d="M 36 26 L 46 11 L 58 14 L 56 21 L 45 23 L 40 31 Z" fill="${deerMain}"/>
        <!-- Eye & Rudolph red nose -->
        <circle cx="49" cy="15.5" r="1.2" fill="#1e293b"/>
        <circle cx="58" cy="16.5" r="3.2" fill="${p.red}"/>
        <circle cx="58" cy="16.5" r="5.5" fill="${p.red}" opacity="0.28"/>
        <!-- Festive green collar + gold bell -->
        <path d="M 37 23 L 44 27" stroke="${p.green}" stroke-width="3.8" stroke-linecap="round"/>
        <circle cx="43" cy="28" r="2.5" fill="${runner}"/>
        <!-- Branched antlers -->
        <path d="M 46 11 L 43 0 M 44 6 L 38 3 M 47 11 L 51 1 M 49 6 L 54 4" fill="none" stroke="${runner}" stroke-width="1.7" stroke-linecap="round"/>
      </g>
    </svg>`;
    return encodeSvg(svg);
  }

  const api = {
    ART_PALETTES,
    getThemeSvgUri,
    getSantaSleighSvgUri
  };

  globalScope.SocchatThemesArt = api;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
