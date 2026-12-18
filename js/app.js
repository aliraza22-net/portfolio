(function () {
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  var button = document.querySelector(".menu-btn");
  var nav = document.getElementById("nav");
  if (button && nav) {
    button.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      button.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("open");
        button.setAttribute("aria-expanded", "false");
      });
    });
  }

  var links = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]'));
  var sections = links
    .map(function (link) { return document.querySelector(link.getAttribute("href")); })
    .filter(Boolean);

  function highlight() {
    var pos = window.scrollY + 120;
    var current = sections[0];
    sections.forEach(function (section) {
      if (section.offsetTop <= pos) current = section;
    });
    links.forEach(function (link) {
      link.classList.toggle("active", current && link.getAttribute("href") === "#" + current.id);
    });
  }

  var progress = document.getElementById("scroll-progress");
  function updateProgress() {
    if (!progress) return;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? window.scrollY / max : 0;
    progress.style.width = Math.min(100, Math.max(0, ratio * 100)) + "%";
  }

  window.addEventListener("scroll", function () {
    highlight();
    updateProgress();
  }, { passive: true });
  highlight();
  updateProgress();

  var reveals = document.querySelectorAll(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.16, rootMargin: "0px 0px -8% 0px" });
    reveals.forEach(function (el) { observer.observe(el); });
  }

  var counters = document.querySelectorAll("[data-count]");
  function setCount(el, value) {
    el.textContent = String(value) + (el.getAttribute("data-suffix") || "");
  }
  if (reduceMotion) {
    counters.forEach(function (el) {
      setCount(el, Number(el.getAttribute("data-count")));
    });
  } else {
    counters.forEach(function (el) {
      var target = Number(el.getAttribute("data-count"));
      var start = null;
      var duration = 900;
      function tick(now) {
        if (start === null) start = now;
        var t = Math.min(1, (now - start) / duration);
        var eased = 1 - Math.pow(1 - t, 3);
        setCount(el, Math.round(target * eased));
        if (t < 1) requestAnimationFrame(tick);
      }
      setCount(el, 0);
      requestAnimationFrame(tick);
    });
  }
})();
