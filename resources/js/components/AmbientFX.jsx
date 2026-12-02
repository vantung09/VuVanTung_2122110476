import React, { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';

const PETAL_COLORS = [
  'rgba(246, 206, 212, 0.86)',
  'rgba(242, 182, 192, 0.82)',
  'rgba(249, 234, 218, 0.85)',
  'rgba(232, 168, 148, 0.78)',
];

const AmbientFX = forwardRef(function AmbientFX(_, ref) {
  const cursorRef = useRef(null);
  const glintRef = useRef(null);
  const petalRef = useRef(null);
  const petalsArr = useRef([]);

  const spawnPetal = (x, y, vx, vy) => {
    const w = window.innerWidth;
    petalsArr.current.push({
      x: x ?? Math.random() * w,
      y: y ?? -24,
      vx: vx ?? (Math.random() - 0.5) * 1.4,
      vy: vy ?? 1.2 + Math.random() * 1.6,
      r: 5 + Math.random() * 7,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.05,
      sway: Math.random() * Math.PI * 2,
      color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
      life: 1,
    });
    if (petalsArr.current.length > 90) {
      petalsArr.current.splice(0, petalsArr.current.length - 90);
    }
  };

  useImperativeHandle(ref, () => ({
    burst(count = 14, x = window.innerWidth / 2, y = window.innerHeight / 2) {
      for (let i = 0; i < count; i += 1) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const spd = 2 + Math.random() * 4.5;
        spawnPetal(x, y, Math.cos(ang) * spd, Math.sin(ang) * spd - 2.2);
      }
    },
    rain(count = 2) {
      for (let i = 0; i < count; i += 1) {
        spawnPetal(Math.random() * window.innerWidth, -18);
      }
    },
  }));

  useEffect(() => {
    const cursor = cursorRef.current;
    const gCanvas = glintRef.current;
    const pCanvas = petalRef.current;
    if (!gCanvas || !pCanvas) return undefined;

    const gCtx = gCanvas.getContext('2d');
    const pCtx = pCanvas.getContext('2d');
    let rafId = 0;

    let width = (gCanvas.width = pCanvas.width = window.innerWidth);
    let height = (gCanvas.height = pCanvas.height = window.innerHeight);

    const onResize = () => {
      width = gCanvas.width = pCanvas.width = window.innerWidth;
      height = gCanvas.height = pCanvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    // Subtle golden ambient motes
    const motes = Array.from({ length: 28 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.7 + Math.random() * 1.6,
      vy: -0.15 - Math.random() * 0.3,
      vx: (Math.random() - 0.5) * 0.2,
      phase: Math.random() * Math.PI * 2,
    }));

    let mx = width / 2;
    let my = height / 2;
    let cx = mx;
    let cy = my;

    const onPointerMove = (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (cursor) {
        const interactive = e.target?.closest?.('[data-cursor="view"]');
        cursor.classList.toggle('is-active', Boolean(interactive));
      }
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const tick = () => {
      cx += (mx - cx) * 0.18;
      cy += (my - cy) * 0.18;
      if (cursor) {
        cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      }

      // Draw golden glints
      gCtx.clearRect(0, 0, width, height);
      for (const m of motes) {
        m.x += m.vx;
        m.y += m.vy;
        m.phase += 0.025;
        if (m.y < -10) m.y = height + 10;
        if (m.x < -10) m.x = width + 10;
        if (m.x > width + 10) m.x = -10;
        const alpha = 0.14 + 0.22 * (0.5 + 0.5 * Math.sin(m.phase));
        gCtx.fillStyle = `rgba(235, 208, 163, ${alpha.toFixed(3)})`;
        gCtx.beginPath();
        gCtx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        gCtx.fill();
      }

      // Draw fluttering petals
      pCtx.clearRect(0, 0, width, height);
      const list = petalsArr.current;
      for (let i = list.length - 1; i >= 0; i -= 1) {
        const p = list[i];
        p.sway += 0.04;
        p.vy = Math.min(3.4, p.vy + 0.045);
        p.vx *= 0.99;
        p.x += p.vx + Math.sin(p.sway) * 0.65;
        p.y += p.vy;
        p.rot += p.vrot;

        if (p.y > height + 30) {
          list.splice(i, 1);
          continue;
        }

        pCtx.save();
        pCtx.translate(p.x, p.y);
        pCtx.rotate(p.rot);
        pCtx.scale(1, 0.68 + 0.3 * Math.sin(p.sway));
        pCtx.fillStyle = p.color;
        pCtx.beginPath();
        pCtx.ellipse(0, 0, p.r, p.r * 0.66, 0, 0, Math.PI * 2);
        pCtx.fill();
        pCtx.restore();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return (
    <>
      <div className="cursor" ref={cursorRef} aria-hidden="true">
        <span className="cursor__label">Xem</span>
      </div>
      <canvas className="glints" ref={glintRef} aria-hidden="true" />
      <canvas className="petalfx" ref={petalRef} aria-hidden="true" />
      <div className="letterbox" aria-hidden="true">
        <i />
        <i />
      </div>
    </>
  );
});

export default AmbientFX;
