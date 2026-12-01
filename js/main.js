/* 页面切换、导航高亮、视频自动暂停 */
(function () {
  const slides = Array.from(document.querySelectorAll('.slide'));
  const navLinks = Array.from(document.querySelectorAll('#headerNav a'));
  const pageNum = document.getElementById('pageNum');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const videos = Array.from(document.querySelectorAll('video'));
  let current = 0;

  function pad(n) { return String(n).padStart(2, '0'); }

  function setActive(idx) {
    if (idx < 0 || idx >= slides.length) return;
    current = idx;
    const slide = slides[idx];
    pageNum.textContent = pad(idx + 1);

    const key = slide.dataset.nav;
    navLinks.forEach(a => a.classList.toggle('active', a.dataset.slide && key && a.textContent.trim() === key));

    // 离开当前页时暂停视频
    videos.forEach(v => {
      if (!slide.contains(v) && !v.paused) v.pause();
    });
  }

  // 滚动监听：以视口中线为基准
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting && e.intersectionRatio >= 0.5) {
        setActive(slides.indexOf(e.target));
      }
    });
  }, { threshold: [0.5] });
  slides.forEach(s => observer.observe(s));

  function goTo(idx) {
    const i = Math.max(0, Math.min(slides.length - 1, idx));
    slides[i].scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  prevBtn.addEventListener('click', () => goTo(current - 1));
  nextBtn.addEventListener('click', () => goTo(current + 1));

  // 键盘翻页
  document.addEventListener('keydown', e => {
    if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key)) { e.preventDefault(); goTo(current + 1); }
    if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); goTo(current - 1); }
  });

  // 导航链接
  navLinks.forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();
      const idx = parseInt(a.dataset.slide, 10) - 1;
      if (!isNaN(idx)) goTo(idx);
    });
  });

  setActive(0);
})();
