(function () {
  var scriptEl = document.currentScript;
  var origin = new URL(scriptEl.src).origin;
  var formUrl = origin + "/form";

  var overlay = null;
  var styleEl = document.createElement("style");
  styleEl.textContent =
    "#lead-form-overlay{position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,0.5);" +
    "backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);" +
    "display:flex;align-items:center;justify-content:center;padding:16px;}" +
    "#lead-form-overlay .lead-form-frame{position:relative;width:100%;max-width:920px;" +
    "height:min(90vh,720px);background:#fff;border-radius:16px;overflow:hidden;" +
    "box-shadow:0 20px 60px rgba(0,0,0,0.3);}" +
    "@media (max-width:640px){#lead-form-overlay{padding:0;}" +
    "#lead-form-overlay .lead-form-frame{max-width:100%;height:100%;border-radius:0;}}";
  document.head.appendChild(styleEl);

  function openOverlay() {
    if (overlay) return;

    overlay = document.createElement("div");
    overlay.setAttribute("id", "lead-form-overlay");

    var frameWrap = document.createElement("div");
    frameWrap.className = "lead-form-frame";

    var closeBtn = document.createElement("button");
    closeBtn.setAttribute("aria-label", "Close");
    closeBtn.innerHTML = "&times;";
    closeBtn.style.cssText =
      "position:absolute;top:8px;right:12px;z-index:1;border:none;background:transparent;" +
      "font-size:28px;line-height:1;cursor:pointer;color:#555;";
    closeBtn.addEventListener("click", closeOverlay);

    var iframe = document.createElement("iframe");
    iframe.src = formUrl;
    iframe.style.cssText = "width:100%;height:100%;border:0;";

    frameWrap.appendChild(closeBtn);
    frameWrap.appendChild(iframe);
    overlay.appendChild(frameWrap);

    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) closeOverlay();
    });

    document.body.appendChild(overlay);
    document.body.style.overflow = "hidden";
  }

  function closeOverlay() {
    if (!overlay) return;
    overlay.remove();
    overlay = null;
    document.body.style.overflow = "";
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeOverlay();
  });

  document.addEventListener("click", function (e) {
    var trigger = e.target.closest(".lead-form-trigger, a[href='#lead-form']");
    if (trigger) {
      e.preventDefault();
      openOverlay();
    }
  });

  window.addEventListener("message", function (event) {
    if (!event.data || event.data.source !== "lead-form") return;
    if (event.data.type === "close") {
      closeOverlay();
    } else if (event.data.type === "redirect" && event.data.payload && event.data.payload.url) {
      window.top.location.href = event.data.payload.url;
    }
  });
})();
