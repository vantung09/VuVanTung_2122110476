import React, { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

import AmbientFX from './components/AmbientFX';
import RackSection from './components/RackSection';
import HomeEcommerceSection from './components/HomeEcommerceSection';
import OccasionSection from './components/OccasionSection';
import BuilderSection from './components/BuilderSection';
import SeasonsSection from './components/SeasonsSection';
import AtelierSection from './components/AtelierSection';
import OrderDrawer from './components/OrderDrawer';

// Secondary pages load on demand so the home page ships less JavaScript.
const ShopPage = lazy(() => import('./pages/ShopPage'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'));
const CartCheckoutPage = lazy(() => import('./pages/CartCheckoutPage'));
const AuthPortalPage = lazy(() => import('./pages/AuthPortalPage'));
const contentPage = (name) => lazy(() => import('./pages/ContentPages').then((m) => ({ default: m[name] })));
const BlogListPage = contentPage('BlogListPage');
const BlogDetailPage = contentPage('BlogDetailPage');
const StaticPageView = contentPage('StaticPageView');
const ContactPage = contentPage('ContactPage');
const NotFoundView = contentPage('NotFoundView');
import { apiFetch } from './utils/api';

gsap.registerPlugin(ScrollTrigger);

const VOICES = [
  {
    quote: '“Bó mẫu đơn đến đúng giờ hẹn, còn kèm ảnh chụp tại xưởng trước khi giao. Mẹ mình giữ tấm thiệp viết tay đến tận bây giờ.”',
    cite: 'Chị Minh Anh · Ba Đình',
  },
  {
    quote: '“Nhắn lúc bốn giờ chiều mà sáu giờ hoa đã yên vị trên bàn tiệc. Hoa ngậm nước kỹ nên tươi suốt gần một tuần.”',
    cite: 'Anh Quang Đức · Tây Hồ',
  },
  {
    quote: '“Hộp hoa bên ngoài còn tinh tế hơn trong ảnh, giấy lụa và nơ ruy băng được Tùng Flower phối màu rất có gu.”',
    cite: 'Chị Thu Hà · Hoàn Kiếm',
  },
];

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function resolveRoute(pathname) {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/') return { page: 'home' };
  if (clean === '/cua-hang') return { page: 'shop' };
  if (clean === '/gio-hang') return { page: 'cart' };
  if (clean === '/thanh-toan') return { page: 'checkout' };
  if (clean === '/dang-nhap') return { page: 'login' };
  if (clean === '/dang-ky') return { page: 'register' };
  if (clean === '/quen-mat-khau') return { page: 'forgot' };
  if (clean === '/tai-khoan') return { page: 'account' };
  if (clean === '/don-hang') return { page: 'orders' };
  if (clean === '/bai-viet') return { page: 'posts' };
  if (clean === '/lien-he') return { page: 'contact' };

  const prodMatch = clean.match(/^\/san-pham\/([^/]+)$/);
  if (prodMatch) return { page: 'product', slug: decodeURIComponent(prodMatch[1]) };

  const postMatch = clean.match(/^\/bai-viet\/([^/]+)$/);
  if (postMatch) return { page: 'post', slug: decodeURIComponent(postMatch[1]) };

  const pageMatch = clean.match(/^\/trang\/([^/]+)$/);
  if (pageMatch) return { page: 'static', slug: decodeURIComponent(pageMatch[1]) };

  return { page: 'notfound' };
}

export default function App() {
  const [loc, setLoc] = useState(() => ({
    pathname: window.location.pathname,
    search: window.location.search,
    hash: window.location.hash,
  }));

  const route = resolveRoute(loc.pathname);
  const isHome = route.page === 'home';

  const [catalog, setCatalog] = useState(null);
  const [cart, setCart] = useState({ items: [], subtotal: 0, total_qty: 0 });
  const [user, setUser] = useState(null);
  const [introDone, setIntroDone] = useState(() => window.location.pathname !== '/');
  const [navScrolled, setNavScrolled] = useState(false);
  const [navLight, setNavLight] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [orderDraft, setOrderDraft] = useState(null);
  const [toastMsg, setToastMsg] = useState('');
  const [touring, setTouring] = useState(false);

  const fxRef = useRef(null);
  const lenisRef = useRef(null);
  const rackSTRef = useRef(null);
  const occSTRef = useRef(null);
  const seasonsSTRef = useRef(null);
  const activeOccRef = useRef(null);
  const builderRef = useRef(null);
  const orderRef = useRef(null);
  const finaleWordRef = useRef(null);
  const finaleLitRef = useRef(null);
  const tourIdRef = useRef(0);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(''), 3600);
  }, []);

  const stopTour = useCallback(() => {
    tourIdRef.current += 1;
    setTouring(false);
    document.body.classList.remove('is-auto');
  }, []);

  const smoothScrollTo = useCallback((target, duration = 1.1) => {
    if (!lenisRef.current) {
      window.scrollTo({ top: typeof target === 'number' ? target : 0, behavior: 'smooth' });
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      lenisRef.current.scrollTo(target, {
        duration,
        force: true,
        onComplete: resolve,
      });
    });
  }, []);

  // SPA Navigation helper
  const navigate = useCallback(
    (to, opts = {}) => {
      stopTour();
      if (!to) return;

      // Full page jump for /admin or /download
      if (to.startsWith('/admin') || to.startsWith('/download') || to.startsWith('http')) {
        window.location.href = to;
        return;
      }

      // Hash-only or /#section jump
      if (to.startsWith('#') || to.startsWith('/#')) {
        const hash = to.startsWith('/#') ? to.slice(1) : to;
        if (window.location.pathname !== '/') {
          window.history.pushState({}, '', `/${hash}`);
          setLoc({ pathname: '/', search: '', hash });
          setTimeout(() => {
            const el = document.querySelector(hash);
            if (el) smoothScrollTo(el, 1.1);
          }, 180);
        } else {
          const el = document.querySelector(hash);
          if (el) smoothScrollTo(el, 1.1);
        }
        return;
      }

      const url = new URL(to, window.location.origin);
      window.history.pushState({}, '', `${url.pathname}${url.search}${url.hash}`);
      setLoc({ pathname: url.pathname, search: url.search, hash: url.hash });
      setNavLight(false);

      if (!opts.skipScroll) {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(0, { immediate: true });
        } else {
          window.scrollTo(0, 0);
        }
      }
    },
    [stopTour, smoothScrollTo]
  );

  useEffect(() => {
    const onPopState = () => {
      stopTour();
      setLoc({
        pathname: window.location.pathname,
        search: window.location.search,
        hash: window.location.hash,
      });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [stopTour]);

  // Add item to Cart API
  const addToCart = useCallback(
    async (bouquetId, quantity = 1) => {
      try {
        const res = await apiFetch('/api/cart/items', {
          method: 'POST',
          body: { type: 'bouquet', bouquet_id: bouquetId, quantity },
        });
        setCart(res.cart);
        fxRef.current?.burst(10);
        showToast(res.message || 'Đã thêm sản phẩm vào giỏ hàng.');
        return true;
      } catch (err) {
        showToast(err.message);
        return false;
      }
    },
    [showToast]
  );

  const addCustomToCart = useCallback(
    async (customSpec) => {
      try {
        const res = await apiFetch('/api/cart/items', {
          method: 'POST',
          body: {
            type: 'custom',
            quantity: 1,
            wrap_id: customSpec.wrap?.id,
            stems: customSpec.stems.map((s) => ({ id: s.id, qty: s.qty })),
          },
        });
        setCart(res.cart);
        fxRef.current?.burst(16);
        showToast('Đã thêm bó hoa tự chọn vào giỏ hàng!');
        navigate('/gio-hang');
      } catch (err) {
        showToast(err.message);
      }
    },
    [showToast, navigate]
  );

  const openOrderForBouquet = useCallback((bouquet) => {
    if (!bouquet) return;
    setOrderDraft({ ...bouquet, type: 'bouquet' });
    setDrawerOpen(true);
  }, []);

  const openOrderForCustom = useCallback((customSpec) => {
    setOrderDraft(customSpec);
    setDrawerOpen(true);
  }, []);

  // Initial fetch: Catalog + Cart + Auth Session
  useEffect(() => {
    let cancelled = false;

    Promise.all([
      apiFetch('/api/catalog').catch(() => null),
      apiFetch('/api/cart').catch(() => ({ items: [], subtotal: 0, total_qty: 0 })),
      apiFetch('/api/auth/me').catch(() => ({ user: null })),
    ]).then(([catData, cartData, authData]) => {
      if (cancelled) return;
      if (catData) setCatalog(catData);
      else showToast('Không thể tải dữ liệu tiệm hoa.');
      if (cartData) setCart(cartData);
      if (authData) setUser(authData.user || null);
    });

    const minTimer = setTimeout(() => {
      if (!cancelled) setIntroDone(true);
    }, window.location.pathname === '/' ? 950 : 50);

    return () => {
      cancelled = true;
      clearTimeout(minTimer);
    };
  }, [showToast]);

  // Boot Lenis smooth scroll + GSAP ScrollTrigger sync
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.12,
      smoothWheel: true,
      wheelMultiplier: 0.95,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', () => {
      ScrollTrigger.update();
      const y = window.scrollY || 0;
      setNavScrolled(y > 40);

      if (window.location.pathname !== '/') {
        setNavLight(false);
        return;
      }

      const buildEl = document.getElementById('build');
      const inBuild =
        buildEl &&
        y >= buildEl.offsetTop - 70 &&
        y < buildEl.offsetTop + buildEl.offsetHeight - 70;

      const seaST = seasonsSTRef.current;
      const inSeasons =
        seaST && y >= seaST.start - 70 && y < seaST.end + window.innerHeight - 70;

      const occST = occSTRef.current;
      const inLightOcc =
        occST &&
        y >= occST.start - 70 &&
        y < occST.end + 60 &&
        activeOccRef.current &&
        !activeOccRef.current.dark;

      setNavLight(Boolean(inBuild || inSeasons || inLightOcc));
    });

    const tickerFn = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tickerFn);
      lenis.destroy();
    };
  }, []);

  // Refresh ScrollTrigger whenever home renders
  useEffect(() => {
    if (!catalog || !isHome) return undefined;
    const t = setTimeout(() => {
      ScrollTrigger.refresh();
      if (loc.hash) {
        const el = document.querySelector(loc.hash);
        if (el) smoothScrollTo(el, 1.0);
      }
    }, 260);
    return () => clearTimeout(t);
  }, [catalog, isHome, loc.hash, smoothScrollTo]);

  // Finale spotlight tracking & gentle petal rain on Home
  useLayoutEffect(() => {
    if (!catalog || !isHome) return undefined;
    let rainActive = false;

    const onMove = (e) => {
      const word = finaleWordRef.current;
      const lit = finaleLitRef.current;
      if (!word || !lit) return;
      const rect = word.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      lit.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      lit.style.setProperty('--my', `${e.clientY - rect.top}px`);
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const st = ScrollTrigger.create({
      trigger: '#contact',
      start: 'top 65%',
      end: 'bottom top',
      onToggle: (self) => {
        rainActive = self.isActive;
      },
    });

    const rainTimer = setInterval(() => {
      if (rainActive) fxRef.current?.rain(1);
    }, 340);

    return () => {
      window.removeEventListener('pointermove', onMove);
      st.kill();
      clearInterval(rainTimer);
    };
  }, [catalog, isHome]);

  // Guided Autoplay Tour ("Tự chạy") on Home
  const startTour = useCallback(async () => {
    if (!catalog) return;
    if (touring) {
      stopTour();
      return;
    }
    if (!isHome) {
      navigate('/');
      await wait(350);
    }

    const myId = ++tourIdRef.current;
    const alive = () => tourIdRef.current === myId;
    setTouring(true);
    document.body.classList.add('is-auto');

    const abortEvents = ['wheel', 'touchstart', 'keydown'];
    const onUserInterrupt = (e) => {
      if (e.type === 'keydown' && e.key !== 'Escape') return;
      stopTour();
    };
    setTimeout(() => {
      if (alive()) {
        abortEvents.forEach((ev) =>
          window.addEventListener(ev, onUserInterrupt, { once: true, passive: true })
        );
      }
    }, 350);

    try {
      await smoothScrollTo(0, 0.9);
      if (!alive()) return;
      await wait(900);

      if (rackSTRef.current && catalog.rack?.length) {
        const st = rackSTRef.current;
        const pos = (i) =>
          st.start + (i / Math.max(1, catalog.rack.length - 1)) * (st.end - st.start);
        await smoothScrollTo(pos(0), 1.4);
        if (!alive()) return;
        await wait(700);
        await smoothScrollTo(pos(3), 1.5);
        if (!alive()) return;
        await wait(800);

        openOrderForBouquet(catalog.rack[3] || catalog.rack[0]);
        await wait(650);
        if (!alive()) return;
        orderRef.current?.setSizeIndex(1);
        await wait(350);
        orderRef.current?.toggleAddonIndex(0);
        const sampleMsg = 'Chúc người thương một ngày dịu dàng như nắng sớm Hà Nội!';
        for (let c = 1; c <= sampleMsg.length; c += 2) {
          if (!alive()) return;
          orderRef.current?.setCardMessage(sampleMsg.slice(0, c));
          await wait(36);
        }
        await wait(950);
        if (!alive()) return;
        setDrawerOpen(false);
        await wait(450);
      }

      if (occSTRef.current && catalog.occasions?.length) {
        const st = occSTRef.current;
        for (const idx of [0, 1, 3]) {
          if (!alive()) return;
          const y = st.start + ((idx + 0.5) / catalog.occasions.length) * (st.end - st.start);
          await smoothScrollTo(y, 1.2);
          await wait(650);
        }
      }

      const buildEl = document.getElementById('build');
      if (buildEl && builderRef.current) {
        builderRef.current.reset();
        await smoothScrollTo(buildEl.offsetTop, 1.3);
        if (!alive()) return;
        await wait(350);
        for (const sIdx of [0, 3, 1, 5, 12, 13, 0, 3]) {
          if (!alive()) return;
          builderRef.current.addByIndex(sIdx);
          await wait(210);
        }
        await wait(350);
        if (!alive()) return;
        builderRef.current.wrap();
        await wait(1100);
      }

      if (seasonsSTRef.current && alive()) {
        await smoothScrollTo(seasonsSTRef.current.start, 1.2);
        await smoothScrollTo(seasonsSTRef.current.end, 2.6);
      }

      const finEl = document.getElementById('contact');
      if (finEl && alive()) {
        await smoothScrollTo(document.documentElement.scrollHeight - window.innerHeight, 2.2);
      }
    } finally {
      abortEvents.forEach((ev) => window.removeEventListener(ev, onUserInterrupt));
      if (alive()) stopTour();
    }
  }, [catalog, touring, isHome, navigate, stopTour, smoothScrollTo, openOrderForBouquet]);

  const shop = catalog?.shop || {
    name: 'Tùng Flower',
    tagline: 'Flower Atelier',
    city: 'Hà Nội',
    address: 'Phố Phan Đình Phùng, Ba Đình, Hà Nội',
    hours: '7:00 – 21:00 mỗi ngày',
    same_day_cutoff: 18,
  };

  const headerMenus =
    Array.isArray(catalog?.menus?.header) && catalog.menus.header.length
      ? catalog.menus.header
      : [
          { id: 'h1', name: 'Trang chủ', url: '/' },
          { id: 'h2', name: 'Cửa hàng', url: '/cua-hang' },
          { id: 'h3', name: 'Tự bó hoa', url: '/#build' },
          { id: 'h4', name: 'Bài viết', url: '/bai-viet' },
          { id: 'h5', name: 'Giới thiệu', url: '/trang/gioi-thieu' },
          { id: 'h6', name: 'Liên hệ', url: '/lien-he' },
        ];

  const footerMenus =
    Array.isArray(catalog?.menus?.footer) && catalog.menus.footer.length
      ? catalog.menus.footer
      : [
          { id: 'f1', name: 'Về Tùng Flower', url: '/trang/gioi-thieu' },
          { id: 'f2', name: 'Chính sách đổi trả', url: '/trang/chinh-sach-doi-tra' },
          { id: 'f3', name: 'Hướng dẫn đặt hoa', url: '/trang/huong-dan-mua-hang' },
          { id: 'f4', name: 'Liên hệ xưởng', url: '/lien-he' },
        ];

  return (
    <>
      {/* INTRO CURTAIN (only on initial Home load) */}
      <div
        className={`intro ${introDone ? 'is-done' : ''}`}
        id="intro"
        aria-hidden={introDone}
      >
        <div className="intro__wrap">
          <svg className="intro__ring" viewBox="0 0 200 200">
            <circle cx="100" cy="100" r="92" />
          </svg>
          <div className="intro__mono">
            <span>T</span>
            <i>&amp;</i>
            <span>F</span>
          </div>
        </div>
        <p className="intro__line">Hoa tươi mỗi sáng · {shop.city}</p>
      </div>

      {/* CURSOR + AMBIENT SPARKLES + FALLING PETALS */}
      <AmbientFX ref={fxRef} />

      {/* ADAPTIVE NAVBAR */}
      <header className={`nav ${navScrolled || !isHome ? 'is-scrolled' : ''} ${navLight ? 'is-light' : ''}`}>
        <a
          className="nav__brand"
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigate('/');
          }}
        >
          {shop.name}
          <small>{shop.tagline}</small>
        </a>

        <nav className="nav__links" aria-label="Điều hướng chính">
          {headerMenus.map((m) => (
            <a
              key={m.id}
              href={m.url}
              target={m.target === '_blank' ? '_blank' : undefined}
              rel={m.target === '_blank' ? 'noreferrer' : undefined}
              className={loc.pathname === m.url ? 'is-current' : ''}
              onClick={(e) => {
                if (m.target === '_blank') return;
                e.preventDefault();
                navigate(m.url);
              }}
            >
              {m.name}
            </a>
          ))}
        </nav>

        <div className="nav__right">
          {user ? (
            <>
              <a
                href="/don-hang"
                className="nav__pill"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/don-hang');
                }}
              >
                Đơn hàng
              </a>
              <a
                href="/tai-khoan"
                className="nav__pill"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/tai-khoan');
                }}
              >
                {user.name.split(' ').slice(-2).join(' ')}
              </a>
              {user.role === 'admin' && (
                <a href="/admin" className="nav__pill nav__pill--gold">
                  Admin
                </a>
              )}
            </>
          ) : (
            <a
              href="/dang-nhap"
              className="nav__pill"
              onClick={(e) => {
                e.preventDefault();
                navigate('/dang-nhap');
              }}
            >
              Đăng nhập
            </a>
          )}

          <button
            type="button"
            className="nav__cta"
            onClick={() => navigate('/gio-hang')}
          >
            Giỏ hàng {cart.total_qty > 0 ? `(${cart.total_qty})` : ''}
          </button>
        </div>
      </header>

      {/* FLOATING AUTOPLAY TOUR BUTTON (ON HOME) */}
      {isHome && (
        <button
          className={`autoplay ${touring ? 'is-running' : ''}`}
          id="autoplay"
          type="button"
          onClick={startTour}
        >
          <span className="autoplay__dot" />
          <span>{touring ? 'Đang dạo tiệm · Bấm để dừng' : 'Tự chạy'}</span>
        </button>
      )}

      <main>
        <Suspense fallback={<div className="page-loading" aria-busy="true" style={{ minHeight: '60vh' }} />}>
        {isHome ? (
          <>
            {/* 1. HERO */}
            <section className="hero" id="top">
              <div className="hero__window">
                {catalog?.hero && (
                  <img
                    className="hero__film"
                    src={catalog.hero}
                    alt="Bàn gỗ xưởng hoa Tùng Flower buổi bình minh"
                    decoding="async"
                  />
                )}
                <div className="hero__veil" />
              </div>

              <div className="hero__copy">
                <p className="eyebrow">
                  {shop.tagline} · Est. 2019 · {shop.city}
                </p>
                <h1 className="hero__title" aria-label={shop.name}>
                  {(shop.name || 'Tùng Flower').split('').map((ch, idx) => (
                    <span key={idx}>{ch === ' ' ? '\u00A0' : ch}</span>
                  ))}
                </h1>
                <p className="hero__lead">
                  Hoa thật chọn từ lúc bình minh, bó thủ công tại xưởng
                  <br />
                  và đến tay người bạn thương chỉ trong hai giờ.
                </p>
                <div className="hero__actions">
                  <a
                    className="btn btn--gold"
                    href="/cua-hang"
                    onClick={(e) => {
                      e.preventDefault();
                      navigate('/cua-hang');
                    }}
                  >
                    Mua sắm cửa hàng hoa
                  </a>
                  <a
                    className="btn btn--line-cream"
                    href="#rack"
                    onClick={(e) => {
                      e.preventDefault();
                      navigate('/#rack');
                    }}
                  >
                    Dạo kệ treo 3D
                  </a>
                  <span className="hero__note">
                    Giao trong 2 giờ · Nội thành {shop.city} · Đặt trước {shop.same_day_cutoff}:00
                  </span>
                </div>
              </div>

              <div className="hero__scroll">
                <span />
                Cuộn xuống
              </div>
            </section>

            {/* 2. 3D FLOWER RACK */}
            {catalog && (
              <RackSection
                rack={catalog.rack}
                onOrder={(b) => {
                  if (b?.slug) navigate(`/san-pham/${b.slug}`);
                  else openOrderForBouquet(b);
                }}
                stRef={rackSTRef}
                onJump={(y) => smoothScrollTo(y, 1.1)}
              />
            )}

            {/* 3. E-COMMERCE HOME SHOWCASE: BANNERS, FEATURED CATEGORIES, NEW/BEST PRODUCTS, LATEST POSTS */}
            {catalog && (
              <HomeEcommerceSection
                catalog={catalog}
                onNavigate={navigate}
                onAddToCart={addToCart}
              />
            )}

            {/* 4. BY OCCASION */}
            {catalog && (
              <OccasionSection
                occasions={catalog.occasions}
                onOrder={openOrderForBouquet}
                stRef={occSTRef}
                onJump={(y) => smoothScrollTo(y, 1.1)}
                onThemeChange={(occ) => {
                  activeOccRef.current = occ;
                }}
              />
            )}

            {/* 5. INTERACTIVE BOUQUET BUILDER */}
            {catalog && (
              <BuilderSection
                ref={builderRef}
                stems={Array.isArray(catalog.stems) ? catalog.stems : []}
                wraps={Array.isArray(catalog.wraps) ? catalog.wraps : []}
                onOrderCustom={openOrderForCustom}
                onAddCustomToCart={addCustomToCart}
                onPetalBurst={(n) => fxRef.current?.burst(n)}
              />
            )}

            {/* 6. HANOI FLOWER CALENDAR */}
            {catalog && (
              <SeasonsSection
                seasons={catalog.seasons}
                onOrder={openOrderForBouquet}
                stRef={seasonsSTRef}
              />
            )}

            {/* 7. ATELIER & GOLDEN THREAD */}
            {catalog && <AtelierSection steps={catalog.atelier} />}

            {/* 8. FINALE & SPOTLIGHT WORDMARK */}
            <section className="finale" id="contact">
              <div className="voices">
                <p className="eyebrow">Lời khách thương</p>
                <ul className="voices__list">
                  {VOICES.map((v) => (
                    <li className="voice" key={v.cite}>
                      <blockquote>{v.quote}</blockquote>
                      <cite>{v.cite}</cite>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="finale__inner">
                <div>
                  <p className="eyebrow">Đặt hoa hôm nay</p>
                  <p className="finale__lead">
                    Gọi, nhắn hoặc ghé tiệm —
                    <br />
                    <em>chúng tôi bó ngay khi bạn đến.</em>
                  </p>
                </div>
                <div className="finale__cta">
                  <button
                    className="btn btn--gold"
                    type="button"
                    id="finaleOrder"
                    onClick={() => navigate('/cua-hang')}
                  >
                    Vào cửa hàng đặt hoa
                  </button>
                  <span className="finale__info">
                    {shop.address} · Mở cửa {shop.hours}
                  </span>
                </div>
              </div>

              <h2 className="finale__word" id="finaleWord" ref={finaleWordRef}>
                <span className="finale__base">{shop.name}</span>
                <span className="finale__lit" ref={finaleLitRef} aria-hidden="true">
                  {shop.name}
                </span>
              </h2>
            </section>
          </>
        ) : route.page === 'shop' ? (
          <ShopPage
            searchQuery={loc.search}
            onNavigate={navigate}
            onAddToCart={addToCart}
          />
        ) : route.page === 'product' ? (
          <ProductDetailPage
            slug={route.slug}
            onNavigate={navigate}
            onAddToCart={addToCart}
            onOpenQuickOrder={openOrderForBouquet}
          />
        ) : route.page === 'cart' || route.page === 'checkout' ? (
          <CartCheckoutPage
            mode={route.page}
            cart={cart}
            user={user}
            shop={shop}
            onCartUpdated={setCart}
            onNavigate={navigate}
            onToast={showToast}
            onPetalBurst={(n) => fxRef.current?.burst(n)}
          />
        ) : ['login', 'register', 'forgot', 'account', 'orders'].includes(route.page) ? (
          <AuthPortalPage
            routeMode={route.page}
            user={user}
            onUserChanged={setUser}
            onNavigate={navigate}
            onToast={showToast}
          />
        ) : route.page === 'posts' ? (
          <BlogListPage searchQuery={loc.search} onNavigate={navigate} />
        ) : route.page === 'post' ? (
          <BlogDetailPage slug={route.slug} onNavigate={navigate} />
        ) : route.page === 'static' ? (
          <StaticPageView slug={route.slug} onNavigate={navigate} />
        ) : route.page === 'contact' ? (
          <ContactPage
            shop={shop}
            user={user}
            onNavigate={navigate}
            onToast={showToast}
          />
        ) : (
          <NotFoundView onNavigate={navigate} />
        )}
        </Suspense>
      </main>

      {/* GLOBAL SITE FOOTER */}
      <footer className="ec-site-footer">
        <div className="ec-container ec-footer-inner">
          <div className="ec-footer-brand">
            <strong>{shop.name} · {shop.tagline}</strong>
            <p>{shop.address} · Hotline: {shop.phone || '0904 888 686'} · Mở cửa {shop.hours}</p>
          </div>
          <nav className="ec-footer-links" aria-label="Liên kết chân trang">
            {footerMenus.map((m) => (
              <a
                key={m.id}
                href={m.url}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(m.url);
                }}
              >
                {m.name}
              </a>
            ))}
            <a href="/admin/login">Quản trị viên</a>
          </nav>
        </div>
      </footer>

      {/* QUICK ORDER DRAWER */}
      <OrderDrawer
        ref={orderRef}
        open={drawerOpen}
        draft={orderDraft}
        sizes={catalog?.sizes}
        addons={catalog?.addons}
        shop={shop}
        onClose={() => setDrawerOpen(false)}
        onToast={showToast}
        onPetalBurst={(n) => fxRef.current?.burst(n)}
      />

      <div className={`toast ${toastMsg ? 'is-visible' : ''}`} role="status" aria-live="polite">
        {toastMsg}
      </div>
    </>
  );
}

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(<App />);
}
