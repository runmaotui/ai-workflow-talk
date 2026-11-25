'use strict';

const viewport = document.querySelector('#viewport');
const stage = document.querySelector('#stage');
const slides = [...stage.querySelectorAll('.slide')];
const previous = document.querySelector('#previous');
const next = document.querySelector('#next');
const fullscreen = document.querySelector('#fullscreen');
const pageNumber = document.querySelector('#page-number');
const notice = document.querySelector('#notice');
const total = slides.length;
let current = -1;
let noticeTimer;
let swipeStart;

function fitStage() {
  const scale = Math.min(viewport.clientWidth / stage.offsetWidth, viewport.clientHeight / stage.offsetHeight);
  viewport.style.setProperty('--scale', scale);
  viewport.style.setProperty('--canvas-width', stage.offsetWidth * scale + 'px');
  viewport.style.setProperty('--canvas-height', stage.offsetHeight * scale + 'px');
}

function showSlide(requested) {
  const index = Math.min(total - 1, Math.max(0, requested));
  if (index !== current) {
    const slide = slides[index];
    const outgoing = slides[Math.max(0, current)];
    if (outgoing !== slide) {
      outgoing.classList.remove('active');
      outgoing.inert = true;
      outgoing.setAttribute('aria-hidden', 'true');
    }
    if (current >= 0) slide.style.setProperty('--enter-x', index > current ? '14px' : '-14px');

    current = index;
    slide.inert = false;
    slide.removeAttribute('aria-hidden');
    slide.classList.add('active');
    previous.disabled = current === 0;
    next.disabled = current === total - 1;
    pageNumber.value = String(current + 1).padStart(2, '0') + ' / ' + total;
    stage.style.setProperty('--progress', (current + 1) / total);
  }

  const hash = '#' + (current + 1);
  if (location.hash !== hash) history.replaceState(null, '', hash);
}

function readHash() {
  const fragment = location.hash.slice(1);
  showSlide(/^\d+$/.test(fragment) ? Number(fragment) - 1 : 0);
}

function showNotice(message) {
  clearTimeout(noticeTimer);
  notice.textContent = message;
  notice.hidden = false;
  noticeTimer = setTimeout(() => { notice.hidden = true; }, 4500);
}

async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else if (viewport.requestFullscreen && document.fullscreenEnabled) {
      await viewport.requestFullscreen();
    } else {
      showNotice('当前浏览器未开放网页全屏。可使用浏览器的全屏菜单。');
    }
  } catch {
    showNotice('当前浏览器未能进入或退出网页全屏。可使用浏览器的全屏菜单。');
  }
}

function fullscreenChanged() {
  const isFullscreen = document.fullscreenElement === viewport;
  fullscreen.setAttribute('aria-pressed', String(isFullscreen));
  fullscreen.setAttribute('aria-label', isFullscreen ? '退出全屏' : '进入全屏');
  fitStage();
}

document.addEventListener('keydown', (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey ||
      event.target.closest('input, select, textarea, [contenteditable="true"]')) return;

  switch (event.key) {
    case 'ArrowRight':
    case 'PageDown':
    case ' ':
      showSlide(current + 1);
      break;
    case 'ArrowLeft':
    case 'PageUp':
      showSlide(current - 1);
      break;
    case 'Home':
      showSlide(0);
      break;
    case 'End':
      showSlide(total - 1);
      break;
    case 'f':
    case 'F':
      if (!event.repeat) toggleFullscreen();
      break;
    case 'Escape':
      if (document.fullscreenElement !== viewport) return;
      toggleFullscreen();
      break;
    default:
      return;
  }
  event.preventDefault();
});

stage.addEventListener('pointerdown', (event) => {
  if (event.pointerType !== 'touch') return;
  if (!event.isPrimary || (window.visualViewport?.scale ?? 1) > 1.02) {
    swipeStart = undefined;
    return;
  }
  swipeStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
});

stage.addEventListener('pointercancel', () => { swipeStart = undefined; });
stage.addEventListener('pointerup', (event) => {
  if (swipeStart?.id !== event.pointerId) return;
  const dx = event.clientX - swipeStart.x;
  const dy = event.clientY - swipeStart.y;
  swipeStart = undefined;
  if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
    showSlide(current + (dx < 0 ? 1 : -1));
  }
});

previous.addEventListener('click', () => showSlide(current - 1));
next.addEventListener('click', () => showSlide(current + 1));
fullscreen.addEventListener('click', toggleFullscreen);
document.addEventListener('fullscreenchange', fullscreenChanged);
window.addEventListener('resize', fitStage);
window.addEventListener('hashchange', readHash);
fitStage();
readHash();
