"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Children, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

/** Pixels a mouse may wander before a press counts as a drag instead of a click. */
const DRAG_START = 6;

type Position = { first: number; last: number; start: number; size: number };

const smooth = (): ScrollBehavior =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

/**
 * A row of cards that slides sideways: swipe on touch, drag with a mouse, the
 * two buttons, or Tab from card to card. It is a native scroll container, so
 * it also works before the script loads.
 */
export function CardRail({
  label,
  unit,
  itemClassName,
  children,
}: {
  label: string;
  /** What is counted, e.g. "kelas" in "1 sampai 3 dari 9 kelas". */
  unit: string;
  itemClassName?: string;
  children: React.ReactNode;
}) {
  const list = useRef<HTMLUListElement>(null);
  const drag = useRef({ active: false, moved: false, x: 0, left: 0 });
  const [position, setPosition] = useState<Position | null>(null);
  const items = Children.toArray(children);

  useEffect(() => {
    const node = list.current;
    if (!node) return;
    const measure = () => {
      const view = node.getBoundingClientRect();
      const visible = [...node.children].flatMap((child, index) => {
        const box = child.getBoundingClientRect();
        const middle = box.left + box.width / 2;
        return middle >= view.left && middle <= view.right ? [index] : [];
      });
      setPosition({
        first: visible[0] ?? 0,
        last: visible.at(-1) ?? 0,
        start: node.scrollLeft / node.scrollWidth,
        size: Math.min(1, node.clientWidth / node.scrollWidth),
      });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    node.addEventListener("scroll", measure, { passive: true });
    return () => {
      observer.disconnect();
      node.removeEventListener("scroll", measure);
    };
  }, [items.length]);

  function slide(direction: 1 | -1) {
    const node = list.current;
    const card = node?.firstElementChild as HTMLElement | null;
    if (!node || !card) return;
    const perView = Math.max(1, Math.floor(node.clientWidth / card.offsetWidth));
    const next = node.children[1] as HTMLElement | undefined;
    const step = next ? next.offsetLeft - card.offsetLeft : card.offsetWidth;
    node.scrollBy({ left: direction * step * perView, behavior: smooth() });
  }

  function onPointerDown(event: React.PointerEvent<HTMLUListElement>) {
    // Touch and pen already scroll natively.
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    drag.current = { active: true, moved: false, x: event.clientX, left: event.currentTarget.scrollLeft };
  }

  function onPointerMove(event: React.PointerEvent<HTMLUListElement>) {
    const state = drag.current;
    if (!state.active) return;
    const distance = event.clientX - state.x;
    if (!state.moved) {
      if (Math.abs(distance) < DRAG_START) return;
      state.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.dataset.dragging = "";
    }
    event.currentTarget.scrollLeft = state.left - distance;
  }

  function onPointerEnd(event: React.PointerEvent<HTMLUListElement>) {
    if (!drag.current.active) return;
    drag.current.active = false;
    delete event.currentTarget.dataset.dragging;
  }

  const atStart = !position || position.start <= 0.002;
  const atEnd = position !== null && position.start + position.size >= 0.998;
  const fits = position !== null && position.size >= 0.998;

  return (
    <div role="group" aria-label={label}>
      <ul
        ref={list}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        // A drag that ends on a card must not open it.
        onClickCapture={(event) => {
          if (!drag.current.moved) return;
          drag.current.moved = false;
          event.preventDefault();
          event.stopPropagation();
        }}
        onDragStart={(event) => event.preventDefault()}
        className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto overscroll-x-contain px-4 pt-2 pb-4 [scrollbar-width:none] data-dragging:cursor-grabbing data-dragging:snap-none data-dragging:select-none sm:gap-5 [&[data-dragging]_a]:cursor-grabbing"
      >
        {items.map((child, index) => (
          <li key={index} className={cn("flex shrink-0 snap-start", itemClassName)}>
            {child}
          </li>
        ))}
      </ul>

      {/* Kept in place when everything fits, so nothing below jumps on load. */}
      <div className={cn("mt-2 flex h-12 items-center gap-4", fits && "invisible")}>
        <div aria-hidden className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-foreground/12">
          <span
            className="absolute inset-y-0 rounded-full bg-foreground"
            style={{
              left: `${(position?.start ?? 0) * 100}%`,
              width: `${(position?.size ?? 0.3) * 100}%`,
            }}
          />
        </div>
        <p className="min-w-24 text-right text-sm text-muted-foreground tabular-nums">
          {position
            ? `${position.first === position.last ? position.first + 1 : `${position.first + 1} sampai ${position.last + 1}`} dari ${items.length} ${unit}`
            : `${items.length} ${unit}`}
        </p>
        <div className="flex gap-2">
          <RailButton label={`Geser ke ${unit} sebelumnya`} disabled={atStart} onClick={() => slide(-1)}>
            <ChevronLeft aria-hidden className="size-5" />
          </RailButton>
          <RailButton label={`Geser ke ${unit} berikutnya`} disabled={atEnd} onClick={() => slide(1)}>
            <ChevronRight aria-hidden className="size-5" />
          </RailButton>
        </div>
      </div>
    </div>
  );
}

function RailButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      // Not `disabled`: keyboard focus must survive reaching the last card.
      aria-disabled={disabled}
      onClick={() => !disabled && onClick()}
      className="inline-flex size-11 items-center justify-center rounded-xl border-2 border-foreground bg-paper transition-colors hover:bg-foreground hover:text-paper focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none active:translate-y-px aria-disabled:border-foreground/20 aria-disabled:bg-transparent aria-disabled:text-foreground/35"
    >
      {children}
    </button>
  );
}
