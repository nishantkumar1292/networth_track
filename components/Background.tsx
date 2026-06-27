"use client";

import { useEffect, useRef } from "react";

/**
 * Fixed, non-interactive ambient backdrop: a faint gold grid that fades toward
 * the edges + a field of slowly drifting, twinkling gold motes on a canvas.
 * Honors prefers-reduced-motion (renders a single static frame, no loop).
 */
export function Background() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rand = (a: number, b: number) => a + Math.random() * (b - a);

    type Mote = { x: number; y: number; r: number; vx: number; vy: number; a: number; tw: number };
    let motes: Mote[] = [];
    let w = 0;
    let h = 0;
    let raf = 0;

    function build() {
      w = canvas!.clientWidth;
      h = canvas!.clientHeight;
      canvas!.width = Math.floor(w * dpr);
      canvas!.height = Math.floor(h * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(90, Math.floor((w * h) / 20000));
      motes = Array.from({ length: count }, () => ({
        x: rand(0, w),
        y: rand(0, h),
        r: rand(0.4, 1.8),
        vx: rand(-0.06, 0.06),
        vy: rand(-0.05, 0.05),
        a: rand(0.1, 0.65),
        tw: rand(0, Math.PI * 2),
      }));
    }

    function draw() {
      ctx!.clearRect(0, 0, w, h);
      for (const m of motes) {
        m.x += m.vx;
        m.y += m.vy;
        m.tw += 0.02;
        if (m.x < -6) m.x = w + 6;
        if (m.x > w + 6) m.x = -6;
        if (m.y < -6) m.y = h + 6;
        if (m.y > h + 6) m.y = -6;
        const alpha = m.a * (0.55 + 0.45 * Math.sin(m.tw));
        const rad = m.r * 6;
        const g = ctx!.createRadialGradient(m.x, m.y, 0, m.x, m.y, rad);
        g.addColorStop(0, `rgba(245, 208, 97, ${alpha.toFixed(3)})`);
        g.addColorStop(1, "rgba(245, 208, 97, 0)");
        ctx!.fillStyle = g;
        ctx!.beginPath();
        ctx!.arc(m.x, m.y, rad, 0, Math.PI * 2);
        ctx!.fill();
      }
    }

    function loop() {
      draw();
      raf = requestAnimationFrame(loop);
    }

    build();
    if (reduce) draw();
    else loop();

    const onResize = () => build();
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          backgroundImage:
            "linear-gradient(rgba(212,175,55,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(212,175,55,0.05) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          maskImage: "radial-gradient(120% 90% at 50% 0%, #000 30%, transparent 78%)",
          WebkitMaskImage: "radial-gradient(120% 90% at 50% 0%, #000 30%, transparent 78%)",
        }}
      />
      <canvas
        ref={canvasRef}
        aria-hidden
        className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      />
    </>
  );
}
