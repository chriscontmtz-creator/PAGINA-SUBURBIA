/* ======================================================
   Tarjeta Suburbia — interacciones
   ====================================================== */

document.addEventListener("DOMContentLoaded", function () {
  initCopyButtons();
  initCarousel();
});

/* ---------------- copiar con un toque ---------------- */
function initCopyButtons() {
  var buttons = document.querySelectorAll(".copy-btn");

  buttons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var value = btn.getAttribute("data-copy");
      copyToClipboard(value, function (success) {
        showCopyFeedback(btn, success);
      });
    });
  });
}

function copyToClipboard(text, callback) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard
      .writeText(text)
      .then(function () { callback(true); })
      .catch(function () { legacyCopy(text, callback); });
  } else {
    legacyCopy(text, callback);
  }
}

// Respaldo para navegadores o contextos donde el Clipboard API
// no está disponible (por ejemplo, al abrir el archivo directo
// con doble clic, sin servidor).
function legacyCopy(text, callback) {
  var textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.left = "-9999px";
  document.body.appendChild(textarea);
  textarea.select();
  textarea.setSelectionRange(0, textarea.value.length);

  var success = false;
  try {
    success = document.execCommand("copy");
  } catch (err) {
    success = false;
  }

  document.body.removeChild(textarea);
  callback(success);
}

function showCopyFeedback(btn, success) {
  var label = btn.querySelector(".copy-label");
  var original = label.textContent;

  label.textContent = success ? "¡Copiado! ✓" : "No se pudo copiar";
  btn.classList.toggle("copied", success);

  setTimeout(function () {
    label.textContent = original;
    btn.classList.remove("copied");
  }, 1700);
}

/* ---------------- carrusel de pasos ---------------- */
function initCarousel() {
  var track = document.getElementById("track");
  var viewport = document.getElementById("viewport");
  var prevBtn = document.getElementById("prevBtn");
  var nextBtn = document.getElementById("nextBtn");
  var dotsWrap = document.getElementById("dots");

  if (!track) return;

  var slides = Array.prototype.slice.call(track.children);
  var index = 0;

  // generar los puntos de navegación dinámicamente
  slides.forEach(function (_, i) {
    var dot = document.createElement("button");
    dot.type = "button";
    dot.className = "dot";
    dot.setAttribute("aria-label", "Ir al paso " + (i + 1));
    dot.addEventListener("click", function () { goTo(i); });
    dotsWrap.appendChild(dot);
  });

  var dots = Array.prototype.slice.call(dotsWrap.children);

  function update() {
    track.style.transform = "translateX(-" + index * 100 + "%)";

    dots.forEach(function (dot, i) {
      dot.classList.toggle("active", i === index);
    });

    prevBtn.disabled = index === 0;
    nextBtn.disabled = index === slides.length - 1;
  }

  function goTo(i) {
    index = Math.max(0, Math.min(slides.length - 1, i));
    update();
  }

  prevBtn.addEventListener("click", function () { goTo(index - 1); });
  nextBtn.addEventListener("click", function () { goTo(index + 1); });

  // flechas del teclado (accesibilidad en computadora)
  document.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") goTo(index - 1);
    if (e.key === "ArrowRight") goTo(index + 1);
  });

  // swipe táctil (celular)
  var startX = 0;
  var isSwiping = false;

  viewport.addEventListener(
    "touchstart",
    function (e) {
      startX = e.touches[0].clientX;
      isSwiping = true;
    },
    { passive: true }
  );

  viewport.addEventListener(
    "touchend",
    function (e) {
      if (!isSwiping) return;
      var endX = e.changedTouches[0].clientX;
      var delta = endX - startX;

      if (Math.abs(delta) > 40) {
        if (delta < 0) goTo(index + 1);
        else goTo(index - 1);
      }
      isSwiping = false;
    },
    { passive: true }
  );

  update();
}
