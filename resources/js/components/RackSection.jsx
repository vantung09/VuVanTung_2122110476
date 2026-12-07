import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { formatVND } from '../utils/format';

gsap.registerPlugin(ScrollTrigger);

export default function RackSection({ rack = [], onOrder, stRef, onJump }) {
  const safeRack = Array.isArray(rack) ? rack : [];
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const itemElsRef = useRef([]);
  const bodyElsRef = useRef([]);
  const cordElsRef = useRef([]);

  // Continuous rail scroll index [0 .. count-1]
  const progressRef = useRef(0);
  const targetRef = useRef(0);

  // Selected bouquet index that has "stepped forward" (null = rack overview mode)
  const [selectedIdx, setSelectedIdx] = useState(0);
  const selectedRef = useRef(0);
  const [cardIdx, setCardIdx] = useState(0);
  const [cardVisible, setCardVisible] = useState(true);

  // Per-bouquet spring pendulum physics { angle, vel, stepLerp }
  const physRef = useRef([]);

  const count = safeRack.length;

  useEffect(() => {
    physRef.current = safeRack.map((_, i) => ({
      angle: 0,
      vel: 0,
      stepLerp: i === 0 ? 1 : 0,
    }));
  }, [safeRack]);

  useEffect(() => {
    selectedRef.current = selectedIdx;
    if (selectedIdx !== null) {
      // Brief cross-fade when switching directly from one stepped-out bouquet to another
      setCardVisible(false);
      const t = setTimeout(() => {
        setCardIdx(selectedIdx);
        setCardVisible(true);
      }, 170);
      return () => clearTimeout(t);
    }
    setCardVisible(false);
    return undefined;
  }, [selectedIdx]);

  // GSAP ScrollTrigger pins the rack and scrubs smoothly along all 10 bouquets
  useLayoutEffect(() => {
    if (!count || !sectionRef.current) return undefined;

    let lastRounded = 0;
    const st = ScrollTrigger.create({
      trigger: sectionRef.current,
      start: 'top top',
      end: () => `+=${Math.max(2400, count * 380)}`,
      pin: true,
      scrub: 0.65,
      onUpdate: (self) => {
        const idxFloat = self.progress * (count - 1);
        targetRef.current = idxFloat;
        const rounded = Math.round(idxFloat);
        if (rounded !== lastRounded && Math.abs(self.getVelocity()) > 40) {
          lastRounded = rounded;
          setSelectedIdx(rounded);
        }
      },
    });
    if (stRef) stRef.current = st;

    return () => {
      if (stRef && stRef.current === st) stRef.current = null;
      st.kill();
    };
  }, [count, stRef]);

  // 60fps pendulum wind physics + step-forward interpolation loop
  useEffect(() => {
    if (!count) return undefined;

    let lastMouseX = null;
    let lastMouseTime = performance.now();

    const onPointerMove = (e) => {
      const now = performance.now();
      const dt = Math.max(8, now - lastMouseTime);
      if (lastMouseX !== null) {
        const vx = (e.clientX - lastMouseX) / dt; // px/ms
        if (Math.abs(vx) > 0.04) {
          itemElsRef.current.forEach((el, i) => {
            if (!el || selectedRef.current === i) return;
            const rect = el.getBoundingClientRect();
            if (
              e.clientX >= rect.left - 36 &&
              e.clientX <= rect.right + 36 &&
              e.clientY >= rect.top - 20 &&
              e.clientY <= rect.bottom + 20
            ) {
              const phys = physRef.current[i];
              if (phys) {
                const impulse = Math.max(-4.8, Math.min(4.8, -vx * 2.35));
                phys.vel = Math.max(-9, Math.min(9, phys.vel + impulse));
              }
            }
          });
        }
      }
      lastMouseX = e.clientX;
      lastMouseTime = now;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let rafId = 0;
    const startT = performance.now();

    const tick = (now) => {
      const t = (now - startT) * 0.001;
      progressRef.current += (targetRef.current - progressRef.current) * 0.095;

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const slotW = Math.max(195, Math.min(295, vw * 0.19));
      const railTopPx = vh * 0.158;
      const activeSel = selectedRef.current;
      const anySelected = activeSel !== null;

      for (let i = 0; i < count; i += 1) {
        const el = itemElsRef.current[i];
        const bodyEl = bodyElsRef.current[i];
        const cordEl = cordElsRef.current[i];
        const phys = physRef.current[i];
        if (!el || !bodyEl || !phys) continue;

        const isSel = activeSel === i;
        const targetStep = isSel ? 1 : 0;
        phys.stepLerp += (targetStep - phys.stepLerp) * 0.095;
        const rawS = Math.max(0, Math.min(1, phys.stepLerp));
        // Smoothstep ease so the 180deg flip & step-out feel fluid and theatrical
        const s = rawS * rawS * (3 - 2 * rawS);

        // Spring-damped pendulum around top hook on the brass rail
        const ambientSway = Math.sin(t * 1.35 + i * 1.15) * 0.9;
        const springForce = -0.046 * (phys.angle - ambientSway);
        phys.vel = (phys.vel + springForce) * 0.942;
        phys.angle += phys.vel;

        // Dampen swing smoothly while stepped forward in the spotlight
        const swingDeg = phys.angle * (1 - s * 0.94);

        const delta = i - progressRef.current;
        const rackX = delta * slotW;
        const rackY = Math.min(14, Math.abs(delta) * 2.8);

        // Exact vertical center offset from the top rail (15.8% vh) to viewport center (51.5% vh)
        const bHeight = bodyEl.offsetHeight || vh * 0.38;
        const currentNaturalCenterY = railTopPx + 8 + bHeight * 0.5;
        const centerOffsetY = vh * 0.515 - currentNaturalCenterY;

        // Hero spotlight scale fills ~75% of viewport height while staying crisp inside desktop/mobile bounds
        const maxHeroWidth = vw > 960 ? Math.min(vw * 0.46, 660) : vw * 0.78;
        const desiredHeroHeight = Math.min(vh * 0.76, maxHeroWidth * 1.18);
        const heroScale = Math.max(1.82, Math.min(2.38, desiredHeroHeight / Math.max(180, bHeight)));

        // On the rail (s=0) bouquets hang upside-down (180deg) by their stems from the brass rod;
        // when picked (s->1), the bouquet flips right-side-up (0deg), moves to exact center, and scales up!
        const flipDeg = (1 - s) * 180;
        const x = rackX * (1 - s);
        const y = rackY * (1 - s) + s * centerOffsetY;
        const scale = (1 - Math.min(0.12, Math.abs(delta) * 0.025)) * (1 - s) + s * heroScale;

        el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${swingDeg.toFixed(2)}deg)`;
        el.style.zIndex = isSel || rawS > 0.25 ? 35 : Math.max(1, 20 - Math.round(Math.abs(delta) * 3));

        bodyEl.style.transform = `scale(${scale.toFixed(3)}) rotate(${flipDeg.toFixed(2)}deg)`;

        // Depth-of-field blur & spotlight contrast when a bouquet is stepped out
        if (anySelected && !isSel) {
          const blurPx = (3.8 * (1 - s)).toFixed(1);
          const distFade = Math.max(0.18, 0.62 - Math.abs(delta) * 0.08);
          bodyEl.style.filter = `blur(${blurPx}px) brightness(0.66)`;
          bodyEl.style.opacity = `${distFade.toFixed(2)}`;
        } else {
          const rackOpacity = Math.max(0.22, 1 - Math.abs(delta) * 0.15);
          bodyEl.style.filter = s > 0.35
            ? 'drop-shadow(0 30px 44px rgba(0, 0, 0, 0.68))'
            : 'drop-shadow(0 18px 26px rgba(0, 0, 0, 0.48))';
          bodyEl.style.opacity = `${(rackOpacity * (1 - s) + s).toFixed(2)}`;
        }

        if (cordEl) {
          cordEl.style.opacity = `${Math.max(0, 1 - s * 1.25).toFixed(2)}`;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [count]);

  if (!count) return null;

  const centerScrollOn = (idx) => {
    const clamped = Math.max(0, Math.min(count - 1, idx));
    targetRef.current = clamped;
    if (stRef?.current && onJump) {
      const st = stRef.current;
      const y = st.start + (clamped / Math.max(1, count - 1)) * (st.end - st.start);
      onJump(y);
    }
  };

  const handleBouquetClick = (e, idx) => {
    e.stopPropagation();
    if (selectedIdx === idx) {
      // Step back onto the brass rail with a lively physical pendulum swing!
      const phys = physRef.current[idx];
      if (phys) {
        const dir = idx % 2 === 0 ? -1 : 1;
        phys.vel += dir * 4.4;
      }
      setSelectedIdx(null);
    } else {
      // If another bouquet was stepped out, give it a gentle swing as it returns to its hook
      if (selectedIdx !== null && physRef.current[selectedIdx]) {
        const dir = idx > selectedIdx ? -1 : 1;
        physRef.current[selectedIdx].vel += dir * 3.4;
      }
      setSelectedIdx(idx);
      centerScrollOn(idx);
    }
  };

  const handleStageClick = () => {
    if (selectedIdx !== null) {
      const phys = physRef.current[selectedIdx];
      if (phys) phys.vel -= 3.8;
      setSelectedIdx(null);
    }
  };

  const stepRelative = (dir) => {
    const base = selectedIdx !== null ? selectedIdx : Math.round(targetRef.current);
    const next = Math.max(0, Math.min(count - 1, base + dir));
    setSelectedIdx(next);
    centerScrollOn(next);
  };

  const displayed = safeRack[cardIdx] || safeRack[0];

  return (
    <div className="pin-host">
      <section className="rack" id="rack" ref={sectionRef}>
        <div className="rack__stage" ref={stageRef} onClick={handleStageClick}>
          <div className="rack__wall" />

          {/* Horizontal metallic brass gallery rail */}
          <div className="rack__rail" aria-hidden="true" />

          {/* Hanging bouquets along the brass rail */}
          <div className="rack__hangers">
            {safeRack.map((item, i) => (
              <div
                key={item.slug}
                className={`rack__hanger ${selectedIdx === i ? 'is-selected' : ''}`}
                ref={(el) => {
                  itemElsRef.current[i] = el;
                }}
                data-cursor="view"
                onClick={(e) => handleBouquetClick(e, i)}
                role="button"
                tabIndex={0}
                aria-label={`Xem bó ${item.name}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleBouquetClick(e, i);
                  }
                }}
              >
                <span
                  className="rack__cord"
                  ref={(el) => {
                    cordElsRef.current[i] = el;
                  }}
                  aria-hidden="true"
                >
                  <i className="rack__clip" />
                </span>

                <div
                  className="rack__bouquet"
                  ref={(el) => {
                    bodyElsRef.current[i] = el;
                  }}
                >
                  <img src={item.image} alt={item.name} draggable={false} loading="lazy" decoding="async" />
                </div>
              </div>
            ))}
          </div>

          {/* Bottom-left editorial title & interaction hint */}
          <div className="rack__head">
            <p className="eyebrow">Bộ sưu tập · Giá treo</p>
            <h2 className="h2">
              Chọn một bó,
              <br />
              <em>hoa sẽ bước ra.</em>
            </h2>
            <p className="rack__hint">
              <span className="rack__hintline" />
              Rê chuột để gió lay · Cuộn để xem bó kế tiếp
            </p>
          </div>

          {/* Bottom-right animated detail card */}
          <article
            className={`rack__card ${cardVisible && selectedIdx !== null ? 'is-visible' : 'is-hidden'}`}
            id="rackCard"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="rack__idx">
              <b>{String(cardIdx + 1).padStart(2, '0')}</b> /{' '}
              <span>{String(count).padStart(2, '0')}</span>
            </p>
            <h3 className="rack__name">{displayed.name}</h3>
            <p className="rack__flowers">{displayed.flowers}</p>
            <p className="rack__price">
              <small>Từ</small> {formatVND(displayed.price)}
            </p>
            <div className="rack__nav">
              <button
                className="btn btn--line rack__orderbtn"
                type="button"
                id="rcOrder"
                onClick={() => onOrder(displayed)}
              >
                Đặt bó này
              </button>
              <button
                className="rack__arrow"
                type="button"
                aria-label="Bó trước"
                onClick={() => stepRelative(-1)}
              >
                ←
              </button>
              <button
                className="rack__arrow"
                type="button"
                aria-label="Bó tiếp theo"
                onClick={() => stepRelative(1)}
              >
                →
              </button>
            </div>
          </article>

          <div
            className="rack__dots"
            role="tablist"
            aria-label="Danh sách bó hoa trên giá"
            onClick={(e) => e.stopPropagation()}
          >
            {safeRack.map((b, i) => (
              <button
                key={b.slug}
                type="button"
                role="tab"
                aria-selected={i === selectedIdx}
                aria-label={b.name}
                className={`rack__dot ${i === (selectedIdx ?? Math.round(targetRef.current)) ? 'is-active' : ''}`}
                onClick={() => {
                  setSelectedIdx(i);
                  centerScrollOn(i);
                }}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
