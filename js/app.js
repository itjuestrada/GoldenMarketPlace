const libro = document.getElementById("libro");
const progreso = document.getElementById("progreso");
const paginador = document.getElementById("paginador");
const btnPrev = document.getElementById("btn-prev");
const btnNext = document.getElementById("btn-next");
const pista = document.getElementById("pista");

let pages = [];
let current = 0;
let flipping = false;
let hintShown = false;

const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

function renderCover(page, index, total) {
  return `
    <article class="page__content cover" data-kind="cover">
      <div class="cover__media" aria-hidden="true">
        <img src="${escapeHtml(page.image)}" alt="" />
        <div class="cover__shade"></div>
      </div>
      <div class="cover__body">
        <h1 class="cover__brand">${escapeHtml(page.title)}</h1>
        <p class="cover__subtitle">${escapeHtml(page.subtitle)}</p>
        <p class="cover__lede">${escapeHtml(page.lede)}</p>
        <button class="cover__cta" type="button" data-action="next">${escapeHtml(page.cta)}</button>
      </div>
      <span class="page-number">${index + 1} / ${total}</span>
    </article>
  `;
}

function renderStory(page, index, total) {
  return `
    <article class="page__content spread" data-kind="story">
      <div class="spread__visual">
        <img src="${escapeHtml(page.image)}" alt="${escapeHtml(page.imageAlt)}" />
      </div>
      <div class="spread__copy">
        <p class="kicker">${escapeHtml(page.kicker)}</p>
        <h2>${escapeHtml(page.title)}</h2>
        ${page.body.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
        <p class="quote">${escapeHtml(page.quote)}</p>
      </div>
      <span class="page-number">${index + 1} / ${total}</span>
    </article>
  `;
}

function renderProduct(page, index, total) {
  const reverse = index % 2 === 0 ? "spread--reverse" : "";
  return `
    <article class="page__content spread ${reverse}" data-kind="product">
      <div class="spread__visual">
        <img src="${escapeHtml(page.image)}" alt="${escapeHtml(page.imageAlt)}" />
      </div>
      <div class="spread__copy">
        <p class="kicker">${escapeHtml(page.kicker)}</p>
        <span class="badge">${escapeHtml(page.badge)}</span>
        <h2>${escapeHtml(page.title)}</h2>
        ${page.body.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
        <ul class="facts">
          ${page.facts
            .map(
              (fact) => `
            <li>
              <strong>${escapeHtml(fact.label)}</strong>
              <span>${escapeHtml(fact.value)}</span>
            </li>`
            )
            .join("")}
        </ul>
      </div>
      <span class="page-number">${index + 1} / ${total}</span>
    </article>
  `;
}

function renderGallery(page, index, total) {
  return `
    <article class="page__content spread gallery" data-kind="gallery">
      <div class="spread__visual">
        <img src="${escapeHtml(page.image)}" alt="${escapeHtml(page.imageAlt)}" />
      </div>
      <div class="spread__copy">
        <p class="kicker">${escapeHtml(page.kicker)}</p>
        <h2>${escapeHtml(page.title)}</h2>
        ${page.body.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
        <ul class="highlights">
          ${page.highlights.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
        </ul>
      </div>
      <span class="page-number">${index + 1} / ${total}</span>
    </article>
  `;
}

function renderClosing(page, index, total) {
  return `
    <article class="page__content closing" data-kind="closing">
      <div class="closing__media" aria-hidden="true">
        <img src="${escapeHtml(page.image)}" alt="" />
        <div class="closing__shade"></div>
      </div>
      <div class="closing__panel">
        <p class="kicker" style="background:rgba(255,255,255,0.16);color:#fff">${escapeHtml(page.kicker)}</p>
        <h2>${escapeHtml(page.title)}</h2>
        ${page.body.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
        <button class="cover__cta" type="button" data-action="home">${escapeHtml(page.cta)}</button>
      </div>
      <span class="page-number">${index + 1} / ${total}</span>
    </article>
  `;
}

function renderPage(page, index, total) {
  switch (page.kind) {
    case "cover":
      return renderCover(page, index, total);
    case "story":
      return renderStory(page, index, total);
    case "product":
      return renderProduct(page, index, total);
    case "gallery":
      return renderGallery(page, index, total);
    case "closing":
      return renderClosing(page, index, total);
    default:
      return `<article class="page__content"><p>${escapeHtml(page.title || "")}</p></article>`;
  }
}

function buildBook(data) {
  pages = data.pages;
  libro.innerHTML = pages
    .map(
      (page, index) => `
      <section
        class="page"
        data-index="${index}"
        aria-hidden="${index === 0 ? "false" : "true"}"
        style="z-index: ${pages.length - index}"
      >
        <div class="page__inner">
          ${renderPage(page, index, pages.length)}
        </div>
      </section>`
    )
    .join("");

  paginador.innerHTML = pages
    .map(
      (_, index) => `
      <button
        class="dot"
        type="button"
        data-goto="${index}"
        aria-label="Ir a la página ${index + 1}"
        aria-current="${index === 0 ? "true" : "false"}"
      ></button>`
    )
    .join("");

  updateChrome();
}

function pageNodes() {
  return [...libro.querySelectorAll(".page")];
}

function updateChrome() {
  const total = pages.length;
  progreso.textContent = `${current + 1} / ${total}`;
  btnPrev.disabled = current === 0 || flipping;
  btnNext.disabled = current === total - 1 || flipping;

  pageNodes().forEach((node, index) => {
    const flipped = index < current;
    node.classList.toggle("is-flipped", flipped);
    node.setAttribute("aria-hidden", index === current ? "false" : "true");
    // Flipped sheets stack under the open page; upcoming sheets keep descending order.
    node.style.zIndex = String(flipped ? index + 1 : total - index + total);
  });

  [...paginador.querySelectorAll(".dot")].forEach((dot, index) => {
    dot.setAttribute("aria-current", index === current ? "true" : "false");
  });
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function goNext() {
  if (flipping || current >= pages.length - 1) return;
  flipping = true;
  const nextIndex = current + 1;
  progreso.textContent = `${nextIndex + 1} / ${pages.length}`;
  btnPrev.disabled = true;
  btnNext.disabled = true;

  const nodes = pageNodes();
  const active = nodes[current];
  active.style.zIndex = String(pages.length * 3);
  active.classList.add("is-flipping");
  void active.offsetWidth;
  active.classList.add("is-flipped");

  await wait(860);
  active.classList.remove("is-flipping");
  current = nextIndex;
  flipping = false;
  fadeHint();
  updateChrome();
}

async function goPrev() {
  if (flipping || current <= 0) return;
  flipping = true;
  const prevIndex = current - 1;
  progreso.textContent = `${prevIndex + 1} / ${pages.length}`;
  btnPrev.disabled = true;
  btnNext.disabled = true;

  const nodes = pageNodes();
  const target = nodes[current - 1];
  target.style.zIndex = String(pages.length * 3);
  target.classList.add("is-flipping");
  void target.offsetWidth;
  target.classList.remove("is-flipped");

  await wait(860);
  target.classList.remove("is-flipping");
  current = prevIndex;
  flipping = false;
  fadeHint();
  updateChrome();
}

async function goTo(index) {
  if (flipping || index === current || index < 0 || index >= pages.length) return;

  // Saltos largos (puntos / volver al inicio) sin animar cada hoja.
  if (Math.abs(index - current) > 1) {
    flipping = true;
    progreso.textContent = `${index + 1} / ${pages.length}`;
    btnPrev.disabled = true;
    btnNext.disabled = true;
    libro.classList.add("is-jumping");
    const outgoing = pageNodes()[current];
    outgoing.style.opacity = "0";
    outgoing.style.transform =
      index > current ? "translateX(-14px) scale(0.985)" : "translateX(14px) scale(0.985)";
    await wait(180);
    outgoing.style.opacity = "";
    outgoing.style.transform = "";
    current = index;
    updateChrome();
    void libro.offsetWidth;
    libro.classList.remove("is-jumping");
    flipping = false;
    fadeHint();
    updateChrome();
    return;
  }

  if (index > current) await goNext();
  else await goPrev();
}

async function goHome() {
  await goTo(0);
}

function fadeHint() {
  if (hintShown) return;
  hintShown = true;
  pista.classList.add("is-faded");
  pista.textContent = "También podés usar ← → o los puntos de abajo";
}

function bindControls() {
  btnNext.addEventListener("click", () => goNext());
  btnPrev.addEventListener("click", () => goPrev());

  libro.addEventListener("click", (event) => {
    const action = event.target.closest("[data-action]")?.dataset.action;
    if (action === "next") {
      goNext();
      return;
    }
    if (action === "home") {
      goHome();
      return;
    }

    const rect = libro.getBoundingClientRect();
    const x = event.clientX - rect.left;
    if (x > rect.width * 0.62) goNext();
    else if (x < rect.width * 0.38) goPrev();
  });

  paginador.addEventListener("click", (event) => {
    const button = event.target.closest("[data-goto]");
    if (!button) return;
    goTo(Number(button.dataset.goto));
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight" || event.key === "PageDown") {
      event.preventDefault();
      goNext();
    } else if (event.key === "ArrowLeft" || event.key === "PageUp") {
      event.preventDefault();
      goPrev();
    } else if (event.key === "Home") {
      event.preventDefault();
      goHome();
    }
  });

  let touchStartX = 0;
  let touchStartY = 0;

  libro.addEventListener(
    "touchstart",
    (event) => {
      const touch = event.changedTouches[0];
      touchStartX = touch.clientX;
      touchStartY = touch.clientY;
    },
    { passive: true }
  );

  libro.addEventListener(
    "touchend",
    (event) => {
      const touch = event.changedTouches[0];
      const dx = touch.clientX - touchStartX;
      const dy = touch.clientY - touchStartY;
      if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy)) return;
      if (dx < 0) goNext();
      else goPrev();
    },
    { passive: true }
  );
}

async function loadBookData() {
  if (window.EL_CARACOL_BOOK?.pages?.length) {
    return window.EL_CARACOL_BOOK;
  }

  const response = await fetch("data/content.json", { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`No se pudo cargar el contenido (${response.status})`);
  }
  return response.json();
}

async function boot() {
  try {
    const data = await loadBookData();
    buildBook(data);
    bindControls();
  } catch (error) {
    libro.innerHTML = `
      <section class="page" style="z-index:1">
        <div class="page__inner" style="place-items:center;display:grid;padding:2rem;text-align:center">
          <div>
            <h1 style="font-family:var(--fuente-display);color:var(--rojo)">El Caracol</h1>
            <p>No se pudo abrir el libro. Recargá la página.</p>
            <p style="opacity:.7">${escapeHtml(error.message)}</p>
          </div>
        </div>
      </section>`;
  }
}

boot();
