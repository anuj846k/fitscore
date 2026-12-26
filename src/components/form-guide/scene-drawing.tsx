"use client";

import { useEffect, useId, useRef, useState, type RefObject } from "react";
import { depthAt, LOOP_MS } from "./draw";
import { SCENES, type SceneId } from "./scenes";

/** Loops the scene while it is on the screen. With reduced motion, it shows one still position with the form notes. */
function useDepth(box: RefObject<HTMLElement | null>, beats: [number, number, number], still: number): number {
  const [depth, setDepth] = useState(0);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let visible = false;
    const start = performance.now();
    const tick = (now: number) => {
      setDepth(depthAt(((now - start) % LOOP_MS) / LOOP_MS, beats));
      raf = requestAnimationFrame(tick);
    };
    const apply = () => {
      cancelAnimationFrame(raf);
      if (media.matches) setDepth(still);
      else if (visible) raf = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      apply();
    });
    if (box.current) observer.observe(box.current);
    media.addEventListener("change", apply);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      media.removeEventListener("change", apply);
    };
  }, [box, beats, still]);
  return depth;
}

/** The hand-drawn animation of one exercise, on squared paper. */
export function SceneDrawing({ scene, className = "" }: { scene: SceneId; className?: string }) {
  const { viewBox, beats, label, render, still = 1 } = SCENES[scene];
  const box = useRef<HTMLDivElement>(null);
  const depth = useDepth(box, beats, still);
  const pen = useId();

  return (
    <div
      ref={box}
      className={`bg-paper bg-[linear-gradient(rgba(76,90,105,.06)_1px,transparent_1px),linear-gradient(90deg,rgba(76,90,105,.06)_1px,transparent_1px)] bg-[size:24px_24px] ${className}`}
    >
      <svg viewBox={viewBox} className="mx-auto max-h-[340px] w-full" role="img" aria-label={`Hand-drawn animation of ${label}`}>
        <defs>
          {/* A fixed wobble that makes the lines look drawn with a pen. */}
          <filter id={pen}>
            <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="7" />
            <feDisplacementMap in="SourceGraphic" scale="1.8" />
          </filter>
        </defs>
        <g filter={`url(#${pen})`}>{render(depth)}</g>
      </svg>
    </div>
  );
}
