import { useEffect, useRef } from "react";

const WIDTH = 68;

export default function Minimap({ source }) {
  const hostRef = useRef(null);
  const sheetRef = useRef(null);
  const boxRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    const sheet = sheetRef.current;
    if (!source || !host || !sheet) return undefined;
    let timer = 0;

    const place = () => {
      if (!source.clientWidth) return;
      const scale = WIDTH / source.clientWidth;
      const range = source.scrollHeight - source.clientHeight;
      const overflow = Math.max(0, source.scrollHeight * scale - host.clientHeight);
      const offset = range > 0 ? (source.scrollTop / range) * overflow : 0;
      sheet.style.transform = `translateY(${-offset}px) scale(${scale})`;
      boxRef.current.style.top = `${source.scrollTop * scale - offset}px`;
      boxRef.current.style.height = `${source.clientHeight * scale}px`;
    };

    const draw = () => {
      const copy = [...source.childNodes].map((node) => node.cloneNode(true));
      sheet.replaceChildren(...copy);
      sheet.querySelectorAll("object, iframe, embed, video").forEach((node) => node.remove());
      sheet.querySelectorAll("[id]").forEach((node) => node.removeAttribute("id"));
      sheet.style.width = `${source.clientWidth}px`;
      place();
    };

    const redraw = () => {
      clearTimeout(timer);
      timer = setTimeout(draw, 120);
    };

    const mutations = new MutationObserver(redraw);
    mutations.observe(source, { childList: true, subtree: true, characterData: true });
    const sizes = new ResizeObserver(redraw);
    sizes.observe(source);
    sizes.observe(host);
    source.addEventListener("scroll", place, { passive: true });
    draw();

    return () => {
      clearTimeout(timer);
      mutations.disconnect();
      sizes.disconnect();
      source.removeEventListener("scroll", place);
    };
  }, [source]);

  const jump = (event) => {
    const bounds = hostRef.current.getBoundingClientRect();
    const y = event.clientY - bounds.top;
    const scale = WIDTH / source.clientWidth;
    source.scrollTop =
      source.scrollHeight * scale > bounds.height
        ? (y / bounds.height) * (source.scrollHeight - source.clientHeight)
        : y / scale - source.clientHeight / 2;
  };

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        jump(e);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) jump(e);
      }}
      className="relative hidden w-[68px] flex-none cursor-pointer select-none overflow-hidden bg-vs-editor xl:block"
    >
      <div ref={sheetRef} inert="" className="pointer-events-none absolute left-0 top-0 origin-top-left" />
      <div ref={boxRef} className="pointer-events-none absolute inset-x-0 bg-white/[0.07]" />
    </div>
  );
}
