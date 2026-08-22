document.querySelectorAll("#packages .slider").forEach((wrapper) => {
  const content = wrapper.querySelector(".content");

  if (!content) return;

  let isDragging = false;
  let isHorizontal = false;

  let startX = 0;
  let startY = 0;

  let startTranslate = 0;
  let translate = 0;

  let velocity = 0;
  let lastX = 0;
  let lastTime = 0;

  let animationId = null;

  const minTranslate = () =>
    Math.min(0, wrapper.clientWidth - content.scrollWidth);

  function clamp(value) {
    return Math.min(0, Math.max(value, minTranslate()));
  }

  function render() {
    content.style.transform = `translateX(${translate}px)`;
  }

  function stopMomentum() {
    if (animationId) {
      cancelAnimationFrame(animationId);
      animationId = null;
    }
  }

  function momentum() {
    stopMomentum();

    function animate() {
      translate += velocity;

      if (translate > 0) {
        translate = 0;
        velocity = 0;
      }

      if (translate < minTranslate()) {
        translate = minTranslate();
        velocity = 0;
      }

      velocity *= 0.95;

      render();

      if (Math.abs(velocity) > 0.2) {
        animationId = requestAnimationFrame(animate);
      }
    }

    animationId = requestAnimationFrame(animate);
  }

  content.addEventListener("pointerdown", (e) => {
    stopMomentum();

    content.style.willChange = "transform";

    isDragging = true;
    isHorizontal = false;

    startX = e.clientX;
    startY = e.clientY;

    startTranslate = translate;

    lastX = e.clientX;
    lastTime = performance.now();

    content.style.cursor = "grabbing";

    content.setPointerCapture(e.pointerId);
  });

  content.addEventListener("pointermove", (e) => {
    if (!isDragging) return;

    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    if (!isHorizontal) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;

      if (Math.abs(dy) > Math.abs(dx)) {
        isDragging = false;
        content.releasePointerCapture(e.pointerId);
        content.style.willChange = "auto";
        return;
      }

      isHorizontal = true;
    }

    translate = clamp(startTranslate + dx);

    render();

    const now = performance.now();

    velocity = ((e.clientX - lastX) / (now - lastTime)) * 16;

    lastX = e.clientX;
    lastTime = now;
  });

  function endDrag() {
    content.style.willChange = "auto";

    if (!isHorizontal) {
      isDragging = false;
      content.style.cursor = "grab";
      return;
    }

    isDragging = false;
    isHorizontal = false;

    content.style.cursor = "grab";

    momentum();
  }

  content.addEventListener("pointerup", endDrag);
  content.addEventListener("pointercancel", endDrag);
  content.addEventListener("lostpointercapture", endDrag);

  const resizeObserver = new ResizeObserver(() => {
    translate = clamp(translate);
    render();
  });

  resizeObserver.observe(wrapper);

  render();
});
