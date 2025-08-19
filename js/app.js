'use strict';

gsap.registerPlugin(ScrollTrigger);
document.addEventListener('DOMContentLoaded', () => {
  const startSplineOnScroll = () => {
    const container = document.querySelector('.intro-home__spline');
    if (!container) return;
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const url = container.getAttribute('data-url');
          const spline = document.createElement('spline-viewer');
          spline.setAttribute('url', url);
          container.appendChild(spline);
          obs.unobserve(container);
        }
      });
    }, {
      threshold: 0.1
    });
    observer.observe(container);
  };
  const startNumbersSplineOnScroll = () => {
    const container = document.querySelector('.numbers-home__canvas');
    if (!container) return;
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const url = container.getAttribute('data-url');
          const spline = document.createElement('spline-viewer');
          spline.setAttribute('url', url);
          spline.setAttribute('loading', 'lazy'); // дополнительная ленивость
          container.appendChild(spline);
          obs.unobserve(container);
        }
      });
    }, {
      threshold: 0.1
    });
    observer.observe(container);
  };
  const animateAboutHomeFunc = () => {
    const ACCORDION_SELECTOR = '.about-home__accordion';
    const ITEM_SELECTOR = '.about-home__item';
    const LINE_SELECTOR = '.about-home__progress';
    const NAME_SELECTOR = '.about-home__name';
    const INTERVAL = 7000;
    const accordion = document.querySelector(ACCORDION_SELECTOR);
    if (!accordion) return;
    const items = Array.from(accordion.querySelectorAll(ITEM_SELECTOR));
    let currentIndex = items.findIndex(item => item.classList.contains('active'));
    if (currentIndex === -1) currentIndex = 0;
    let intervalId = null;
    let gsapTweens = [];
    function resetItems() {
      gsapTweens.forEach(tween => tween.kill());
      gsapTweens = [];
      items.forEach((item, i) => {
        const content = item.querySelector('.about-home__content');
        if (i === currentIndex) {
          item.classList.add('active');
          content.style.maxHeight = content.scrollHeight + 'px';
        } else {
          item.classList.remove('active');
          content.style.maxHeight = null;
        }
        const line = item.querySelector(LINE_SELECTOR);
        if (line) {
          gsap.set(line, {
            width: '0%'
          });
        }
      });
    }
    function animateProgress(line) {
      if (!line) return;
      gsapTweens.forEach(tween => tween.kill());
      gsapTweens = [];
      gsap.set(line, {
        width: '0%'
      });
      const tween = gsap.to(line, {
        width: '100%',
        duration: INTERVAL / 1000,
        ease: 'linear'
      });
      gsapTweens.push(tween);
    }
    function openItem(index) {
      if (index < 0 || index >= items.length) return;
      if (index === currentIndex) return;
      const prevItem = items[currentIndex];
      const prevContent = prevItem.querySelector('.about-home__content');
      if (prevContent) prevContent.style.maxHeight = null;
      prevItem.classList.remove('active');
      const prevLine = prevItem.querySelector(LINE_SELECTOR);
      if (prevLine) {
        gsap.set(prevLine, {
          width: '0%'
        });
      }
      const newItem = items[index];
      const newContent = newItem.querySelector('.about-home__content');
      if (newContent) newContent.style.maxHeight = newContent.scrollHeight + 'px';
      newItem.classList.add('active');
      const line = newItem.querySelector(LINE_SELECTOR);
      animateProgress(line);
      currentIndex = index;
    }
    function startAutoSwitch() {
      if (intervalId) clearInterval(intervalId);
      intervalId = setInterval(() => {
        const nextIndex = (currentIndex + 1) % items.length;
        openItem(nextIndex);
      }, INTERVAL);
    }
    resetItems();
    const firstLine = items[currentIndex].querySelector(LINE_SELECTOR);
    animateProgress(firstLine);
    startAutoSwitch();
    items.forEach((item, i) => {
      const name = item.querySelector(NAME_SELECTOR);
      if (!name) return;
      name.style.cursor = 'pointer';
      name.addEventListener('click', () => {
        openItem(i);
        startAutoSwitch();
      });
    });
  };
  const animateFirstAboutHomeItemOnly = () => {
    const ACCORDION_SELECTOR = '.about-home__accordion';
    const ITEM_SELECTOR = '.about-home__item';
    const LINE_SELECTOR = '.about-home__progress';
    const accordion = document.querySelector(ACCORDION_SELECTOR);
    if (!accordion) return;
    const items = Array.from(accordion.querySelectorAll(ITEM_SELECTOR));
    if (items.length === 0) return;
    items.forEach(item => {
      item.classList.remove('active');
      const content = item.querySelector('.about-home__content');
      if (content) content.style.maxHeight = null;
      const line = item.querySelector(LINE_SELECTOR);
      if (line) gsap.set(line, {
        width: '0%'
      });
    });
    const firstItem = items[0];
    firstItem.classList.add('active');
    const content = firstItem.querySelector('.about-home__content');
    if (content) content.style.maxHeight = content.scrollHeight + 'px';
  };
  const initAboutHomeAnimationOnScroll = () => {
    const about = document.querySelector('.about-home');
    if (!about) return;
    let hasStarted = false;
    ScrollTrigger.create({
      trigger: about,
      start: "top 80%",
      once: true,
      id: "triggerHome",
      onEnter: () => {
        if (!hasStarted) {
          animateAboutHomeFunc();
          hasStarted = true;
        }
      }
    });
  };
  const initHeroHomeAnimation = () => {
    let mm = gsap.matchMedia();
    const intro = document.querySelector('.intro-home');
    const about = document.querySelector('.about-home');
    const aboutImage = document.querySelector('.about-home__faq-image img');
    const aboutTrigger = document.querySelector('.about-home__faq-image');
    if (!intro || !about) return;
    mm.add("(min-width: 1024px)", () => {
      if (aboutImage) {
        gsap.to(aboutImage, {
          yPercent: -10,
          scale: 1.2,
          ease: "none",
          scrollTrigger: {
            trigger: aboutTrigger,
            start: "bottom bottom",
            end: "top top",
            scrub: true
          }
        });
      }
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: intro,
          start: "top top",
          scrub: true,
          pin: true,
          pinSpacing: false,
          anticipatePin: 1
        }
      });
      tl.to(about, {
        y: 0,
        ease: "none"
      });
      return () => {
        tl.scrollTrigger?.kill();
        tl.kill();
      };
    });
  };
  const animateHeader = () => {
    const header = document.querySelector('header');
    const sections = document.querySelectorAll('[data-header]');
    let lastScroll = window.scrollY;
    ScrollTrigger.create({
      start: 0,
      onUpdate: self => {
        const scrollY = self.scroll();
        if (scrollY === 0) {
          header.classList.remove('hide');
        } else if (scrollY > lastScroll) {
          header.classList.add('hide');
        } else if (scrollY < lastScroll) {
          header.classList.remove('hide');
        }
        lastScroll = scrollY;
        let currentTheme = null;
        sections.forEach(section => {
          const rect = section.getBoundingClientRect();
          const offset = 50;
          if (rect.top <= offset && rect.bottom > offset) {
            currentTheme = section.dataset.header;
          }
        });
        header.classList.remove('light', 'dark', 'normal');
        if (currentTheme === 'light') {
          header.classList.add('light');
        } else if (currentTheme === 'dark') {
          header.classList.add('dark');
        } else if (currentTheme === 'dark') {
          header.classList.add('normal');
        }
      }
    });
  };
  const animateHeaderMenu = () => {
    const menuItems = document.querySelectorAll('.header-menu__item.has-children');
    menuItems.forEach(item => {
      const link = item.querySelector('.header-menu__link');
      const submenu = item.querySelector('.header-menu__level2');
      if (link && submenu) {
        link.addEventListener('click', function (e) {
          e.preventDefault();
          const isActive = item.classList.contains('active');
          menuItems.forEach(i => {
            i.classList.remove('active');
            const sub = i.querySelector('.header-menu__level2');
            if (sub) sub.style.maxHeight = null;
          });
          if (!isActive) {
            item.classList.add('active');
            submenu.style.maxHeight = submenu.scrollHeight + 'px';
          }
        });
        if (item.classList.contains('active')) {
          submenu.style.maxHeight = submenu.scrollHeight + 'px';
        }
      }
    });
    const headerClose = document.querySelector('.header-menu__close');
    const headerOpen = document.querySelector('.header__burger');
    const headerMenu = document.querySelector('.header-menu');
    const header = document.querySelector('.header');
    headerClose.addEventListener('click', e => {
      e.preventDefault();
      headerMenu.classList.toggle('active');
      document.body.classList.remove('no-scroll');
    });
    headerOpen.addEventListener('click', e => {
      e.preventDefault();
      headerMenu.classList.toggle('active');
      document.body.classList.add('no-scroll');
    });
    const dropLinks = document.querySelectorAll('.header__link.has-drop');
    dropLinks.forEach(link => {
      link.addEventListener('mouseenter', () => {
        dropLinks.forEach(l => l.classList.remove('is-open'));
        link.classList.add('is-open');
        header.classList.add('white');
      });
      link.addEventListener('mouseleave', () => {
        link.classList.remove('is-open');
        header.classList.remove('white');
      });
    });
    window.addEventListener('scroll', () => {
      dropLinks.forEach(link => link.classList.remove('is-open'));
      header.classList.remove('white');
    });
    document.addEventListener('click', e => {
      if (![...dropLinks].some(link => link.contains(e.target))) {
        dropLinks.forEach(link => link.classList.remove('is-open'));
        header.classList.remove('white');
      }
    });
  };
  const initLogoAnimation = () => {
    const duration = 25;
    const animateTracks = (leftSelector, rightSelector) => {
      const leftTrack = document.querySelector(leftSelector);
      const rightTrack = document.querySelector(rightSelector);
      if (leftTrack) {
        gsap.killTweensOf(leftTrack);
        const leftWidth = leftTrack.scrollWidth / 3;
        gsap.fromTo(leftTrack, {
          x: 0
        }, {
          x: `-=${leftWidth}`,
          duration: duration,
          ease: 'linear',
          repeat: -1
        });
      }
      if (rightTrack) {
        gsap.killTweensOf(rightTrack);
        const rightWidth = rightTrack.scrollWidth / 3;
        gsap.fromTo(rightTrack, {
          x: `-${rightWidth}`
        }, {
          x: 0,
          duration: duration,
          ease: 'linear',
          repeat: -1
        });
      }
    };
    const killAllAnimations = () => {
      const allTracks = document.querySelectorAll('.intro-home__logos-track.left, .intro-home__logos-track.right');
      allTracks.forEach(track => gsap.killTweensOf(track));
    };
    const animateLogosResponsive = () => {
      killAllAnimations();
      animateTracks('.intro-home__logos-track.left', '.intro-home__logos-track.right');
    };
    animateLogosResponsive();
  };
  const initFaqAnimation = () => {
    const faqItems = document.querySelectorAll('.faq-home__item');
    if (!faqItems?.length) return;
    const recalcActiveItemHeight = () => {
      const activeItem = document.querySelector('.faq-home__item.active');
      if (activeItem) {
        const description = activeItem.querySelector('.faq-home__description');
        description.style.maxHeight = description.scrollHeight + 'px';
      }
    };
    faqItems.forEach(item => {
      const description = item.querySelector('.faq-home__description');
      if (item.classList.contains('active')) {
        description.style.maxHeight = description.scrollHeight + 'px';
        description.style.opacity = '1';
      }
      item.addEventListener('click', function () {
        const isActive = item.classList.contains('active');
        faqItems.forEach(el => {
          el.classList.remove('active');
          const desc = el.querySelector('.faq-home__description');
          desc.style.maxHeight = null;
          desc.style.opacity = '0';
        });
        if (!isActive) {
          item.classList.add('active');
          description.style.maxHeight = description.scrollHeight + 'px';
          description.style.opacity = '1';
        }
      });
    });
    window.addEventListener('resize', recalcActiveItemHeight);
  };
  function scrollToDuration(target, duration = 200, callback) {
    const start = window.pageYOffset || document.documentElement.scrollTop;
    const distance = target - start;
    const startTime = performance.now();
    function step(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // easeInOutQuad
      const eased = progress < 0.5 ? 2 * progress * progress : -1 + (4 - 2 * progress) * progress;
      const current = start + distance * eased;
      window.scrollTo(0, current);
      if (progress < 1) {
        requestAnimationFrame(step);
      } else if (callback) {
        callback();
      }
    }
    requestAnimationFrame(step);
  }
  const animSvgLeverage = () => {
    const path = document.getElementById("motionPath");
    const g = document.getElementById("movingGroup");
    const tooltip = document.querySelector(".leverage-home__tooltip");
    const tooltipText = tooltip?.querySelector(".leverage-home__tooltip-content");
    const groups = document.querySelectorAll(".leverage-home__svg g.line-svg");
    if (!path || !g || groups.length === 0) return console.error("SVG элементы не найдены");
    const totalLength = path.getTotalLength();
    const offset = {
      x: 76,
      y: 85
    };

    // создаём объект состояния для GSAP
    const state = {
      progress: 0
    };
    const updateG = pos => {
      const clamped = Math.min(Math.max(pos, 0), totalLength);
      const pt = path.getPointAtLength(clamped);
      g.setAttribute("transform", `translate(${pt.x - offset.x}, ${pt.y - offset.y})`);
      state.progress = clamped;
    };

    // автопробег по пути
    gsap.to(state, {
      progress: totalLength,
      duration: 3,
      ease: "power1.inOut",
      onUpdate: () => updateG(state.progress)
    });

    // находим ближайшую длину пути к точке
    const findClosestLength = (x, y, samples = 500) => {
      let best = 0,
        minDist = Infinity;
      for (let i = 0; i <= samples; i++) {
        const len = i / samples * totalLength;
        const pt = path.getPointAtLength(len);
        const dist = (pt.x - x) ** 2 + (pt.y - y) ** 2;
        if (dist < minDist) {
          minDist = dist;
          best = len;
        }
      }
      return best;
    };
    const moveTo = target => {
      // убиваем все текущие анимации progress
      gsap.killTweensOf(state);
      const distance = Math.abs(target - state.progress);
      if (distance === 0) return;
      const speed = 300; // пикселей пути в секунду
      const duration = distance / speed;
      gsap.to(state, {
        progress: target,
        duration: duration,
        ease: "power1.inOut",
        onUpdate: () => updateG(state.progress)
      });
    };
    groups.forEach(group => {
      const line = group.querySelector("line");
      const circle = group.querySelector(".movingCircle");
      if (!line || !circle) return;
      const rect = g; // movingGroup

      group.addEventListener("mouseenter", () => {
        line.dataset.prevStroke = line.getAttribute("stroke") || "#FF4142";
        line.dataset.prevStrokeWidth = line.getAttribute("stroke-width") || "1";
        line.setAttribute("stroke", "#626BF7");
        line.setAttribute("stroke-width", "2");
        groups.forEach(g => g.querySelector(".movingCircle")?.classList.remove("active-dot"));
        circle.classList.add("active-dot");
        rect.classList.add("active-dot");
        const cx = parseFloat(circle.getAttribute("cx"));
        const cy = parseFloat(circle.getAttribute("cy"));
        moveTo(findClosestLength(cx, cy));
        const text = group.dataset.text;
        if (text) {
          tooltipText.innerHTML = text;
          const rectCircle = circle.getBoundingClientRect();
          const tooltipX = rectCircle.left + rectCircle.width / 2 - tooltip.offsetWidth / 2;
          const tooltipY = line.getBoundingClientRect().top + line.getBoundingClientRect().height / 2 - tooltip.offsetHeight / 2;
          tooltip.style.left = `${tooltipX}px`;
          tooltip.style.top = `${tooltipY}px`;
          tooltip.classList.add("active");
        }
      });
      group.addEventListener("mouseleave", () => {
        line.setAttribute("stroke", line.dataset.prevStroke);
        line.setAttribute("stroke-width", line.dataset.prevStrokeWidth);
        rect.classList.remove("active-dot");
        tooltip.classList.remove("active");
      });
    });
  };
  const animSvgLeverageMob = () => {
    let currentTween = null;
    const path = document.getElementById("motionPathMob");
    const g = document.getElementById("movingGroupMob");
    const tooltip = document.querySelector(".leverage-home__tooltip");
    const tooltipText = tooltip?.querySelector(".leverage-home__tooltip-content");
    const tooltipClose = tooltip?.querySelector(".leverage-home__tooltip-close");
    const svgElement = document.querySelector(".leverage-home__mob");
    const groups = document.querySelectorAll(".leverage-home__mob .line-svg");
    if (!path || !g || groups.length === 0) {
      return console.error("SVG элементы не найдены");
    }
    const totalLength = path.getTotalLength();
    const offset = {
      x: 35,
      y: 52
    };

    // Создаём объект для GSAP
    const state = {
      progress: 0
    };

    // Предвычисляем точки пути для быстрого поиска ближайшей точки
    const pathPoints = [];
    for (let i = 0; i <= totalLength; i += 5) {
      pathPoints.push(path.getPointAtLength(i));
    }
    const findClosestPoint = (x, y) => {
      let best = 0,
        minDist = Infinity;
      pathPoints.forEach((pt, idx) => {
        const d = (pt.x - x) ** 2 + (pt.y - y) ** 2;
        if (d < minDist) {
          minDist = d;
          best = idx * 5;
        }
      });
      return best;
    };
    const updateG = pos => {
      const clamped = Math.min(Math.max(pos, 0), totalLength);
      const pt = path.getPointAtLength(clamped);
      g.setAttribute("transform", `translate(${pt.x - offset.x}, ${pt.y - offset.y})`);
      state.progress = clamped;
    };

    // Автопробег по пути при инициализации
    currentTween = gsap.to(state, {
      progress: totalLength,
      duration: 3,
      ease: "power1.inOut",
      onUpdate: () => updateG(state.progress)
    });
    const moveTo = target => {
      if (currentTween) currentTween.kill();
      currentTween = gsap.to(state, {
        progress: target,
        duration: 1,
        ease: "power1.inOut",
        onUpdate: () => updateG(state.progress)
      });
    };

    // Клики по точкам
    groups.forEach(group => {
      const el = group.querySelector(".movingCircle");
      if (!el) return;
      groups.forEach(group => {
        const el = group.querySelector(".movingCircle");
        if (!el) return;
        group.addEventListener("click", e => {
          e.stopPropagation();
          groups.forEach(g => g.classList.remove("active-dot"));
          group.classList.add("active-dot");
          const [tx, ty] = (group.dataset.transform || "0,0").split(",").map(Number);
          const cx = (el.tagName === "circle" ? parseFloat(el.getAttribute("cx")) : parseFloat(el.getAttribute("x"))) + tx;
          const cy = (el.tagName === "circle" ? parseFloat(el.getAttribute("cy")) : parseFloat(el.getAttribute("y"))) + ty;
          const closest = findClosestPoint(cx, cy);
          moveTo(closest);
          const tooltipTextContent = group?.dataset.text || "";
          if (tooltipTextContent) {
            tooltipText.innerHTML = tooltipTextContent;
            const rect = svgElement.getBoundingClientRect();
            const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
            const targetScroll = scrollTop + rect.top - window.innerHeight / 2 + rect.height / 2;
            scrollToDuration(targetScroll, 200, () => {
              const newRect = svgElement.getBoundingClientRect();
              svgElement.classList.add("active");
              tooltip.style.left = `${newRect.left + newRect.width / 2 - tooltip.offsetWidth / 2}px`;
              tooltip.style.top = `${newRect.top + newRect.height / 2 - tooltip.offsetHeight / 2}px`;
              tooltip.classList.add("active");
              document.body.classList.add('no-scroll');
            });
          }
        });
      });
    });

    // Закрытие тултипа
    const closeTooltip = () => {
      tooltip.classList.remove("active");
      svgElement.classList.remove("active");
      document.body.classList.remove('no-scroll');
    };
    tooltipClose?.addEventListener("click", closeTooltip);
    window.addEventListener("resize", closeTooltip);
  };
  const animLeverageOnScroll = () => {
    ScrollTrigger.create({
      trigger: ".leverage-home__svg",
      start: "top 90%",
      once: true,
      onEnter: () => {
        animSvgLeverage();
        animSvgLeverageMob();
      }
    });
  };
  const smoothScrollTo = targetY => {
    const startY = window.scrollY;
    const distance = targetY - startY;
    const duration = Math.min(1500, Math.max(500, Math.abs(distance) * 0.5));
    let startTime = null;
    function step(currentTime) {
      if (!startTime) startTime = currentTime;
      const timeElapsed = currentTime - startTime;
      const progress = Math.min(timeElapsed / duration, 1);
      const ease = progress < 0.5 ? 2 * progress * progress : -1 + (4 - 2 * progress) * progress;
      window.scrollTo(0, startY + distance * ease);
      if (timeElapsed < duration) {
        requestAnimationFrame(step);
      }
    }
    requestAnimationFrame(step);
  };
  const initSmoothScrollTarget = () => {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function (e) {
        const targetId = this.getAttribute('href');
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
          e.preventDefault();
          const targetPosition = targetElement.getBoundingClientRect().top + window.scrollY;
          smoothScrollTo(targetPosition);
        }
      });
    });
  };
  animateHeader();
  initHeroHomeAnimation();
  animateFirstAboutHomeItemOnly();
  initAboutHomeAnimationOnScroll();
  animateHeaderMenu();
  initLogoAnimation();
  initFaqAnimation();
  initSmoothScrollTarget();
  animLeverageOnScroll();
  startSplineOnScroll();
  startNumbersSplineOnScroll();
});
// $(document).ready(function () {
//
// })
//# sourceMappingURL=app.js.map
