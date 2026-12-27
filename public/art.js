// Matchbox labels, drawn in code. One thug, many disguises.
const K = '#1c1410', S = '#f0a45c', P = '#f7e7c1', R = '#dc3522', Y = '#ffc21a', G = '#0c7a57', B = '#1f86c9', M = '#d92b6b', V = '#5a3a96', W = '#fffaf0';
const st = `stroke="${K}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const p = (d, f = 'none', x = st) => `<path d="${d}" fill="${f}" ${x}/>`;
const c = (x, y, r, f, e = st) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;

export function rays(cx, cy, r, n, fill) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, b = a + Math.PI / n;
    d += `M${cx} ${cy}L${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}L${(cx + r * Math.cos(b)).toFixed(1)} ${(cy + r * Math.sin(b)).toFixed(1)}Z`;
  }
  return `<path d="${d}" fill="${fill}"/>`;
}

const body = (f) => p('M44 356C46 304 88 280 126 270L174 270C212 280 254 304 256 356Z', f) + p('M128 236L128 276Q150 296 172 276L172 236Z', S);
const head = p('M94 172C90 118 120 98 150 98C180 98 210 118 206 172C206 220 182 250 150 250C118 250 94 220 94 172Z', S);
const ears = p('M96 166C78 158 76 194 98 198Z', S) + p('M204 166C222 158 224 194 202 198Z', S);

const thugFace = `
  ${p('M106 172Q123 158 140 172Q123 184 106 172Z', W)}${p('M160 172Q177 158 194 172Q177 184 160 172Z', W)}
  ${c(131, 171, 5.5, K, '')}${c(185, 171, 5.5, K, '')}
  <path d="M102 146Q124 138 143 160L139 166Q122 150 102 156Z" fill="${K}"/><path d="M198 146Q176 138 157 160L161 166Q178 150 198 156Z" fill="${K}"/>
  ${p('M151 172Q139 196 145 202Q152 206 160 200')}
  ${p('M130 228Q150 240 174 224')}<rect x="146" y="231" width="8" height="8" fill="${Y}" stroke="${K}" stroke-width="2"/>
  <path d="M150 206C134 198 112 206 104 218C98 226 87 221 90 208C76 226 92 244 112 236C130 232 144 222 150 215C156 222 170 232 188 236C208 244 224 226 210 208C213 221 202 226 196 218C188 206 166 198 150 206Z" fill="${K}"/>`;
const hair = `<path d="M92 164C84 110 116 86 152 86C190 86 216 112 208 164C202 142 196 130 182 126C160 134 128 132 112 126C102 134 96 146 92 164Z" fill="${K}"/>`;

const smileFace = (lash = false) => `
  ${c(124, 172, 6.5, K, '')}${c(176, 172, 6.5, K, '')}${c(126, 170, 2, W, '')}${c(178, 170, 2, W, '')}
  ${p('M110 154Q124 144 138 152')}${p('M162 152Q176 144 190 154')}
  ${lash ? p('M112 166L104 161M188 166L196 161') : ''}
  ${p('M150 176Q143 194 153 196')}
  <circle cx="110" cy="198" r="10" fill="${R}" opacity=".45"/><circle cx="190" cy="198" r="10" fill="${R}" opacity=".45"/>
  ${p('M126 210Q150 238 174 210Q150 220 126 210Z', W)}`;
const girl = `<path d="M88 190C70 96 118 80 150 80C182 80 230 96 212 190L222 262Q206 274 196 262L196 180L104 180L104 262Q94 274 78 262Z" fill="${K}"/>
  ${head}${smileFace(true)}<path d="M94 168C92 116 126 94 150 94C176 94 208 116 206 168C196 144 176 128 150 124C126 128 104 144 94 168Z" fill="${K}"/>${c(150, 142, 4.5, R, '')}`;

const qr = (x, y, s) => { let d = ''; const g = ['1110111', '1010101', '1110111', '0001000', '1110101', '1010011', '1110110']; g.forEach((r, j) => [...r].forEach((b, i) => { if (b === '1') d += `M${x + i * s} ${y + j * s}h${s}v${s}h-${s}Z`; })); return `<path d="${d}" fill="${K}"/>`; };

const figures = {
  thug: () => body(W) + [292, 312, 332].map((y) => `<path d="M${62 - (y - 292) * .35} ${y + 14}Q150 ${y - 8} ${238 + (y - 292) * .35} ${y + 14}L${240 + (y - 292) * .35} ${y + 24}Q150 ${y + 2} ${60 - (y - 292) * .35} ${y + 24}Z" fill="${K}"/>`).join('') + p('M128 252L128 276Q150 296 172 276L172 252Z', S) + ears + head + hair
    + `<path d="M92 158Q150 146 208 158L206 190Q176 196 160 184Q150 178 140 184Q124 196 94 190Z" fill="${K}"/>` + thugFace.replace(/<path d="M102 146[\s\S]*?157 156Z" fill="[^"]+"\/>/, ''),
  inspector: () => body('#c79a4b') + p('M128 272L150 306L172 272L190 284L160 326L150 306L140 326L110 284Z', '#e0b768') + p('M58 306L96 290L102 302L62 320Z', R) + p('M242 306L204 290L198 302L238 320Z', R) + c(198, 332, 9, Y) + ears + head + thugFace
    + p('M84 126C80 84 116 66 150 66C184 66 220 84 216 126Q150 106 84 126Z', '#c79a4b') + p('M86 124Q150 104 214 124L212 142Q150 122 88 142Z', R) + p('M96 142Q150 122 204 142Q196 158 150 146Q104 158 96 142Z', K)
    + p('M150 80L156 92L169 93L159 102L163 115L150 108L137 115L141 102L131 93L144 92Z', Y),
  bijli: () => body('#ff7a1a') + p('M92 284L110 356M208 284L190 356', 'none', `stroke="${W}" stroke-width="12"`) + ears + head + thugFace
    + p('M86 138C84 84 118 66 150 66C182 66 216 84 214 138Z', Y) + p('M74 138Q150 116 226 138Q226 150 214 150Q150 132 86 150Q74 150 74 138Z', Y) + p('M156 74L136 106L150 106L142 128L166 98L151 98Z', R)
    + p('M214 350L214 318Q200 304 206 288L216 300L226 300L236 288Q242 304 228 318L228 350Z', B),
  sofa: () => body(G) + p('M112 278L150 330L188 278', 'none') + ears + head + hair + thugFace + p('M100 160L144 160Q144 186 122 186Q100 186 100 160ZM156 160L200 160Q200 186 178 186Q156 186 156 160ZM144 164L156 164', K) + p('M108 166L120 178M164 166L176 178', 'none', `stroke="${W}" stroke-width="3" stroke-linecap="round"`)
    + `<g transform="rotate(8 226 300)">${p('M186 250H262V336H186Z', W)}${qr(196, 262, 8)}</g>`,
  clone: () => body(V) + ears + head + hair + thugFace + `<g transform="translate(118 112) rotate(8 150 180) scale(.68)">${p('M150 250L150 340', 'none', `stroke="${K}" stroke-width="16" stroke-linecap="round"`)}${p('M150 250L150 338', 'none', `stroke="${Y}" stroke-width="8" stroke-linecap="round"`)}<g>${girl}</g></g>`,
  otp: () => body('#33415c') + p('M128 272L150 300L172 272L186 282L160 316L150 300L140 316L114 282Z', W) + p('M143 302L157 302L164 352L136 352Z', R) + ears + head + thugFace
    + `<path d="M92 164C84 108 114 84 150 84C188 84 216 110 208 164C204 146 200 136 194 128C160 134 128 128 116 108C112 128 98 138 92 164Z" fill="${K}"/>` + c(123, 171, 23, 'none') + c(177, 171, 23, 'none') + p('M146 169Q150 165 154 169')
    + `<g transform="rotate(-7 82 318)">${p('M56 292H106V346H56Z', W)}${c(73, 312, 8, B, '')}<path d="M62 332H100M88 308H100M88 318H100" stroke="${K}" stroke-width="4"/></g>`,
  lottery: () => body(M) + p('M126 270L150 318L174 270', W) + p('M150 288L124 276V304ZM150 288L176 276V304Z', Y) + c(150, 289, 6, Y) + [[76, 314], [100, 336], [214, 300], [196, 326], [92, 296]].map(([x, y]) => `<path d="M${x} ${y - 7}l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="${Y}"/>`).join('') + ears + head + hair + thugFace
    + p('M108 112L114 72H186L192 112Z', R) + p('M110 96H190L192 112H108Z', Y) + p('M80 114Q150 100 220 114Q222 125 212 125Q150 112 88 125Q78 125 80 114Z', R)
    + `<g transform="rotate(-6 206 330)">${p('M150 308H266V350H150Z', W)}<text x="208" y="337" text-anchor="middle" font-family="Yatra One" font-size="21" fill="${K}">₹25 lakh</text></g>`,
  lab: () => body(W) + p('M126 270L150 316L174 270', '#8fd0b4') + p('M118 276Q104 320 130 330M182 276Q196 306 188 322', 'none', `stroke="${K}" stroke-width="6" stroke-linecap="round"`) + c(188, 328, 8, B) + c(150, 92, 20, K) + ears + head + smileFace(true)
    + `<path d="M92 168C86 116 120 92 150 92C180 92 214 116 208 168C200 142 178 126 150 126C122 126 100 142 92 168Z" fill="${K}"/>` + `<g transform="rotate(-8 92 322)">${p('M58 298H122V350H58Z', '#ffd65a')}${p('M58 298L90 326L122 298')}</g>`,
  courier: () => body(B) + p('M150 276L150 356', 'none') + ears + head + smileFace() + p('M90 138C88 92 118 76 150 76C182 76 212 92 210 138Q150 118 90 138Z', B) + p('M96 138Q150 116 212 138Q236 144 238 156Q190 142 96 146Z', R)
    + p('M70 292H164V356H70Z', '#d69a55') + p('M108 292H126V320H108Z', Y),
  beti: () => p('M44 356C46 304 88 280 126 270L174 270C212 280 254 304 256 356Z', M) + p('M128 236L128 276Q150 296 172 276L172 236Z', S) + girl + p('M100 280Q92 316 84 356M200 280Q214 318 214 356', 'none', `stroke="${Y}" stroke-width="10"`)
    + p('M228 262Q214 236 226 226Q234 222 238 234L240 214Q246 206 252 214L252 206Q260 200 264 210L264 214Q272 210 274 220L270 256Q262 282 244 282Z', S),
};

const look = {
  main: [R, '#f0532f', Y], inspector: [Y, '#ffd65a', R], courier: ['#8fd0b4', '#b2e2cc', B], bijli: [B, '#48a5e0', Y], sofa: [M, '#ea5288', Y], clone: ['#ff8a1f', '#ffa64d', V], beti: [Y, '#ffd65a', M], otp: [G, '#13916a', Y], lottery: [V, '#6f4cb0', Y], lab: [R, '#f0532f', '#8fd0b4'],
};

export function silhouette() {
  return `<svg viewBox="30 60 240 296" aria-hidden="true"><g fill="${K}"><path d="M44 356C46 304 88 280 126 270V230H174V270C212 280 254 304 256 356Z"/><path d="M150 88C188 88 212 112 209 160C222 160 220 196 205 198C198 232 176 252 150 252C124 252 102 232 95 198C80 196 78 160 91 160C88 112 112 88 150 88Z"/></g></svg>`;
}
export const figure = (id) => `<svg viewBox="30 60 240 296" aria-hidden="true">${figures[id]()}</svg>`;

export function label(id, hi, en, opt = {}) {
  const [bg, ray, band] = look[id];
  const dark = band === Y || band === '#8fd0b4' ? K : W;
  const fs = opt.big ? 56 : Math.min(44, 330 / Math.max(6, [...hi].length) + 8);
  const corner = (x, y) => `<g transform="translate(${x} ${y})"><path d="M0-9L3-3L9 0L3 3L0 9L-3 3L-9 0L-3-3Z" fill="${band}" stroke="${K}" stroke-width="2"/></g>`;
  return `<svg class="label" viewBox="0 0 300 420" role="img" aria-label="${en}">
    <defs><clipPath id="k-${id}"><rect x="14" y="14" width="272" height="392" rx="4"/></clipPath></defs>
    <rect width="300" height="420" rx="8" fill="${P}"/>
    <g clip-path="url(#k-${id})"><rect x="14" y="14" width="272" height="392" fill="${bg}"/>${rays(150, 200, 330, 22, ray)}
      <circle cx="150" cy="212" r="126" fill="${band}" stroke="${K}" stroke-width="4"/>
      <circle cx="150" cy="212" r="114" fill="none" stroke="${K}" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round"/>
      <g transform="translate(0 4)">${figures[id === 'main' ? 'thug' : id]()}</g>
      <rect x="14" y="356" width="272" height="50" fill="${band}"/><path d="M14 356H286" stroke="${K}" stroke-width="4"/>
      <path d="M14 14H286V${opt.big ? 88 : 78}Q150 ${opt.big ? 64 : 58} 14 ${opt.big ? 88 : 78}Z" fill="${K}"/>
    </g>
    <rect x="14" y="14" width="272" height="392" rx="4" fill="none" stroke="${K}" stroke-width="4"/>
    ${corner(34, 108)}${corner(266, 108)}
    <text x="150" y="${opt.big ? 68 : 58}" text-anchor="middle" font-family="Yatra One" font-size="${fs}" fill="${Y}">${hi}</text>
    <text x="150" y="389" text-anchor="middle" font-family="Yatra One" font-size="${en.length > 15 ? 20 : 25}" fill="${dark}" letter-spacing="1">${en.toUpperCase()}</text>
  </svg>`;
}
