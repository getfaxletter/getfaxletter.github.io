/* =========================================================
   FAXLETTER — landing interactions (global / English)
   - sticky header (inverts over the dark band) + mobile menu
   - scroll reveal
   - category picker limit (3)
   - waitlist validation → summary modal → local storage
   - publishers form (same storage path)
   - Google Form hook (CONFIG.googleForm)
   ========================================================= */

const CONFIG = {
  /* "local": browser storage only. "googleForm": post to the form below. */
  mode: "googleForm",
  storageKey: "faxletter.waitlist.v1",
  partnerKey: "faxletter.publishers.v1",
  googleForm: {
    /* FAXLETTER Waitlist — Google Form formResponse endpoint */
    action:
      "https://docs.google.com/forms/d/e/1FAIpQLSfQ3XNbVle2Tx7K5ncxoV82XW29UrpVYLQi4QfH96Ksj1wFCA/formResponse",
    entries: {
      time: "entry.1014061518",
      editions: "entry.966010953",
      newsletters: "entry.764211443",
      role: "entry.1706084466",
      price: "entry.1123345810",
      email: "entry.1403121538",
      country: "entry.1631582287",
      name: "entry.1129310095",
      media: "entry.1008593078",
      link: "entry.1544481007",
      note: "entry.2059583510",
      source: "entry.543019862",
      consent: "entry.258912360",
    },
  },
};

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

/* ---------------- header ---------------- */
const nav = $("#nav");
const darkBand = $("#publishers");
const navH = () =>
  parseInt(getComputedStyle(document.documentElement).getPropertyValue("--header-h"), 10) || 68;

function syncNav() {
  nav.classList.toggle("is-scrolled", window.scrollY > 8);
  if (darkBand) {
    const r = darkBand.getBoundingClientRect();
    nav.classList.toggle("is-over-dark", r.top < navH() - 2 && r.bottom > 8);
  }
}
syncNav();
window.addEventListener("scroll", syncNav, { passive: true });
window.addEventListener("resize", syncNav);

const toggle = $(".nav__toggle");
const mobileMenu = $("#mobileMenu");
if (toggle && mobileMenu) {
  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    mobileMenu.hidden = !open;
  };
  toggle.addEventListener("click", () =>
    setOpen(toggle.getAttribute("aria-expanded") !== "true")
  );
  mobileMenu.addEventListener("click", (e) => {
    if (e.target.closest("a")) setOpen(false);
  });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setOpen(false);
  });
}

/* ---------------- reveal ---------------- */
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (!reduce && "IntersectionObserver" in window) {
  const targets = [];
  $$(".section, .hero").forEach((sec) => {
    $$(".sec-head, .step, .pin, .apply__intro, .apply__formwrap .form, .partner__copy, .partner__formwrap .form, .qa, .how__note, .feed__more", sec)
      .forEach((el, i) => {
        el.classList.add("reveal");
        el.style.transitionDelay = `${Math.min(i, 5) * 45}ms`;
        targets.push(el);
      });
  });
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add("is-in");
          io.unobserve(en.target);
        }
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.06 }
  );
  targets.forEach((el) => io.observe(el));
}

/* ---------------- category picker: max 3 ---------------- */
const editionField = $("#editionField");
const editionHelp = editionField ? $(".field__help", editionField) : null;
const editionHelpDefault = editionHelp ? editionHelp.textContent : "";

if (editionField) {
  editionField.addEventListener("change", (e) => {
    if (e.target.name !== "edition") return;
    const picked = $$('input[name="edition"]:checked', editionField);
    if (picked.length > 3) {
      e.target.checked = false;
      if (editionHelp) {
        editionHelp.textContent = "Three at a time. You can change them later.";
        editionHelp.style.color = "#b3261e";
        window.setTimeout(() => {
          editionHelp.textContent = editionHelpDefault;
          editionHelp.style.color = "";
        }, 2600);
      }
    }
  });
}

/* ---------------- modal ---------------- */
const modal = $("#modal");
const modalPanel = $(".modal__panel", modal);
const modalSummary = $("#modalSummary");
const modalTitle = $("#modalTitle");
const modalKicker = $("#modalKicker");
const modalNote = $("#modalNote");
const copyBtn = $("#copyBtn");
let lastFocus = null;
let lastSummaryText = "";

function openModal({ kicker, title, rows, note }) {
  lastFocus = document.activeElement;
  modalKicker.textContent = kicker;
  modalTitle.textContent = title;
  modalNote.textContent = note;

  modalSummary.innerHTML = "";
  rows.forEach(([label, value]) => {
    const row = document.createElement("dl");
    row.className = "sum-row";
    const dt = document.createElement("dt");
    dt.textContent = label;
    const dd = document.createElement("dd");
    dd.textContent = value || "—";
    row.append(dt, dd);
    modalSummary.append(row);
  });
  lastSummaryText = rows.map(([l, v]) => `${l}: ${v || "—"}`).join("\n");

  copyBtn.innerHTML = `<svg class="ic ic--sm"><use href="#i-copy"/></svg> Copy`;
  modal.hidden = false;
  document.body.style.overflow = "hidden";
  $(".modal__close", modal).focus();
}

function closeModal() {
  modal.hidden = true;
  document.body.style.overflow = "";
  if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
}

$$("[data-close]", modal).forEach((el) => el.addEventListener("click", closeModal));

document.addEventListener("keydown", (e) => {
  if (modal.hidden) return;
  if (e.key === "Escape") {
    closeModal();
    return;
  }
  if (e.key === "Tab") {
    const focusables = $$(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      modalPanel
    ).filter((el) => !el.disabled && el.offsetParent !== null);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
});

copyBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(lastSummaryText);
    copyBtn.textContent = "Copied";
    window.setTimeout(() => {
      copyBtn.innerHTML = `<svg class="ic ic--sm"><use href="#i-copy"/></svg> Copy`;
    }, 1800);
  } catch (err) {
    window.prompt("Copy the text below.", lastSummaryText);
  }
});

/* ---------------- storage + Google Form hook ---------------- */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function readStored(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || "[]");
  } catch (err) {
    return [];
  }
}

function store(key, record) {
  try {
    const list = readStored(key);
    list.push(record);
    localStorage.setItem(key, JSON.stringify(list));
    return true;
  } catch (err) {
    return false;
  }
}

/* Set CONFIG.mode = "googleForm" and fill action/entries to send for real.
   no-cors keeps this working from a static page. */
async function sendToGoogleForm(entries, data) {
  if (!CONFIG.googleForm.action) return false;
  const body = new URLSearchParams();
  Object.entries(entries).forEach(([field, entryId]) => {
    if (!entryId) return;
    const value = data[field];
    if (value === undefined || value === null || value === "") return;
    if (Array.isArray(value)) {
      if (!value.length) return;
      value.forEach((v) => body.append(entryId, v));
      return;
    }
    body.append(entryId, String(value));
  });
  try {
    await fetch(CONFIG.googleForm.action, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
      body,
    });
    return true;
  } catch (err) {
    return false;
  }
}

/* ---------------- waitlist ---------------- */
const applyForm = $("#applyForm");
const moreFields = $("#moreFields");

/* price pick: $5 / $15 buttons choose the price band and tag the source */
let waitlistSource = "waitlist";
const priceBtns = $$(".price-btn");
const priceEcho = $("#priceEcho");
const heroPriceNote = $("#heroPriceNote");
const PRICE_LABEL = { "$5–9": "$5 / mo", "$15 or more": "$15 / mo" };

function paintPriceChoice(source) {
  priceBtns.forEach((b) => {
    const on = source !== "waitlist" && b.dataset.source === source;
    b.classList.toggle("is-on", on);
    if (on) b.setAttribute("aria-current", "true");
    else b.removeAttribute("aria-current");
  });
}

if (priceBtns.length) {
  priceBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const value = btn.dataset.price;
      const radio = applyForm
        ? $$('input[name="price"]', applyForm).find((r) => r.value === value)
        : null;
      if (radio) radio.checked = true;
      waitlistSource = btn.dataset.source || "waitlist";
      paintPriceChoice(waitlistSource);

      const label = PRICE_LABEL[value] || value;
      if (priceEcho) {
        priceEcho.hidden = false;
        priceEcho.textContent = `You picked ${label}. It goes with your email.`;
      }
      if (heroPriceNote) {
        heroPriceNote.hidden = false;
        heroPriceNote.textContent = `You picked ${label} — it goes with your email.`;
      }

      /* the price radios live in the optional block; open it so the pick is visible */
      if (btn.closest(".price-pick--apply") && moreFields && !moreFields.open) {
        moreFields.open = true;
      }
    });
  });

  if (applyForm) {
    applyForm.addEventListener("change", (e) => {
      if (e.target.name !== "price" || !priceEcho || priceEcho.hidden) return;
      priceEcho.textContent = `Saved as “${e.target.value}”. It goes with your email.`;
    });
  }
}

/* Everything past the email is optional: read whatever is filled, send only that. */
function readOptionalFields() {
  if (!applyForm) return {};
  const checked = (name) => $(`input[name="${name}"]:checked`, applyForm);
  const time = checked("time");
  const role = checked("role");
  const price = checked("price");
  return {
    time: time ? time.value : "",
    editions: $$('input[name="edition"]:checked', applyForm).map((i) => i.value),
    newsletters: $("#newsletters", applyForm).value.trim(),
    role: role ? role.value : "",
    price: price ? price.value : "",
    country: $("#country", applyForm).value,
    name: $("#name", applyForm).value.trim(),
  };
}

if (applyForm) {
  const email = $("#email", applyForm);
  const emailErr = $("#emailErr", applyForm);

  email.addEventListener("input", () => {
    email.removeAttribute("aria-invalid");
    emailErr.hidden = true;
  });

  applyForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!EMAIL_RE.test(email.value.trim())) {
      emailErr.hidden = false;
      email.setAttribute("aria-invalid", "true");
      email.scrollIntoView({ block: "center", behavior: "smooth" });
      email.focus({ preventScroll: true });
      return;
    }
    emailErr.hidden = true;

    const optional = readOptionalFields();
    const data = {
      ...optional,
      email: email.value.trim(),
      consent: "Yes",
      source: waitlistSource,
      submittedAt: new Date().toISOString(),
    };

    const btn = $('button[type="submit"]', applyForm);
    const btnHTML = btn.innerHTML;
    btn.disabled = true;
    btn.textContent = "Saving…";

    let delivered = false;
    if (CONFIG.mode === "googleForm") {
      delivered = await sendToGoogleForm(CONFIG.googleForm.entries, data);
    }
    const saved = store(CONFIG.storageKey, data);

    btn.disabled = false;
    btn.innerHTML = btnHTML;

    const rows = [["Email", data.email]];
    if (data.price) rows.push(["Price", data.price]);
    if (data.time) rows.push(["Delivery", `${data.time}, weekdays`]);
    if (data.editions.length) rows.push(["Reading", data.editions.join(" · ")]);
    if (data.newsletters) rows.push(["Newsletters", data.newsletters]);
    if (data.role) rows.push(["Joining as", data.role]);
    if (data.country) rows.push(["Country", data.country]);
    if (data.name) rows.push(["Name", data.name]);

    openModal({
      kicker: "Waitlist",
      title: "Here’s what we saved.",
      rows,
      note: delivered
        ? "You’re on the list. We’ll write when the first editions are ready."
        : saved
        ? "We couldn’t reach our list just now — your answers are kept in this browser only, so please try again in a moment."
        : "Your browser blocked storage, so nothing was kept. Copy the summary above and try again.",
    });

    applyForm.reset();
    if (moreFields) moreFields.open = false;
    waitlistSource = "waitlist";
    paintPriceChoice(waitlistSource);
    if (priceEcho) priceEcho.hidden = true;
  });
}

/* ---------------- hero inline form: email only ---------------- */
const heroForm = $("#heroForm");

if (heroForm) {
  const heroEmail = $("#heroEmail", heroForm);
  const heroEmailErr = $("#heroEmailErr", heroForm);
  const heroDone = $("#heroDone", heroForm);

  heroEmail.addEventListener("input", () => {
    heroEmail.removeAttribute("aria-invalid");
    heroEmailErr.hidden = true;
  });

  heroForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!EMAIL_RE.test(heroEmail.value.trim())) {
      heroEmailErr.hidden = false;
      heroEmail.setAttribute("aria-invalid", "true");
      heroEmail.focus();
      return;
    }
    heroEmailErr.hidden = true;

    const priceEl = applyForm ? $('input[name="price"]:checked', applyForm) : null;
    const data = {
      email: heroEmail.value.trim(),
      price: priceEl ? priceEl.value : "",
      consent: "Yes",
      source: waitlistSource === "waitlist" ? "hero" : waitlistSource,
      submittedAt: new Date().toISOString(),
    };

    const btn = $('button[type="submit"]', heroForm);
    const btnText = btn.textContent;
    btn.disabled = true;
    btn.textContent = "Saving…";

    let delivered = false;
    if (CONFIG.mode === "googleForm") {
      delivered = await sendToGoogleForm(CONFIG.googleForm.entries, data);
    }
    const saved = store(CONFIG.storageKey, data);

    btn.disabled = false;
    btn.textContent = btnText;

    if (!delivered && !saved) {
      heroEmailErr.hidden = false;
      heroEmailErr.textContent = "Something blocked the form. Please try again.";
      return;
    }

    $(".hero-form__row", heroForm).hidden = true;
    $(".hero-form__note", heroForm).hidden = true;
    const priceBlock = heroForm.parentElement.querySelector(".hero__price");
    if (priceBlock) priceBlock.hidden = true;
    heroDone.hidden = false;
    heroDone.textContent = delivered
      ? "You’re on the list. We’ll write when the first editions are ready."
      : "Your browser kept a copy, but the list didn’t take it just now. Please try again in a moment.";
  });
}

/* ---------------- publishers ---------------- */
const partnerForm = $("#partnerForm");

if (partnerForm) {
  partnerForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const media = $("#pMedia").value.trim();
    const contact = $("#pContact").value.trim();
    const err = $("#partnerErr");

    if (!media || !EMAIL_RE.test(contact)) {
      err.hidden = false;
      if (!media) $("#pMedia").setAttribute("aria-invalid", "true");
      if (!EMAIL_RE.test(contact)) $("#pContact").setAttribute("aria-invalid", "true");
      return;
    }
    err.hidden = true;
    $("#pMedia").removeAttribute("aria-invalid");
    $("#pContact").removeAttribute("aria-invalid");

    const data = {
      media,
      email: contact,
      link: $("#pLink").value.trim(),
      note: $("#pNote").value.trim(),
      role: "A writer or publisher",
      consent: "yes",
      submittedAt: new Date().toISOString(),
      source: "publishers",
    };

    const btn = $('button[type="submit"]', partnerForm);
    const btnHTML = btn.innerHTML;
    btn.disabled = true;
    btn.textContent = "Sending…";

    let delivered = false;
    if (CONFIG.mode === "googleForm") {
      delivered = await sendToGoogleForm(CONFIG.googleForm.entries, data);
    }
    const saved = store(CONFIG.partnerKey, data);

    btn.disabled = false;
    btn.innerHTML = btnHTML;

    openModal({
      kicker: "Publishers",
      title: delivered ? "Your note is with us." : "Note saved.",
      rows: [
        ["Publication", data.media],
        ["Email", data.email],
        ["Link", data.link || "—"],
        ["About", data.note || "—"],
      ],
      note: delivered
        ? "Thank you — we read every note and reply within three working days."
        : saved
        ? "Your browser kept a copy, but the note may not have reached us. Please email us instead."
        : "Your browser blocked storage, so nothing was kept. Copy the summary above.",
    });

    partnerForm.reset();
  });

  ["#pMedia", "#pContact"].forEach((sel) => {
    const el = $(sel);
    el.addEventListener("input", () => {
      el.removeAttribute("aria-invalid");
      $("#partnerErr").hidden = true;
    });
  });
}
