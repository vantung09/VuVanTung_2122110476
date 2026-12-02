import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function SeasonsSection({ seasons = [], onOrder, stRef }) {
  const safeSeasons = Array.isArray(seasons) ? seasons : [];
  const sectionRef = useRef(null);
  const trackRef = useRef(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track || !safeSeasons.length) return undefined;

    const ctx = gsap.context(() => {
      const getMaxScroll = () => Math.max(0, track.scrollWidth - window.innerWidth + 48);

      const tween = gsap.to(track, {
        x: () => -getMaxScroll(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${Math.max(900, getMaxScroll())}`,
          pin: true,
          scrub: 0.75,
          invalidateOnRefresh: true,
        },
      });
      if (stRef) stRef.current = tween.scrollTrigger;
    }, section);

    return () => {
      if (stRef) stRef.current = null;
      ctx.revert();
    };
  }, [safeSeasons, stRef]);

  if (!safeSeasons.length) return null;

  return (
    <div className="pin-host">
      <section className="seasons" id="seasons" ref={sectionRef}>
        <div className="seasons__stage">
          <div className="seasons__head">
            <div>
              <p className="eyebrow">Lịch hoa Hà Nội</p>
              <h2 className="h2">
                Mùa nào
                <br />
                <em>hoa nấy.</em>
              </h2>
            </div>
            <p className="seasons__sub">
              Mười hai tháng đi qua phố cổ bằng những mùa hoa rất ngắn — bấm vào từng mùa để đặt mẫu hoa đặc trưng.
            </p>
          </div>

          <div className="seasons__track" id="seasonsTrack" ref={trackRef}>
            {safeSeasons.map((s) => (
              <article
                key={s.name}
                className="season-card"
                data-cursor="view"
                onClick={() => s.bouquet && onOrder(s.bouquet)}
              >
                <div className="season-card__top">
                  <span className="season-card__months">{s.months}</span>
                  {s.now && <span className="season-card__now">Đang vào mùa</span>}
                </div>

                <div className="season-card__media">
                  <img src={s.image} alt={s.name} loading="lazy" />
                </div>

                <div>
                  <h3 className="season-card__name">{s.name}</h3>
                  <p className="season-card__note">{s.note}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
