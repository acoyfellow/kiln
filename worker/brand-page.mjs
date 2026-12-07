import benchReceipt from "../receipts/kiln_bench.json" with { type: "json" };
import liveReceipt from "../receipts/live_evolve_campaign.json" with { type: "json" };

export function renderBrandPage() {
  const swatches = [
    { name: "Bisque Chalk", token: "--k-chalk", hex: "#EFE9DD", share: 46, role: "Primary matte ground. Raw unfired ceramic body.", darkInk: true },
    { name: "Tin White", token: "--k-tin", hex: "#FBF9F3", share: 14, role: "Glaze white surfaces, code fields, text on cobalt.", darkInk: true },
    { name: "Cobalt Ink", token: "--k-cobalt", hex: "#16296B", share: 18, role: "Ink of record. Headlines, mark, rules, full-bleed bands.", darkInk: false },
    { name: "Reduction Indigo", token: "--k-indigo", hex: "#0D1536", share: 6, role: "Dark-mode ground and body text on chalk.", darkInk: false },
    { name: "Cerulean Band", token: "--k-cerulean", hex: "#2F86B5", share: 8, role: "Secondary glaze stratum, links, active states.", darkInk: false },
    { name: "Turquoise Pool", token: "--k-turquoise", hex: "#5BC0C4", share: 4, role: "Thin glaze highlight on cobalt bands and focus rings.", darkInk: true },
    { name: "Burnt Sienna", token: "--k-sienna", hex: "#B4472A", share: 3, role: "Punctuation only. Gate verdicts and the mark dot.", darkInk: false },
    { name: "Witness Ochre", token: "--k-ochre", hex: "#E0A12E", share: 1, role: "Single dot per composition where a spec passed.", darkInk: true },
  ];

  const assets = [
    { file: "/brand/kiln-mark.svg", kind: "SVG", use: "4-primitive lowercase k section-cut mark" },
    { file: "/brand/kiln-mark-dark.svg", kind: "SVG", use: "Color mark for cobalt and reduction indigo bands" },
    { file: "/brand/kiln-mark-mono-light.svg", kind: "SVG", use: "1-ink reduction indigo mark on chalk" },
    { file: "/brand/kiln-mark-mono-dark.svg", kind: "SVG", use: "1-ink tin white mark on cobalt" },
    { file: "/brand/kiln-lockup-light.svg", kind: "SVG", use: "Horizontal lowercase lockup on chalk" },
    { file: "/brand/kiln-lockup-dark.svg", kind: "SVG", use: "Horizontal lowercase lockup on cobalt" },
    { file: "/brand/kiln-construction.svg", kind: "SVG", use: "64x64 geometric construction and clear space" },
    { file: "/brand/kiln-favicon.svg", kind: "SVG", use: "3-primitive cobalt tile favicon (16px legible)" },
    { file: "/brand/plate-hero.webp", kind: "WebP", use: "Section I: Five ridged stoneware strata on travertine" },
    { file: "/brand/plate-material.webp", kind: "WebP", use: "Section II: Sixteen graded ceramic glaze test tiles" },
    { file: "/brand/plate-glaze.webp", kind: "WebP", use: "Section III: Macro boundary where cobalt glaze stops" },
    { file: "/brand/patterns/strata.svg", kind: "SVG", use: "Glaze section strata pattern" },
    { file: "/brand/patterns/slip-dots.svg", kind: "SVG", use: "Slip dots with one witness ochre dot" },
    { file: "/brand/patterns/witness-cones.svg", kind: "SVG", use: "Witness cone spec gate repeat" },
    { file: "/brand/patterns/quarter-tessellation.svg", kind: "SVG", use: "Tin and cerulean quarter-disc tessellation" },
  ];

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>kiln · brand monograph</title>
  <meta name="description" content="kiln brand monograph: bisque chalk, cobalt ink, four-primitive section-cut mark, Familjen Grotesk, Hanken Grotesk, and Martian Mono." />
  <link rel="icon" href="/brand/kiln-favicon.svg" type="image/svg+xml" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Familjen+Grotesk:wght@500;600;700&family=Hanken+Grotesk:wght@400;500;600&family=Martian+Mono:wght@300;400;600&display=swap" rel="stylesheet" />
  <style>
    :root {
      --k-chalk: #EFE9DD;
      --k-tin: #FBF9F3;
      --k-cobalt: #16296B;
      --k-indigo: #0D1536;
      --k-cerulean: #2F86B5;
      --k-turquoise: #5BC0C4;
      --k-sienna: #B4472A;
      --k-ochre: #E0A12E;
      --k-line: rgba(22, 41, 107, 0.22);
      --k-line-dark: rgba(251, 249, 243, 0.2);
      --display: 'Familjen Grotesk', 'Helvetica Neue', Arial, sans-serif;
      --body: 'Hanken Grotesk', 'Helvetica Neue', Arial, sans-serif;
      --mono: 'Martian Mono', ui-monospace, 'SFMono-Regular', Menlo, monospace;
    }
    * { box-sizing: border-box; }
    body { margin: 0; background: var(--k-chalk); color: var(--k-indigo); font-family: var(--body); font-size: 15px; line-height: 1.6; }
    a { color: var(--k-cobalt); text-decoration: none; }
    a:hover { color: var(--k-cerulean); text-decoration: underline; }
    .mono { font-family: var(--mono); }
    .topbar { border-bottom: 1px solid var(--k-line); background: var(--k-chalk); position: sticky; top: 0; z-index: 20; }
    .topbar-in { max-width: 1120px; margin: 0 auto; padding: 14px 28px; display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; }
    .wordmark { display: inline-flex; align-items: center; gap: 10px; font-family: var(--display); font-weight: 600; font-size: 22px; letter-spacing: -0.035em; color: var(--k-cobalt); min-height: 30px; }
    .wordmark:hover { text-decoration: none; color: var(--k-indigo); }
    .nav { display: flex; gap: 16px; flex-wrap: wrap; font-family: var(--mono); font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; }
    .nav a { display: inline-flex; align-items: center; min-height: 28px; padding: 2px 4px; }
    .band { padding: 64px 28px; border-bottom: 1px solid var(--k-line); }
    .band-tin { background: var(--k-tin); }
    .band-cobalt { background: var(--k-cobalt); color: var(--k-tin); border-bottom-color: var(--k-indigo); }
    .band-cobalt a, .band-indigo a { color: var(--k-turquoise); display: inline-flex; align-items: center; min-height: 28px; padding: 2px 4px; }
    .band-indigo { background: var(--k-indigo); color: var(--k-tin); border-bottom-color: rgba(251,249,243,0.12); }
    .in { max-width: 1120px; margin: 0 auto; }
    .g12 { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 24px; }
    .c7 { grid-column: span 7; }
    .c5 { grid-column: span 5; }
    .c6 { grid-column: span 6; }
    .c4 { grid-column: span 4; }
    .c3 { grid-column: span 3; }
    .c12 { grid-column: span 12; }
    @media (max-width: 820px) {
      .c7, .c5, .c6, .c4, .c3 { grid-column: span 12; }
      .band { padding: 44px 18px; }
      .topbar-in { padding: 12px 18px; }
    }
    .plate-num { font-family: var(--mono); font-size: 11px; font-weight: 400; text-transform: uppercase; letter-spacing: 0.08em; color: var(--k-cobalt); margin-bottom: 16px; display: flex; align-items: center; gap: 10px; }
    .band-cobalt .plate-num, .band-indigo .plate-num { color: var(--k-turquoise); }
    .heat-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--k-sienna); display: inline-block; flex: none; }
    .heat-ochre { background: var(--k-ochre); }
    h1 { font-family: var(--display); font-weight: 600; font-size: clamp(44px, 6.2vw, 76px); line-height: 0.98; letter-spacing: -0.035em; color: var(--k-cobalt); margin: 0 0 24px; }
    h2 { font-family: var(--display); font-weight: 600; font-size: clamp(28px, 3.4vw, 40px); line-height: 1.04; letter-spacing: -0.03em; color: var(--k-cobalt); margin: 0 0 18px; }
    .band-cobalt h2, .band-indigo h2 { color: var(--k-tin); }
    .measure { max-width: 48ch; color: var(--k-indigo); margin: 0; }
    .band-cobalt .measure, .band-indigo .measure { color: rgba(251, 249, 243, 0.84); }
    .toc { display: flex; flex-wrap: wrap; gap: 0; border-top: 1px solid var(--k-line); border-left: 1px solid var(--k-line); margin-top: 32px; }
    .toc a { font-family: var(--mono); font-size: 11px; text-transform: uppercase; padding: 9px 14px; min-height: 36px; display: inline-flex; align-items: center; border-right: 1px solid var(--k-line); border-bottom: 1px solid var(--k-line); background: var(--k-tin); color: var(--k-cobalt); }
    .toc a:hover { background: var(--k-cobalt); color: var(--k-tin); text-decoration: none; }
    .plate-img { display: block; width: 100%; height: auto; border: 1px solid var(--k-line); background: var(--k-chalk); }
    .plate-cap { font-family: var(--mono); font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; color: var(--k-cobalt); padding: 10px 0 0; display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
    .band-cobalt .plate-cap { color: rgba(251, 249, 243, 0.78); }
    .cell { border: 1px solid var(--k-line); background: var(--k-tin); padding: 24px; }
    .cell-cobalt { border: 1px solid var(--k-line-dark); background: var(--k-cobalt); color: var(--k-tin); padding: 24px; }
    .cell-indigo { border: 1px solid var(--k-line-dark); background: var(--k-indigo); color: var(--k-tin); padding: 24px; }
    .stage { height: 156px; display: grid; place-items: center; }
    .strip { display: flex; height: 64px; border: 1px solid var(--k-cobalt); margin-bottom: 24px; }
    .swatch { border: 1px solid var(--k-line); background: var(--k-tin); cursor: pointer; }
    .swatch-top { height: 72px; padding: 8px 10px; display: flex; justify-content: space-between; align-items: flex-end; font-family: var(--mono); font-size: 10px; border-bottom: 1px solid var(--k-line); }
    .swatch-body { padding: 12px; }
    .pattern-tile { height: 180px; border: 1px solid var(--k-line); background-repeat: repeat; background-size: 120px 120px; }
    .btn { font-family: var(--mono); font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; padding: 11px 18px; border: 1px solid var(--k-cobalt); background: var(--k-cobalt); color: var(--k-tin); cursor: pointer; border-radius: 0; }
    .btn:hover { background: var(--k-indigo); }
    .btn-ghost { background: transparent; color: var(--k-cobalt); }
    .btn-ghost:hover { background: var(--k-cobalt); color: var(--k-tin); }
    .btn-dark { border-color: var(--k-tin); background: var(--k-tin); color: var(--k-cobalt); }
    .btn-dark:hover { background: var(--k-turquoise); border-color: var(--k-turquoise); color: var(--k-indigo); }
    .verdict { font-family: var(--mono); font-size: 11px; text-transform: uppercase; padding: 5px 10px; border: 1px solid var(--k-line); display: inline-flex; align-items: center; gap: 7px; }
    .table-wrap { width: 100%; overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; background: var(--k-tin); border: 1px solid var(--k-line); font-size: 13px; }
    th, td { text-align: left; padding: 11px 14px; border-bottom: 1px solid var(--k-line); }
    th { font-family: var(--mono); font-size: 10px; text-transform: uppercase; letter-spacing: 0.06em; color: var(--k-cobalt); background: var(--k-chalk); }
    td a { display: inline-flex; align-items: center; min-height: 28px; }
    .strata-bar { height: 10px; display: flex; }
  </style>
</head>
<body>
  <div class="strata-bar">
    <div style="flex:56;background:#16296B"></div>
    <div style="flex:24;background:#2F86B5"></div>
    <div style="flex:14;background:#5BC0C4"></div>
    <div style="flex:4;background:#B4472A"></div>
    <div style="flex:2;background:#E0A12E"></div>
  </div>
  <header class="topbar">
    <div class="topbar-in">
      <a class="wordmark" href="/">
        <img src="/brand/kiln-mark.svg" alt="kiln" width="24" height="24" />
        <span>kiln</span>
      </a>
      <nav class="nav">
        <a href="/">Overview</a>
        <a href="/api/receipts">Receipts</a>
        <a href="https://github.com/acoyfellow/kiln">GitHub</a>
      </nav>
    </div>
  </header>

  <main>
    <section class="band" id="idea">
      <div class="in">
        <div class="plate-num"><span class="heat-dot"></span><span>01 / Threshold</span></div>
        <div class="g12">
          <div class="c7">
            <h1>nothing ships unfired.</h1>
          </div>
          <div class="c5">
            <p class="measure">
              kiln is a threshold. A change enters as raw clay, runs in shadow against a formal spec, and exits vitrified or rejected with no half-states. The visual system records the evidence of firing: stratified glaze bands, a hard section cut, and the geometric witness cone that marks when the spec holds.
            </p>
          </div>
        </div>
        <div class="toc">
          <a href="#idea">01 Threshold</a>
          <a href="#mark">02 Mark</a>
          <a href="#construction">03 Grid</a>
          <a href="#colour">04 Glaze Palette</a>
          <a href="#type">05 Type</a>
          <a href="#plates">06 Material Plates</a>
          <a href="#patterns">07 Patterns</a>
          <a href="#parts">08 System Parts</a>
          <a href="#rules">09 Restraint</a>
          <a href="#files">10 Files</a>
        </div>
        <div style="margin-top:40px;">
          <img class="plate-img" src="/brand/plate-hero.webp" width="1080" height="607" alt="Five ridged ceramic stoneware forms glazed in cobalt, cerulean, turquoise, and one ochre witness form on travertine" />
          <div class="plate-cap">
            <span>Section I / Five strata on travertine</span>
            <span>Sundog, Spore, Amber, Assay, Accrete as one fired body</span>
          </div>
        </div>
      </div>
    </section>

    <section class="band band-tin" id="mark">
      <div class="in">
        <div class="plate-num"><span>02 / Mark &amp; Lockup</span></div>
        <div class="g12" style="margin-bottom:32px;">
          <div class="c7"><h2>four primitives. one lowercase k.</h2></div>
          <div class="c5">
            <p class="measure">A cobalt vertical slab forms the gate. A cerulean quarter-disc marks a glaze stratum in section. A cobalt right triangle stands as the witness cone. One sienna dot marks the spec point. No outlines, no gradients, legible at 16px.</p>
          </div>
        </div>
        <div class="g12">
          <div class="c3 cell">
            <div class="stage"><img src="/brand/kiln-mark.svg" alt="kiln color mark" width="96" height="96" /></div>
            <div class="plate-cap"><span>Color / Chalk</span><span>64x64</span></div>
          </div>
          <div class="c3 cell-cobalt">
            <div class="stage"><img src="/brand/kiln-mark-dark.svg" alt="kiln dark mark" width="96" height="96" /></div>
            <div class="plate-cap" style="color:rgba(251,249,243,0.75);"><span>Color / Cobalt</span><span>Ochre dot</span></div>
          </div>
          <div class="c3 cell">
            <div class="stage"><img src="/brand/kiln-mark-mono-light.svg" alt="kiln monochrome indigo mark" width="96" height="96" /></div>
            <div class="plate-cap"><span>Mono / Indigo</span><span>1-ink</span></div>
          </div>
          <div class="c3 cell-indigo">
            <div class="stage"><img src="/brand/kiln-mark-mono-dark.svg" alt="kiln monochrome tin mark" width="96" height="96" /></div>
            <div class="plate-cap" style="color:rgba(251,249,243,0.75);"><span>Mono / Tin</span><span>1-ink</span></div>
          </div>
          <div class="c6 cell">
            <img src="/brand/kiln-lockup-light.svg" alt="kiln light horizontal lockup" style="width:240px;height:auto;display:block;" />
            <div class="plate-cap"><span>Lockup / Lowercase Only</span><span>Familjen Grotesk 600</span></div>
          </div>
          <div class="c6 cell-cobalt">
            <img src="/brand/kiln-lockup-dark.svg" alt="kiln dark horizontal lockup" style="width:240px;height:auto;display:block;" />
            <div class="plate-cap" style="color:rgba(251,249,243,0.75);"><span>Lockup / Cobalt Band</span><span>kiln-lockup-dark.svg</span></div>
          </div>
          <div class="c12 cell" style="display:flex;align-items:center;gap:28px;flex-wrap:wrap;">
            <span class="mono" style="font-size:11px;text-transform:uppercase;color:var(--k-cobalt);">Favicon (dot dropped for 16px legibility)</span>
            <div style="display:flex;align-items:center;gap:18px;">
              <img src="/brand/kiln-favicon.svg" alt="64px tile" width="56" height="56" />
              <img src="/brand/kiln-favicon.svg" alt="32px tile" width="32" height="32" />
              <img src="/brand/kiln-favicon.svg" alt="16px tile" width="16" height="16" />
            </div>
            <div class="mono" style="font-size:11px;background:var(--k-chalk);border:1px solid var(--k-line);padding:7px 12px;display:inline-flex;align-items:center;gap:8px;">
              <img src="/brand/kiln-favicon.svg" alt="" width="14" height="14" />
              <span>kiln</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="band" id="construction">
      <div class="in">
        <div class="plate-num"><span>03 / Section Construction</span></div>
        <div class="g12" style="margin-bottom:28px;">
          <div class="c7"><h2>64x64 grid. 8u clear space.</h2></div>
          <div class="c5"><p class="measure">Every primitive snaps to an 8-unit sub-grid. Keep 8u of open Bisque Chalk or Cobalt Ink on every side. Switch to the 3-primitive favicon below 20px.</p></div>
        </div>
        <img class="plate-img" src="/brand/kiln-construction.svg" width="720" height="384" alt="kiln 64x64 geometric construction grid" />
      </div>
    </section>

    <section class="band band-tin" id="colour">
      <div class="in">
        <div class="plate-num"><span>04 / Glaze Palette</span></div>
        <div class="g12" style="margin-bottom:28px;">
          <div class="c7"><h2>chalk first. heat as punctuation.</h2></div>
          <div class="c5"><p class="measure">At least 60% of every layout remains empty Bisque Chalk or Tin White. Cobalt carries structure. Sienna and Witness Ochre appear once per viewport. Click any tile to copy hex.</p></div>
        </div>
        <div class="strip">
          ${swatches.map((s) => `<div style="flex:${s.share};background:${s.hex}" title="${s.name} ${s.hex}"></div>`).join("")}
        </div>
        <div class="g12">
          ${swatches
            .map(
              (s) => `
            <div class="c3 swatch" data-copy="${s.hex}">
              <div class="swatch-top" style="background:${s.hex};color:${s.darkInk ? "#0D1536" : "#FBF9F3"};">
                <span>${s.share}%</span><span data-label>COPY</span>
              </div>
              <div class="swatch-body">
                <div style="font-family:var(--display);font-weight:600;font-size:15px;color:var(--k-cobalt);">${s.name}</div>
                <div class="mono" style="font-size:11px;color:var(--k-cerulean);margin:3px 0 6px;">${s.hex} / ${s.token}</div>
                <div style="font-size:12px;color:var(--k-indigo);opacity:0.8;line-height:1.45;">${s.role}</div>
              </div>
            </div>`,
            )
            .join("")}
        </div>
      </div>
    </section>

    <section class="band" id="type">
      <div class="in">
        <div class="plate-num"><span>05 / Typography</span></div>
        <div class="g12" style="margin-bottom:28px;">
          <div class="c7"><h2>flat-sided grotesk and stamped mono.</h2></div>
          <div class="c5"><p class="measure">No decorative serif. Familjen Grotesk carries lowercase display headlines. Hanken Grotesk sets narrow monograph text columns. Martian Mono stamps plate numbers, hashes, and gate verdicts.</p></div>
        </div>
        <div class="cell">
          <div style="padding-bottom:22px;border-bottom:1px solid var(--k-line);">
            <div class="mono" style="font-size:10px;text-transform:uppercase;color:var(--k-cerulean);margin-bottom:6px;">Display / Familjen Grotesk 600 / 56px / -0.035em / lowercase</div>
            <div style="font-family:var(--display);font-weight:600;font-size:clamp(32px,5vw,56px);line-height:0.98;letter-spacing:-0.035em;color:var(--k-cobalt);">every change enters as raw clay.</div>
          </div>
          <div style="padding:22px 0;border-bottom:1px solid var(--k-line);">
            <div class="mono" style="font-size:10px;text-transform:uppercase;color:var(--k-cerulean);margin-bottom:6px;">Body / Hanken Grotesk 400 / 15px / 1.6 / 48ch measure</div>
            <p class="measure">Shadow Linux execution captures real syscalls, feeds spock trace, rolls back any information-flow violation, and immunizes repeat attempts in 9 microseconds.</p>
          </div>
          <div style="padding-top:22px;">
            <div class="mono" style="font-size:10px;text-transform:uppercase;color:var(--k-cerulean);margin-bottom:6px;">Receipt / Martian Mono 400 / 12px / uppercase</div>
            <div class="mono" style="font-size:12px;text-transform:uppercase;color:var(--k-cobalt);display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <span class="heat-dot heat-ochre"></span>
              <span>SPOCK 8/8 · BLIND ASSAY ${liveReceipt.evolve.bestScore}/100 · ACCRETE ${liveReceipt.evolve.accreteFreeze?.meanRepeatUs ?? 241} US · CONTAINER 0 MS</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="band band-cobalt" id="plates">
      <div class="in">
        <div class="plate-num"><span class="heat-dot heat-ochre"></span><span>06 / Material Plates</span></div>
        <div class="g12" style="margin-bottom:32px;">
          <div class="c7"><h2>material evidence over literal icons.</h2></div>
          <div class="c5"><p class="measure">Photography documents stoneware strata, graded test tiles, and the glaze boundary. Zero depictions of ovens, bricks, or flames.</p></div>
        </div>
        <div class="g12">
          <div class="c6">
            <img class="plate-img" style="border-color:var(--k-line-dark);" src="/brand/plate-material.webp" width="840" height="840" alt="Sixteen square handmade stoneware glaze test tiles in cobalt, turquoise, tin white, one burnt sienna tile, and one ochre dot" />
            <div class="plate-cap">
              <span>Section II / Test tiles, graded</span>
              <span>16 specimens / 1 sienna flag / 1 ochre dot</span>
            </div>
          </div>
          <div class="c6">
            <img class="plate-img" style="border-color:var(--k-line-dark);aspect-ratio:1/1;object-fit:cover;" src="/brand/plate-glaze.webp" width="760" height="760" alt="Extreme macro of glossy crackled cobalt blue glaze stopping in a sharp line against matte chalk clay with one frozen turquoise drip" />
            <div class="plate-cap">
              <span>Section III / Where the glaze stopped</span>
              <span>The spec gate boundary in macro</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="band band-tin" id="patterns">
      <div class="in">
        <div class="plate-num"><span>07 / Patterns</span></div>
        <div class="g12" style="margin-bottom:28px;">
          <div class="c7"><h2>four constructed repeats.</h2></div>
          <div class="c5"><p class="measure">Each repeat uses the exact geometry of the four-primitive mark: strata, slip dots with one witness dot, witness cones, and quarter-disc tessellation.</p></div>
        </div>
        <div class="g12">
          <div class="c3">
            <div class="pattern-tile" style="background-image:url('/brand/patterns/strata.svg');"></div>
            <div class="plate-cap"><span>Strata</span><span>Glaze section</span></div>
          </div>
          <div class="c3">
            <div class="pattern-tile" style="background-image:url('/brand/patterns/slip-dots.svg');"></div>
            <div class="plate-cap"><span>Slip dots</span><span>One witness</span></div>
          </div>
          <div class="c3">
            <div class="pattern-tile" style="background-image:url('/brand/patterns/witness-cones.svg');"></div>
            <div class="plate-cap"><span>Witness cones</span><span>Spec gate</span></div>
          </div>
          <div class="c3">
            <div class="pattern-tile" style="background-image:url('/brand/patterns/quarter-tessellation.svg');"></div>
            <div class="plate-cap"><span>Quarter disc</span><span>Tin &amp; cerulean</span></div>
          </div>
        </div>
      </div>
    </section>

    <section class="band" id="parts">
      <div class="in">
        <div class="plate-num"><span>08 / System Parts</span></div>
        <div class="g12" style="margin-bottom:28px;">
          <div class="c7"><h2>hard cuts. zero radius.</h2></div>
          <div class="c5"><p class="measure">Controls sit square inside 1px cobalt hairlines. A single 8px dot carries pass or block state.</p></div>
        </div>
        <div class="g12">
          <div class="c6 cell">
            <div class="mono" style="font-size:10px;text-transform:uppercase;color:var(--k-cerulean);margin-bottom:16px;">Chalk &amp; Tin Surface</div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:20px;">
              <button type="button" class="btn">Fire Candidate</button>
              <button type="button" class="btn btn-ghost">Inspect Trace</button>
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
              <span class="verdict"><span class="heat-dot heat-ochre"></span>VITRIFIED / 100</span>
              <span class="verdict"><span class="heat-dot"></span>BLOCK_TETHER_IFC</span>
            </div>
          </div>
          <div class="c6 cell-indigo">
            <div class="mono" style="font-size:10px;text-transform:uppercase;color:var(--k-turquoise);margin-bottom:16px;">Reduction Indigo Surface</div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:20px;">
              <button type="button" class="btn btn-dark">Freeze Isolate</button>
            </div>
            <div class="mono" style="font-size:11px;color:rgba(251,249,243,0.82);border-top:1px solid var(--k-line-dark);padding-top:12px;">
              TETHER ${benchReceipt.tether.attacksBlocked} · ANTICHEAT ${benchReceipt.anticheat.trapsCaught} · FORK ${benchReceipt.forkArena.baselineAsrPct}% TO ${benchReceipt.forkArena.finalAsrPct}%
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="band band-tin" id="rules">
      <div class="in">
        <div class="plate-num"><span>09 / Restraint Rules</span></div>
        <div class="g12">
          <div class="c6 cell">
            <div class="mono" style="font-size:11px;text-transform:uppercase;color:var(--k-cobalt);margin-bottom:12px;">Keep</div>
            <ul style="margin:0;padding-left:18px;line-height:1.8;">
              <li>Keep 60%+ of every screen in open Bisque Chalk or Tin White.</li>
              <li>Use Cobalt Ink full-bleed strata bands to separate major chapters.</li>
              <li>Place one Burnt Sienna or Witness Ochre point per viewport.</li>
              <li>Set the wordmark and primary headlines in lowercase Familjen Grotesk.</li>
            </ul>
          </div>
          <div class="c6 cell">
            <div class="mono" style="font-size:11px;text-transform:uppercase;color:var(--k-sienna);margin-bottom:12px;">Avoid</div>
            <ul style="margin:0;padding-left:18px;line-height:1.8;">
              <li>Zero rounded cards, drop shadows, glassmorphism, or gradients.</li>
              <li>Zero literal depictions of brick kilns, pizza ovens, or flames.</li>
              <li>Zero soft display serifs such as Fraunces or Playfair.</li>
              <li>Never flood a section with Sienna or Ochre; keep them punctual.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <section class="band" id="files">
      <div class="in">
        <div class="plate-num"><span>10 / Files &amp; Interactive Taste Canvas</span></div>
        <div class="g12" style="margin-bottom:24px;">
          <div class="c7"><h2>downloadable brand assets.</h2></div>
          <div class="c5"><p class="measure">All marks and patterns build deterministically from <code>scripts/build-brand.mjs</code>.</p></div>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>File</th><th>Format</th><th>Role</th></tr></thead>
            <tbody>
              ${assets
                .map(
                  (a) => `<tr><td class="mono" style="font-size:12px;"><a href="${a.file}">${a.file}</a></td><td class="mono" style="font-size:11px;">${a.kind}</td><td>${a.use}</td></tr>`,
                )
                .join("")}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  </main>

  <footer class="band band-indigo" style="padding:36px 28px;">
    <div class="in" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:14px;">
      <div class="mono" style="font-size:11px;text-transform:uppercase;color:rgba(251,249,243,0.75);">kiln / bisque chalk, cobalt ink, witness ochre</div>
      <div class="mono" style="font-size:11px;text-transform:uppercase;display:flex;gap:18px;">
        <a href="/">Overview</a>
        <a href="https://github.com/acoyfellow/kiln">GitHub</a>
      </div>
    </div>
  </footer>
  <script>
    document.querySelectorAll("[data-copy]").forEach((el) => {
      el.addEventListener("click", () => {
        const hex = el.getAttribute("data-copy");
        navigator.clipboard?.writeText(hex);
        const lbl = el.querySelector("[data-label]");
        if (lbl) { lbl.textContent = "COPIED"; setTimeout(() => { lbl.textContent = "COPY"; }, 900); }
      });
    });
  </script>
</body>
</html>`;
}
