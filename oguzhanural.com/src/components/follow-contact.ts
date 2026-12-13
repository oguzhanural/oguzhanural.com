// A fragment can resolve before the async ocean changes the opening's height.
// Follow layout changes only until the visitor takes control of the page.
export function followContact() {
  const target = document.getElementById("contact");
  if (!target?.parentElement) return;
  const contact = target,
    page = target.parentElement;

  const controller = new AbortController();
  const options = { signal: controller.signal };
  let frame = 0;
  function align() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      if (
        location.hash === "#contact" &&
        Math.abs(contact.getBoundingClientRect().top) > 2
      )
        contact.scrollIntoView({ block: "start", behavior: "instant" });
    });
  }
  const observer = new ResizeObserver(align);
  function release() {
    cancelAnimationFrame(frame);
    observer.disconnect();
  }
  function navigate() {
    release();
    if (location.hash !== "#contact") return;
    observer.observe(document.body);
    observer.observe(page);
    align();
  }
  for (const type of ["wheel", "pointerdown", "touchstart", "keydown"])
    window.addEventListener(type, release, { ...options, passive: true });
  // Re-selecting the same fragment need not emit hashchange.
  window.addEventListener(
    "click",
    (event) => {
      if (
        event.defaultPrevented ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        event.button !== 0
      )
        return;
      if (
        event.target instanceof Element &&
        event.target.closest('a[href="/#contact"]') &&
        location.hash === "#contact"
      )
        navigate();
    },
    options,
  );
  window.addEventListener("hashchange", navigate, options);
  navigate();
  return () => {
    release();
    controller.abort();
  };
}
