const STORAGE_KEY = "ggpm-lang";

const state = {
  data: null,
  lang: "es",
  menuOpen: false,
  lightbox: -1,
  filter: "all",
};

const $ = (sel) => document.querySelector(sel);

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]
  ));
}

function copy() {
  return state.data.copy[state.lang];
}

function icon(name) {
  const paths = {
    whatsapp:
      '<path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.7-1.2A9 9 0 1 0 12 3Zm0 16.2a7.2 7.2 0 0 1-3.7-1l-.3-.2-2.8.7.7-2.7-.2-.3A7.2 7.2 0 1 1 12 19.2Zm4-5.4c-.2-.1-1.3-.6-1.5-.7-.2-.1-.3-.1-.5.1l-.6.7c-.1.2-.3.2-.5.1a6 6 0 0 1-1.8-1.1 6.6 6.6 0 0 1-1.2-1.5c-.1-.2 0-.3.1-.5l.4-.5.2-.3c.1-.1 0-.3 0-.4l-.7-1.6c-.2-.4-.3-.4-.5-.4h-.4c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 1.9s.8 2.2.9 2.3c.1.2 1.6 2.5 3.9 3.4 1.4.6 1.9.6 2.6.5.4-.1 1.3-.5 1.5-1 .2-.5.2-.9.1-1 0-.1-.2-.1-.4-.2Z"/>',
    phone:
      '<path d="M8.2 3.8c.4-.4 1-.5 1.5-.3l1.8.8c.5.2.8.7.8 1.3l-.2 1.7a1.2 1.2 0 0 1-.7 1l-1 .4a9.6 9.6 0 0 0 4.7 4.7l.4-1a1.2 1.2 0 0 1 1-.7l1.7-.2c.6 0 1.1.3 1.3.8l.8 1.8c.2.5.1 1.1-.3 1.5l-1.2 1.2c-.4.4-1 .6-1.6.5C10.4 16.6 6.4 12.6 5.7 7.8c-.1-.6.1-1.2.5-1.6L7.4 5Z"/>',
    pin:
      '<path d="M12 2.8a6.2 6.2 0 0 0-6.2 6.2c0 4.7 6.2 12.2 6.2 12.2s6.2-7.5 6.2-12.2A6.2 6.2 0 0 0 12 2.8Zm0 8.4a2.2 2.2 0 1 1 0-4.4 2.2 2.2 0 0 1 0 4.4Z"/>',
    facebook:
      '<path d="M14.2 8.5h-1.7V7.3c0-.4.3-.5.5-.5h1.1V5.1l-1.6-.1c-1.8 0-2.2 1.3-2.2 2.2v1.3H9v1.8h1.3V19h2.2v-8.7h1.5l.2-1.8Z"/>',
    instagram:
      '<path d="M8 4.5h8A3.5 3.5 0 0 1 19.5 8v8a3.5 3.5 0 0 1-3.5 3.5H8A3.5 3.5 0 0 1 4.5 16V8A3.5 3.5 0 0 1 8 4.5Zm8 1.6H8A1.9 1.9 0 0 0 6.1 8v8A1.9 1.9 0 0 0 8 17.9h8a1.9 1.9 0 0 0 1.9-1.9V8A1.9 1.9 0 0 0 16 6.1ZM12 8.4A3.6 3.6 0 1 1 8.4 12 3.6 3.6 0 0 1 12 8.4Zm0 1.6A2 2 0 1 0 14 12a2 2 0 0 0-2-2Zm4.1-2.3a.8.8 0 1 1-.8.8.8.8 0 0 1 .8-.8Z"/>',
    tiktok:
      '<path d="M14.2 4.2c.5 2.3 1.8 3.6 3.8 3.8v2.2a6.4 6.4 0 0 1-3.7-1.2v5.6a5.2 5.2 0 1 1-5.2-5.2c.2 0 .5 0 .7.1v2.4a2.8 2.8 0 1 0 2 2.7V4.2h2.4Z"/>',
    google:
      '<path d="M12 5.2a6.8 6.8 0 0 1 4.7 1.8l-1.9 1.9a4 4 0 0 0-6.3 1.6H6.2v.1A6.8 6.8 0 0 0 12 18.8a6.6 6.6 0 0 0 6.4-4.7h-6.4v-2.5h9.6A8.7 8.7 0 1 1 12 5.2Z"/>',
  };
  return `<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">${paths[name] || ""}</svg>`;
}

function digits(value) {
  return String(value || "").replace(/\D/g, "");
}

function waLink(text) {
  const number = digits(state.data.business.phone.whatsapp);
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

function telLink() {
  return `tel:${digits(state.data.business.phone.tel)}`;
}

function mapSrc() {
  const map = state.data.business.map;
  const hl = state.lang === "es" ? "es" : "en";
  return `https://maps.google.com/maps?q=${encodeURIComponent(map.query)}&z=${map.zoom}&hl=${hl}&output=embed`;
}

function reviewsHref() {
  const hl = state.lang === "es" ? "es-419" : "en";
  return `${state.data.business.map.reviews}&hl=${hl}`;
}

function isPlaceholder(url) {
  return !url || url === "#";
}

function fillItem(template, title) {
  return template.replace("{title}", title);
}

function renderHeader() {
  const text = copy();
  const name = state.data.business.name;
  $("#cabecera").innerHTML = `
    <div class="header-inner">
      <a class="logo" href="#inicio">
        <img src="${esc(state.data.business.logo)}" alt="${esc(name)}" />
      </a>
      <nav class="site-nav${state.menuOpen ? " is-open" : ""}" id="menu" aria-label="${esc(name)}">
        ${text.nav.map((item) => `<a href="${esc(item.href)}">${esc(item.label)}</a>`).join("")}
      </nav>
      <div class="lang-switch" role="group" aria-label="${esc(text.langLabel)}">
        <button type="button" data-lang="es" aria-pressed="${state.lang === "es"}">${esc(text.langEs)}</button>
        <button type="button" data-lang="en" aria-pressed="${state.lang === "en"}">${esc(text.langEn)}</button>
      </div>
      <button class="nav-toggle" type="button" data-action="menu" aria-expanded="${state.menuOpen}" aria-controls="menu" aria-label="${esc(state.menuOpen ? text.menuClose : text.menuOpen)}">
        <span></span><span></span><span></span>
      </button>
    </div>
    <div class="stripe"></div>
  `;
}

function renderMain() {
  const text = copy();
  const business = state.data.business;
  const heroAlt = text.slogan;

  $("#contenido").innerHTML = `
    <section class="hero" id="inicio">
      <div class="hero-media">
        <img src="${esc(state.data.hero.image)}" alt="${esc(heroAlt)}" />
        <div class="hero-shade"></div>
      </div>
      <div class="hero-copy">
        <p class="eyebrow">${esc(text.eyebrow)}</p>
        <p class="pill"><i></i> ${esc(text.openNow)}</p>
        <h1>${esc(business.name)}</h1>
        <p class="slogan">${esc(text.slogan)}</p>
        <p class="hero-lead">${esc(text.heroLead)}</p>
        <div class="cta-row">
          <a class="btn btn-wa" href="${esc(waLink(text.whatsappGeneral))}" target="_blank" rel="noopener">${icon("whatsapp")} ${esc(text.ctaWhatsapp)}</a>
          <a class="btn btn-light" href="${esc(telLink())}">${icon("phone")} ${esc(text.ctaCall)} ${esc(business.phone.display)}</a>
          <a class="btn btn-ghost" href="${esc(business.map.directions)}" target="_blank" rel="noopener">${icon("pin")} ${esc(text.ctaDirections)}</a>
        </div>
      </div>
    </section>

    <section class="section" id="nosotros">
      <p class="kicker">${esc(text.welcomeKicker)}</p>
      <h2>${esc(text.welcomeTitle)}</h2>
      <div class="welcome-grid">
        <div class="welcome-copy">
          <p class="kicker">${esc(text.eyebrow)}</p>
          <p>${esc(text.welcomeBody)}</p>
        </div>
        <div class="highlights">
          ${text.highlights.map((item) => `
            <article class="highlight">
              <h3>${esc(item.title)}</h3>
              <p>${esc(item.text)}</p>
            </article>
          `).join("")}
        </div>
      </div>
    </section>

    <section class="section" id="galeria">
      <p class="kicker">${esc(text.galleryKicker)}</p>
      <h2>${esc(text.galleryTitle)}</h2>
      <p class="lead">${esc(text.galleryLead)}</p>
      <div class="filters" role="group" aria-label="${esc(text.galleryKicker)}">
        ${text.filters.map((filter) => `
          <button type="button" data-action="filter" data-filter="${esc(filter.id)}" aria-pressed="${state.filter === filter.id}">${esc(filter.label)}</button>
        `).join("")}
      </div>
      <div class="food-mosaic">
        ${state.data.gallery.map((item, index) => {
          if (item.layout !== "tile") return "";
          const title = item.title[state.lang];
          const hidden = state.filter !== "all" && item.category !== state.filter;
          return `
            <button class="food-tile" type="button" data-category="${esc(item.category)}" data-action="photo" data-index="${index}" aria-label="${esc(text.enlarge)}: ${esc(title)}" ${hidden ? "hidden" : ""}>
              <img src="${esc(item.image)}" alt="${esc(title)}" />
              <span>${esc(title)}</span>
            </button>
          `;
        }).join("")}
      </div>
      <div class="gallery-grid">
        ${state.data.gallery.map((item, index) => {
          if (item.layout === "tile") return "";
          const title = item.title[state.lang];
          const message = fillItem(text.whatsappItem, title);
          const hidden = state.filter !== "all" && item.category !== state.filter;
          return `
            <article class="product" data-category="${esc(item.category)}" ${hidden ? "hidden" : ""}>
              <div class="product-media">
                <button class="shot-photo" type="button" data-action="photo" data-index="${index}" aria-label="${esc(text.enlarge)}: ${esc(title)}">
                  <img src="${esc(item.image)}" alt="${esc(title)}" />
                </button>
                <span class="chip ${esc(item.category)}">${esc(item.categoryLabel[state.lang])}</span>
              </div>
              <div class="product-body">
                <h3>${esc(title)}</h3>
                <p>${esc(item.text[state.lang])}</p>
                <div class="product-foot">
                  <span class="product-note">${esc(item.note[state.lang])}</span>
                  <a class="btn btn-consult" href="${esc(waLink(message))}" target="_blank" rel="noopener">${icon("whatsapp")} ${esc(text.askProduct)}</a>
                </div>
              </div>
            </article>
          `;
        }).join("")}
      </div>
    </section>

    <section class="section" id="servicios">
      <p class="kicker">${esc(text.offers.kicker)}</p>
      <h2>${esc(text.offers.title)}</h2>
      <p class="lead">${esc(text.offers.lead)}</p>
      <div class="offer-layout">
        <div class="open-banner">
          <strong>${esc(text.offers.openTitle)}</strong>
          <span>${esc(text.offers.openText)}</span>
        </div>
        ${text.offers.groups.map((group) => `
          <article class="offer-card ${esc(group.tone)}">
            <h3>${esc(group.title)}</h3>
            <ul>
              ${group.items.map((item) => `<li>${esc(item)}</li>`).join("")}
            </ul>
            <a class="btn btn-consult" href="${esc(waLink(group.ask))}" target="_blank" rel="noopener">${icon("whatsapp")} ${esc(text.askProduct)}</a>
          </article>
        `).join("")}
      </div>
      <div class="tag-row" style="margin-top:1rem">
        ${text.offers.tags.map((tag) => `<span class="tag">${esc(tag)}</span>`).join("")}
      </div>
      <p class="ready-line">${esc(text.offers.ready)}</p>
    </section>

    <section class="section" id="contacto">
      <p class="kicker">${esc(text.visitKicker)}</p>
      <h2>${esc(text.visitTitle)}</h2>
      <div class="contact-layout">
        <aside class="info-card">
          <div class="info-row">
            <span>${esc(text.addressLabel)}</span>
            <p>${esc(business.address.line1)}<br />${esc(business.address.line2)}</p>
          </div>
          <div class="info-row">
            <span>${esc(text.phoneLabel)}</span>
            <p><a href="${esc(telLink())}">${esc(business.phone.display)}</a></p>
          </div>
          <div class="info-row">
            <span>${esc(text.hoursLabel)}</span>
            <p>${esc(text.offers.openTitle)}. ${esc(text.offers.openText)}</p>
          </div>
          <div class="info-row">
            <span>${esc(text.socialLabel)}</span>
            <div class="socials">
              ${socialLink("facebook", business.social.facebook, "Facebook")}
              ${socialLink("instagram", business.social.instagram, "Instagram")}
              ${socialLink("tiktok", business.social.tiktok, "TikTok")}
              <a href="${esc(reviewsHref())}" target="_blank" rel="noopener" aria-label="${esc(text.googleCta)}">${icon("google")}</a>
            </div>
            <p><a href="${esc(reviewsHref())}" target="_blank" rel="noopener">${esc(text.googleCta)}</a></p>
          </div>
        </aside>
        <form class="form-card" id="formulario" novalidate>
          <div>
            <p class="kicker">${esc(text.contactKicker)}</p>
            <h3>${esc(text.contactTitle)}</h3>
            <p class="lead">${esc(text.contactLead)}</p>
          </div>
          <label>
            ${esc(text.nameLabel)}
            <input name="name" type="text" autocomplete="name" required placeholder="${esc(text.namePlaceholder)}" />
          </label>
          <p class="field-error" data-error="name"></p>
          <label>
            ${esc(text.emailLabel)}
            <input name="email" type="email" autocomplete="email" required placeholder="${esc(text.emailPlaceholder)}" />
          </label>
          <p class="field-error" data-error="email"></p>
          <label>
            ${esc(text.messageLabel)}
            <textarea name="message" required minlength="10" placeholder="${esc(text.messagePlaceholder)}"></textarea>
          </label>
          <p class="field-error" data-error="message"></p>
          <input class="hp" type="text" name="botcheck" tabindex="-1" autocomplete="off" aria-hidden="true" />
          <button class="btn btn-submit" type="submit">${esc(text.submit)}</button>
          <p class="form-note" id="form-note" role="status"></p>
        </form>
      </div>
      <div class="map-frame" style="margin-top:1rem">
        <iframe title="${esc(text.mapTitle)}" src="${esc(mapSrc())}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
      </div>
    </section>
  `;
}

function socialLink(name, url, label) {
  const text = copy();
  if (isPlaceholder(url)) {
    return `<span class="is-soon" title="${esc(text.socialSoon)}" aria-label="${esc(label)} · ${esc(text.socialSoon)}">${icon(name)}</span>`;
  }
  return `<a href="${esc(url)}" target="_blank" rel="noopener" aria-label="${esc(label)}">${icon(name)}</a>`;
}

function renderFooter() {
  const text = copy();
  const year = new Date().getFullYear();
  $("#pie").innerHTML = `
    <div class="footer-inner">
      <strong>${esc(state.data.business.name)}</strong>
      <span>${esc(state.data.business.address.full)}</span>
      <span>${esc(text.footerNote)} · ${year}</span>
    </div>
  `;
  let float = $("#wa-float");
  if (!float) {
    float = document.createElement("a");
    float.id = "wa-float";
    float.className = "wa-float";
    float.target = "_blank";
    float.rel = "noopener";
    document.body.appendChild(float);
  }
  float.href = waLink(text.whatsappGeneral);
  float.setAttribute("aria-label", text.floatLabel);
  float.innerHTML = icon("whatsapp");
}

function renderLightbox() {
  const box = $("#visor");
  if (state.lightbox < 0) {
    box.hidden = true;
    box.innerHTML = "";
    return;
  }
  const item = state.data.gallery[state.lightbox];
  const text = copy();
  const title = item.title[state.lang];
  box.hidden = false;
  box.innerHTML = `
    <button class="lightbox-close" type="button" data-action="close-photo" aria-label="${esc(text.closePhoto)}">×</button>
    <figure>
      <img src="${esc(item.image)}" alt="${esc(title)}" />
      <figcaption>
        <span>${esc(title)}</span>
        <a class="btn btn-consult" href="${esc(waLink(fillItem(text.whatsappItem, title)))}" target="_blank" rel="noopener">${icon("whatsapp")} ${esc(text.askProduct)}</a>
      </figcaption>
    </figure>
  `;
}

function render() {
  const text = copy();
  document.documentElement.lang = state.lang;
  document.title = `${state.data.business.name} · ${text.slogan}`;
  const description = `${text.slogan} ${state.data.business.address.full}`;
  let meta = document.querySelector('meta[name="description"]');
  if (!meta) {
    meta = document.createElement("meta");
    meta.name = "description";
    document.head.appendChild(meta);
  }
  meta.content = description;
  $(".skip-link").textContent = text.skip;
  renderHeader();
  renderMain();
  renderFooter();
  renderLightbox();
}

function setLang(lang) {
  if (lang !== "es" && lang !== "en") return;
  state.lang = lang;
  state.menuOpen = false;
  localStorage.setItem(STORAGE_KEY, lang);
  render();
}

function validateForm(form) {
  const text = copy();
  const name = form.name.value.trim();
  const email = form.email.value.trim();
  const message = form.message.value.trim();
  const errors = {
    name: name.length < 2 ? text.errorName : "",
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "" : text.errorEmail,
    message: message.length < 10 ? text.errorMessage : "",
  };
  Object.entries(errors).forEach(([key, value]) => {
    const node = form.querySelector(`[data-error="${key}"]`);
    if (node) node.textContent = value;
  });
  return { ok: !errors.name && !errors.email && !errors.message, name, email, message };
}

async function submitForm(form) {
  const text = copy();
  const note = form.querySelector("#form-note");
  const button = form.querySelector("button[type=submit]");
  const result = validateForm(form);
  note.className = "form-note";
  note.textContent = "";
  if (!result.ok) return;
  if (form.botcheck.value) return;

  const formConfig = state.data.form;
  button.disabled = true;
  button.textContent = text.sending;

  try {
    if (!formConfig.accessKey) {
      const subject = encodeURIComponent(`${state.data.business.name} — ${result.name}`);
      const body = encodeURIComponent(`${result.name} <${result.email}>\n\n${result.message}`);
      window.location.href = `mailto:${formConfig.to}?subject=${subject}&body=${body}`;
      note.className = "form-note is-ok";
      note.textContent = text.successMailto;
      return;
    }

    const response = await fetch(formConfig.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: formConfig.accessKey,
        subject: `${state.data.business.name} — web`,
        name: result.name,
        email: result.email,
        message: result.message,
        from_name: result.name,
        replyto: result.email,
      }),
    });
    const payload = await response.json();
    if (!response.ok || payload.success === false) throw new Error("send");
    form.reset();
    note.className = "form-note is-ok";
    note.textContent = text.successSend;
  } catch (error) {
    note.className = "form-note is-bad";
    note.textContent = text.errorSend;
  } finally {
    button.disabled = false;
    button.textContent = text.submit;
  }
}

function eventElement(event) {
  const node = event.target;
  if (node instanceof Element) return node;
  return node && node.parentElement ? node.parentElement : null;
}

function onClick(event) {
  const target = eventElement(event);
  if (!target) return;

  const langButton = target.closest("[data-lang]");
  if (langButton) {
    setLang(langButton.dataset.lang);
    return;
  }

  const action = target.closest("[data-action]");
  if (action) {
    if (action.dataset.action === "menu") {
      state.menuOpen = !state.menuOpen;
      renderHeader();
    }
    if (action.dataset.action === "photo") {
      state.lightbox = Number(action.dataset.index);
      renderLightbox();
    }
    if (action.dataset.action === "close-photo") {
      state.lightbox = -1;
      renderLightbox();
    }
    if (action.dataset.action === "filter") {
      state.filter = action.dataset.filter;
      document.querySelectorAll("[data-action='filter']").forEach((button) => {
        button.setAttribute("aria-pressed", button.dataset.filter === state.filter ? "true" : "false");
      });
      document.querySelectorAll("[data-category]").forEach((card) => {
        card.hidden = state.filter !== "all" && card.dataset.category !== state.filter;
      });
    }
    return;
  }

  if (target.closest("#menu a")) {
    state.menuOpen = false;
    renderHeader();
  }

  if (target.id === "visor") {
    state.lightbox = -1;
    renderLightbox();
  }
}

function onKeydown(event) {
  if (event.key === "Escape" && state.lightbox >= 0) {
    state.lightbox = -1;
    renderLightbox();
  }
}

function onSubmit(event) {
  const form = event.target;
  if (form.id !== "formulario") return;
  event.preventDefault();
  submitForm(form);
}

async function init() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === "es" || saved === "en") {
    state.lang = saved;
  } else if ((navigator.language || "").toLowerCase().startsWith("en")) {
    state.lang = "en";
  }

  const response = await fetch("data/content.json");
  if (!response.ok) throw new Error("content");
  state.data = await response.json();
  $("#arranque").hidden = true;
  $("#app").hidden = false;
  render();
  document.addEventListener("click", onClick);
  document.addEventListener("keydown", onKeydown);
  document.addEventListener("submit", onSubmit);
}

init().catch(() => {
  $("#arranque").textContent = "No se pudo cargar data/content.json.";
});
