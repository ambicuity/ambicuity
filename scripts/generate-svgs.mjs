// Profile README generator: builds every animated SVG (dark + light) and README.md.
//   node scripts/generate-svgs.mjs            (uses GITHUB_TOKEN if set for live stats + contribution graph)
// Browser: import { buildAll, buildReadme, DEFAULT_DATA } from './generate-svgs.mjs'
export const USER = 'ambicuity';
const BEAT = 1.8;           // every loop is a multiple of this
const CYCLES = 3;           // ambient loops settle after this many runs (hero keeps breathing)
const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";
const MONO = "ui-monospace,SFMono-Regular,'SF Mono',Menlo,Consolas,'Liberation Mono',monospace";

const THEMES = {
  dark: { C: { bg: '#0A0C10', panel: '#0E1116', line: '#1F2630', line2: '#2A3340', ink: '#E8ECF1', mute: '#8B95A3', dim: '#5E6878', dots: '#171D26' }, P: { cyan: '#5CD6F0', violet: '#B79CFF', rose: '#FF8FB1', amber: '#F5C66B', lime: '#B4E86A' }, glow: 1 },
  light: { C: { bg: '#FFFFFF', panel: '#F6F8FA', line: '#D8DEE4', line2: '#C5CDD6', ink: '#1F2328', mute: '#59636E', dim: '#818B98', dots: '#EDF0F3' }, P: { cyan: '#0A8FB0', violet: '#7A57E8', rose: '#D6336C', amber: '#B26B00', lime: '#4D8A12' }, glow: .55 },
};
let C, P, G, HUES;
const setTheme = t => { ({ C, P, glow: G } = THEMES[t]); HUES = [P.cyan, P.violet, P.rose, P.amber, P.lime]; };

export const DEFAULT_DATA = {
  sample: true, updated: 'preview', followers: 53, repos: 155, totalStars: null,
  stars: { 'new-grad-jobs': { stars: 139, forks: 28 } }, contrib: null, icons: {},
};

// ---------- helpers ----------
const hx = c => c.slice(1).match(/\w\w/g).map(x => parseInt(x, 16));
const mix = (a, b, t) => '#' + hx(a).map((v, i) => Math.round(v + (hx(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
const sweep = t => { const u = Math.max(0, Math.min(1, t)) * 4, k = Math.min(3, Math.floor(u)); return mix(HUES[k], HUES[k + 1], u - k); };
const tw = (s, size) => +(s.length * size * 0.6).toFixed(1);                       // mono advance width
const fit = (s, size) => `textLength="${tw(s, size)}" lengthAdjust="spacingAndGlyphs"`; // identical width on every OS font
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const RM = `@media (prefers-reduced-motion: reduce){*{animation:none!important}.rmh{display:none}}`;
const KF = () => `.s{font-family:${SANS}}.m{font-family:${MONO}}@keyframes up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}@keyframes fade{from{opacity:0}to{opacity:1}}@keyframes blink{50%{opacity:.2}}@keyframes dash{to{stroke-dashoffset:-400}}@keyframes halo{0%{transform:scale(1);opacity:.8}70%,100%{transform:scale(2.4);opacity:0}}.u{animation:up .9s cubic-bezier(.2,.7,.2,1) both}.bl{animation:blink ${BEAT}s ease-in-out infinite}.h{transform-box:fill-box;transform-origin:center;animation:halo ${BEAT}s ease-out infinite}@keyframes mv{0%{offset-distance:0%;opacity:0}6%{opacity:1}44%{offset-distance:100%;opacity:1}50%,100%{offset-distance:100%;opacity:0}}.pk{offset-rotate:0deg;animation:mv ${BEAT}s cubic-bezier(.45,0,.55,1) infinite both}`;
const wrap = (w, h, css, body, title, defs = '', r = 18, acc = null) => {
  const bare = acc === 'bare', a = bare ? null : acc;
  const tint = a ? `<linearGradient id="tint" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="${a}" stop-opacity="${(.11 * G).toFixed(3)}"/><stop offset=".55" stop-color="${a}" stop-opacity="0"/></linearGradient>` : '';
  const shell = bare ? '' : `<rect width="${w}" height="${h}" fill="${C.bg}"/>${a ? `<rect width="${w}" height="${h}" fill="url(#tint)"/>` : ''}<rect width="${w}" height="${h}" fill="url(#dots)" opacity=".7"/>`;
  const rim = bare ? '' : `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="${r - .5}" fill="none" stroke="${a ? mix(C.line, a, .28) : C.line}"/><rect x="${r}" y="1" width="${w - 2 * r}" height="1" fill="${G === 1 ? '#FFFFFF' : a || C.line}" opacity="${G === 1 ? .07 : .25}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title><style>${KF()}${css}${RM}</style><defs><clipPath id="cc"><rect width="${w}" height="${h}" rx="${r}"/></clipPath><pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="${C.dots}"/></pattern><linearGradient id="beam" x1="0" x2="1"><stop offset="0" stop-color="${a || P.violet}" stop-opacity="0"/><stop offset=".5" stop-color="${a || P.violet}" stop-opacity="${(.08 * G).toFixed(3)}"/><stop offset="1" stop-color="${a || P.violet}" stop-opacity="0"/></linearGradient><linearGradient id="edge" x1="0" x2="1"><stop offset="0" stop-color="${P.cyan}" stop-opacity=".55"/><stop offset=".5" stop-color="${P.violet}" stop-opacity=".55"/><stop offset="1" stop-color="${P.rose}" stop-opacity=".55"/></linearGradient>${tint}${defs}</defs><g clip-path="url(#cc)">${shell}${body}</g>${rim}</svg>`;
};
const pk = (x0, y0, x1, y1, col, dur, delay, r = 3.5) => `<circle class="pk rmh" r="${r}" fill="${col}" style="offset-path:path('M${x0} ${y0} L${x1} ${y1}');animation-duration:${dur}s;animation-delay:${delay}s"/>`;
const pills = (items, x0, y0, maxW, size = 13, delay = .7) => {
  let x = x0, y = y0, o = '';
  items.forEach(([t, c], i) => {
    const w = Math.round(tw(t, size) + 28);
    if (x + w > x0 + maxW) { x = x0; y += 38; }
    o += `<g class="u" style="animation-delay:${(delay + i * .12).toFixed(2)}s"><rect x="${x}" y="${y}" width="${w}" height="30" rx="15" fill="${mix(C.bg, c, .1)}" stroke="${mix(C.bg, c, .5)}"/><text class="m" x="${x + 14}" y="${y + 20}" font-size="${size}" fill="${c}" ${fit(t, size)}>${esc(t)}</text></g>`;
    x += w + 8;
  });
  return { o, bottom: y + 30 };
};
const settle = svg => svg.replace(/\binfinite\b/g, String(CYCLES));
const minify = s => s.replace(/\n\s*/g, '').replace(/(\d+\.\d{2})\d+/g, '$1');

// ---------- cluster (signature motif: Raft leader heartbeat) ----------
function cluster(cx, cy, R, nr, fs) {
  const FC = [P.lime, P.violet, P.amber, P.rose];
  const N = [0, 1, 2, 3, 4].map(k => { const t = (-90 + 72 * k) * Math.PI / 180; return [+(cx + R * Math.cos(t)).toFixed(1), +(cy + R * Math.sin(t)).toFixed(1)]; });
  let e = ''; for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) e += `<line x1="${N[i][0]}" y1="${N[i][1]}" x2="${N[j][0]}" y2="${N[j][1]}" stroke="${i === 0 ? FC[j - 1] : C.line2}" stroke-opacity="${i === 0 ? .5 : 1}" stroke-width="${i === 0 ? 1.5 : 1}"/>`;
  let p = ''; for (let k = 1; k < 5; k++) { p += pk(N[0][0], N[0][1], N[k][0], N[k][1], P.cyan, BEAT, 0); p += pk(N[k][0], N[k][1], N[0][0], N[0][1], FC[k - 1], BEAT, BEAT / 2); }
  let n = '';
  N.forEach(([x, y], k) => {
    const col = k ? FC[k - 1] : P.cyan;
    if (!k) n += `<circle class="h" cx="${x}" cy="${y}" r="${nr}" fill="none" stroke="${P.cyan}"/>`;
    n += `<circle cx="${x}" cy="${y}" r="${nr}" fill="${mix(C.bg, col, .12)}" stroke="${k ? mix(C.bg, col, .45) : P.cyan}" stroke-width="1.5" ${k ? `class="fl${k}"` : ''}/><text class="m" x="${x}" y="${y + fs * .38}" text-anchor="middle" font-size="${fs}" font-weight="600" fill="${col}">n${k + 1}</text>${k ? '' : `<text class="m" x="${x}" y="${y - nr - 12}" text-anchor="middle" font-size="10" letter-spacing="1.5" fill="${P.cyan}">LEADER</text>`}`;
  });
  const css = FC.map((c, i) => `@keyframes fl${i + 1}{0%,38%,75%,100%{stroke:${mix(C.bg, c, .45)}}46%{stroke:${c}}}.fl${i + 1}{animation:fl${i + 1} ${BEAT}s linear infinite}`).join('');
  return { body: `<circle cx="${cx}" cy="${cy}" r="${R + 50}" fill="none" stroke="${C.line2}" stroke-dasharray="2 10" class="d"/><g class="u" style="animation-delay:.5s">${e}${p}${n}</g>`, css };
}
const heroCss = () => `@keyframes rot{0%{opacity:0;transform:translateY(12px)}5%,30%{opacity:1;transform:none}35%,100%{opacity:0;transform:translateY(-12px)}}.r{animation:rot ${BEAT * 5}s cubic-bezier(.2,.7,.2,1) infinite both}@keyframes scan{from{transform:translateX(-360px)}to{transform:translateX(1560px)}}.sc{animation:scan ${BEAT * 5}s linear 1 both}.d{animation:dash ${BEAT * 8}s linear infinite}@keyframes hue{0%,100%{stop-color:${P.rose}}50%{stop-color:${P.amber}}}.hs{animation:hue ${BEAT * 5}s ease-in-out infinite}`;
const heroDefs = () => `<linearGradient id="ng" x1="0" x2="1"><stop offset="0" stop-color="${P.cyan}"/><stop offset=".5" stop-color="${P.violet}"/><stop class="hs" offset="1" stop-color="${P.rose}"/></linearGradient><radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${P.violet}" stop-opacity="${(.2 * G).toFixed(2)}"/><stop offset="1" stop-color="${P.violet}" stop-opacity="0"/></radialGradient><radialGradient id="glow2" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${P.cyan}" stop-opacity="${(.1 * G).toFixed(2)}"/><stop offset="1" stop-color="${P.cyan}" stop-opacity="0"/></radialGradient>`;
const rotator = (x, y, fs) => `<g font-size="${fs}" font-weight="600" class="s"><text class="r" x="${x}" y="${y}" fill="${P.cyan}">distributed systems.</text><text class="r rmh" x="${x}" y="${y}" fill="${P.violet}" style="animation-delay:${BEAT * 5 / 3}s">AI infrastructure.</text><text class="r rmh" x="${x}" y="${y}" fill="${P.amber}" style="animation-delay:${BEAT * 10 / 3}s">reliable backends.</text></g>`;
const heroPills = d => [['M.Eng · Boston University', P.violet], ['991 open lessons', P.amber], [`★ ${d.stars['new-grad-jobs']?.stars ?? 139} New Grad Jobs`, P.lime]];
const statusLine = d => `${d.repos} public repos · ${d.followers} followers${d.totalStars ? ` · ★ ${d.totalStars} stars` : ''}`;
const prompt = (x, y, fs) => `<text class="m u" x="${x}" y="${y}" font-size="${fs}" fill="${C.mute}"><tspan fill="${P.lime}">ambicuity</tspan><tspan fill="${P.violet}">@prod</tspan>:~$ cat profile.yaml</text>`;
const HERO_ALT = 'Ritesh Rana, Software Engineer building distributed systems, AI infrastructure, and reliable backends';

function hero(d) {
  const cl = cluster(925, 220, 140, 28, 13);
  const pl = pills(heroPills(d), 64, 318, 640);
  const body = `<circle cx="925" cy="220" r="260" fill="url(#glow)"/><circle cx="120" cy="420" r="320" fill="url(#glow2)"/><rect class="sc rmh" width="360" height="440" fill="url(#beam)"/>${cl.body}
${prompt(64, 92, 15)}
<text class="s u" x="60" y="186" font-size="76" font-weight="650" letter-spacing="-2.5" fill="${C.ink}" style="animation-delay:.15s">Ritesh Rana</text>
<text class="s u" x="64" y="234" font-size="24" fill="${C.mute}" style="animation-delay:.3s">Software Engineer, building</text>${rotator(63, 280, 34)}${pl.o}
<g class="m u" font-size="13.5" style="animation-delay:1s"><circle class="bl" cx="70" cy="387" r="4" fill="${P.lime}"/><text x="84" y="392" fill="${C.ink}">shipping</text><text x="164" y="392" fill="${C.mute}">${statusLine(d)}</text></g>`;
  return wrap(1200, 440, heroCss() + cl.css, body, HERO_ALT, heroDefs(), 18, P.violet);
}
function heroMobile(d) {
  const cl = cluster(300, 446, 92, 22, 12);
  const pl = pills(heroPills(d), 32, 230, 536, 13);
  const body = `<circle cx="300" cy="446" r="200" fill="url(#glow)"/><circle cx="60" cy="120" r="260" fill="url(#glow2)"/>${cl.body}
${prompt(34, 58, 14)}
<text class="s u" x="30" y="126" font-size="60" font-weight="650" letter-spacing="-2" fill="${C.ink}" style="animation-delay:.15s">Ritesh Rana</text>
<text class="s u" x="33" y="168" font-size="21" fill="${C.mute}" style="animation-delay:.3s">Software Engineer, building</text>${rotator(32, 208, 28)}${pl.o}
<g class="m u" font-size="12.5" style="animation-delay:1s"><circle class="bl" cx="38" cy="584" r="4" fill="${P.lime}"/><text x="50" y="588" fill="${C.ink}">shipping</text><text x="124" y="588" fill="${C.mute}">${statusLine(d)}</text></g>`;
  return wrap(600, 612, heroCss() + cl.css, body, HERO_ALT, heroDefs(), 18, P.violet);
}

const ABOUT = [['name', 'Ritesh Rana'], ['role', 'Software Engineer · M.Eng, Boston University'], ['focus', 'distributed systems · AI infrastructure · backends'], ['scaling', 'distributed ML orchestration + backend infra'], ['exploring', 'eBPF · Kubernetes networking · Rust'], ['homelab', 'Proxmox · k3s · Ceph · too much automation'], ['teaching', '991 free lessons across 3 open-source courses'], ['ask me', 'consensus · Terraform state · breaking monoliths']];
function whoami(d) {
  const fs = 15, cw = fs * .6, gx = 40, x = 76, lh = 30;
  const str = v => [`<tspan fill="${P.amber}">"${esc(v)}"</tspan>`, v.length + 2];
  const arr = (a, hue) => { let o = `<tspan fill="${C.dim}">[</tspan>`, n = 1; a.forEach((v, i) => { o += `<tspan fill="${hue}">${esc(v)}</tspan>`; n += v.length; if (i < a.length - 1) { o += `<tspan fill="${C.dim}">, </tspan>`; n += 2; } }); return [o + `<tspan fill="${C.dim}">]</tspan>`, n + 1]; };
  const rows = [['name', str('Ritesh Rana')], ['role', str('Software Engineer')], ['education', str('M.Eng · Boston University')], ['focus', arr(['distributed-systems', 'ai-infra', 'backends'], P.cyan)], ['scaling', str('distributed ML orchestration')], ['exploring', arr(['eBPF', 'k8s-networking', 'Rust'], P.violet)], ['homelab', arr(['Proxmox', 'k3s', 'Ceph'], P.lime)], ['ask_me', arr(['consensus', 'terraform-state', 'monoliths'], P.rose)]];
  const cmd = 'whoami --verbose'; let y = 104, t = .4;
  let b = `<text class="m" x="${gx}" y="${y}" font-size="12" fill="${C.dim}" text-anchor="end" transform="translate(16 0)">1</text><text class="m" x="${x}" y="${y}" font-size="${fs}" ${fit('$ ' + cmd, fs)}><tspan fill="${P.lime}">$</tspan><tspan fill="${C.ink}"> ${cmd}</tspan></text><rect class="rmh" x="${x + 2 * cw}" y="${y - 18}" width="${Math.ceil(cmd.length * cw) + 12}" height="26" fill="${C.panel}" style="--w:${Math.ceil(cmd.length * cw) + 12}px;animation:ty ${(cmd.length * .05).toFixed(2)}s steps(${cmd.length}) ${t}s both"/>`;
  t += cmd.length * .05 + .3;
  rows.forEach(([k, [v, n]], i) => {
    y += lh; const key = (k + ':').padEnd(11, ' ');
    b += `<g style="animation:fade .3s ease ${(t + i * .1).toFixed(2)}s both"><text class="m" x="${gx + 16}" y="${y}" font-size="12" fill="${C.dim}" text-anchor="end">${i + 2}</text><text class="m" x="${x}" y="${y}" font-size="${fs}" ${fit(key + 'x'.repeat(n), fs)}><tspan fill="${C.mute}">${key.replace(/ /g, '\u00a0')}</tspan>${v}</text></g>`;
  });
  t += rows.length * .1 + .15; y += lh;
  b += `<text class="m" x="${gx + 16}" y="${y}" font-size="12" fill="${C.dim}" text-anchor="end">${rows.length + 2}</text><text class="m" x="${x}" y="${y}" font-size="${fs}" fill="${P.lime}" style="animation:fade .2s ${t.toFixed(2)}s both">$</text><rect x="${x + 2 * cw}" y="${y - 14}" width="9" height="18" fill="${P.cyan}" style="animation:fade .2s ${t.toFixed(2)}s both, blink ${BEAT / 2}s steps(1) ${t.toFixed(2)}s infinite"/>`;
  const H = y + 44, px = 780, pw = 380, py = 70, ph = H - py - 28;
  // profile panel
  const av = d.icons.avatar ? `<image href="${d.icons.avatar}" x="${px + 24}" y="${py + 24}" width="64" height="64" clip-path="url(#av)" preserveAspectRatio="xMidYMid slice"/>` : `<circle cx="${px + 56}" cy="${py + 56}" r="32" fill="${mix(C.bg, P.violet, .15)}"/><text class="s" x="${px + 56}" y="${py + 64}" text-anchor="middle" font-size="22" font-weight="700" fill="${P.violet}">RR</text>`;
  const stats = [[String(d.repos), 'public repos', P.cyan], [String(d.followers), 'followers', P.violet], [d.totalStars ? String(d.totalStars) : String(d.stars['new-grad-jobs']?.stars ?? 139), d.totalStars ? 'stars earned' : 'stars · NGJ', P.amber], ['991', 'open lessons', P.lime]];
  let p = `<g class="u" style="animation-delay:.3s"><rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="14" fill="${C.bg}" stroke="${C.line}"/>${av}<circle cx="${px + 56}" cy="${py + 56}" r="33" fill="none" stroke="url(#edge)" stroke-width="2"/><circle class="bl" cx="${px + 81}" cy="${py + 81}" r="6" fill="${P.lime}" stroke="${C.bg}" stroke-width="3"/><text class="s" x="${px + 104}" y="${py + 52}" font-size="22" font-weight="650" letter-spacing="-.4" fill="${C.ink}">Ritesh Rana</text><text class="m" x="${px + 104}" y="${py + 74}" font-size="12" fill="${C.mute}">@ambicuity · software engineer</text><line x1="${px + 24}" y1="${py + 112}" x2="${px + pw - 24}" y2="${py + 112}" stroke="${C.line}"/>`;
  stats.forEach(([v, l, c], i) => { const sx = px + 24 + (i % 2) * 172, sy = py + 156 + Math.floor(i / 2) * 70; p += `<g class="u" style="animation-delay:${(.6 + i * .1).toFixed(2)}s"><text class="s" x="${sx}" y="${sy}" font-size="30" font-weight="700" letter-spacing="-1" fill="${c}">${v}</text><text class="m" x="${sx}" y="${sy + 20}" font-size="11" fill="${C.mute}">${l}</text></g>`; });
  p += `<line x1="${px + 24}" y1="${py + ph - 50}" x2="${px + pw - 24}" y2="${py + ph - 50}" stroke="${C.line}"/><circle class="bl" cx="${px + 28}" cy="${py + ph - 24}" r="4" fill="${P.lime}"/><text class="m" x="${px + 40}" y="${py + ph - 20}" font-size="12" fill="${C.ink}">building in public</text><text class="m" x="${px + pw - 24}" y="${py + ph - 20}" text-anchor="end" font-size="11" fill="${C.dim}">synced ${esc(d.updated)}</text></g>`;
  const head = `<rect width="1200" height="${H}" fill="${C.panel}"/><rect width="1200" height="46" fill="${C.bg}"/><line x1="0" y1="46.5" x2="1200" y2="46.5" stroke="${C.line}"/>${[P.rose, P.amber, P.lime].map((c, i) => `<circle cx="${28 + i * 20}" cy="23" r="5.5" fill="${c}" fill-opacity=".85"/>`).join('')}<rect x="96" y="10" width="150" height="36" rx="8" fill="${C.panel}"/><rect x="96" y="44" width="150" height="3" fill="${C.panel}"/><text class="m" x="112" y="33" font-size="12" fill="${C.ink}">profile.yaml</text><circle cx="230" cy="28" r="3" fill="${P.cyan}"/><text class="m" x="268" y="33" font-size="12" fill="${C.dim}">stack.yaml</text><text class="m" x="1170" y="31" text-anchor="end" font-size="12" fill="${C.dim}">ritesh@homelab · zsh</text><line x1="${gx + 24}" y1="70" x2="${gx + 24}" y2="${H - 28}" stroke="${C.line}"/>`;
  return wrap(1200, H, `@keyframes ty{from{transform:translateX(0)}to{transform:translateX(var(--w))}}`, head + b + p, 'About: ' + ABOUT.map(([k, v]) => `${k}: ${v}`).join('; '), `<clipPath id="av"><circle cx="${px + 56}" cy="${py + 56}" r="32"/></clipPath>`, 18, P.cyan);
}

const STACK = [['L3', 'Application', 'violet', 'what users touch', ['TypeScript', 'Node.js', 'React', 'Next.js', 'Swift', 'Kotlin']], ['L2', 'Data & state', 'amber', 'where state lives', ['PostgreSQL', 'Redis', 'Kafka', 'Ceph', 'Supabase']], ['L1', 'Core & infra', 'cyan', 'what it all runs on', ['Go', 'Python', 'Rust', 'Kubernetes', 'Docker', 'Terraform', 'AWS', 'eBPF']]];
export const STACK_SLUGS = { TypeScript: 'typescript', 'Node.js': 'nodedotjs', React: 'react', 'Next.js': 'nextdotjs', Swift: 'swift', Kotlin: 'kotlin', PostgreSQL: 'postgresql', Redis: 'redis', Kafka: 'apachekafka', Ceph: 'ceph', Supabase: 'supabase', Go: 'go', Python: 'python', Rust: 'rust', Kubernetes: 'kubernetes', Docker: 'docker', Terraform: 'terraform', AWS: 'amazonwebservices' };
// Hand-drawn 24×24 glyphs for tools simple-icons doesn't carry (eBPF: its bee mascot).
export const HAND_ICONS = { eBPF: 'M3.4 14.2A6.8 4.3 0 0 1 6 10.82L6 17.58A6.8 4.3 0 0 1 3.4 14.2ZM7.1 10.37A6.8 4.3 0 0 1 10 9.9L10 18.5A6.8 4.3 0 0 1 7.1 18.03ZM11.1 9.94A6.8 4.3 0 0 1 14 10.63L14 17.77A6.8 4.3 0 0 1 11.1 18.46ZM15.1 11.22A6.8 4.3 0 0 1 17 14.2L17 14.2A6.8 4.3 0 0 1 15.1 17.18ZM3.6 13.6L1.6 14.2L3.6 14.8ZM17.2 13.4a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0 -4.8 0ZM10.43 9.44A2.5 3.9 -28 1 0 6.77 2.56A2.5 3.9 -28 1 0 10.43 9.44ZM11.92 8.93A2.2 3.5 18 1 0 14.08 2.27A2.2 3.5 18 1 0 11.92 8.93ZM19.64 11.33L19.04 7.53L18.16 7.67L18.76 11.47ZM17.6 7.2a0.9 0.9 0 1 0 1.8 0a0.9 0.9 0 1 0 -1.8 0ZM21.02 11.77L22.42 8.37L21.58 8.03L20.18 11.43ZM21.3 7.8a0.9 0.9 0 1 0 1.8 0a0.9 0.9 0 1 0 -1.8 0Z' };
export async function fetchStackIcons(fetchFn = fetch) {
  const out = {};
  await Promise.all(Object.entries(STACK_SLUGS).map(async ([name, slug]) => {
    try { const r = await fetchFn(`https://cdn.jsdelivr.net/npm/simple-icons@v13/icons/${slug}.svg`); if (!r.ok) return; const m = (await r.text()).match(/<path d="([^"]+)"/); if (m) out[name] = m[1]; } catch {}
  }));
  return { ...HAND_ICONS, ...out };
}
function stack(d) {
  const ic = d.stackIcons || {}, cyc = BEAT * 3, top = 72, bh = 80, gap = 12, bot = top + 3 * bh + 2 * gap, tx = 272, cx0 = 300, fs = 13;
  let b = `<text class="m" x="32" y="44" font-size="12" fill="${C.mute}">// engineering stack · one request, top to bottom</text><text class="m" x="1168" y="44" text-anchor="end" font-size="12" fill="${C.dim}">trace_id <tspan fill="${P.rose}">7f3a·e1</tspan> · <tspan fill="${C.mute}">${STACK.reduce((n, x) => n + x[4].length, 0)} tools</tspan></text>`;
  b += `<line x1="${tx}" y1="${top + 10}" x2="${tx}" y2="${bot - 10}" stroke="${C.line2}" stroke-dasharray="2 5"/><circle class="rmh tr" r="5" fill="${P.rose}" style="offset-path:path('M${tx} ${top + 10} L${tx} ${bot - 10}')"/><circle class="rmh tr h2" r="10" fill="${P.rose}" fill-opacity=".18" style="offset-path:path('M${tx} ${top + 10} L${tx} ${bot - 10}')"/>`;
  let css = '';
  STACK.forEach(([l, name, hue, desc, chips], i) => {
    const y = top + i * (bh + gap), col = P[hue], cy = y + bh / 2;
    css += `@keyframes lit${i}{0%,100%{stroke:${C.line}}6%{stroke:${col}}30%{stroke:${C.line}}}.ch${i}{animation:lit${i} ${cyc}s ease-out infinite both}@keyframes ig${i}{0%,100%{fill:${mix(C.mute, col, .65)}}6%{fill:${col}}30%{fill:${mix(C.mute, col, .65)}}}.ig${i}{animation:ig${i} ${cyc}s ease-out infinite both}`;
    b += `<rect x="20" y="${y}" width="1160" height="${bh}" rx="14" fill="${mix(C.bg, col, .035)}" stroke="${mix(C.line, col, .18)}"/><rect x="20" y="${y + 20}" width="3" height="${bh - 40}" rx="1.5" fill="${col}"/>
<text class="m" x="44" y="${y + 30}" font-size="11" letter-spacing="1" fill="${col}">${l}</text><text class="s" x="72" y="${y + 31}" font-size="17" font-weight="650" fill="${C.ink}">${esc(name)}</text><text class="m" x="44" y="${y + 54}" font-size="11" fill="${C.mute}">${desc}</text>
<circle cx="${tx}" cy="${cy}" r="5" fill="${C.bg}" stroke="${col}" stroke-width="1.5"/><line x1="${tx + 5}" y1="${cy}" x2="${cx0 - 6}" y2="${cy}" stroke="${mix(C.line, col, .35)}"/>`;
    let x = cx0;
    chips.forEach((c, j) => {
      const hasI = !!ic[c], w = Math.round(tw(c, fs) + (hasI ? 48 : 28)), delay = (i * BEAT / 3 + .2 + j * .06).toFixed(2), ty0 = cy - 17;
      b += `<rect class="ch${i}" x="${x}" y="${ty0}" width="${w}" height="34" rx="9" fill="${C.panel}" stroke="${C.line}" style="animation-delay:${delay}s"/>`;
      if (hasI) b += `<g transform="translate(${x + 11} ${cy - 8}) scale(.6667)"><path class="ig${i}" d="${ic[c]}" fill="${mix(C.mute, col, .65)}" style="animation-delay:${delay}s"/></g>`;
      b += `<text class="m" x="${x + (hasI ? 34 : 14)}" y="${cy + 4.5}" font-size="${fs}" fill="${C.ink}" ${fit(c, fs)}>${c}</text>`;
      x += w + 8;
    });
  });
  css += `@keyframes tr{0%{offset-distance:0%;opacity:0}5%{opacity:1}42%{offset-distance:100%;opacity:1}48%,100%{offset-distance:100%;opacity:0}}.tr{offset-rotate:0deg;animation:tr ${cyc}s cubic-bezier(.4,0,.6,1) infinite both}`;
  return wrap(1200, bot + 24, css, b, 'Engineering stack: ' + STACK.map(([, n, , , c]) => `${n}: ${c.join(', ')}`).join('. '), '', 18, P.violet);
}

const card = ({ tag, title, d1, d2, meta, link, viz, css = '', alt, acc }) => wrap(600, 240, css, `<text class="m" x="32" y="48" font-size="12" fill="${acc}">${tag}</text><text class="s" x="30" y="96" font-size="30" font-weight="650" letter-spacing="-.6" fill="${C.ink}">${title}</text><text class="m" x="32" y="132" font-size="13" fill="${C.mute}">${esc(d1)}</text><text class="m" x="32" y="152" font-size="13" fill="${C.mute}">${esc(d2)}</text><line x1="32" y1="182" x2="568" y2="182" stroke="${C.line}"/><text class="m" x="32" y="212" font-size="13" fill="${C.ink}">${meta}</text><text class="m" x="568" y="212" text-anchor="end" font-size="13" fill="${acc}">${link} ↗</text>${viz}`, alt, '', 18, acc);
function jobs(d) {
  const acc = P.cyan, s = d.stars['new-grad-jobs'] || { stars: 139, forks: 28 }; let rows = '';
  for (let i = 0; i < 12; i++) { const y = i * 24, w = [96, 72, 110, 84, 64, 100][i % 6]; rows += `<circle cx="440" cy="${y + 7}" r="3" fill="${HUES[i % 5]}"/><rect x="452" y="${y + 3}" width="${w}" height="8" rx="4" fill="${C.line}"/>`; }
  const viz = `<circle class="bl" cx="482" cy="44" r="4" fill="${P.lime}"/><text class="m" x="494" y="48" font-size="11" fill="${P.lime}">LIVE · 30m</text><defs><clipPath id="jc"><rect x="430" y="64" width="140" height="100"/></clipPath><linearGradient id="jf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.bg}"/><stop offset=".25" stop-color="${C.bg}" stop-opacity="0"/><stop offset=".75" stop-color="${C.bg}" stop-opacity="0"/><stop offset="1" stop-color="${C.bg}"/></linearGradient></defs><g clip-path="url(#jc)"><g transform="translate(0 64)"><g class="slm">${rows}</g></g></g><rect x="430" y="64" width="140" height="100" fill="url(#jf)"/>`;
  return card({ acc, tag: '01 · live product', title: 'New Grad Jobs', d1: 'Entry-level roles pulled straight from', d2: 'career-site APIs, refreshed every ~30 min.', meta: `Python · ★ ${s.stars} · ${s.forks} forks`, link: 'jobs.riteshrana.engineer', viz, css: `@keyframes sl{to{transform:translateY(-144px)}}.slm{animation:sl ${BEAT * 4}s linear infinite}`, alt: `New Grad Jobs: automated entry-level job board refreshed every 30 minutes. ${s.stars} stars.` });
}
function cs() {
  const acc = P.violet; let g = '';
  for (let i = 0; i < 20; i++) { const x = 430 + (i % 5) * 28, y = 50 + Math.floor(i / 5) * 28; g += `<rect class="ph" x="${x}" y="${y}" width="22" height="22" rx="5" fill="${C.panel}" stroke="${C.line}" style="animation-delay:${(i * BEAT * 3 / 25).toFixed(2)}s"/>`; }
  return card({ acc, tag: '02 · open course', title: 'Computer Science', d1: 'Bootloader → B-tree → TCP → Raft. Built', d2: 'from scratch, checked against prod source.', meta: '421 lessons · 20 phases · MIT', link: 'course-computer-science', viz: g, css: `@keyframes ph{0%{fill:${C.panel};stroke:${C.line}}4%,80%{fill:${mix(C.bg, acc, .18)};stroke:${acc}}90%,100%{fill:${C.panel};stroke:${C.line}}}.ph{animation:ph ${BEAT * 3}s ease infinite both}`, alt: 'Course: Computer Science: 421 free lessons across 20 phases, from bootloader to Raft.' });
}
function sd() {
  const acc = P.amber, L = [452, 110], S = [[548, 62], [548, 110], [548, 158]], dur = BEAT * 2;
  let v = S.map(([x, y]) => `<line x1="${L[0]}" y1="${L[1]}" x2="${x}" y2="${y}" stroke="${C.line}"/>`).join('');
  S.forEach(([x, y], i) => { v += pk(L[0], L[1], x, y, acc, dur, +(i * dur / 3).toFixed(2)); });
  v += `<circle class="h" cx="${L[0]}" cy="${L[1]}" r="14" fill="none" stroke="${acc}" style="animation-duration:${dur}s"/><circle cx="${L[0]}" cy="${L[1]}" r="14" fill="${C.panel}" stroke="${acc}" stroke-width="1.5"/><text class="m" x="${L[0]}" y="${L[1] + 4}" text-anchor="middle" font-size="10" fill="${acc}">LB</text>`;
  S.forEach(([x, y], i) => { v += `<rect class="sv" x="${x - 12}" y="${y - 12}" width="24" height="24" rx="5" fill="${C.panel}" stroke="${C.line}" stroke-width="1.5" style="animation-delay:${(i * dur / 3 + dur * .44).toFixed(2)}s"/>`; });
  return card({ acc, tag: '03 · open course', title: 'System Design', d1: 'Networking, databases, caching, scale,', d2: 'plus classic interview walkthroughs.', meta: '263 lessons · 22 phases', link: 'course-system-design', viz: v, css: `@keyframes sv{0%,100%{stroke:${C.line}}8%{stroke:${P.lime}}30%{stroke:${C.line}}}.sv{animation:sv ${dur}s ease-out infinite both}`, alt: 'Course: System Design: 263 free lessons across 22 phases.' });
}
function net() {
  const acc = P.rose, xs = [430, 477, 524, 571], y = 100, dur = BEAT * 2;
  let v = `<line x1="${xs[0]}" y1="${y}" x2="${xs[3]}" y2="${y}" stroke="${C.line}"/><circle class="pk2 rmh" r="4" fill="${acc}" style="offset-path:path('M${xs[0]} ${y} L${xs[3]} ${y}')"/><circle class="pk2 rmh" r="4" fill="${P.cyan}" style="offset-path:path('M${xs[3]} ${y} L${xs[0]} ${y}');animation-delay:${dur / 3}s"/><circle class="pk2 rmh" r="4" fill="${P.lime}" style="offset-path:path('M${xs[0]} ${y} L${xs[3]} ${y}');animation-delay:${dur * 2 / 3}s"/>`;
  xs.forEach((x, i) => v += `<circle cx="${x}" cy="${y}" r="9" fill="${C.panel}" stroke="${i === 0 || i === 3 ? acc : C.line}" stroke-width="1.5"/>`);
  v += `<text class="m" x="${xs[0]}" y="${y + 34}" text-anchor="middle" font-size="10" fill="${C.dim}">client</text><text class="m" x="${xs[3]}" y="${y + 34}" text-anchor="end" font-size="10" fill="${C.dim}">server</text>`;
  v += [['SYN', 0, acc], ['SYN-ACK', 1, P.cyan], ['ACK', 2, P.lime]].map(([s, i, c]) => `<text class="m hs${i ? ' rmh' : ''}" x="500" y="66" text-anchor="middle" font-size="11" fill="${c}" style="animation-delay:${(i * dur / 3).toFixed(2)}s">${s}</text>`).join('');
  return card({ acc, tag: '04 · open course', title: 'Computer Networks', d1: 'Packet-first. Each lesson ships prose,', d2: 'runnable code, a quiz, and an artifact.', meta: '307 lessons · 20 phases', link: 'course-computer-networks', viz: v, css: `@keyframes mv2{0%{offset-distance:0%;opacity:0}5%{opacity:1}30%{offset-distance:100%;opacity:1}33%,100%{offset-distance:100%;opacity:0}}.pk2{offset-rotate:0deg;animation:mv2 ${dur}s cubic-bezier(.45,0,.55,1) infinite both}@keyframes hs{0%{opacity:0}4%,30%{opacity:1}33%,100%{opacity:0}}.hs{animation:hs ${dur}s 999 both}`, alt: 'Course: Computer Networks: 307 free lessons across 20 phases.' });
}

function section(idx, title, sub, acc) {
  const b = `<text class="m" x="32" y="39" font-size="13" fill="${acc}">${idx}</text><text class="s" x="66" y="40" font-size="20" font-weight="650" letter-spacing="-.3" fill="${C.ink}">${esc(title)}</text><text class="m" x="1168" y="39" text-anchor="end" font-size="12" fill="${C.mute}">${esc(sub)}</text><line x1="32" y1="56" x2="1168" y2="56" stroke="${C.line}"/><rect class="sw rmh" x="32" y="55" width="160" height="2" rx="1" fill="${acc}"/>`;
  return wrap(1200, 64, `@keyframes sw{0%{transform:translateX(0);opacity:0}10%,90%{opacity:1}100%{transform:translateX(976px);opacity:0}}.sw{animation:sw ${BEAT * 3}s cubic-bezier(.6,0,.4,1) infinite both}`, b, `${idx}: ${title}`, '', 0, 'bare');
}

const APPS = [
  ['margin', 'Margin', 'macOS', 'Offline-first Markdown writing app.', 'Plain .md files, PDF + Word export.', 'violet', 'margin', 'https://github.com/ambicuity/margin/releases/latest'],
  ['utilio', 'Utilio', 'Web · 8 languages', '546 in-browser tools for images,', 'PDFs, data and code. Nothing uploads.', 'cyan', null, 'https://utilio.riteshrana.engineer/'],
  ['tiler', 'Tiler', 'macOS 26', 'Menu-bar window manager: snap,', 'save layouts, span any displays.', 'amber', 'tiler', 'https://github.com/ambicuity/Tiler/releases'],
  ['scrollwise', 'Scrollwise', 'macOS', 'Scroll direction per device and', 'per app. No network, no analytics.', 'lime', 'scrollwise', 'https://github.com/ambicuity/Scrollwise/releases'],
  ['party-games', 'Party Games', 'Web · offline', '17 pass-the-phone games for 2–30', 'players. No app, no sign-up.', 'rose', null, 'https://games.riteshrana.engineer/'],
  ['tobi-tools', 'Tobi Tools', 'Android', 'Small, focused AI tools for', 'planning, writing and learning.', 'violet', null, 'https://play.google.com/store/apps/details?id=com.tobitools'],
];
function appTile([key, name, plat0, d1, d2, hue, repo], i, d) {
  const w = 392, h = 168, acc = P[hue], st = repo && d.stars[repo];
  const plat = st && st.stars ? `${plat0} · ★ ${st.stars}` : plat0;
  const icon = d.icons[key]
    ? `<image href="${d.icons[key]}" x="24" y="24" width="40" height="40" clip-path="url(#ic)" preserveAspectRatio="xMidYMid slice"/><rect x="24" y="24" width="40" height="40" rx="11" fill="none" stroke="${C.line}"/>`
    : `<rect x="24" y="24" width="40" height="40" rx="11" fill="${mix(C.bg, acc, .12)}" stroke="${mix(C.bg, acc, .5)}"/><text class="s" x="44" y="50" text-anchor="middle" font-size="18" font-weight="700" fill="${acc}">${name[0]}</text>`;
  const delay = (i * BEAT / 2).toFixed(2);
  const b = `<rect class="rmh sh" x="-160" y="0" width="160" height="${h}" fill="url(#beam)" style="animation-delay:${delay}s"/>${icon}<circle class="bl" cx="${w - 24 - tw(plat, 11) - 10}" cy="40" r="3" fill="${acc}" style="animation-delay:${delay}s"/><text class="m" x="${w - 24 - tw(plat, 11)}" y="44" font-size="11" fill="${C.mute}" ${fit(plat, 11)}>${plat}</text><text class="s" x="24" y="104" font-size="22" font-weight="650" letter-spacing="-.4" fill="${C.ink}">${name} <tspan fill="${acc}" font-size="16">↗</tspan></text><text class="m" x="24" y="131" font-size="12.5" fill="${C.mute}">${esc(d1)}</text><text class="m" x="24" y="149" font-size="12.5" fill="${C.mute}">${esc(d2)}</text>`;
  return wrap(w, h, `@keyframes shm{0%,70%{transform:translateX(0)}100%{transform:translateX(${w + 160}px)}}.sh{animation:shm ${BEAT * 4}s ease-in-out infinite both}`, b, `${name} (${plat}): ${d1} ${d2}`, `<clipPath id="ic"><rect x="24" y="24" width="40" height="40" rx="11"/></clipPath>`, 18, acc);
}
const EXT = [['Amplyx', 'https://chromewebstore.google.com/detail/amplyx/jaacjmakbhiblgabjlepckjneneemnom'], ['Flerapii', 'https://chromewebstore.google.com/detail/flerapii-api-relay-manage/cocbaodnhomfmikmkgplahalapdbgkjm'], ['Pomodo', 'https://chromewebstore.google.com/detail/pomodo-time-manager/igiohnhaahnhmlioghdcolbhhhfgnoek'], ['Image Download', 'https://chromewebstore.google.com/detail/image-download-batch/lghbbeknmbimdhkdgimbfjhbgekblgfg'], ['SiteSnap', 'https://chromewebstore.google.com/detail/sitesnap/cjjomnacgdgbpfmadihoahlhpipipdjk'], ['Klick Klean', 'https://chromewebstore.google.com/detail/klick-klean/gaeddipmgpkeanmjbcenmcnjckhfjbkd']];
function extensions() {
  let x = 330, b = `<text class="s" x="32" y="52" font-size="18" font-weight="650" fill="${C.ink}">Chrome extensions</text><text class="m" x="32" y="76" font-size="12" fill="${C.mute}">6 on the Chrome Web Store</text>`;
  EXT.forEach(([n], i) => { const c = HUES[i % 5], w = Math.round(tw(n, 13) + 44); b += `<g class="u" style="animation-delay:${(.1 + i * .08).toFixed(2)}s"><rect x="${x}" y="38" width="${w}" height="36" rx="18" fill="${C.panel}" stroke="${C.line}"/><circle cx="${x + 18}" cy="56" r="4" fill="${c}"/><text class="m" x="${x + 30}" y="61" font-size="13" fill="${C.ink}" ${fit(n, 13)}>${n}</text></g>`; x += w + 8; });
  return wrap(1200, 112, '', b, 'Chrome extensions: ' + EXT.map(e => e[0]).join(', '));
}
// contribution heatmap (real data from GraphQL; deterministic sample in preview)
function sampleContrib() {
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const end = new Date('2026-12-12'), weeks = [];
  for (let w = 52; w >= 0; w--) { const wk = []; for (let dd = 0; dd < 7; dd++) { const dt = new Date(end); dt.setDate(end.getDate() - w * 7 - (6 - dd)); const r = rnd(); const level = r < .3 ? 0 : r < .55 ? 1 : r < .78 ? 2 : r < .92 ? 3 : 4; wk.push({ date: dt.toISOString().slice(0, 10), count: level * 3, level }); } weeks.push(wk); }
  return { total: weeks.flat().reduce((a, x) => a + x.count, 0), weeks };
}
function activity(d) {
  const cd = d.contrib || sampleContrib(), days = cd.weeks.flat();
  let cur = 0, best = 0, run = 0; days.forEach(x => { run = x.count ? run + 1 : 0; best = Math.max(best, run); });
  for (let i = days.length - 1; i >= 0 && (days[i].count || i === days.length - 1); i--) if (days[i].count) cur++;
  const W = cd.weeks.length, cell = 16, g = 4, x0 = Math.round((1200 - W * (cell + g) + g) / 2), y0 = 72;
  let b = `<text class="m" x="${x0}" y="46" font-size="12" fill="${C.mute}">// contributions · last 12 months${d.contrib ? '' : ' · sample data'}</text><text class="m" x="${1200 - x0}" y="46" text-anchor="end" font-size="12" fill="${C.mute}"><tspan fill="${C.ink}" font-weight="600">${cd.total.toLocaleString('en-US')}</tspan> contributions · longest streak <tspan fill="${P.violet}">${best}d</tspan> · current <tspan fill="${P.lime}">${cur}d</tspan></text>`;
  let lastM = -1;
  cd.weeks.forEach((wk, w) => {
    const x = x0 + w * (cell + g), m = +wk[0].date.slice(5, 7);
    if (m !== lastM && w < W - 2) { b += `<text class="m" x="${x}" y="${y0 + 7 * (cell + g) + 14}" font-size="11" fill="${C.dim}">${'JanFebMarAprMayJunJulAugSepOctNovDec'.substr((m - 1) * 3, 3)}</text>`; lastM = m; }
    wk.forEach((x_, dd) => {
      const col = x_.level ? mix(C.panel, P.violet, [0, .3, .52, .76, 1][x_.level]) : mix(C.panel, C.line, .7);
      b += `<rect class="c" x="${x}" y="${y0 + dd * (cell + g)}" width="${cell}" height="${cell}" rx="4" fill="${col}" style="animation-delay:${(w * .018).toFixed(2)}s"/>`;
    });
  });
  const lw = W - 1, ld = cd.weeks[lw].length - 1;
  b += `<rect class="h" x="${x0 + lw * (cell + g)}" y="${y0 + ld * (cell + g)}" width="${cell}" height="${cell}" rx="4" fill="none" stroke="${P.violet}"/>`;
  return wrap(1200, y0 + 7 * (cell + g) + 34, `@keyframes ci{from{opacity:0;transform:scale(.4)}to{opacity:1;transform:none}}.c{transform-box:fill-box;transform-origin:center;animation:ci .5s cubic-bezier(.2,.7,.2,1) both}`, b, `${cd.total} contributions in the last year; longest streak ${best} days`, '', 18, P.violet);
}
function linkPill(label, acc) {
  const w = Math.round(tw(label, 14) + 70), h = 44;
  const b = `<circle class="h" cx="22" cy="22" r="4" fill="none" stroke="${acc}"/><circle cx="22" cy="22" r="4" fill="${acc}"/><text class="m" x="36" y="27" font-size="14" fill="${C.ink}" ${fit(label, 14)}>${label}</text><text class="m" x="${w - 18}" y="27" text-anchor="end" font-size="13" fill="${acc}">↗</text>`;
  return wrap(w, h, '', b, label, '', 22, acc);
}
function footer(d) {
  const b = `<text class="s" x="600" y="66" text-anchor="middle" font-size="24" font-weight="600" fill="${C.ink}">Thanks for stopping by.</text><text class="m" x="600" y="96" text-anchor="middle" font-size="13" fill="${C.mute}"><tspan fill="${P.cyan}">contact@riteshrana.engineer</tspan>  ·  <tspan fill="${P.violet}">riteshrana.engineer</tspan>  ·  <tspan fill="${P.rose}">blog.riteshrana.engineer</tspan></text><text class="m" x="600" y="124" text-anchor="middle" font-size="11" fill="${C.dim}">generated by scripts/generate-svgs.mjs · refreshed ${esc(d.updated)}</text>`;
  return wrap(1200, 150, `@keyframes fl{0%,100%{opacity:.4}50%{opacity:1}}.fl{animation:fl ${BEAT * 2}s ease-in-out infinite}`, b, 'Thanks for stopping by. contact@riteshrana.engineer');
}

export const GIF = 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExM3p1Zmdqa2M2NWc5bHMzMWZ4aW55bmJlcmgweXNlZGp5cWtpN2FobSZlcD12MV9naWZzX3NlYXJjaCZjdD1n/GgcusW5RLS9Nu/giphy.gif';
const MOTTO = [["If it doesn't exist, I'll build it.", 'cyan'], ["If it exists, I'll make it better.", 'violet'], ["If it breaks, it's probably DNS.", 'rose']];
function motto() {
  const fs = 19, x = 86; let t = .3, b = `<text class="m" x="32" y="40" font-size="12" fill="${C.mute}">// operating principles</text>`;
  MOTTO.forEach(([line, hue], i) => {
    const y = 88 + i * 42, col = P[hue], w = Math.ceil(tw(line, fs)) + 14, dur = +(line.length * .035).toFixed(2);
    const body = i === 2 ? `If it breaks, it's probably <tspan class="dns" fill="${col}" font-weight="700">DNS</tspan>.` : esc(line);
    b += `<g class="u" style="animation-delay:${t.toFixed(2)}s"><rect x="32" y="${y - 16}" width="3" height="22" rx="1.5" fill="${col}"/><text class="m" x="46" y="${y}" font-size="12" fill="${col}">0${i + 1}</text><text class="m" x="${x}" y="${y}" font-size="${fs}" fill="${C.ink}" ${fit(line, fs)}>${body}</text></g>`;
    t += .45;
  });
  b += `<rect x="${x + tw(MOTTO[2][0], fs) + 6}" y="${88 + 2 * 42 - 16}" width="10" height="20" fill="${P.rose}" style="animation:blink ${BEAT / 2}s steps(1) ${t.toFixed(2)}s infinite"/>`;
  b += `<g class="u" style="animation-delay:${(t + .4).toFixed(2)}s"><line x1="32" y1="200" x2="588" y2="200" stroke="${C.line}" stroke-dasharray="3 5"/><circle class="bl" cx="36" cy="224" r="4" fill="${P.lime}"/><text class="m" x="48" y="228" font-size="12.5" fill="${C.mute}">// p.s. #03 is a joke. Pager's on, logs are open. I've got you.</text></g>`;
  return wrap(620, 252, `@keyframes ty{from{transform:translateX(0)}to{transform:translateX(var(--w))}}@keyframes dns{0%,88%,100%{opacity:1;transform:none}90%{opacity:.3;transform:translateX(2px)}94%{opacity:1;transform:translateX(-2px)}}.dns{animation:dns ${BEAT * 2}s steps(1) ${t.toFixed(2)}s infinite}`, b, MOTTO.map(m => m[0]).join(' ') + " P.S. the DNS line is a joke. I've got you.", '', 18, P.rose);
}

// ---------- real app icons (fetched at build time, embedded as data URIs: GitHub blocks external refs inside SVG) ----------
const RAW = r => `https://raw.githubusercontent.com/${USER}/${r}/HEAD/`;
export const ICON_SOURCES = {
  margin: RAW('margin') + 'src-tauri/icons/128x128@2x.png',
  utilio: 'https://utilio.riteshrana.engineer/icon.svg',
  scrollwise: RAW('Scrollwise') + 'Resources/Scrollwise.icns',
  'party-games': 'https://games.riteshrana.engineer/assets/app/icon-192.png',
  avatar: 'https://avatars.githubusercontent.com/u/44251619?s=160',
  'tobi-tools': 'https://play-lh.googleusercontent.com/osifDpZD8UBEazcNH43Io26mF__zxBIkHZYyz8j7DtC8TxIGextlZVmKYA8AkeW0OlJfsmW7A16AXFamLmCF=s256',
  // tiler: its icon is drawn at build time (Tiler/Scripts/make-icon.swift), so the 256px render is committed at assets/icons/tiler.png
};
const b64 = u8 => { if (typeof Buffer !== 'undefined') return Buffer.from(u8).toString('base64'); let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
function icnsToPng(u8) { // pick the ~256px PNG entry out of an Apple .icns container
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), found = {};
  for (let o = 8; o + 8 <= u8.length;) { const type = String.fromCharCode(...u8.subarray(o, o + 4)), len = dv.getUint32(o + 4); if (len < 8) break; const data = u8.subarray(o + 8, o + len); if (data[0] === 0x89 && data[1] === 0x50) found[type] = data; o += len; }
  for (const t of ['ic08', 'ic13', 'ic07', 'ic14', 'ic09', 'ic10']) if (found[t]) return found[t];
  return null;
}
export async function fetchIcons(fetchFn = fetch) {
  const icons = {};
  await Promise.all(Object.entries(ICON_SOURCES).map(async ([key, url]) => {
    try {
      const r = await fetchFn(url); if (!r.ok) throw new Error(r.status);
      let u8 = new Uint8Array(await r.arrayBuffer()), mime = (r.headers.get('content-type') || '').split(';')[0];
      if (url.endsWith('.icns')) { u8 = icnsToPng(u8); mime = 'image/png'; if (!u8) throw new Error('no PNG in icns'); }
      if (!mime.startsWith('image/')) mime = url.endsWith('.svg') ? 'image/svg+xml' : 'image/png';
      icons[key] = `data:${mime};base64,${b64(u8)}`;
    } catch (e) { if (typeof console !== 'undefined') console.warn(`  ! icon ${key}: ${e.message}`); }
  }));
  return icons;
}

// GIF framed in a card (embedded so the outline travels with it on GitHub)
export async function fetchGif(fetchFn = fetch) {
  try { const r = await fetchFn(GIF.replace(/\/media\/[^/]+\/([^/]+)\/giphy\.gif$/, '/media/$1/giphy.gif')); if (!r.ok) throw new Error(r.status); const u8 = new Uint8Array(await r.arrayBuffer()); if (String.fromCharCode(...u8.subarray(0, 3)) !== 'GIF') throw new Error('not a GIF'); return { uri: 'data:image/gif;base64,' + b64(u8), w: u8[6] | u8[7] << 8, h: u8[8] | u8[9] << 8 }; } catch (e) { if (typeof console !== 'undefined') console.warn(`  ! gif: ${e.message}`); return null; }
}
const GIF_H = 252, GIF_PAD = 14;
const gifW = g => Math.round((GIF_H - 2 * GIF_PAD) * ((g?.w || 16) / (g?.h || 9))) + 2 * GIF_PAD;
function gifFrame(g) {
  const W = gifW(g), iw = W - 2 * GIF_PAD, ih = GIF_H - 2 * GIF_PAD;
  const inner = g ? `<image href="${g.uri}" x="${GIF_PAD}" y="${GIF_PAD}" width="${iw}" height="${ih}" clip-path="url(#gc)" preserveAspectRatio="xMidYMid slice"/>` : `<rect x="${GIF_PAD}" y="${GIF_PAD}" width="${iw}" height="${ih}" rx="10" fill="${C.panel}"/><text class="m" x="${W / 2}" y="${GIF_H / 2 + 4}" text-anchor="middle" font-size="12" fill="${C.dim}">gif</text>`;
  const b = `${inner}<rect x="${GIF_PAD + .5}" y="${GIF_PAD + .5}" width="${iw - 1}" height="${ih - 1}" rx="9.5" fill="none" stroke="${mix(C.line, P.rose, .3)}"/><rect x="${GIF_PAD}" y="${GIF_PAD}" width="${iw}" height="${ih}" rx="10" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="2" transform="translate(0 0)"/>`;
  return wrap(W, GIF_H, '', b, 'Animated GIF', `<clipPath id="gc"><rect x="${GIF_PAD}" y="${GIF_PAD}" width="${iw}" height="${ih}" rx="10"/></clipPath>`, 18, P.rose);
}

// ---------- build ----------
export function buildAll(data = DEFAULT_DATA) {
  const d = { ...DEFAULT_DATA, ...data, stars: { ...DEFAULT_DATA.stars, ...(data.stars || {}) }, icons: data.icons || {} };
  const out = {};
  for (const theme of ['dark', 'light']) {
    setTheme(theme);
    const f = {
      hero: hero(d), 'hero-mobile': heroMobile(d), whoami: whoami(d), stack: stack(d),
      'project-jobs': jobs(d), 'project-cs': cs(), 'project-sd': sd(), 'project-net': net(),
      'section-work': section('01', 'Featured work', 'products · open courses', P.cyan),
      'section-apps': section('02', 'Apps & tools', 'macOS · web · android · chrome', P.violet),
      'section-activity': section('03', 'Activity', 'contributions · last 12 months', P.lime),
      'link-site': linkPill('riteshrana.engineer', P.cyan), 'link-blog': linkPill('blog', P.violet),
      'link-linkedin': linkPill('linkedin', P.rose), 'link-email': linkPill('contact@riteshrana.engineer', P.lime),
      extensions: extensions(), activity: activity(d), footer: footer(d), motto: motto(), 'gif-frame': gifFrame(d.gif),
    };
    APPS.forEach((a, i) => f['app-' + a[0]] = appTile(a, i, d));
    for (const [k, s] of Object.entries(f)) out[`${k}-${theme}.svg`] = minify(k.startsWith('hero') ? s : settle(s));
  }
  return out;
}

// ---------- recent public activity (README list; formerly a separate Action) ----------
const ACTIVITY_MAX = 5;
const SECTION_RE = /<!--START_SECTION:activity-->[\s\S]*?<!--END_SECTION:activity-->/;
const mdText = s => String(s).replace(/([\\[\]])/g, '\\$1');
const repoLink = r => `[${mdText(r)}](https://github.com/${r})`;
const cap = s => s.slice(0, 1).toUpperCase() + s.slice(1);
const ACTIVITY = {
  IssueCommentEvent: e => `🗣 Commented on [#${e.payload.issue.number}](${e.payload.comment.html_url}) in ${repoLink(e.repo.name)}`,
  IssuesEvent: e => { const a = e.payload.action; return `${{ opened: '❗', reopened: '🔓', closed: '🔒' }[a] || 'ℹ️'} ${cap(a)} issue [#${e.payload.issue.number}](${e.payload.issue.html_url}) in ${repoLink(e.repo.name)}`; },
  PullRequestEvent: e => {
    const pr = e.payload.pull_request, n = pr.number ?? e.payload.number;
    const a = e.payload.action === 'closed' && pr.merged ? 'merged' : e.payload.action;
    return `${{ opened: '💪', closed: '❌', merged: '🎉' }[a] || 'ℹ️'} ${cap(a)} PR [#${n}](https://github.com/${e.repo.name}/pull/${n}) in ${repoLink(e.repo.name)}`;
  },
  ReleaseEvent: e => { const r = e.payload.release; return `🚀 ${cap(e.payload.action)} release [${mdText(r.name || r.tag_name)}](${r.html_url}) in ${repoLink(e.repo.name)}`; },
};
export function formatActivity(events) {
  const lines = [];
  for (const e of events) {
    if (lines.length >= ACTIVITY_MAX || !ACTIVITY[e.type]) continue;
    try { lines.push(ACTIVITY[e.type](e)); } catch (err) { if (typeof console !== 'undefined') console.warn(`  ! activity ${e.type} ${e.id}: ${err.message}`); }
  }
  return lines;
}
// New lines replace the section; with none (fetch failed or nothing recent) the previous section is kept.
const activitySection = (lines, existing) => lines?.length
  ? `<!--START_SECTION:activity-->\n${lines.map((l, i) => `${i + 1}. ${l}`).join('\n')}\n<!--END_SECTION:activity-->`
  : existing.match(SECTION_RE)?.[0] || '<!--START_SECTION:activity-->\n<!--END_SECTION:activity-->';

const pic = (n, alt, attrs = 'width="100%"') => `<picture><source media="(prefers-color-scheme: dark)" srcset="./assets/${n}-dark.svg"><img src="./assets/${n}-light.svg" ${attrs} alt="${esc(alt)}"></picture>`;
export function buildReadme(data = DEFAULT_DATA, existing = '') {
  const d = { ...DEFAULT_DATA, ...data };
  const keep = activitySection(d.activity, existing);
  return `<!-- Generated by scripts/generate-svgs.mjs: edit the script, not this file. Animated SVGs honor prefers-reduced-motion and the visitor's light/dark theme. -->
<div align="center">

<a href="https://riteshrana.engineer"><picture>
  <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="./assets/hero-mobile-dark.svg">
  <source media="(max-width: 600px)" srcset="./assets/hero-mobile-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="./assets/hero-dark.svg">
  <img src="./assets/hero-light.svg" width="100%" alt="${HERO_ALT}">
</picture></a>

<a href="https://riteshrana.engineer">${pic('link-site', 'riteshrana.engineer', 'height="44"')}</a>
<a href="https://blog.riteshrana.engineer">${pic('link-blog', 'Blog', 'height="44"')}</a>
<a href="https://www.linkedin.com/in/riteshengineer">${pic('link-linkedin', 'LinkedIn', 'height="44"')}</a>
<a href="mailto:contact@riteshrana.engineer">${pic('link-email', 'Email contact@riteshrana.engineer', 'height="44"')}</a>

</div>

<br>

${pic('whoami', 'About: ' + ABOUT.map(([k, v]) => `${k}: ${v}`).join('; '))}

<p align="center">
  ${(() => { const gw = gifW(d.gif), tot = gw + 620; return pic('gif-frame', 'Animated GIF', `width="${(98 * gw / tot).toFixed(1)}%"`) + '\n  ' + pic('motto', MOTTO.map(m => m[0]).join(' '), `width="${(98 * 620 / tot).toFixed(1)}%"`); })()}
</p>

${pic('stack', 'Engineering stack: ' + STACK.map(([, n, , , c]) => `${n}: ${c.join(', ')}`).join('. '))}

<details>
<summary><sub>Text version</sub></summary>

${ABOUT.map(([k, v]) => `- **${k}**: ${v}`).join('\n')}

${STACK.map(([, n, , , c]) => `**${n}:** ${c.join(' · ')}`).join('  \n')}

</details>

${pic('section-work', '01: Featured work')}

<p align="center">
  <a href="https://jobs.riteshrana.engineer/">${pic('project-jobs', 'New Grad Jobs: automated entry-level job board, refreshed every 30 minutes', 'width="49%"')}</a>
  <a href="https://course-computer-science.riteshrana.engineer/">${pic('project-cs', 'Course: Computer Science: 421 free lessons across 20 phases', 'width="49%"')}</a>
  <a href="https://course-system-design.riteshrana.engineer">${pic('project-sd', 'Course: System Design: 263 free lessons across 22 phases', 'width="49%"')}</a>
  <a href="https://course-computer-networks.riteshrana.engineer/">${pic('project-net', 'Course: Computer Networks: 307 free lessons across 20 phases', 'width="49%"')}</a>
</p>

${pic('section-apps', '02: Apps & tools')}

<p align="center">
${APPS.map(a => `  <a href="${a[7]}">${pic('app-' + a[0], `${a[1]} (${a[2]}): ${a[3]} ${a[4]}`, 'width="32.5%"')}</a>`).join('\n')}
</p>

${pic('extensions', 'Chrome extensions: ' + EXT.map(e => e[0]).join(', '))}
<p align="center"><sub>${EXT.map(([n, u]) => `<a href="${u}">${n}</a>`).join(' · ')}</sub></p>

${pic('section-activity', '03: Activity')}

${pic('activity', 'Contribution heatmap for the last 12 months')}

<details>
<summary><sub>Recent public activity</sub></summary>

${keep}

</details>

<br>

${pic('footer', 'Thanks for stopping by. contact@riteshrana.engineer')}
`;
}

// ---------- node entry ----------
async function loadData(root, fs, path) {
  const d = structuredClone(DEFAULT_DATA); d.updated = new Date().toISOString().slice(0, 10);
  const H = { 'User-Agent': 'profile-readme', Accept: 'application/vnd.github+json' };
  if (process.env.GITHUB_TOKEN) H.Authorization = 'Bearer ' + process.env.GITHUB_TOKEN;
  const get = async u => { const r = await fetch(u, { headers: H }); if (!r.ok) throw new Error(`${u} → ${r.status}`); return r.json(); };
  const warn = e => console.warn('  ! ' + e.message);
  try { const u = await get(`https://api.github.com/users/${USER}`); d.followers = u.followers; d.repos = u.public_repos; } catch (e) { warn(e); }
  try {
    let all = []; for (let p = 1; p <= 5; p++) { const r = await get(`https://api.github.com/users/${USER}/repos?per_page=100&page=${p}`); all = all.concat(r); if (r.length < 100) break; }
    d.totalStars = all.filter(r => !r.fork).reduce((s, r) => s + r.stargazers_count, 0);
    for (const r of all) d.stars[r.name.toLowerCase()] = { stars: r.stargazers_count, forks: r.forks_count };
  } catch (e) { warn(e); }
  if (process.env.GITHUB_TOKEN) try {
    const q = `query{user(login:"${USER}"){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount contributionLevel}}}}}}`;
    const r = await fetch('https://api.github.com/graphql', { method: 'POST', headers: { ...H, 'Content-Type': 'application/json' }, body: JSON.stringify({ query: q }) }).then(r => r.json());
    const cal = r.data.user.contributionsCollection.contributionCalendar, L = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
    d.contrib = { total: cal.totalContributions, weeks: cal.weeks.map(w => w.contributionDays.map(x => ({ date: x.date, count: x.contributionCount, level: L[x.contributionLevel] }))) };
    d.sample = false;
  } catch (e) { warn(e); }
  d.icons = await fetchIcons();
  d.gif = await fetchGif();
  d.stackIcons = await fetchStackIcons();
  try { d.activity = formatActivity(await get(`https://api.github.com/users/${USER}/events/public?per_page=100`)); } catch (e) { warn(e); }
  for (const [key] of APPS) for (const ext of ['png', 'svg', 'jpg']) {
    const p = path.join(root, 'assets/icons', `${key}.${ext}`);
    if (fs.existsSync(p)) { d.icons[key] = `data:image/${ext === 'svg' ? 'svg+xml' : ext === 'jpg' ? 'jpeg' : 'png'};base64,${fs.readFileSync(p).toString('base64')}`; break; }
  }
  return d;
}

if (typeof process !== 'undefined' && process.argv?.[1]?.endsWith('generate-svgs.mjs')) {
  const fs = await import('node:fs'), path = await import('node:path'), url = await import('node:url');
  const root = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..');
  const out = path.join(root, 'assets'); fs.mkdirSync(out, { recursive: true });
  console.log('fetching live data…'); const data = await loadData(root, fs, path);
  let total = 0;
  for (const [f, s] of Object.entries(buildAll(data))) {
    fs.writeFileSync(path.join(out, f), s); total += s.length;
    if (s.length > 60_000 && !f.startsWith('gif-frame')) console.warn(`  ! ${f} is ${(s.length / 1024).toFixed(1)} KB (budget 60 KB)`);
  }
  const readme = path.join(root, 'README.md');
  fs.writeFileSync(readme, buildReadme(data, fs.existsSync(readme) ? fs.readFileSync(readme, 'utf8') : ''));
  console.log(`wrote ${Object.keys(buildAll(data)).length} SVGs (${(total / 1024).toFixed(0)} KB) + README.md${data.sample ? ': contribution graph uses sample data (set GITHUB_TOKEN)' : ''}`);
}
