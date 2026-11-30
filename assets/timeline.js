// Timeline effects:
// 1. Each entry fades in when it scrolls into view.
// 2. A darker line fills the timeline up to the reader's position, and the dots it passes darken too.
(function () {
  var timeline = document.querySelector('.timeline');
  if (!timeline) return;
  var entries = Array.prototype.slice.call(timeline.querySelectorAll('.entry'));
  if (!entries.length) return;

  // ---------- 1. Fade in ----------

  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (items) {
      items.forEach(function (item) {
        if (item.isIntersecting) {
          item.target.classList.add('is-visible');
          observer.unobserve(item.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    entries.forEach(function (entry) { observer.observe(entry); });
  } else {
    entries.forEach(function (entry) { entry.classList.add('is-visible'); });
  }

  // ---------- 2. Line fill ----------

  // Vertical center of an entry's dot, in viewport coordinates.
  // The dot is centered in the logo cell, excluding the cell's bottom padding.
  function dotCenter(entry) {
    var cell = entry.querySelector('.entry-logo');
    var box = cell.getBoundingClientRect();
    var paddingBottom = parseFloat(getComputedStyle(cell).paddingBottom) || 0;
    return box.top + (box.height - paddingBottom) / 2;
  }

  function update() {
    var timelineBox = timeline.getBoundingClientRect();
    var lineX = entries[0].querySelector('.entry-logo').getBoundingClientRect().left - timelineBox.left;

    // The "reading line" sits 60% down the screen and slides to the very bottom as the
    // page reaches its end, so the last entries fill in too.
    var maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    var progress = maxScroll > 0 ? Math.min(window.scrollY / maxScroll, 1) : 1;
    var readingY = window.innerHeight * (0.6 + 0.4 * progress);

    var start = dotCenter(entries[0]);
    var end = dotCenter(entries[entries.length - 1]);
    var fillEnd = Math.max(start, Math.min(readingY, end));

    timeline.style.setProperty('--fill-left', lineX + 'px');
    timeline.style.setProperty('--fill-top', (start - timelineBox.top) + 'px');
    timeline.style.setProperty('--fill-height', (fillEnd - start) + 'px');

    entries.forEach(function (entry) {
      entry.classList.toggle('is-reached', dotCenter(entry) <= fillEnd + 1);
    });
  }

  // Recalculate at most once per frame while scrolling or resizing
  var pending = false;
  function requestUpdate() {
    if (pending) return;
    pending = true;
    window.requestAnimationFrame(function () {
      pending = false;
      update();
    });
  }

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  window.addEventListener('load', requestUpdate);   // images change the layout once loaded
  update();
})();
