// ScrollExpandMedia Vanilla JS Component - Zero Lag & High Performance 60/120 FPS
export function initScrollExpandMedia() {
  const section = document.getElementById('about');
  if (!section) return;

  const bgImg = document.getElementById('sem-bg-img');
  const mediaContainer = document.getElementById('sem-media-container');
  const mediaImg = document.getElementById('sem-media-img');
  const mediaBlur = document.getElementById('sem-media-blur');
  const mediaOverlay = document.getElementById('sem-media-overlay');
  const titleFirst = document.getElementById('sem-title-first');
  const titleRest = document.getElementById('sem-title-rest');
  const dateTag = document.getElementById('sem-date');
  const scrollPrompt = document.getElementById('sem-scroll-prompt');
  const mediaContent = document.getElementById('sem-media-content');

  const ASPECT_RATIO = 2048 / 1092; // Native aspect ratio of the about visual.

  let isMobile = window.innerWidth < 768;
  window.addEventListener('resize', () => {
    isMobile = window.innerWidth < 768;
    renderFrame();
  }, { passive: true });

  let rafScheduled = false;

  function applyFrame(progress) {
    // A gentle S-curve removes the abrupt first-scroll movement from the original demo.
    const eased = progress * progress * (3 - 2 * progress);
    // Initial closed shape: exact 300px x 400px as before
    const startW = isMobile ? 280 : 300;
    const startH = isMobile ? 360 : 400;

    // Fully expanded size matching the image aspect ratio (1024 / 546)
    // Keep the finished visual editorial and contained rather than filling the viewport.
    const maxWByViewport = window.innerWidth * 0.72;
    const maxWByHeight = (window.innerHeight * 0.64) * ASPECT_RATIO;
    let endW = Math.min(maxWByViewport, maxWByHeight, 1120);
    let endH = endW / ASPECT_RATIO;

    // On narrow screens, retain enough vertical space for the full introduction
    // rather than compressing it into a thin landscape strip.
    if (isMobile) {
      endW = Math.min(window.innerWidth * 0.92, 560);
      endH = Math.max(endW / ASPECT_RATIO, Math.min(window.innerHeight * 0.62, 370), startH);
    }

    const currentW = startW + eased * (endW - startW);
    const currentH = startH + eased * (endH - startH);
    // Keep the headline close to centre. The previous full-screen split felt abrupt
    // because the words raced away as soon as the About section entered view.
    const titleDrift = (eased * (isMobile ? 10 : 18)).toFixed(1);
    const titleSplit = (eased * (isMobile ? 1.5 : 2.5)).toFixed(2);
    const titleScale = (1 - eased * 0.08).toFixed(3);
    const detailDrift = (eased * (isMobile ? 5 : 9)).toFixed(1);

    // Hardware accelerated unblur: smoothly fades out the pre-blurred layer
    if (mediaBlur) {
      mediaBlur.style.visibility = 'visible';
      mediaBlur.style.opacity = Math.max(0, 1 - eased * 2.1).toFixed(3);
    }

    // Media container sizing: direct 1:1 hardware composited size update
    if (mediaContainer) {
      mediaContainer.style.width = `${currentW.toFixed(1)}px`;
      mediaContainer.style.height = `${currentH.toFixed(1)}px`;
      const borderOpacity = (0.1 + (1 - eased) * 0.25).toFixed(2);
      mediaContainer.style.borderColor = `rgba(255, 255, 255, ${borderOpacity})`;
    }

    // Background ambient image fade
    if (bgImg) {
      bgImg.style.opacity = Math.max(0.15, 1 - eased * 0.85).toFixed(3);
    }

    // Media overlay contrast
    if (mediaOverlay) {
      mediaOverlay.style.opacity = Math.max(0.48, 0.88 - eased * 0.25).toFixed(3);
    }

    // Title words translate outward and fade
    const titleFade = Math.max(0, Math.min(1, (eased - 0.14) / 0.66));
    const titleOpacity = (1 - titleFade * titleFade * (3 - 2 * titleFade)).toFixed(3);
    if (titleFirst) {
      titleFirst.style.transform = `translate3d(-${titleSplit}vw, -${titleDrift}px, 0) scale(${titleScale})`;
      titleFirst.style.opacity = titleOpacity;
    }
    if (titleRest) {
      titleRest.style.transform = `translate3d(${titleSplit}vw, ${titleDrift}px, 0) scale(${titleScale})`;
      titleRest.style.opacity = titleOpacity;
    }

    // Subtitles translate outward and fade quickly
    const subOpacity = Math.max(0, 1 - eased * 1.35).toFixed(3);
    if (dateTag) {
      dateTag.style.transform = `translate3d(-${detailDrift}px, 0, 0)`;
      dateTag.style.opacity = subOpacity;
    }
    if (scrollPrompt) {
      scrollPrompt.style.transform = `translate3d(${detailDrift}px, 0, 0)`;
      scrollPrompt.style.opacity = subOpacity;
    }

    // Content reveals smoothly as media finishes expanding
    if (mediaContent) {
      if (progress >= 0.58) {
        const contentRatio = Math.min(1, (progress - 0.58) / 0.30);
        const contentFade = contentRatio * contentRatio * (3 - 2 * contentRatio);
        mediaContent.style.opacity = contentFade.toFixed(3);
        mediaContent.style.pointerEvents = contentFade > 0.5 ? 'auto' : 'none';
        mediaContent.style.transform = `translateY(${((1 - contentFade) * 12).toFixed(1)}px)`;
      } else {
        mediaContent.style.opacity = '0';
        mediaContent.style.pointerEvents = 'none';
        mediaContent.style.transform = 'translateY(15px)';
      }
    }
  }

  function renderFrame() {
    rafScheduled = false;
    const rect = section.getBoundingClientRect();
    const windowHeight = window.innerHeight;
    const totalDist = section.offsetHeight - windowHeight;

    if (totalDist <= 0) return;

    const scrolled = -rect.top;
    let target = 0;
    if (scrolled > 0) {
      const rawRatio = scrolled / totalDist;
      // Complete expansion smoothly near the end of track so next section transitions immediately
      target = Math.min(Math.max(rawRatio / 0.90, 0), 1);
    }

    applyFrame(target);
  }

  function onScroll() {
    if (!rafScheduled) {
      rafScheduled = true;
      requestAnimationFrame(renderFrame);
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  renderFrame();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initScrollExpandMedia);
} else {
  initScrollExpandMedia();
}
