import { useCallback, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { glossaryLookup } from "../data/glossary";

/**
 * `<KW>` wraps a game keyword with a tooltip that shows its definition.
 *
 * - Desktop: hover (200 ms delay) to show, leave to dismiss.
 * - Mobile: long-press (400 ms) to show; release / tap-away to dismiss.
 *
 * Uses a fixed-position portal so the tooltip is never clipped by overflow:hidden
 * parents (card body, dropdowns, etc.). Position is derived from the element's
 * bounding rect in screen space (which accounts for CSS transforms/scaling).
 *
 * @param term — the glossary key to look up (defaults to the text content of `children`).
 */
export function KW({ children, term }: { children: ReactNode; term?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [show, setShow] = useState(false);
  const [pos, setPos] = useState<{ left: number; top: number; bottom: number; above: boolean }>({ left: 0, top: 0, bottom: 0, above: true });
  const hoverTimer = useRef<number | undefined>(undefined);
  const touchTimer = useRef<number | undefined>(undefined);
  const isTouching = useRef(false);

  const resolvedTerm = term ?? (typeof children === "string" ? children : undefined);
  const definition = resolvedTerm ? glossaryLookup(resolvedTerm) : undefined;

  // If the glossary has nothing for this term, render children plain.
  if (!definition) return <>{children}</>;

  const place = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const above = r.top > 120;
    setPos({
      left: r.left + r.width / 2,
      top: r.bottom + 4,
      bottom: window.innerHeight - r.top + 4,
      above,
    });
  }, []);

  const open = useCallback(() => {
    place();
    setShow(true);
  }, [place]);

  const close = useCallback(() => {
    setShow(false);
    clearTimeout(hoverTimer.current);
    clearTimeout(touchTimer.current);
  }, []);

  const onMouseEnter = () => {
    if (isTouching.current) return;
    hoverTimer.current = window.setTimeout(open, 200);
  };
  const onMouseLeave = () => {
    clearTimeout(hoverTimer.current);
    close();
  };

  const onTouchStart = () => {
    isTouching.current = true;
    touchTimer.current = window.setTimeout(open, 400);
  };
  const onTouchEnd = () => {
    clearTimeout(touchTimer.current);
    if (show) window.setTimeout(close, 100);
  };
  const onContextMenu = (e: React.MouseEvent) => {
    if (show) e.preventDefault();
  };

  return (
    <>
      <span
        ref={ref}
        className="kw"
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onTouchCancel={onTouchEnd}
        onContextMenu={onContextMenu}
      >
        {children}
      </span>
      {show && createPortal(
        <div
          className="kw-tip"
          style={pos.above
            ? { left: pos.left, bottom: pos.bottom }
            : { left: pos.left, top: pos.top }
          }
        >
          <strong>{resolvedTerm}:</strong> {definition}
        </div>,
        document.body,
      )}
    </>
  );
}
