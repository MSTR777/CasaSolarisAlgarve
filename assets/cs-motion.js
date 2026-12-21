/* Casa Solaris – gentle reveal for the "What each apartment offers" icons.
   Adds .cs-in to each feature tile / category when it scrolls into view
   (and again when the Burgau/Luz switch or "Show all" renders new ones).
   Does nothing when the visitor prefers reduced motion. */
(function () {
  if (!('IntersectionObserver' in window) || !window.matchMedia) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.documentElement.classList.add('cs-motion');

  var SEL = '#amenities-list .cs-am-pop > li, #amenities-list .cs-am-cats > div';
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('cs-in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.15 });

  function scan() {
    var groups = document.querySelectorAll('#amenities-list .cs-am-pop, #amenities-list .cs-am-cats');
    for (var g = 0; g < groups.length; g++) {
      var kids = groups[g].children;
      for (var i = 0; i < kids.length; i++) {
        var el = kids[i];
        if (el.__csSeen || !el.matches(SEL)) continue;
        el.__csSeen = true;
        io.observe(el);
      }
    }
  }

  var queued = false;
  function queue() {
    if (queued) return; queued = true;
    requestAnimationFrame(function () { queued = false; scan(); });
  }
  function start() {
    scan();
    new MutationObserver(queue).observe(document.body, { childList: true, subtree: true });
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  // Safety net: never leave tiles hidden if something goes wrong.
  setTimeout(function () {
    var left = document.querySelectorAll(SEL);
    for (var i = 0; i < left.length; i++) {
      var r = left[i].getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) left[i].classList.add('cs-in');
    }
  }, 4000);
})();
