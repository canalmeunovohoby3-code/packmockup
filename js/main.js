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
     MOVIMENTO
     Normal: todos os efeitos. Redução de movimento: apenas fades suaves.
     ====================================================================== */

  var reduceMotion = false;

  try {
    reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  } catch (err) {
    reduceMotion = false;
  }

  var VARIANT_CLASSES = ['reveal--left', 'reveal--right', 'reveal--zoom', 'reveal--up'];

  function restoreMotionFallback() {
    var i;
    var pending = document.querySelectorAll('.reveal-pending');

    for (i = 0; i < pending.length; i++) {
      pending[i].classList.remove('reveal-pending', 'is-revealed');
      for (var v = 0; v < VARIANT_CLASSES.length; v++) {
        pending[i].classList.remove(VARIANT_CLASSES[v]);
      }
      pending[i].style.transitionDelay = '';
    }

    var headings = document.querySelectorAll('.words-pending, .words-in');
    for (i = 0; i < headings.length; i++) {
      headings[i].classList.remove('words-pending', 'words-in');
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
    var canObserve = 'IntersectionObserver' in window;

    /* ---------- 1. Título principal: letra por letra + brilho ---------- */

    var heroTitle = document.getElementById('hero-title');

    if (heroTitle) {
      var segments = [];

      Array.prototype.slice.call(heroTitle.childNodes).forEach(function (node) {
        if (node.nodeType === 3) {
          var textValue = node.nodeValue.trim();
          if (textValue) {
            segments.push({ text: textValue, accent: false });
          }
        } else if (node.nodeType === 1) {
          var spanText = node.textContent.trim();
          if (spanText) {
            segments.push({ text: spanText, accent: node.classList.contains('accent') });
          }
        }
      });

      if (segments.length) {
        var titleFrag = document.createDocumentFragment();
        var overlayWords = [];
        var letterIndex = 0;

        segments.forEach(function (segment, segmentIndex) {
          var wrap = document.createElement('span');
          wrap.className = segment.accent ? 'accent' : 'h1-seg';

          var words = segment.text.split(/\s+/);

          words.forEach(function (word, wordIndex) {
            if (wordIndex > 0) {
              wrap.appendChild(document.createTextNode(' '));
            }

            var wordEl = document.createElement('span');
            wordEl.className = 'word';

            for (var ci = 0; ci < word.length; ci++) {
              var letterEl = document.createElement('span');
              letterEl.className = 'letter';
              letterEl.textContent = word.charAt(ci);
              letterEl.style.setProperty('--i', letterIndex++);
              wordEl.appendChild(letterEl);
            }

            overlayWords.push(word);
            wrap.appendChild(wordEl);
          });

          titleFrag.appendChild(wrap);

          if (segmentIndex < segments.length - 1) {
            titleFrag.appendChild(document.createTextNode(' '));
          }
        });

        heroTitle.textContent = '';
        heroTitle.appendChild(titleFrag);

        if (!reduceMotion) {
          var shine = document.createElement('span');
          shine.className = 'h1-shine';
          shine.setAttribute('aria-hidden', 'true');

          overlayWords.forEach(function (word, wordIndex) {
            if (wordIndex > 0) {
              shine.appendChild(document.createTextNode(' '));
            }
            var shineWord = document.createElement('span');
            shineWord.className = 'word';
            shineWord.textContent = word;
            shine.appendChild(shineWord);
          });

          heroTitle.appendChild(shine);
        }
      }
    }

    /* ---------- 2. Máquina de escrever (loop infinito) ---------- */

    if (!reduceMotion) {
      var typeEl = document.getElementById('typewriterWord');

      if (typeEl) {
        var typeWords = ['LOGOS', 'CAMISETAS', 'CANECAS', 'BONÉS', 'EMBALAGENS'];
        var typeIndex = 0;

        var deleteWord = function (currentText, done) {
          if (currentText.length > 0) {
            typeEl.textContent = currentText.slice(0, -1);
            window.setTimeout(function () {
              deleteWord(currentText.slice(0, -1), done);
            }, 55);
          } else {
            done();
          }
        };

        var typeWord = function (word, position, done) {
          typeEl.textContent = word.slice(0, position);
          if (position < word.length) {
            window.setTimeout(function () {
              typeWord(word, position + 1, done);
            }, 95);
          } else {
            done();
          }
        };

        var typeNext = function () {
          typeIndex = (typeIndex + 1) % typeWords.length;
          var nextWord = typeWords[typeIndex];

          deleteWord(typeEl.textContent, function () {
            window.setTimeout(function () {
              typeWord(nextWord, 1, function () {
                window.setTimeout(typeNext, 1500);
              });
            }, 280);
          });
        };

        window.setTimeout(typeNext, 1600);
      }
    }

    /* ---------- 3. Títulos das seções: palavra por palavra ---------- */

    var headings = [];

    var splitHeadingWords = function (heading) {
      var wordCounter = 0;

      var walk = function (node) {
        var frag = document.createDocumentFragment();

        Array.prototype.slice.call(node.childNodes).forEach(function (child) {
          if (child.nodeType === 3) {
            var parts = child.nodeValue.split(/(\s+)/);
            parts.forEach(function (part) {
              if (!part) {
                return;
              }
              if (/^\s+$/.test(part)) {
                frag.appendChild(document.createTextNode(' '));
              } else {
                var wordEl = document.createElement('span');
                wordEl.className = 'title-word';
                wordEl.style.setProperty('--wi', wordCounter++);
                wordEl.textContent = part;
                frag.appendChild(wordEl);
              }
            });
          } else if (child.nodeType === 1) {
            var clone = child.cloneNode(false);
            clone.appendChild(walk(child));
            frag.appendChild(clone);
          }
        });

        return frag;
      };

      var built = walk(heading);
      heading.textContent = '';
      heading.appendChild(built);
      heading.__wordCount = wordCounter;
      heading.classList.add('words-pending');
    };

    if (canObserve) {
      var headingNodes = Array.prototype.slice.call(document.querySelectorAll('h2.display, .update h2, .guarantee h2'));

      headingNodes.forEach(function (heading) {
        if (headings.indexOf(heading) === -1) {
          headings.push(heading);
          splitHeadingWords(heading);
        }
      });
    }

    var activateHeading = function (heading, extraDelay) {
      if (!heading.classList.contains('words-pending') || heading.classList.contains('words-in')) {
        return;
      }

      window.setTimeout(function () {
        if (!heading.classList.contains('words-pending')) {
          return;
        }
        heading.classList.add('words-in');

        var wait = (heading.__wordCount || 1) * (reduceMotion ? 45 : 65) + 800;
        window.setTimeout(function () {
          heading.classList.remove('words-pending', 'words-in');
        }, wait);
      }, extraDelay || 0);
    };

    var activateHeadingsIn = function (container, extraDelay) {
      headings.forEach(function (heading) {
        if (container === heading || container.contains(heading)) {
          activateHeading(heading, extraDelay);
        }
      });
    };

    /* ---------- 4. Revelação ao rolar: cada seção de um jeito ---------- */

    var getVariant = function (el) {
      if (el.classList.contains('split__head')) {
        return 'reveal--left';
      }
      if (el.classList.contains('prose')) {
        return 'reveal--right';
      }
      if (el.classList.contains('step') || el.classList.contains('cat-card') || el.classList.contains('faq__item') || el.classList.contains('proof__item')) {
        return 'reveal--up';
      }
      if (el.classList.contains('total-banner') || el.classList.contains('video-block')) {
        return 'reveal--zoom';
      }
      if (el.classList.contains('gallery__note') || el.classList.contains('gallery__hint')) {
        return 'reveal--left';
      }
      if (el.classList.contains('gallery__item')) {
        return 'reveal--zoom';
      }
      if (el.classList.contains('update')) {
        return 'reveal--right';
      }
      if (el.classList.contains('guarantee')) {
        return 'reveal--left';
      }
      if (el.classList.contains('offer') || el.classList.contains('final__inner')) {
        return 'reveal--zoom';
      }
      if (el.parentElement && el.parentElement.classList.contains('audience')) {
        return 'reveal--right';
      }
      if (el.classList.contains('section__head')) {
        var section = el.closest('section');
        var id = section ? section.id : '';
        if (id === 'como-funciona' || id === 'faq') {
          return 'reveal--zoom';
        }
        if (id === 'galeria') {
          return 'reveal--right';
        }
        if (id === 'conteudo' || id === 'para-quem' || id === 'oferta') {
          return 'reveal--left';
        }
        return 'reveal--up';
      }
      return 'reveal--up';
    };

    var revealSelectors = [
      '.proof__item',
      '.split__head',
      '.prose',
      '.section__head',
      '.step',
      '.total-banner',
      '.video-block',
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

    if (canObserve && revealTargets.length) {
      var revealObserver = new IntersectionObserver(function (entries) {
        var visible = entries.filter(function (entry) {
          return entry.isIntersecting;
        });

        visible.sort(function (a, b) {
          return a.boundingClientRect.top - b.boundingClientRect.top;
        });

        visible.forEach(function (entry, index) {
          var el = entry.target;
          var delay = Math.min(index, 7) * 85;

          el.style.transitionDelay = delay + 'ms';
          el.classList.add('is-revealed');
          revealObserver.unobserve(el);

          activateHeadingsIn(el, 130);

          window.setTimeout(function () {
            el.classList.remove('reveal-pending', 'is-revealed');
            for (var v = 0; v < VARIANT_CLASSES.length; v++) {
              el.classList.remove(VARIANT_CLASSES[v]);
            }
            el.style.transitionDelay = '';
          }, delay + 900);
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -8% 0px' });

      revealTargets.forEach(function (el) {
        el.classList.add('reveal-pending');
        el.classList.add(getVariant(el));
        revealObserver.observe(el);
      });
    }

    /* ---------- 5. Contador de 0 até o valor ---------- */

    if (!reduceMotion && canObserve && window.requestAnimationFrame) {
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

      if (counters.length) {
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
    }

    /* ---------- 6. FAQ: abrir e fechar com transição ---------- */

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
            }, reduceMotion ? 180 : 200);
          }
        });
      });
    }

    window.__motionReady = true;
  } catch (err) {
    restoreMotionFallback();
    window.__motionReady = true;
  }
})();
