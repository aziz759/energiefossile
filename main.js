document.addEventListener("DOMContentLoaded", function () {
  // Loader
  setTimeout(function () {
    var loader = document.getElementById("loader");
    if (loader) {
      loader.style.opacity = "0";
      setTimeout(function () {
        loader.remove();
      }, 500);
    }
  }, 1200);

  // Scroll Progress
  window.addEventListener("scroll", function () {
    var winScroll =
      document.body.scrollTop || document.documentElement.scrollTop;
    var height =
      document.documentElement.scrollHeight -
      document.documentElement.clientHeight;
    var scrolled = (winScroll / height) * 100;
    var progress = document.getElementById("scroll-progress");
    if (progress) progress.style.width = scrolled + "%";
  });

  // Theme Toggle
  var themeToggle = document.getElementById("theme-toggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var html = document.documentElement;
      if (html.getAttribute("data-theme") === "dark") {
        html.setAttribute("data-theme", "light");
      } else {
        html.setAttribute("data-theme", "dark");
      }
    });
  }

  // Intersection Observer for fade-in animations
  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");

          // Trigger counters if they are inside the element
          var counters = entry.target.querySelectorAll(".counter");
          counters.forEach(function (counter) {
            if (!counter.classList.contains("counted")) {
              counter.classList.add("counted");
              var target = parseInt(counter.getAttribute("data-target"), 10);
              var duration = 2000; // ms
              var step = target / (duration / 16);
              var current = 0;

              var updateCounter = function () {
                current += step;
                if (current < target) {
                  counter.innerText = Math.ceil(current).toLocaleString();
                  requestAnimationFrame(updateCounter);
                } else {
                  counter.innerText = target.toLocaleString();
                }
              };
              updateCounter();
            }
          });
        }
      });
    },
    { threshold: 0.15 },
  );

  var fadeElements = document.querySelectorAll(".fade-in");
  for (var i = 0; i < fadeElements.length; i++) {
    observer.observe(fadeElements[i]);
  }

  // Particles Canvas
  var canvas = document.getElementById("particles-canvas");
  if (canvas) {
    var ctx = canvas.getContext("2d");
    var width, height;
    var particles = [];

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }
    window.addEventListener("resize", resize);
    resize();

    function Particle() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.vx = (Math.random() - 0.5) * 0.8;
      this.vy = (Math.random() - 0.5) * 0.8;
      this.size = Math.random() * 2.5 + 1;
      this.color = Math.random() > 0.5 ? "#3b82f6" : "#f59e0b";
    }

    Particle.prototype.update = function () {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < 0 || this.x > width) this.vx *= -1;
      if (this.y < 0 || this.y > height) this.vy *= -1;
    };

    Particle.prototype.draw = function () {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.globalAlpha = 0.6;
      ctx.fill();
    };

    for (var j = 0; j < 60; j++) {
      particles.push(new Particle());
    }

    function animateParticles() {
      ctx.clearRect(0, 0, width, height);
      for (var k = 0; k < particles.length; k++) {
        particles[k].update();
        particles[k].draw();
      }
      requestAnimationFrame(animateParticles);
    }
    animateParticles();
  }

  // Simulator
  var burnBtn = document.getElementById("burn-btn");
  var simCo2 = document.getElementById("sim-co2");
  var simTemp = document.getElementById("sim-temp");
  var simWarning = document.getElementById("sim-warning");
  var co2 = 0;
  var temp = 0;

  if (burnBtn) {
    burnBtn.addEventListener("click", function () {
      co2 += Math.floor(Math.random() * 50) + 20;
      temp += 0.08;

      simCo2.innerHTML = co2 + " <span>Tonnes de CO2</span>";
      simTemp.innerHTML =
        "+" +
        temp.toFixed(2) +
        "°C <span>Augmentation de la Température</span>";

      if (temp > 1.5) {
        simWarning.innerText =
          "AVERTISSEMENT CRITIQUE : Seuil de 1,5°C dépassé ! Dommages climatiques irréversibles.";
        simWarning.style.color = "#ef4444";
      } else if (temp > 0.5) {
        simWarning.innerText =
          "Attention : Les températures augmentent rapidement.";
        simWarning.style.color = "#f59e0b";
      }
    });
  }

  // Lightbox
  var lightbox = document.getElementById("lightbox");
  if (lightbox) {
    var lightboxImg = lightbox.querySelector("img");
    var galleryImages = document.querySelectorAll(".gallery-item img");

    for (var l = 0; l < galleryImages.length; l++) {
      galleryImages[l].addEventListener("click", function (e) {
        lightboxImg.src = e.target.src;
        lightbox.classList.add("active");
      });
    }

    lightbox.addEventListener("click", function () {
      lightbox.classList.remove("active");
    });
  }

  // Quiz Logic

  var currentQuestion = 0;
  var score = 0;

  var questionText = document.getElementById("question-text");
  var optionsContainer = document.getElementById("options-container");
  var quizFeedback = document.getElementById("quiz-feedback");
  var nextBtn = document.getElementById("next-btn");
  var quizContainer = document.getElementById("quiz-container");
  var quizResult = document.getElementById("quiz-result");
  var scoreText = document.getElementById("score-text");
  var restartBtn = document.getElementById("restart-btn");

  function loadQuestion() {
    if (!questionText) return;

    var q = quizData[currentQuestion];
    questionText.innerText = currentQuestion + 1 + ". " + q.question;
    optionsContainer.innerHTML = "";
    quizFeedback.innerText = "";
    nextBtn.style.display = "none";

    for (var i = 0; i < q.options.length; i++) {
      var btn = document.createElement("button");
      btn.innerText = q.options[i];
      btn.className = "quiz-option";
      // Styling for quiz options
      btn.style.padding = "1rem";
      btn.style.border = "1px solid var(--glass-border)";
      btn.style.borderRadius = "8px";
      btn.style.background = "var(--glass-bg)";
      btn.style.color = "var(--text-color)";
      btn.style.cursor = "pointer";
      btn.style.fontSize = "1rem";
      btn.style.transition = "all 0.3s";
      btn.style.textAlign = "left";

      btn.onmouseover = function () {
        this.style.background = "var(--card-hover)";
      };
      btn.onmouseout = function () {
        this.style.background = "var(--glass-bg)";
      };

      btn.onclick = (function (index) {
        return function () {
          checkAnswer(index);
        };
      })(i);

      optionsContainer.appendChild(btn);
    }
  }

  function checkAnswer(selectedIndex) {
    var q = quizData[currentQuestion];
    var options = optionsContainer.children;

    // Disable all options
    for (var i = 0; i < options.length; i++) {
      options[i].disabled = true;
      options[i].style.cursor = "default";
      options[i].onmouseover = null;
      options[i].onmouseout = null;
    }

    if (selectedIndex === q.correct) {
      options[selectedIndex].style.background = "rgba(16, 185, 129, 0.2)";
      options[selectedIndex].style.borderColor = "#10b981";
      quizFeedback.innerText = "✅ Bonne réponse ! " + q.explanation;
      quizFeedback.style.color = "#10b981";
      score++;
    } else {
      options[selectedIndex].style.background = "rgba(239, 68, 68, 0.2)";
      options[selectedIndex].style.borderColor = "#ef4444";
      options[q.correct].style.background = "rgba(16, 185, 129, 0.2)";
      options[q.correct].style.borderColor = "#10b981";
      quizFeedback.innerText = "❌ Mauvaise réponse. " + q.explanation;
      quizFeedback.style.color = "#ef4444";
    }

    nextBtn.style.display = "block";
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", function () {
      currentQuestion++;
      if (currentQuestion < quizData.length) {
        loadQuestion();
      } else {
        showResults();
      }
    });
  }

  function showResults() {
    quizContainer.style.display = "none";
    quizResult.style.display = "block";
    scoreText.innerText =
      "Vous avez obtenu " + score + " sur " + quizData.length + " !";
  }

  if (restartBtn) {
    restartBtn.addEventListener("click", function () {
      currentQuestion = 0;
      score = 0;
      quizContainer.style.display = "block";
      quizResult.style.display = "none";
      loadQuestion();
    });
  }

  // Initialize quiz
  loadQuestion();
});
