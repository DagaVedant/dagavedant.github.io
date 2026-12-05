import { useEffect, useState } from "react";

const CODE_LINES = ".shiki .line, [data-line]";
const PROSE_BLOCKS = "h1, h2, h3, h4, p, li, tr, pre";

export function getLines(root) {
  const code = root.querySelectorAll(CODE_LINES);
  return [...(code.length ? code : root.querySelectorAll(PROSE_BLOCKS))];
}

export function cursorPosition(root) {
  const selection = window.getSelection();
  const node = selection?.focusNode;
  if (!node || !root.contains(node)) return null;
  const lines = getLines(root);
  let index = -1;
  for (let i = 0; i < lines.length; i += 1) if (lines[i].contains(node)) index = i;
  if (index === -1) return null;
  const range = document.createRange();
  range.setStart(lines[index], 0);
  range.setEnd(node, selection.focusOffset);
  const line = Number(lines[index].dataset.line) || index + 1;
  return { line, col: range.toString().length + 1 };
}

export function revealLine(root, number) {
  const lines = getLines(root);
  if (!lines.length) return;
  const target =
    lines.find((l) => Number(l.dataset.line) === number) ??
    lines[Math.min(Math.max(number, 1), lines.length) - 1];
  target.scrollIntoView({ block: "center" });
  window.getSelection()?.selectAllChildren(target);
}

export function useSymbols(root) {
  const [symbols, setSymbols] = useState([]);

  useEffect(() => {
    if (!root) return undefined;
    let frame = 0;
    const read = () => {
      const next = [...root.querySelectorAll("h1, h2, h3, h4, [data-symbol]")].map((el) => ({
        el,
        label: el.dataset.symbol || el.textContent.trim(),
        depth: Number(el.tagName[1]) || 2,
      }));
      setSymbols((prev) =>
        prev.length === next.length && prev.every((p, i) => p.el === next[i].el) ? prev : next
      );
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(read);
    };
    read();
    const observer = new MutationObserver(schedule);
    observer.observe(root, { childList: true, subtree: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [root]);

  return symbols;
}

export const showSymbol = (symbol) => symbol.el.scrollIntoView({ block: "start" });
