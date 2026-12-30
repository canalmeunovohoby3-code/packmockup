(function () {
  'use strict';

  var CHECKOUT_URL = 'https://pay.kiwify.com.br/QzQ2H82';
  var PRICE = 29.90;
  var CURRENCY = 'BRL';

  function buildCheckoutUrl() {
    var query = window.location.search.replace(/^\?/, '');
    return query ? CHECKOUT_URL + '?' + query : CHECKOUT_URL;
  }

  var ctaLinks = Array.prototype.slice.call(document.querySelectorAll('a[data-checkout]'));

  ctaLinks.forEach(function (link) {
    link.href = buildCheckoutUrl();
  });

  var navigating = false;

  ctaLinks.forEach(function (link) {
    link.addEventListener('click', function (event) {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }

      if (navigating) {
        event.preventDefault();
        return;
      }

      if (typeof window.fbq !== 'function') {
        return;
      }

      event.preventDefault();
      var destination = buildCheckoutUrl();
      navigating = true;

      try {
        window.fbq('track', 'InitiateCheckout', {
          content_name: 'Pack de Mockups Premium',
          content_type: 'product',
          content_ids: ['pack-mockups-premium'],
          value: PRICE,
          currency: CURRENCY
        });
      } catch (err) {
        /* se o pixel falhar, a navegação continua */
      }

      window.setTimeout(function () {
        window.location.href = destination;
      }, 300);
    });
  });

  var stickyCta = document.getElementById('stickyCta');

  if (stickyCta) {
    var ticking = false;

    var updateSticky = function () {
      ticking = false;
      var show = window.scrollY > window.innerHeight * 0.8;

      stickyCta.classList.toggle('is-visible', show);
      stickyCta.setAttribute('aria-hidden', show ? 'false' : 'true');

      if (show) {
        stickyCta.removeAttribute('inert');
      } else {
        stickyCta.setAttribute('inert', '');
      }
    };

    window.addEventListener('scroll', function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateSticky);
      }
    }, { passive: true });

    window.addEventListener('resize', updateSticky, { passive: true });
    updateSticky();
  }

  var gallery = document.getElementById('gallery');
  var lightbox = document.getElementById('lightbox');

  if (gallery && lightbox && typeof lightbox.showModal === 'function') {
    var items = Array.prototype.slice.call(gallery.querySelectorAll('.gallery__item'));
    var lbImage = lightbox.querySelector('.lightbox__img');
    var lbCaption = lightbox.querySelector('.lightbox__caption');
    var lbCount = lightbox.querySelector('.lightbox__count');
    var lbClose = lightbox.querySelector('.lightbox__close');
    var lbPrev = lightbox.querySelector('.lightbox__prev');
    var lbNext = lightbox.querySelector('.lightbox__next');
    var current = 0;
    var lastFocused = null;

    var preload = function (index) {
      if (index >= 0 && index < items.length) {
        var preloader = new Image();
        preloader.src = items[index].getAttribute('data-full');
      }
    };

    var render = function (index) {
      current = (index + items.length) % items.length;
      var item = items[current];

      lbImage.removeAttribute('data-fallback');
      lbImage.src = item.getAttribute('data-full');
      lbImage.alt = item.getAttribute('data-alt') || '';
      lbCaption.textContent = item.getAttribute('data-caption') || '';
      lbCount.textContent = (current + 1) + ' / ' + items.length;

      preload(current + 1);
      preload(current - 1);
    };

    lbImage.addEventListener('error', function () {
      if (lbImage.getAttribute('data-fallback') === '1') {
        return;
      }
      var thumb = items[current].querySelector('img');
      if (thumb) {
        lbImage.setAttribute('data-fallback', '1');
        lbImage.src = thumb.currentSrc || thumb.src;
      }
    });

    var openLightbox = function (index, trigger) {
      lastFocused = trigger || document.activeElement;
      render(index);
      document.body.classList.add('lightbox-open');
      lightbox.showModal();
      if (lbClose) {
        lbClose.focus();
      }
    };

    items.forEach(function (item, index) {
      item.addEventListener('click', function () {
        openLightbox(index, item);
      });
    });

    if (lbClose) {
      lbClose.addEventListener('click', function () {
        lightbox.close();
      });
    }

    if (lbPrev) {
      lbPrev.addEventListener('click', function () {
        render(current - 1);
      });
    }

    if (lbNext) {
      lbNext.addEventListener('click', function () {
        render(current + 1);
      });
    }

    lightbox.addEventListener('click', function (event) {
      if (event.target === lightbox) {
        lightbox.close();
      }
    });

    lightbox.addEventListener('close', function () {
      document.body.classList.remove('lightbox-open');
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    });

    lightbox.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        render(current - 1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        render(current + 1);
      }
    });

    var touchStartX = 0;
    var touchStartY = 0;

    lightbox.addEventListener('touchstart', function (event) {
      if (event.touches.length === 1) {
        touchStartX = event.touches[0].clientX;
        touchStartY = event.touches[0].clientY;
      }
    }, { passive: true });

    lightbox.addEventListener('touchend', function (event) {
      if (!touchStartX) {
        return;
      }
      var deltaX = event.changedTouches[0].clientX - touchStartX;
      var deltaY = event.changedTouches[0].clientY - touchStartY;
      touchStartX = 0;

      if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY) * 1.4) {
        render(current + (deltaX < 0 ? 1 : -1));
      }
    }, { passive: true });
  }

  /* ======================================================================
     MOVIMENTO (apenas transform e opacity; respeita prefers-reduced-motion)
     ====================================================================== */

  var reduceMotion = false;

  try {
    reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  } catch (err) {
    reduceMotion = false;
  }

  function restoreMotionFallback() {
    var pending = document.querySelectorAll('.reveal-pending');
    var i;

    for (i = 0; i < pending.length; i++) {
      pending[i].classList.remove('reveal-pending', 'is-revealed');
      pending[i].style.transitionDelay = '';
    }

    var counted = document.querySelectorAll('[data-count-final]');
    for (i = 0; i < counted.length; i++) {
      counted[i].textContent = counted[i].getAttribute('data-count-final');
      counted[i].style.minWidth = '';
      counted[i].style.display = '';
    }
  }

  /* Toque pressionado: afunda botões e dá zoom nas fotos da galeria */
  document.addEventListener('pointerdown', function (event) {
    var target = event.target && event.target.closest ? event.target.closest('.btn, .gallery__item') : null;
    if (!target) {
      return;
    }

    target.classList.add('is-pressed');

    var clear = function () {
      target.classList.remove('is-pressed');
      window.removeEventListener('pointerup', clear);
      window.removeEventListener('pointercancel', clear);
    };

    window.addEventListener('pointerup', clear);
    window.addEventListener('pointercancel', clear);
  }, { passive: true });

  try {
    if (!reduceMotion) {

      /* ---------- 1. Revelação ao rolar (fade + subida em sequência) ---------- */

      var revealSelectors = [
        '.proof__item',
        '.split__head',
        '.prose',
        '.section__head',
        '.step',
        '.total-banner',
        '.cat-card',
        '.gallery__note',
        '.gallery__hint',
        '.gallery__item',
        '.update',
        '.audience li',
        '.offer',
        '.guarantee',
        '.faq__item',
        '.final__inner'
      ].join(',');

      var revealTargets = Array.prototype.slice.call(document.querySelectorAll(revealSelectors));

      if ('IntersectionObserver' in window && revealTargets.length) {
        var revealObserver = new IntersectionObserver(function (entries) {
          var visible = entries.filter(function (entry) {
            return entry.isIntersecting;
          });

          visible.sort(function (a, b) {
            return a.boundingClientRect.top - b.boundingClientRect.top;
          });

          visible.forEach(function (entry, index) {
            var el = entry.target;
            var delay = Math.min(index, 5) * 75;

            el.style.transitionDelay = delay + 'ms';
            el.classList.add('is-revealed');
            revealObserver.unobserve(el);

            window.setTimeout(function () {
              el.classList.remove('reveal-pending', 'is-revealed');
              el.style.transitionDelay = '';
            }, delay + 800);
          });
        }, { threshold: 0.08, rootMargin: '0px 0px -8% 0px' });

        revealTargets.forEach(function (el) {
          el.classList.add('reveal-pending');
          revealObserver.observe(el);
        });
      }

      /* ---------- 2. Números contando de 0 até o valor ---------- */

      var counterNodes = document.querySelectorAll(
        '.proof__big, .total-banner__num, .offer__count > strong, .cat-card__count strong, .offer__list b, .final__fact b'
      );
      var counters = [];

      Array.prototype.forEach.call(counterNodes, function (el) {
        var text = (el.textContent || '').trim();
        var match = text.match(/^(\d+)([\s\S]*)$/);

        if (!match) {
          return;
        }

        var counter = {
          el: el,
          target: parseInt(match[1], 10),
          suffix: match[2],
          done: false
        };

        el.setAttribute('data-count-final', text);

        var computedDisplay = window.getComputedStyle(el).display;
        if (computedDisplay !== 'inline') {
          el.style.minWidth = Math.ceil(el.getBoundingClientRect().width) + 'px';
        }

        counters.push(counter);
      });

      if (counters.length && 'IntersectionObserver' in window && window.requestAnimationFrame) {
        var animateCounter = function (counter) {
          if (counter.done) {
            return;
          }
          counter.done = true;

          var el = counter.el;
          var target = counter.target;
          var suffix = counter.suffix;
          var duration = target >= 100 ? 1300 : 800;
          var startTime = null;

          var step = function (now) {
            if (startTime === null) {
              startTime = now;
            }
            var progress = Math.min(1, (now - startTime) / duration);
            var eased = 1 - Math.pow(1 - progress, 3);
            var value = Math.round(target * eased);

            el.textContent = value + suffix;

            if (progress < 1) {
              window.requestAnimationFrame(step);
            } else {
              el.textContent = target + suffix;
            }
          };

          window.requestAnimationFrame(step);
        };

        var counterObserver = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              var counter = entry.target.__counter;
              if (counter) {
                animateCounter(counter);
              }
              counterObserver.unobserve(entry.target);
            }
          });
        }, { threshold: 0.45, rootMargin: '0px 0px -5% 0px' });

        counters.forEach(function (counter) {
          counter.el.textContent = '0' + counter.suffix;
          counter.el.__counter = counter;
          counterObserver.observe(counter.el);
        });
      }

      /* ---------- 3. FAQ: abrir e fechar com transição ---------- */

      var faq = document.querySelector('.faq');

      if (faq) {
        faq.classList.add('faq--animated');

        Array.prototype.forEach.call(faq.querySelectorAll('.faq__item'), function (item) {
          var summary = item.querySelector('summary');

          if (!summary) {
            return;
          }

          summary.addEventListener('click', function (event) {
            if (item.classList.contains('is-closing')) {
              event.preventDefault();
              return;
            }

            if (item.open) {
              event.preventDefault();
              item.classList.add('is-closing');

              window.setTimeout(function () {
                item.open = false;
                item.classList.remove('is-closing');
              }, 200);
            }
          });
        });
      }
    }

    window.__motionReady = true;
  } catch (err) {
    restoreMotionFallback();
    window.__motionReady = true;
  }
})();
