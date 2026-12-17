/* boneco 16 bit do rafa: pisca, olha pro mouse e reage ao clique */
(function () {
  const raiz = document.getElementById("boneco");
  if (!raiz) return;
  const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const COR = {"K": "#10231b", "G": "#1f7a4d", "g": "#155c39", "h": "#3a9d68", "B": "#141816", "b": "#56635b", "H": "#3b2a20", "S": "#f2c9a9", "s": "#dba585", "r": "#e8b394", "E": "#4a3426", "W": "#ffffff", "P": "#3a2416", "M": "#86603c", "m": "#654629", "T": "#d6ae90", "L": "#c27b6c", "C": "#1c201e", "c": "#0b0d0c", "N": "#e0ae8e"};
  const BASE = ["................................", "..............KKKK..............", "...........KKKGGGGKKK...........", ".........KKGhhGGGGGGGKK.........", "........KGhhGGGGGGGGGGGK........", ".......KGhGGGGGGGGGGGGGGK.......", "......KGhGGGGGGHHGGGGGGGgK......", ".....KGGGGGGGHHHHHHGGGGGgGK.....", "....KGGGGGGGHHHHHHHHGGGGGgGK....", "....KGGGGGGHHHHHHHHHHGGGGgGK....", "...KGGGGGGBBBBBBBBbbBBBGGgGGK...", "...KGGGGGGBBBBBBBBbbBBBGGGGGK...", "...KGggggSSSSSSSSSSSSSSggggGK...", "...KGGGGSSSSSSSSSSSSSSSsGGGGK...", "....KKSSSSSSSSSSSSSSSSSSssKK....", ".....KSSSSSSSSSSSSSSSSSSssK.....", "...KKSSSSSSSSSSSSSSSSSSSsssKK...", "..KrrSSSSSSSSSSSSSSSSSSSSssrrK..", "..KrrSSSSSSSSSSSSSSSSSSSSssrrK..", "..KsrSSSSSSSSSSSSSSSSSSSSssrsK..", "..KsrSSSSSSSSSSSSSSSSSSSSssrsK..", "..KrrSSSSSSSSSSSSSSSSSSSSssrrK..", "...KKKSSSSSSSSSNNSSSSSSSssKKK...", ".....KSSSSSSSSsNNsSSSSSSssK.....", ".....KSSSSSSSMMmmMMSSSSsssK.....", "......KSSSSMMMMMMMMMMSSssK......", ".......KSSMMmmSSSSmmMMssK.......", "........KTmsSSSSSSSSsmTK........", ".........KTsTsTSSTsTsTK.........", "..........KKsTsTsTTsKK..........", "...........KKKTTTKKKK...........", "..........KCCCCCCCCCCK.........."];
  const NS = "http://www.w3.org/2000/svg";

  // desenha uma lista de pixels [x, y, cor] juntando vizinhos da mesma cor na linha
  function rects(px) {
    const linhas = {};
    px.forEach(([x, y, c]) => { (linhas[y] = linhas[y] || []).push([x, c]); });
    let out = "";
    Object.keys(linhas).forEach((y) => {
      const l = linhas[y].sort((a, b) => a[0] - b[0]);
      let i = 0;
      while (i < l.length) {
        let j = i; while (j + 1 < l.length && l[j + 1][0] === l[j][0] + 1 && l[j + 1][1] === l[i][1]) j++;
        out += `<rect x="${l[i][0]}" y="${y}" width="${j - i + 1}" height="1" fill="${COR[l[i][1]] || l[i][1]}"/>`;
        i = j + 1;
      }
    });
    return out;
  }
  const basePx = [];
  BASE.forEach((linha, y) => [...linha].forEach((c, x) => { if (c !== ".") basePx.push([x, y, c]); }));

  raiz.innerHTML = `
    <button type="button" class="boneco-btn" aria-label="${rot("Boneco do Rafa em pixel art. Clique para ele reagir.", "Rafa as a pixel-art character. Click to make him react.")}">
      <svg viewBox="0 -2 32 34" shape-rendering="crispEdges" aria-hidden="true">
        <g class="bn-corpo"><g class="bn-base">${rects(basePx)}</g><g class="bn-rosto"></g><g class="bn-extra"></g></g>
      </svg>
    </button>
    <div class="boneco-fala" aria-live="polite"></div>`;
  const btn = raiz.querySelector(".boneco-btn"), corpo = raiz.querySelector(".bn-corpo");
  const rosto = raiz.querySelector(".bn-rosto"), extra = raiz.querySelector(".bn-extra"), fala = raiz.querySelector(".boneco-fala");
  function rot(pt, en) { return document.documentElement.lang === "en" ? en : pt; }

  // ---------- estado do rosto ----------
  const st = { dx: 0, dy: 0, olhoE: "aberto", olhoD: "aberto", boca: "neutra", sobr: 0, bochecha: false, oculos: -99 };
  const OLHO = { E: [9, 17], D: [19, 17] };   // canto superior esquerdo do branco do olho (4x3)
  function olho(lado, tipo) {
    const [ox, oy] = OLHO[lado], p = [];
    const pele = (x, y) => p.push([ox + x, oy + y, "S"]);
    if (tipo === "aberto" || tipo === "meio") {
      for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) p.push([ox + x, oy + y, "W"]);
      const px = ox + 1 + st.dx, py = oy + 1 + st.dy;
      p.push([px, py, "P"], [px + 1, py, "P"], [px, py + 1, "P"], [px + 1, py + 1, "P"]);
      if (tipo === "meio") for (let x = 0; x < 4; x++) pele(x, 0);
    } else if (tipo === "fechado") {
      for (let y = 0; y < 2; y++) for (let x = 0; x < 4; x++) pele(x, y);
      for (let x = 0; x < 4; x++) p.push([ox + x, oy + 2, "E"]);
    } else if (tipo === "feliz") {          // ^ ^
      for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) pele(x, y);
      p.push([ox + 1, oy + 1, "E"], [ox + 2, oy + 1, "E"], [ox, oy + 2, "E"], [ox + 3, oy + 2, "E"]);
    } else if (tipo === "tonto") {          // X
      for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) pele(x, y);
      p.push([ox, oy, "E"], [ox + 3, oy, "E"], [ox + 1, oy + 1, "E"], [ox + 2, oy + 1, "E"], [ox, oy + 2, "E"], [ox + 3, oy + 2, "E"]);
    }
    return p;
  }
  function sobrancelhas() {
    const s = st.sobr, p = [];
    for (let x = 9; x <= 13; x++) p.push([x, 15 + s, "E"]);
    p.push([8, 16 + s, "E"], [9, 16 + s, "E"]);
    for (let x = 18; x <= 22; x++) p.push([x, 15 + s, "E"]);
    p.push([22, 16 + s, "E"], [23, 16 + s, "E"]);
    if (s < 0) { for (let x = 8; x <= 13; x++) p.push([x, 16, "S"]); for (let x = 18; x <= 23; x++) p.push([x, 16, "S"]); }
    return p;
  }
  function boca() {
    const b = st.boca, p = [];
    if (b === "neutra") for (let x = 14; x <= 17; x++) p.push([x, 27, "L"]);
    if (b === "sorriso") { p.push([13, 26, "K"], [18, 26, "K"]); for (let x = 14; x <= 17; x++) p.push([x, 27, "K"]); }
    if (b === "risada") { for (let x = 13; x <= 18; x++) p.push([x, 27, "K"]); for (let x = 14; x <= 17; x++) p.push([x, 28, "L"]); p.push([13, 28, "S"], [18, 28, "S"]); }
    if (b === "o") p.push([15, 27, "K"], [16, 27, "K"], [15, 28, "K"], [16, 28, "K"]);
    if (b === "torta") p.push([14, 28, "L"], [15, 27, "L"], [16, 27, "L"], [17, 28, "L"]);
    return p;
  }
  function desenha() {
    let p = [...sobrancelhas(), ...olho("E", st.olhoE), ...olho("D", st.olhoD), ...boca()];
    if (st.bochecha) p.push([7, 22, "#f2a296"], [8, 22, "#f2a296"], [23, 22, "#f2a296"], [24, 22, "#f2a296"]);
    rosto.innerHTML = rects(p);
    // óculos escuros que descem do céu
    if (st.oculos > -99) {
      const y0 = 16 + st.oculos, o = [];
      for (let x = 7; x <= 24; x++) o.push([x, y0, "#0b0d0c"]);
      for (let y = 1; y <= 3; y++) for (let x = 8; x <= 14; x++) o.push([x, y0 + y, "#0b0d0c"]);
      for (let y = 1; y <= 3; y++) for (let x = 17; x <= 23; x++) o.push([x, y0 + y, "#0b0d0c"]);
      o.push([9, y0 + 1, "#c8f04a"], [10, y0 + 1, "#c8f04a"], [18, y0 + 1, "#c8f04a"], [19, y0 + 1, "#c8f04a"]);
      extra.innerHTML = rects(o.filter(([x, y]) => y >= -2));
    } else extra.innerHTML = "";
  }
  desenha();

  // ---------- olhos seguem o mouse (ou o dedo) ----------
  let ultimoMov = Date.now();
  function olhaPara(cx, cy) {
    const r = btn.getBoundingClientRect();
    const hx = r.left + r.width / 2, hy = r.top + r.height * .55;
    const vx = cx - hx, vy = cy - hy, lim = r.width * .18;
    const ndx = vx < -lim ? -1 : vx > lim ? 1 : 0, ndy = vy < -lim * 1.2 ? -1 : 0;
    if (ndx !== st.dx || ndy !== st.dy) { st.dx = ndx; st.dy = ndy; desenha(); }
  }
  addEventListener("pointermove", (e) => { ultimoMov = Date.now(); olhaPara(e.clientX, e.clientY); }, { passive: true });
  addEventListener("pointerdown", (e) => { ultimoMov = Date.now(); olhaPara(e.clientX, e.clientY); }, { passive: true });
  // sem mouse por um tempo: olha em volta sozinho
  setInterval(() => {
    if (Date.now() - ultimoMov < 4000 || ocupado) return;
    const op = [[0, 0], [-1, 0], [1, 0], [0, -1], [1, -1], [-1, -1]][Math.floor(Math.random() * 6)];
    st.dx = op[0]; st.dy = op[1]; desenha();
  }, 1800);

  // ---------- piscar ----------
  function piscar() {
    if (!ocupado && st.olhoE === "aberto" && st.olhoD === "aberto") {
      st.olhoE = st.olhoD = "meio"; desenha();
      setTimeout(() => { if (st.olhoE === "meio") { st.olhoE = st.olhoD = "fechado"; desenha(); } }, 50);
      setTimeout(() => { if (st.olhoE === "fechado") { st.olhoE = st.olhoD = "meio"; desenha(); } }, 140);
      setTimeout(() => { if (st.olhoE === "meio") { st.olhoE = st.olhoD = "aberto"; desenha(); } }, 190);
      if (Math.random() < .2) setTimeout(piscar, 320);    // às vezes pisca duas vezes
    }
    setTimeout(piscar, 2200 + Math.random() * 3200);
  }
  setTimeout(piscar, 1500);

  // ---------- reações ao clique ----------
  let ocupado = false, vez = 0, cliques = [];
  const FALAS = {
    pisca: [["bora automatizar?", "shall we automate it?"], ["isso dá pra automatizar.", "we can automate that."], ["Ctrl+C, Ctrl+V nunca mais.", "no more Ctrl+C, Ctrl+V."]],
    oculos: [["painel atualizado às 06:00.", "dashboard refreshed at 6:00."], ["rodou sozinho.", "it ran by itself."]],
    surpresa: [["opa!", "whoa!"], ["de onde vem esse 2?", "where does that 2 come from?"]],
    risada: [["hahaha", "hahaha"], ["kkkkkk", "lol"]],
    tonto: [["ei, calma!", "hey, easy!"]]
  };
  const escolhe = (k) => { const l = FALAS[k][Math.floor(Math.random() * FALAS[k].length)]; return rot(l[0], l[1]); };
  let tFala;
  function diz(txt, ms = 2200) {
    fala.textContent = txt; fala.classList.add("on");
    clearTimeout(tFala); tFala = setTimeout(() => fala.classList.remove("on"), ms);
  }
  function anima(classe, ms) {
    if (reduzir) return;
    btn.classList.remove(classe); void btn.offsetWidth; btn.classList.add(classe);
    setTimeout(() => btn.classList.remove(classe), ms);
  }
  let tVolta, tOculos;
  function volta(ms) {
    clearTimeout(tVolta);
    tVolta = setTimeout(() => {
      Object.assign(st, { olhoE: "aberto", olhoD: "aberto", boca: "neutra", sobr: 0, bochecha: false, oculos: -99 });
      desenha(); ocupado = false;
    }, ms);
  }
  const REACOES = [
    function surpresa() {
      Object.assign(st, { sobr: -1, boca: "o", dx: 0, dy: 0 }); desenha();
      anima("pula", 500); diz(escolhe("surpresa")); volta(1100);
    },
    function piscadinha() {
      Object.assign(st, { olhoD: "fechado", boca: "sorriso", bochecha: true }); desenha();
      anima("inclina", 700); diz(escolhe("pisca")); volta(1400);
    },
    function oculos() {
      st.boca = "sorriso"; st.oculos = -18; desenha();
      let y = -18;
      clearInterval(tOculos);
      tOculos = setInterval(() => { y += 3; if (y >= 0) { y = 0; clearInterval(tOculos); } if (st.oculos > -99) { st.oculos = y; desenha(); } }, reduzir ? 0 : 60);
      diz(escolhe("oculos"), 2600); volta(2700);
    },
    function risada() {
      Object.assign(st, { olhoE: "feliz", olhoD: "feliz", boca: "risada", bochecha: true }); desenha();
      anima("treme", 900); diz(escolhe("risada")); volta(1300);
    }
  ];
  btn.addEventListener("click", () => {
    const agora = Date.now();
    cliques = cliques.filter((t) => agora - t < 2000); cliques.push(agora);
    if (cliques.length >= 6) {                 // clicou demais: fica tonto
      cliques = []; ocupado = true; clearInterval(tOculos);
      Object.assign(st, { olhoE: "tonto", olhoD: "tonto", boca: "torta", sobr: 0, oculos: -99, bochecha: false }); desenha();
      anima("gira", 1200); diz(escolhe("tonto")); volta(1800); return;
    }
    if (ocupado) return;
    ocupado = true;
    REACOES[vez++ % REACOES.length]();
  });
})();
