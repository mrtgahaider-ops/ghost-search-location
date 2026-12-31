
"use strict";
document.documentElement.classList.add("js");
const ENDPOINT = "";
const CONTACT_EMAIL = "";

// قائمة الهاتف: فتح/إغلاق حقيقي مع aria-expanded وإغلاق بـEscape.
const toggle = document.querySelector(".menu-toggle");
const navList = document.getElementById("nav-list");
if (toggle && navList) {
  toggle.addEventListener("click", () => {
    const open = navList.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  navList.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      navList.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navList.classList.contains("open")) {
      navList.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.focus();
    }
  });
}

// ظهور تدريجي للأقسام، والمحتوى ظاهر أصلاً دون JavaScript.
const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: 0.12 });
  revealItems.forEach((el) => observer.observe(el));
} else {
  revealItems.forEach((el) => el.classList.add("visible"));
}

// نموذج التواصل: تحقق كامل قبل أي إرسال، ولا ادعاء إرسال لم يحدث.
const form = document.getElementById("contact-form");
if (form) {
  const status = document.getElementById("form-status");
  const fields = {
    name: document.getElementById("contact-name"),
    email: document.getElementById("contact-email"),
    message: document.getElementById("contact-message"),
  };
  const fail = (field, text) => {
    status.textContent = text;
    status.className = "form-status err";
    field.setAttribute("aria-invalid", "true");
    field.focus();
  };
  form.addEventListener("input", (event) => {
    event.target.removeAttribute("aria-invalid");
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const name = fields.name.value.trim();
    const email = fields.email.value.trim();
    const message = fields.message.value.trim();
    if (!form.checkValidity() || name.length < 2) {
      fail(fields.name, "فضلاً اكتب اسمك الكريم (حرفان على الأقل).");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      fail(fields.email, "فضلاً اكتب بريداً إلكترونياً صحيحاً للرد عليك.");
      return;
    }
    if (message.length < 10) {
      fail(fields.message, "فضلاً اكتب رسالة أوضح (١٠ أحرف على الأقل).");
      return;
    }
    const submitBtn = form.querySelector('[type="submit"]');
    submitBtn.disabled = true;
    try {
      if (ENDPOINT) {
        const response = await fetch(ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, message }),
        });
        if (!response.ok) throw new Error("endpoint " + response.status);
        status.textContent = "وصلت رسالتك بنجاح، شكراً لتواصلك. سنرد قريباً.";
        status.className = "form-status ok";
        form.reset();
      } else if (CONTACT_EMAIL) {
        const subject = encodeURIComponent("رسالة من الموقع: " + name);
        const body = encodeURIComponent(message + "\n\n— " + name + " (" + email + ")");
        window.location.href =
          "mailto:" + CONTACT_EMAIL + "?subject=" + subject + "&body=" + body;
        status.textContent =
          "فتحنا بريدك بمسودة جاهزة؛ اضغط إرسال هناك لإتمام الرسالة.";
        status.className = "form-status ok";
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(
          name + " (" + email + ")\n" + message);
        status.textContent =
          "نُسخت رسالتك إلى الحافظة؛ الصقها في أي وسيلة تواصل لإرسالها، " +
          "فلا يوجد خادم استقبال مضبوط لهذا الموقع بعد.";
        status.className = "form-status ok";
      } else {
        status.textContent =
          "تعذّر النسخ التلقائي؛ انسخ رسالتك يدوياً وأرسلها لنا.";
        status.className = "form-status err";
      }
    } catch (error) {
      status.textContent =
        "تعذّر الإرسال الآن؛ تحقق من اتصالك وحاول مرة أخرى.";
      status.className = "form-status err";
    } finally {
      submitBtn.disabled = false;
    }
  });
}


// بحث وفلترة الدليل: بحث فوري بالاسم والوصف + فلترة بالتصنيف.
const venueSearch = document.getElementById("venue-search");
const venueCards = Array.from(document.querySelectorAll(".venue-card"));
const venueChips = Array.from(document.querySelectorAll(".chip"));
const resultsCount = document.getElementById("results-count");
const emptyState = document.getElementById("empty-state");
let activeFilter = "الكل";
function applyDirectoryFilter() {
  const q = (venueSearch ? venueSearch.value : "").trim().toLowerCase();
  let shown = 0;
  venueCards.forEach((card) => {
    const okCat = activeFilter === "الكل" ||
      card.dataset.category === activeFilter;
    const okText = !q ||
      (card.dataset.search || "").toLowerCase().includes(q);
    const show = okCat && okText;
    card.hidden = !show;
    if (show) shown += 1;
  });
  if (resultsCount) {
    resultsCount.textContent = "الأماكن المعروضة: " + shown;
  }
  if (emptyState) emptyState.hidden = shown !== 0;
}
if (venueSearch) {
  venueSearch.addEventListener("input", applyDirectoryFilter);
}
venueChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    activeFilter = chip.dataset.filter || "الكل";
    venueChips.forEach((c) => c.setAttribute(
      "aria-pressed", String(c === chip)));
    applyDirectoryFilter();
  });
});
applyDirectoryFilter();
