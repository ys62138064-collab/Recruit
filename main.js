(function () {
  'use strict';

  document.documentElement.classList.add('js');

  var slides = Array.prototype.slice.call(document.querySelectorAll('.slide'));
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav a'));
  var badge = document.getElementById('pageBadge');
  var bar = document.getElementById('progressBar');
  var dotsBox = document.getElementById('dots');
  var titles = ['观看模式', '观看边界', '视频案例', '视点状态', '感官通道', '在现方式', '总结'];

  /* ---------- chapter dots ---------- */
  slides.forEach(function (slide, i) {
    var dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', '第 ' + (i + 1) + ' 节：' + titles[i]);
    dot.title = '0' + (i + 1) + ' · ' + titles[i];
    dot.addEventListener('click', function () {
      slide.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    dotsBox.appendChild(dot);
  });
  var dots = Array.prototype.slice.call(dotsBox.children);

  /* ---------- active chapter / progress ---------- */
  var current = -1;
  function setCurrent(index) {
    if (index === current) return;
    current = index;
    var slide = slides[index];
    badge.textContent = slide.dataset.index;
    var key = slide.dataset.nav;
    navLinks.forEach(function (link) {
      link.classList.toggle('is-active', link.dataset.nav === key);
      if (link.dataset.nav === key) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
    dots.forEach(function (dot, i) {
      dot.classList.toggle('is-active', i === index);
      dot.setAttribute('aria-selected', i === index ? 'true' : 'false');
    });
  }

  function update() {
    var line = window.innerHeight * 0.42;
    var index = 0;
    for (var i = 0; i < slides.length; i++) {
      var rect = slides[i].getBoundingClientRect();
      if (rect.top <= line && rect.bottom > line) { index = i; break; }
      if (rect.top <= line) index = i;
    }
    setCurrent(index);
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? window.scrollY / max : 0;
    bar.style.width = Math.min(100, Math.max(0, ratio * 100)) + '%';
  }

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () { update(); ticking = false; });
  }, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('load', update);
  update();

  /* ---------- reveal on scroll ---------- */
  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06 });
    slides.forEach(function (slide) { revealObserver.observe(slide); });
  } else {
    slides.forEach(function (slide) { slide.classList.add('is-visible'); });
  }

  /* ---------- prev / next ---------- */
  function go(offset) {
    var target = slides[Math.min(slides.length - 1, Math.max(0, current + offset))];
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  document.getElementById('prevBtn').addEventListener('click', function () { go(-1); });
  document.getElementById('nextBtn').addEventListener('click', function () { go(1); });

  /* ---------- videos (Desktop - 3.png 的「视频1」「视频2」位置) ---------- */
  var videos = Array.prototype.slice.call(document.querySelectorAll('.video-slot video'));
  Array.prototype.slice.call(document.querySelectorAll('.play-cover')).forEach(function (btn) {
    btn.addEventListener('click', function () {
      var video = document.getElementById(btn.dataset.target);
      videos.forEach(function (other) { if (other !== video && !other.paused) other.pause(); });
      var attempt = video.play();
      if (attempt && typeof attempt.catch === 'function') attempt.catch(function () {});
    });
  });
  videos.forEach(function (video) {
    var slot = video.closest('.video-slot');
    video.addEventListener('play', function () { slot.classList.add('is-playing'); });
    video.addEventListener('pause', function () {
      if (!video.ended) slot.classList.remove('is-playing');
    });
    video.addEventListener('ended', function () {
      slot.classList.remove('is-playing');
      video.currentTime = 0;
    });
  });

  /* ---------- original design drafts lightbox ---------- */
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightboxImg');
  var lightboxCaption = document.getElementById('lightboxCaption');
  var drafts = [1, 2, 3, 4, 5, 6, 7].map(function (i) {
    return {
      src: 'assets/designs/slide-' + i + '.png',
      label: '原始设计稿 0' + i + ' · Desktop - ' + i + '.png'
    };
  });
  var draftIndex = 0;

  function showDraft(i) {
    draftIndex = (i + drafts.length) % drafts.length;
    lightboxImg.src = drafts[draftIndex].src;
    lightboxImg.alt = drafts[draftIndex].label;
    lightboxCaption.textContent = drafts[draftIndex].label + '（' + (draftIndex + 1) + ' / ' + drafts.length + '）';
  }
  function openLightbox(i) {
    showDraft(typeof i === 'number' ? i : current);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = '';
    lightboxImg.removeAttribute('src');
  }

  document.getElementById('draftBtn').addEventListener('click', function () { openLightbox(); });
  document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
  document.getElementById('lightboxPrev').addEventListener('click', function () { showDraft(draftIndex - 1); });
  document.getElementById('lightboxNext').addEventListener('click', function () { showDraft(draftIndex + 1); });
  lightbox.addEventListener('click', function (e) { if (e.target === lightbox) closeLightbox(); });

  /* ---------- keyboard ---------- */
  document.addEventListener('keydown', function (e) {
    var tag = (e.target && e.target.tagName) || '';
    if (/^(INPUT|TEXTAREA|SELECT|VIDEO|AUDIO)$/.test(tag)) return;
    if (e.target && e.target.isContentEditable) return;

    if (!lightbox.hidden) {
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowLeft') showDraft(draftIndex - 1);
      else if (e.key === 'ArrowRight') showDraft(draftIndex + 1);
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
      if (e.target && e.target.tagName === 'BUTTON') return;
      e.preventDefault(); go(1);
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      e.preventDefault(); go(-1);
    } else if (e.key === 'Home') {
      e.preventDefault(); slides[0].scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (e.key === 'End') {
      e.preventDefault(); slides[slides.length - 1].scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
})();
