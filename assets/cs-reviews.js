/* Casa Solaris – guest reviews in one horizontally scrolling row (.cs-rev-row).
   Shows the ← → buttons (.cs-rev-nav, placed right after the row) only when the
   row is wider than the screen, and scrolls by one card per click.
   Swipe / trackpad scrolling works without this script. */
(function () {
  function card(row) {
    var c = row.firstElementChild;
    if (!c) return row.clientWidth;
    var gap = parseFloat(getComputedStyle(row).columnGap) || 24;
    return c.getBoundingClientRect().width + gap;
  }
  function update(row) {
    var nav = row.nextElementSibling;
    if (!nav || !nav.classList.contains('cs-rev-nav')) return;
    var over = row.scrollWidth - row.clientWidth > 4;
    nav.style.display = over ? 'flex' : 'none';
    var b = nav.querySelectorAll('.cs-rev-btn');
    if (b.length === 2) {
      b[0].disabled = row.scrollLeft < 4;
      b[1].disabled = row.scrollLeft > row.scrollWidth - row.clientWidth - 4;
    }
  }
  function scan() {
    var rows = document.querySelectorAll('.cs-rev-row');
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      if (!r.__csRev) {
        r.__csRev = true;
        r.addEventListener('scroll', (function (x) { return function () { update(x); }; })(r), { passive: true });
      }
      update(r);
    }
  }
  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('.cs-rev-btn');
    if (!btn) return;
    var nav = btn.parentNode, row = nav && nav.previousElementSibling;
    if (!row || !row.classList.contains('cs-rev-row')) return;
    var dir = btn.getAttribute('data-dir') === '-1' ? -1 : 1;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    row.scrollBy({ left: dir * card(row), behavior: reduce ? 'auto' : 'smooth' });
  });
  var queued = false;
  function queue() { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; scan(); }); }
  function start() {
    scan();
    new MutationObserver(queue).observe(document.body, { childList: true, subtree: true });
    window.addEventListener('resize', queue);
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
