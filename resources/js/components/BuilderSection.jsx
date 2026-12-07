import React, { forwardRef, useImperativeHandle, useMemo, useState } from 'react';
import { formatVND } from '../utils/format';

/**
 * Hand-tied spiral bouquet layout matching a real florist's grip:
 * - Every stem passes directly through the common tie clasp at (tieX=0, tieY=358)
 * - Flower heads sit at staggered organic multi-tier heights (crown, upper, heart, outer)
 * - Lower stems cross at the tie clasp and form a neat, evenly trimmed fan below it!
 */
const SPIRAL_SLOTS = [
  { dx: 14, lift: 248 },   // 0: tall center-right crown
  { dx: -44, lift: 222 },  // 1: upper left
  { dx: 54, lift: 204 },   // 2: upper right
  { dx: -16, lift: 184 },  // 3: upper-mid heart
  { dx: -82, lift: 192 },  // 4: outer left high
  { dx: 88, lift: 174 },   // 5: outer right mid
  { dx: 26, lift: 152 },   // 6: mid-low right
  { dx: -52, lift: 144 },  // 7: mid-low left
  { dx: -4, lift: 226 },   // 8: high center crown
  { dx: -98, lift: 154 },  // 9: wide left
  { dx: 102, lift: 142 },  // 10: wide right
  { dx: 0, lift: 128 },    // 11: front heart bloom
];

function computeStemPose(index, total, stem, wrapped) {
  if (total === 1) {
    return {
      angleDeg: 0,
      tieShiftX: 0,
      headDist: 215,
      scale: stem.big ? 1.06 : 0.98,
      z: 12,
    };
  }

  const slot = SPIRAL_SLOTS[index % SPIRAL_SLOTS.length];
  const cycle = Math.floor(index / SPIRAL_SLOTS.length);
  const cinch = wrapped ? 0.88 : 1;

  // Spread widens gently as more stems are added
  const spreadMul = Math.min(1.22, 0.78 + total * 0.038) * cinch;
  const jitterX = ((index * 19) % 11 - 5) * 2.2;
  const jitterY = ((index * 13) % 9 - 4) * 3.5 - cycle * 12;

  const dx = (slot.dx * spreadMul) + jitterX;
  const lift = Math.max(118, Math.min(262, slot.lift + jitterY));

  // Angle from vertical so the stem ray passes straight from bloom head through the tie clasp!
  const angleRad = Math.atan2(dx, lift);
  const angleDeg = (angleRad * 180) / Math.PI;
  const headDist = Math.hypot(dx, lift);

  // Tiny millimeter horizontal offset at the tie waist so bundled stems sit side-by-side in the clasp
  const tieShiftX = ((index % 5) - 2) * 2.4;

  const scale = stem.big ? 1.04 : stem.filler ? 0.92 : 0.96;
  // Front/lower blooms layer in front of taller back crown blooms
  const z = stem.filler
    ? 3 + (index % 4)
    : Math.round(30 - lift * 0.08) + (index % 3);

  return { angleDeg, tieShiftX, headDist, scale, z };
}

const PRESETS = [
  {
    label: 'Nàng thơ Juliet',
    wrapSlug: 'cream',
    recipe: [
      ['s02-rose-blush', 4],
      ['s04-peony', 3],
      ['s10-lisianthus', 2],
      ['s14-eucalyptus', 3],
    ],
  },
  {
    label: 'Sớm thu Hà Nội',
    wrapSlug: 'kraft',
    recipe: [
      ['s12-daisy', 5],
      ['s06-ranunculus', 3],
      ['s13-babys-breath', 2],
      ['s14-eucalyptus', 2],
    ],
  },
  {
    label: 'Mây xanh thanh tao',
    wrapSlug: 'cream',
    recipe: [
      ['s07-hydrangea', 2],
      ['s03-rose-white', 4],
      ['s09-delphinium', 3],
      ['s14-eucalyptus', 2],
    ],
  },
];

const BuilderSection = forwardRef(function BuilderSection(
  { stems = [], wraps = [], onOrderCustom, onAddCustomToCart, onPetalBurst },
  ref
) {
  const [picked, setPicked] = useState([]); // [{ uid, stem }]
  const [wrapIdx, setWrapIdx] = useState(0);
  const [wrapped, setWrapped] = useState(false);

  const activeWrap = wraps[wrapIdx] || wraps[0];

  const addStem = (stem) => {
    if (!stem || picked.length >= 30) return;
    setWrapped(false);
    setPicked((prev) => [
      ...prev,
      { uid: `${stem.slug}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, stem },
    ]);
    onPetalBurst?.(5);
  };

  const removeOneStem = (stemId) => {
    setWrapped(false);
    setPicked((prev) => {
      const idx = [...prev].reverse().findIndex((p) => p.stem.id === stemId);
      if (idx === -1) return prev;
      const realIdx = prev.length - 1 - idx;
      return prev.filter((_, i) => i !== realIdx);
    });
  };

  const resetBuilder = () => {
    setPicked([]);
    setWrapped(false);
  };

  const wrapBouquet = () => {
    if (!picked.length) return;
    setWrapped(true);
    onPetalBurst?.(18);
  };

  const applyPreset = (preset) => {
    const bySlug = new Map(stems.map((s) => [s.slug, s]));
    const next = [];
    preset.recipe.forEach(([slug, count]) => {
      const stem = bySlug.get(slug);
      if (!stem) return;
      for (let k = 0; k < count; k += 1) {
        next.push({
          uid: `${slug}-${Date.now()}-${next.length}-${Math.random().toString(36).slice(2, 5)}`,
          stem,
        });
      }
    });
    if (!next.length) return;
    const wIdx = wraps.findIndex((w) => w.slug === preset.wrapSlug);
    if (wIdx >= 0) setWrapIdx(wIdx);
    setPicked(next);
    setWrapped(true);
    onPetalBurst?.(16);
  };

  useImperativeHandle(ref, () => ({
    reset: resetBuilder,
    addByIndex(i) {
      if (stems[i]) addStem(stems[i]);
    },
    setWrapIndex(i) {
      if (wraps[i]) setWrapIdx(i);
    },
    wrap: wrapBouquet,
  }));

  const summaryRows = useMemo(() => {
    const map = new Map();
    for (const { stem } of picked) {
      const cur = map.get(stem.id) || { stem, qty: 0 };
      cur.qty += 1;
      map.set(stem.id, cur);
    }
    return Array.from(map.values());
  }, [picked]);

  const countByStemId = useMemo(() => {
    const obj = {};
    for (const r of summaryRows) obj[r.stem.id] = r.qty;
    return obj;
  }, [summaryRows]);

  const stemsSubtotal = useMemo(
    () => summaryRows.reduce((sum, r) => sum + r.stem.price * r.qty, 0),
    [summaryRows]
  );

  const total = picked.length ? stemsSubtotal + (activeWrap?.price || 0) : 0;

  const handleOrderCustom = () => {
    if (!picked.length) return;
    onOrderCustom({
      type: 'custom',
      title: `Bó hoa tự chọn (${picked.length} cành)`,
      flowers: summaryRows.map((r) => `${r.qty} ${r.stem.name}`).join(' · '),
      image: activeWrap?.front_image || picked[0]?.stem?.image,
      price: total,
      wrap: activeWrap,
      stems: summaryRows.map((r) => ({
        id: r.stem.id,
        name: r.stem.name,
        price: r.stem.price,
        qty: r.qty,
      })),
    });
  };

  const poses = useMemo(
    () => picked.map((entry, idx) => computeStemPose(idx, picked.length, entry.stem, wrapped)),
    [picked, wrapped]
  );

  // Tie clasp width grows subtly with stem count
  const tieWidth = Math.min(68, 28 + picked.length * 2.4);

  return (
    <section className="build" id="build">
      <div className="build__col build__left">
        <p className="eyebrow">Tự bó hoa</p>
        <h2 className="h2">
          Bạn chọn hoa,
          <br />
          <em>tiệm bó thành mẫu.</em>
        </h2>

        <div className="chips" style={{ marginTop: '1rem' }}>
          {PRESETS.map((pr) => (
            <button
              key={pr.label}
              type="button"
              className="chip"
              onClick={() => applyPreset(pr)}
            >
              ✦ {pr.label}
            </button>
          ))}
        </div>

        <ul className="build__palette" id="bPalette">
          {stems.map((stem) => {
            const qty = countByStemId[stem.id] || 0;
            return (
              <li key={stem.slug}>
                <button
                  type="button"
                  className="stem-card"
                  onClick={() => addStem(stem)}
                >
                  <span className="stem-card__thumb">
                    <img src={stem.image} alt={stem.name} loading="lazy" />
                  </span>
                  <span className="stem-card__info">
                    <span className="stem-card__name">{stem.name}</span>
                    <span className="stem-card__price">{formatVND(stem.price)} / cành</span>
                  </span>
                  {qty > 0 && <span className="stem-card__qty">{qty}</span>}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="build__stage" id="bStage">
        <div className={`bq ${wrapped ? 'is-wrapped' : ''}`} id="bq">
          {/* Paper backing cone ONLY appears when wrapped! */}
          {activeWrap?.back_image && (
            <img className="bq__back" src={activeWrap.back_image} alt="" aria-hidden="true" loading="lazy" decoding="async" />
          )}

          {/* Crisp crossed green lower stems fanning symmetrically below the tie clasp */}
          {picked.length > 0 && (
            <svg
              className="bq__stalkfan"
              viewBox="0 0 440 520"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="stalkGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#355326" />
                  <stop offset="45%" stopColor="#658c44" />
                  <stop offset="100%" stopColor="#2f4a21" />
                </linearGradient>
              </defs>
              {poses.map((pose, idx) => {
                const rad = (pose.angleDeg * Math.PI) / 180;
                const tx = 220 + pose.tieShiftX;
                const ty = 356;
                const upperLen = Math.max(40, pose.headDist - 42);
                const xTop = tx + Math.sin(rad) * upperLen;
                const yTop = ty - Math.cos(rad) * upperLen;
                const tailLen = 96;
                const xBot = tx - Math.sin(rad) * tailLen;
                const yBot = ty + Math.cos(rad) * tailLen;
                return (
                  <line
                    key={picked[idx].uid}
                    x1={xTop}
                    y1={yTop}
                    x2={xBot}
                    y2={yBot}
                    stroke="url(#stalkGrad)"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                  />
                );
              })}
            </svg>
          )}

          <div className="bq__stems" id="bqStems">
            {picked.map((entry, idx) => {
              const pose = poses[idx];
              // Each stem container pivots around the tie clasp (50%, 100%) and extends `headDist` upward
              const stemBoxH = Math.round(pose.headDist + 48);
              return (
                <div
                  key={entry.uid}
                  className="bq__stem"
                  style={{
                    zIndex: pose.z,
                    height: `${stemBoxH}px`,
                    transform: `translate3d(calc(-50% + ${pose.tieShiftX.toFixed(1)}px), 0, 0) rotate(${pose.angleDeg.toFixed(2)}deg) scale(${pose.scale})`,
                  }}
                >
                  <img src={entry.stem.image} alt={entry.stem.name} loading="lazy" decoding="async" />
                </div>
              );
            })}
          </div>

          {/* Ribbed kraft/twine tie clasp holding the crossed stems while unwrapped */}
          {picked.length > 0 && !wrapped && (
            <div
              className="bq__tie"
              style={{ width: `${tieWidth}px` }}
              aria-hidden="true"
            />
          )}

          {activeWrap?.front_image && (
            <img className="bq__front" src={activeWrap.front_image} alt="" aria-hidden="true" loading="lazy" decoding="async" />
          )}
        </div>

        <p className="build__empty">
          {picked.length === 0
            ? 'Mỗi lần bấm là một cành bay vào bó (tối đa 30 cành)'
            : wrapped
              ? `Đã gói bằng giấy ${activeWrap?.name?.toLowerCase()} · sẵn sàng gửi tặng`
              : `${picked.length} cành trong bó · bấm “Bó hoa” để thắt nơ hoàn thiện`}
        </p>
      </div>

      <aside className="build__col build__side">
        <p className="order__lbl">Giấy gói</p>
        <div className="wrapsw">
          {wraps.map((w, idx) => (
            <button
              key={w.slug}
              type="button"
              className={`wrapsw__btn ${idx === wrapIdx ? 'is-active' : ''}`}
              onClick={() => setWrapIdx(idx)}
            >
              <span
                className="wrapsw__dot"
                style={{
                  background: `linear-gradient(135deg, ${w.swatch} 0%, ${w.swatch_dark} 100%)`,
                }}
              />
              <span>{w.name}</span>
              <small style={{ fontSize: '0.66rem', opacity: 0.7 }}>{formatVND(w.price)}</small>
            </button>
          ))}
        </div>

        <p className="order__lbl">
          Bó của bạn ·{' '}
          <span id="bCount">
            {picked.length ? `${picked.length} cành` : 'Chưa có cành nào'}
          </span>
        </p>

        {summaryRows.length === 0 ? (
          <p style={{ fontSize: '0.83rem', color: 'var(--ink-muted)', margin: '0 0 1.25rem' }}>
            Chọn từng cành hoa ở cột trái để phối bó theo ý riêng của bạn.
          </p>
        ) : (
          <ul className="build__list">
            {summaryRows.map(({ stem, qty }) => (
              <li key={stem.id} className="build__row">
                <span>
                  <b>{qty}×</b> {stem.name}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <small>{formatVND(stem.price * qty)}</small>
                  <button
                    type="button"
                    aria-label={`Bớt 1 ${stem.name}`}
                    onClick={() => removeOneStem(stem.id)}
                  >
                    −
                  </button>
                </span>
              </li>
            ))}
          </ul>
        )}

        <p className="build__total">
          <small>Tạm tính (gồm giấy &amp; nơ lụa)</small>
          <b id="bTotal">{picked.length ? formatVND(total) : '—'}</b>
        </p>

        <p className="build__note">
          {picked.length > 0 && picked.length < 5
            ? 'Gợi ý: thêm khoảng 5–12 cành kèm lá bạc hoặc baby để bó đầy đặn hơn.'
            : picked.length >= 5
              ? 'Tỉ lệ bó đã cân đối — nghệ nhân Tùng Flower sẽ tinh chỉnh dáng tròn đều.'
              : ''}
        </p>

        <div className="build__actions">
          {!wrapped ? (
            <button
              className="btn btn--gold"
              type="button"
              id="bWrap"
              disabled={picked.length === 0}
              onClick={wrapBouquet}
            >
              Bó hoa
            </button>
          ) : (
            <>
              <button
                className="btn btn--gold"
                type="button"
                id="bOrder"
                onClick={handleOrderCustom}
              >
                Đặt nhanh bó này
              </button>
              {onAddCustomToCart && (
                <button
                  className="btn btn--line"
                  type="button"
                  onClick={() =>
                    onAddCustomToCart({
                      wrap: activeWrap,
                      stems: summaryRows.map((r) => ({ id: r.stem.id, qty: r.qty })),
                    })
                  }
                >
                  + Thêm vào giỏ hàng
                </button>
              )}
            </>
          )}
          <button
            className="btn btn--line"
            type="button"
            id="bReset"
            onClick={resetBuilder}
          >
            Làm lại
          </button>
        </div>
      </aside>
    </section>
  );
});

export default BuilderSection;
