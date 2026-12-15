import { useEffect, useRef } from "react";
import artwork from "../../assets/maintenance-background.png";
import { createScene } from "./animate";

export default function WorkScene() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const surface = canvas.current!;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const image = new Image();
    let render: ReturnType<typeof createScene> | undefined;
    let frame = 0;
    let elapsed = 0;
    let left = 0;

    // Extend the floor on ultrawide screens, and stop just outside the
    // visible crop on phones. A step has the same proportions on both.
    const resize = new ResizeObserver(() => {
      const bounds = surface.getBoundingClientRect();
      if (!bounds.height) return;
      const width = Math.max(1672, Math.round((941 * bounds.width) / bounds.height));
      if (surface.width !== width) surface.width = width;
      left = 1672 - width + Math.max(0, (-bounds.left * width) / bounds.width);
    });
    resize.observe(surface);
    let previous = 0;

    function tick(now: number) {
      if (now - previous >= 1000 / 30 - 1) {
        elapsed += previous ? Math.min(now - previous, 80) : 0;
        previous = now;
        render?.(elapsed / 1000, left);
      }
      frame = requestAnimationFrame(tick);
    }

    function sync() {
      cancelAnimationFrame(frame);
      previous = 0;
      if (motion.matches) {
        // Reveal the unmodified artwork underneath the drawing surface.
        surface.getContext("2d")?.clearRect(0, 0, surface.width, surface.height);
        return;
      }
      if (document.hidden || !image.naturalWidth) return;
      const ctx = surface.getContext("2d");
      if (!ctx) return;
      render ??= createScene(ctx, image);
      frame = requestAnimationFrame(tick);
    }

    image.onload = sync;
    image.src = artwork;
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      resize.disconnect();
      image.onload = null;
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return (
    <div className="maintenance-scene" aria-hidden="true">
      <canvas ref={canvas} width="1672" height="941" />
    </div>
  );
}
