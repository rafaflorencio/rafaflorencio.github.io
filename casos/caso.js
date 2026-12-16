/* tema, idioma e entrada suave: mesmas escolhas salvas do portfólio */
(function () {
  const raiz = document.documentElement;
  document.getElementById("chaveTema").addEventListener("click", () => {
    const novo = raiz.dataset.tema === "escuro" ? "claro" : "escuro";
    raiz.dataset.tema = novo; try { localStorage.setItem("tema", novo); } catch (e) {}
  });
  const EN = JSON.parse(document.getElementById("textosEN").textContent);
  const PT = {};
  document.querySelectorAll("[data-t]").forEach((el) => { PT[el.dataset.t] = el.innerHTML; });
  const tituloPT = document.title;
  function idioma(lang) {
    raiz.lang = lang === "en" ? "en" : "pt-BR";
    document.querySelectorAll("[data-t]").forEach((el) => { const k = el.dataset.t; el.innerHTML = lang === "en" ? (EN[k] ?? PT[k]) : PT[k]; });
    document.title = lang === "en" && EN._titulo ? EN._titulo : tituloPT;
    document.querySelectorAll("#idioma button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    try { localStorage.setItem("idioma", lang); } catch (e) {}
  }
  document.querySelectorAll("#idioma button").forEach((b) => b.addEventListener("click", () => idioma(b.dataset.lang)));
  let salvo = null; try { salvo = localStorage.getItem("idioma"); } catch (e) {}
  idioma(salvo || ((navigator.language || "pt").toLowerCase().startsWith("pt") ? "pt" : "en"));

  const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const obs = new IntersectionObserver((ents) => ents.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visto"); obs.unobserve(e.target); } }), { threshold: .12 });
  document.querySelectorAll(".surge").forEach((el) => reduzir ? el.classList.add("visto") : obs.observe(el));

  const vobs = new IntersectionObserver((ents) => ents.forEach((e) => {
    const v = e.target; if (e.isIntersecting) { if (v.preload === "none") v.preload = "auto"; if (!reduzir) v.play().catch(() => {}); } else v.pause();
  }), { threshold: .25 });
  document.querySelectorAll("video").forEach((v) => vobs.observe(v));
})();
