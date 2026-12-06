(function () {
  var d = document;
  var r = d.documentElement;
  var RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var FINE = matchMedia("(hover: hover) and (pointer: fine)").matches;

  d.getElementById("yr").textContent = new Date().getFullYear();

  /* Theme toggle: dark by default, ignores OS preference, persists in localStorage */
  var themeBtn = d.getElementById("theme");
  function syncThemeBtn() {
    var cur = r.getAttribute("data-theme") || "dark";
    var isDark = cur !== "light";
    themeBtn.setAttribute("aria-pressed", isDark ? "true" : "false");
    var metaTheme = d.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", isDark ? "#060914" : "#f6f8fe");
    }
  }
  syncThemeBtn();

  themeBtn.addEventListener("click", function () {
    var cur = r.getAttribute("data-theme") || "dark";
    var next = cur === "light" ? "dark" : "light";
    r.setAttribute("data-theme", next);
    try {
      localStorage.setItem("theme", next);
    } catch (e) {}
    syncThemeBtn();
  });

  /* Copy portfolio link */
  var copyStatus = d.getElementById("cs");
  function copyUrl(msg) {
    var u = location.href;
    function ok() {
      copyStatus.textContent = msg;
    }
    try {
      navigator.clipboard.writeText(u).then(ok, function () {
        copyStatus.textContent = "Copy this link: " + u;
      });
    } catch (e) {
      copyStatus.textContent = "Copy this link: " + u;
    }
  }

  d.getElementById("copy").addEventListener("click", function () {
    copyUrl("Link copied. Paste it on LinkedIn.");
  });

  /* Share portfolio via Web Share API with clipboard fallback */
  var shareBtn = d.getElementById("share");
  if (shareBtn) {
    shareBtn.addEventListener("click", function () {
      var u = location.href;
      if (navigator.share) {
        navigator.share({
          title: d.title,
          text: "Check out Aryan Bhadoriya's portfolio",
          url: u
        }).then(function () {
          copyStatus.textContent = "Thanks for sharing!";
        }).catch(function (err) {
          if (err && err.name === "AbortError") return;
          copyUrl("Link copied. Ready to share.");
        });
      } else {
        copyUrl("Link copied. Ready to share.");
      }
    });
  }

  /* Duplicate marquee items only when motion is allowed */
  var mq = d.getElementById("mq");
  if (!RM && mq) {
    mq.innerHTML = mq.innerHTML + mq.innerHTML;
  }

  /* One-time letter-by-letter reveal on hero name */
  var heroName = d.getElementById("hero-name");
  if (heroName && !RM) {
    var text = heroName.textContent.trim();
    heroName.textContent = "";
    var frag = d.createDocumentFragment();
    for (var i = 0; i < text.length; i++) {
      var span = d.createElement("span");
      if (text[i] === " ") {
        span.className = "sp";
        span.innerHTML = "&nbsp;";
      } else {
        span.className = "ch";
        span.textContent = text[i];
        span.style.animationDelay = i * 28 + "ms";
      }
      frag.appendChild(span);
    }
    heroName.appendChild(frag);
    setTimeout(function () {
      heroName.textContent = text;
    }, text.length * 28 + 500);
  }

  /* Rotating typewriter */
  var phrases = [
    "web products with AI.",
    "tools students actually use.",
    "apps on top of LLMs."
  ];
  var tw = d.getElementById("tw");
  if (tw) {
    if (RM) {
      tw.textContent = phrases[0];
    } else {
      var pi = 0;
      var ci = phrases[0].length;
      var del = true;
      function tick() {
        var s = phrases[pi];
        ci += del ? -1 : 1;
        tw.textContent = s.slice(0, ci);
        var wait = del ? 30 : 65;
        if (!del && ci === s.length) {
          del = true;
          wait = 1700;
        } else if (del && ci === 0) {
          del = false;
          pi = (pi + 1) % phrases.length;
          wait = 300;
        }
        setTimeout(tick, wait);
      }
      setTimeout(tick, 1700);
    }
  }

  /* Animated terminal */
  var termLines = [
    ["whoami", "aryan bhadoriya"],
    ["cat languages.txt", "java, c++, python"],
    ["cat learning.txt", "llm apis, prompt design, ai apps"],
    ["open codeforge", "live: shipped and still improving"]
  ];
  var termEl = d.getElementById("term");
  function renderRow(idx, instant) {
    var row = d.createElement("div");
    row.innerHTML = '<span class="pr">$ </span><span class="cmd"></span>';
    termEl.appendChild(row);
    var cmd = row.lastChild;
    var k = 0;
    function showOut() {
      var out = d.createElement("div");
      out.className = "out";
      out.textContent = termLines[idx][1];
      termEl.appendChild(out);
      if (idx + 1 < termLines.length) {
        renderRow(idx + 1, instant);
      } else {
        termEl.insertAdjacentHTML("beforeend", '<span class="pr">$ </span><span class="cur"></span>');
      }
    }
    if (instant) {
      cmd.textContent = termLines[idx][0];
      showOut();
      return;
    }
    (function step() {
      if (k <= termLines[idx][0].length) {
        cmd.textContent = termLines[idx][0].slice(0, k++);
        setTimeout(step, 46);
      } else {
        setTimeout(showOut, 320);
      }
    })();
  }
  if (termEl) {
    setTimeout(function () {
      renderRow(0, RM);
    }, RM ? 0 : 600);
  }

  /* Scroll progress bar, aurora parallax, and timeline draw */
  var bar = d.getElementById("bar");
  var aurora = d.getElementById("aurora");
  var timeline = d.getElementById("timeline");
  var scrollTicking = false;

  function onScroll() {
    scrollTicking = false;
    var h = r.scrollHeight - innerHeight;
    var p = h > 0 ? Math.min(1, Math.max(0, scrollY / h)) : 0;
    if (bar) bar.style.transform = "scaleX(" + p + ")";

    if (!RM && aurora) {
      var ay = Math.min(140, scrollY * 0.16);
      aurora.style.setProperty("--ay", ay.toFixed(1) + "px");
    }

    if (timeline) {
      if (RM) {
        timeline.style.setProperty("--tl-p", "1");
      } else {
        var rect = timeline.getBoundingClientRect();
        var vh = innerHeight || 800;
        var start = vh * 0.8;
        var progress = (start - rect.top) / (rect.height || 1);
        progress = Math.min(1, Math.max(0, progress));
        timeline.style.setProperty("--tl-p", progress.toFixed(3));
      }
    }
  }

  addEventListener("scroll", function () {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(onScroll);
    }
  }, { passive: true });
  onScroll();

  /* Staggered scroll reveals */
  r.classList.add("js");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    d.querySelectorAll(".rv").forEach(function (el, idx) {
      el.style.transitionDelay = (idx % 4) * 65 + "ms";
      io.observe(el);
    });
  } else {
    d.querySelectorAll(".rv").forEach(function (el) {
      el.classList.add("in");
    });
  }

  /* Active nav highlight */
  var navLinks = Array.prototype.slice.call(d.querySelectorAll('nav a[href^="#"]'));
  var trackedSections = navLinks
    .map(function (a) { return d.getElementById(a.getAttribute("href").slice(1)); })
    .filter(Boolean);

  if ("IntersectionObserver" in window && trackedSections.length) {
    var navIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var id = entry.target.id;
          navLinks.forEach(function (link) {
            var match = link.getAttribute("href") === "#" + id;
            link.classList.toggle("active", match);
            if (match) {
              link.setAttribute("aria-current", "location");
            } else {
              link.removeAttribute("aria-current");
            }
          });
        }
      });
    }, { rootMargin: "-35% 0px -55% 0px" });
    trackedSections.forEach(function (sec) {
      navIo.observe(sec);
    });
  }

  /* Pointer-only enhancements: cursor glow, magnetic buttons, 3D tilt + spotlight */
  if (FINE && !RM) {
    var glow = d.getElementById("cursor-glow");
    var gx = -999;
    var gy = -999;
    var glowRaf = 0;

    if (glow) {
      d.addEventListener("pointermove", function (e) {
        gx = e.clientX;
        gy = e.clientY;
        if (!glow.classList.contains("active")) glow.classList.add("active");
        if (!glowRaf) {
          glowRaf = requestAnimationFrame(function () {
            glowRaf = 0;
            glow.style.transform = "translate3d(" + gx + "px," + gy + "px,0)";
          });
        }
      }, { passive: true });

      d.addEventListener("pointerleave", function () {
        glow.classList.remove("active");
      });
    }

    d.querySelectorAll(".mag").forEach(function (btn) {
      btn.addEventListener("pointermove", function (e) {
        var q = btn.getBoundingClientRect();
        var dx = ((e.clientX - q.left) / q.width - 0.5) * 10;
        var dy = ((e.clientY - q.top) / q.height - 0.5) * 8;
        btn.style.setProperty("--tx", dx.toFixed(1) + "px");
        btn.style.setProperty("--ty", dy.toFixed(1) + "px");
      });
      btn.addEventListener("pointerleave", function () {
        btn.style.setProperty("--tx", "0px");
        btn.style.setProperty("--ty", "0px");
      });
    });

    d.querySelectorAll(".tilt").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var q = card.getBoundingClientRect();
        var px = (e.clientX - q.left) / q.width;
        var py = (e.clientY - q.top) / q.height;
        var rx = (0.5 - py) * 8;
        var ry = (px - 0.5) * 8;
        card.style.setProperty("--mx", (e.clientX - q.left).toFixed(1) + "px");
        card.style.setProperty("--my", (e.clientY - q.top).toFixed(1) + "px");
        card.style.setProperty("--rx", rx.toFixed(2) + "deg");
        card.style.setProperty("--ry", ry.toFixed(2) + "deg");
      });
      card.addEventListener("pointerleave", function () {
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      });
    });
  }

  /* Hero starfield canvas (capped count, dpr <= 2, pauses offscreen / hidden) */
  var canvas = d.getElementById("stars");
  var topWrap = d.getElementById("top");
  if (canvas && topWrap && !RM) {
    var ctx = canvas.getContext("2d");
    var stars = [];
    var cw = 0;
    var ch = 0;
    var dpr = 1;
    var pointerX = 0.5;
    var pointerY = 0.5;
    var visible = true;
    var rafId = 0;

    function initStars() {
      var rect = topWrap.getBoundingClientRect();
      cw = Math.max(300, Math.floor(rect.width));
      ch = Math.max(300, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(cw * dpr);
      canvas.height = Math.floor(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var count = cw < 640 ? 26 : 52;
      stars = [];
      for (var i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * cw,
          y: Math.random() * ch,
          r: Math.random() * 1.6 + 0.6,
          vx: (Math.random() - 0.5) * 0.16,
          vy: (Math.random() - 0.5) * 0.14,
          a: Math.random() * 0.45 + 0.25,
          depth: Math.random() * 14 + 4
        });
      }
    }

    function starColor() {
      var cur = r.getAttribute("data-theme") || "dark";
      return cur !== "light" ? "163, 180, 218" : "70, 86, 120";
    }

    function drawStars() {
      rafId = 0;
      if (!visible || d.hidden) return;
      ctx.clearRect(0, 0, cw, ch);
      var rgb = starColor();
      var ox = (pointerX - 0.5);
      var oy = (pointerY - 0.5);

      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        s.x += s.vx;
        s.y += s.vy;
        if (s.x < 0) s.x = cw;
        if (s.x > cw) s.x = 0;
        if (s.y < 0) s.y = ch;
        if (s.y > ch) s.y = 0;

        var px = s.x + ox * s.depth;
        var py = s.y + oy * s.depth;
        ctx.fillStyle = "rgba(" + rgb + "," + s.a + ")";
        ctx.beginPath();
        ctx.arc(px, py, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = requestAnimationFrame(drawStars);
    }

    function startStars() {
      if (!rafId && visible && !d.hidden) {
        rafId = requestAnimationFrame(drawStars);
      }
    }

    function stopStars() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    initStars();
    startStars();

    if (FINE) {
      topWrap.addEventListener("pointermove", function (e) {
        var rect = topWrap.getBoundingClientRect();
        pointerX = (e.clientX - rect.left) / (rect.width || 1);
        pointerY = (e.clientY - rect.top) / (rect.height || 1);
      }, { passive: true });
    }

    addEventListener("resize", function () {
      initStars();
    }, { passive: true });

    d.addEventListener("visibilitychange", function () {
      if (d.hidden) stopStars();
      else startStars();
    });

    if ("IntersectionObserver" in window) {
      var starIo = new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) startStars();
        else stopStars();
      });
      starIo.observe(topWrap);
    }
  }
})();
