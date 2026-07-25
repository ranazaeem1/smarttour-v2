/**
 * @file page.tsx
 * @description The main landing page for Smart Tour. Showcases top tours, destinations, 
 * features, and provides direct entry points for users and companies.
 */

"use client";
import React, { useState } from 'react';
import Link from "next/link";
import { useRouter } from 'next/navigation';
import { 
  ArrowRight, 
  Brain, 
  Shield, 
  Coins, 
  CloudSun, 
  MapPin, 
  Check,
  Menu,
  X
} from "lucide-react";
import Footer from "@/components/Footer";

const LANDING_FEATURED_TOURS = [
  {
    id: "landing-neelum",
    title: "Neelum Valley Escape",
    destination: "Neelum Valley",
    category: "Nature",
    duration: 5,
    price: 35000,
    image_url: "/images/neelum.png",
  },
  {
    id: "landing-fairy-meadows",
    title: "Fairy Meadows Basecamp",
    destination: "Fairy Meadows",
    category: "Adventure",
    duration: 4,
    price: 30000,
    image_url: "/images/fairy-meadows.png",
  },
  {
    id: "landing-hunza",
    title: "Hunza Valley Explorer",
    destination: "Hunza Valley",
    category: "Culture",
    duration: 7,
    price: 40000,
    image_url: "/images/hunza.png",
  },
  {
    id: "landing-malam-jabba",
    title: "Malam Jabba Ski Safari",
    destination: "Malam Jabba",
    category: "Snow",
    duration: 4,
    price: 26000,
    image_url: "/images/malam-jabba.png",
  },
  {
    id: "landing-naran",
    title: "Naran Kaghan Retreat",
    destination: "Naran & Kaghan",
    category: "Family",
    duration: 4,
    price: 20000,
    image_url: "/images/naran.png",
  },
];

export default function Home() {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const tours = LANDING_FEATURED_TOURS;
  const loading = false;
  const [navOnDark, setNavOnDark] = useState(true);
  const [heroSearch, setHeroSearch] = useState({ location: "", price: "", date: "" });
  const [heroSearchError, setHeroSearchError] = useState<string | null>(null);
  const navRef = React.useRef<HTMLElement | null>(null);

  const minSearchDate = React.useMemo(() => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }, []);

  React.useEffect(() => {
    const getLuminance = (color: string) => {
      const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
      if (!match) return null;

      const alpha = match[4] === undefined ? 1 : Number(match[4]);
      if (alpha === 0) return null;

      const [r, g, b] = [Number(match[1]), Number(match[2]), Number(match[3])].map((value) => {
        const channel = value / 255;
        return channel <= 0.03928 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4);
      });

      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };

    const updateNavTheme = () => {
      const nav = navRef.current;
      const sampleX = window.innerWidth / 2;
      const sampleY = nav ? nav.getBoundingClientRect().bottom + 8 : 112;
      const elements = document.elementsFromPoint(sampleX, sampleY) as HTMLElement[];

      const sampledElement = elements.find((element) => !nav?.contains(element));
      const sectionTheme = sampledElement?.closest<HTMLElement>("[data-nav-theme]")?.dataset.navTheme;

      if (sectionTheme) {
        setNavOnDark(sectionTheme === "dark");
        return;
      }

      let current: HTMLElement | null = sampledElement || document.body;
      while (current) {
        const styles = window.getComputedStyle(current);
        const luminance = getLuminance(styles.backgroundColor);

        if (luminance !== null) {
          setNavOnDark(luminance < 0.45);
          return;
        }

        current = current.parentElement;
      }

      setNavOnDark(false);
    };

    updateNavTheme();
    window.addEventListener("scroll", updateNavTheme, { passive: true });
    window.addEventListener("resize", updateNavTheme);
    return () => {
      window.removeEventListener("scroll", updateNavTheme);
      window.removeEventListener("resize", updateNavTheme);
    };
  }, []);

  const handleNavigation = (path: string) => {
    if (path.startsWith('#')) {
      scrollToSection(path.substring(1));
    } else {
      router.push(path);
    }
    setMobileMenuOpen(false);
  };

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setMobileMenuOpen(false);
  };

  const setHeroLocation = (value: string) => {
    setHeroSearchError(null);
    setHeroSearch((current) => ({
      ...current,
      location: value.replace(/[^A-Za-z\s]/g, "").replace(/\s{2,}/g, " "),
    }));
  };

  const setHeroPrice = (value: string) => {
    setHeroSearchError(null);
    setHeroSearch((current) => ({
      ...current,
      price: value.replace(/\D/g, "").slice(0, 9),
    }));
  };

  const setHeroDate = (value: string) => {
    setHeroSearchError(null);
    setHeroSearch((current) => ({ ...current, date: value }));
  };

  const handleHeroExplore = () => {
    const location = heroSearch.location.trim();
    const price = heroSearch.price.trim();

    if (location && !/^[A-Za-z\s]+$/.test(location)) {
      setHeroSearchError("Location should contain alphabets only.");
      return;
    }

    if (price && !/^\d+$/.test(price)) {
      setHeroSearchError("Budget should contain numbers only.");
      return;
    }

    if (heroSearch.date && heroSearch.date < minSearchDate) {
      setHeroSearchError("Previous dates are locked. Please select today or a future date.");
      return;
    }

    const params = new URLSearchParams();
    if (location) params.set("destination", location);
    if (price) params.set("budget", price);
    if (heroSearch.date) params.set("date", heroSearch.date);

    router.push(`/user/tours${params.toString() ? `?${params.toString()}` : ""}`);
  };

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-emerald-500/30">
      {/* 
        ================================================================
        1. NAVBAR
        ================================================================
      */}
      <nav ref={navRef} className="fixed top-3 sm:top-6 left-1/2 -translate-x-1/2 w-[calc(100%-1rem)] sm:w-[95%] max-w-7xl z-50 transition-all duration-500">
        <div className={`landing-nav-shell ${navOnDark ? "nav-on-dark" : "nav-on-light"} rounded-3xl sm:rounded-[32px] px-4 sm:px-8 lg:px-10 h-16 sm:h-20 lg:h-24 flex justify-between items-center shadow-2xl`}>
          
          {/* LOGO */}
          <Link href="/" className="landing-nav-brand flex items-center gap-2 cursor-pointer group">
            <img src="/logo.svg" alt="Smart Tour logo" className="w-9 h-9 sm:w-11 sm:h-11 rounded-full object-contain group-hover:scale-105 transition-transform" />
            <span className="text-sm md:text-base font-semibold tracking-tight uppercase">
              <span className="landing-brand-primary">Smart</span><span className="landing-brand-accent">Tour</span>
            </span>
          </Link>

          {/* DESKTOP NAV */}
          <div className="hidden md:flex items-center gap-10">
            {[
              { label: "Destinations", href: "#destinations" },
              { label: "AI Planner", href: "#planner" },
              { label: "About", href: "#about" },
            ].map((item) => (
              <a 
                key={item.label} 
                href={item.href} 
                className="landing-nav-link text-sm font-semibold hover:text-emerald-500 uppercase tracking-wide transition-all"
              >
                {item.label}
              </a>
            ))}
          </div>

          {/* ACTIONS */}
          <div className="flex items-center gap-2 sm:gap-6">
            <button 
              suppressHydrationWarning
              onClick={() => handleNavigation('/auth/login')}
              className="landing-nav-link hidden sm:block text-sm font-semibold hover:text-emerald-500 uppercase tracking-wide transition-all"
            >
              Login
            </button>
            <button 
              suppressHydrationWarning
              onClick={() => handleNavigation('/auth/login')}
              className="hidden min-[380px]:inline-flex px-5 sm:px-8 py-3 sm:py-3.5 btn-neon text-sm font-semibold tracking-wide uppercase rounded-2xl"
            >
              Get Started
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="md:hidden inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/10 text-current transition-all active:scale-95"
              aria-label={mobileMenuOpen ? "Close mobile menu" : "Open mobile menu"}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* MOBILE MENU */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-3 bg-black/90 backdrop-blur-2xl border border-white/10 rounded-3xl p-5 space-y-3 shadow-2xl animate-in slide-in-from-top-4 duration-300">
            {[
              { label: "Destinations", href: "#destinations" },
              { label: "AI Planner", href: "#planner" },
              { label: "About", href: "#about" },
            ].map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="block rounded-2xl px-4 py-3 text-sm font-semibold text-zinc-300 hover:bg-white/10 hover:text-emerald-500 uppercase tracking-wide"
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.label}
              </a>
            ))}
            <button
              suppressHydrationWarning
              onClick={() => handleNavigation('/auth/login')}
              className="w-full py-4 bg-emerald-500 text-white text-sm font-semibold rounded-2xl uppercase tracking-wide"
            >
              Get Started
            </button>
          </div>
        )}
      </nav>

      <main className="relative">
        {/* 
          ================================================================
          2. HERO SECTION
          ================================================================
        */}
        <section data-nav-theme="dark" className="relative w-full min-h-[760px] sm:min-h-screen pt-24 sm:pt-20 pb-10 flex items-center justify-center overflow-hidden">
          <div 
            className="absolute inset-0 w-full h-full bg-cover bg-center transition-transform duration-[10s] scale-105"
            style={{
              backgroundImage: 'url("https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1600&h=900&fit=crop")',
              backgroundPosition: 'center'
            }}
          />
          <div className="absolute inset-0 bg-black/40" />
          <div className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 text-center">
            <div className="hero-title-wrap relative mb-6 animate-fade-up">
              <h1 className="hero-title text-3xl md:text-4xl lg:text-5xl font-bold leading-[1.15] tracking-[-0.02em] uppercase m-0">
                <span className="hero-title-line hero-title-line-left" style={{ color: "#FFFFFF" }}>WANDERLUST</span>
                <span className="hero-title-line hero-title-line-right" style={{ color: "#10B981" }}>AWAITS</span>
              </h1>
            </div>
            <p className="hero-subtitle text-sm md:text-base mb-12 max-w-2xl mx-auto font-normal leading-relaxed tracking-normal animate-fade-up delay-100">
              Let's start your journey with us, your dream will come true
            </p>
            <div className="bg-white border border-slate-200 rounded-[28px] sm:rounded-3xl p-2 grid grid-cols-1 sm:grid-cols-[1fr_0.75fr_1fr_auto] items-stretch gap-2 sm:gap-0 w-full max-w-3xl mx-auto mb-8 animate-fade-up delay-200 shadow-2xl shadow-black/20">
              <input suppressHydrationWarning type="text" inputMode="text" pattern="[A-Za-z\s]*" placeholder="Where to?" value={heroSearch.location} onChange={(event) => setHeroLocation(event.target.value)} className="min-w-0 bg-white text-slate-950 placeholder:text-slate-500 px-6 py-4 sm:py-3 outline-none text-sm font-normal rounded-2xl sm:rounded-l-full sm:rounded-r-none" aria-label="Destination location" />
              <input suppressHydrationWarning type="text" inputMode="numeric" pattern="[0-9]*" placeholder="PKR" value={heroSearch.price} onChange={(event) => setHeroPrice(event.target.value)} className="min-w-0 bg-white text-slate-950 placeholder:text-slate-500 px-6 py-4 sm:py-3 outline-none text-sm font-normal border-t sm:border-t-0 sm:border-l border-slate-200 rounded-2xl sm:rounded-none" aria-label="Budget in PKR" />
              <input suppressHydrationWarning type="date" min={minSearchDate} value={heroSearch.date} onChange={(event) => setHeroDate(event.target.value)} className="min-w-0 bg-white text-slate-950 placeholder:text-slate-500 px-6 py-4 sm:py-3 outline-none text-sm font-normal border-t sm:border-t-0 sm:border-l border-slate-200 rounded-2xl sm:rounded-none" aria-label="Travel date" />
              <button suppressHydrationWarning onClick={handleHeroExplore} className="btn btn-emerald w-full sm:w-auto min-h-[52px] px-8 rounded-2xl whitespace-nowrap shadow-xl shadow-emerald-500/30 text-sm font-semibold tracking-wide uppercase active:scale-95">EXPLORE NOW</button>
            </div>
            {heroSearchError && (
              <p className="mt-3 text-center text-sm font-semibold text-rose-200 uppercase tracking-wide">
                {heroSearchError}
              </p>
            )}
          </div>
        </section>

        {/* 
          ================================================================
          3. FEATURED EXPERIENCES / TOURS GRID
          ================================================================
        */}
        <div id="destinations" className="scroll-mt-20" />
        <section id="tours" data-nav-theme="dark" className="py-16 sm:py-24 lg:py-32 bg-black text-white scroll-mt-20 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(16,185,129,0.05),transparent_70%)] pointer-events-none" />
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
            <div className="mb-12 sm:mb-16 lg:mb-24 text-center max-w-3xl mx-auto">
              <h2 className="text-xl md:text-2xl lg:text-3xl font-bold tracking-[-0.01em] text-white mb-5 sm:mb-8 uppercase leading-[1.2]">Featured <br /><span className="text-emerald-500">Experiences</span></h2>
              <p className="text-sm md:text-base text-zinc-400 font-normal leading-relaxed tracking-normal">Discover the untouched beauty of northern Pakistan with our premium, AI-verified tours.</p>
            </div>

            {loading ? (
              <div className="flex justify-center py-24">
                <div className="loading-spinner border-t-emerald-500"></div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-8 lg:gap-10">
                {tours.map((tour) => (
                  <div key={tour.id} className="group relative bg-[#050505] rounded-[28px] sm:rounded-[40px] overflow-hidden border border-white/5 hover:border-emerald-500/30 transition-all duration-700 shadow-2xl flex flex-col h-full" onClick={() => handleNavigation('/auth/login')}>
                    
                    {/* Image Header with Hero Text */}
                    <div className="relative h-[230px] sm:h-[300px] lg:h-[320px] shrink-0 overflow-hidden">
                      <img 
                        src={tour.image_url || "https://images.unsplash.com/photo-1525596662741-e94ff9f26de1?w=800&h=600&fit=crop"} 
                        alt={tour.title} 
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-[2s]" 
                      />
                      
                      {/* Category Badge */}
                      <div className="absolute top-6 right-6">
                        <span className="bg-[#10B981] text-white px-6 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider shadow-[0_0_20px_rgba(16,185,129,0.5)]">
                          {tour.category || 'Adventure'}
                        </span>
                      </div>
                    </div>

                    {/* Content Section */}
                    <div className="p-5 sm:p-8 lg:p-10 flex flex-col flex-grow text-left">
                      <div className="mb-7 sm:mb-10">
                        <h3 className="text-base md:text-lg lg:text-xl font-semibold text-white uppercase mb-4 text-left leading-[1.3] tracking-normal">{tour.title}</h3>
                        <div className="flex flex-wrap items-center justify-start gap-4 sm:gap-6">
                          <div className="flex items-center justify-start gap-2">
                            <CloudSun size={14} className="text-emerald-500 shrink-0" />
                            <span className="text-zinc-500 text-xs font-medium uppercase tracking-wide leading-[1.5] whitespace-nowrap">{tour.duration} Days</span>
                          </div>
                          <div className="flex items-center justify-start gap-2">
                            <MapPin size={14} className="text-emerald-500 shrink-0" />
                            <span className="text-zinc-500 text-xs font-medium uppercase tracking-wide leading-[1.5] whitespace-nowrap">{tour.destination}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col min-[420px]:flex-row min-[420px]:justify-between min-[420px]:items-center gap-5 mt-auto w-full">
                        <div className="flex flex-col text-left justify-center">
                          <p className="text-xs font-medium text-zinc-600 uppercase tracking-wider mb-2 leading-[1.5]">Investment</p>
                          <p className="text-base md:text-lg lg:text-xl font-semibold text-emerald-500 whitespace-nowrap leading-[1.2]">PKR {tour.price.toLocaleString()}</p>
                        </div>
                        <button suppressHydrationWarning className="inline-flex w-full min-[420px]:w-auto items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-5 py-3 text-sm font-semibold uppercase tracking-wide text-white shadow-lg shadow-emerald-500/20 transition-all hover:bg-emerald-600 active:scale-95 shrink-0">
                          View Tour
                          <ArrowRight size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="text-center mt-24">
            </div>
          </div>
        </section>

        {/* 
          ================================================================
          4. AI Planner (The Smart Edge)
          ================================================================
        */}
        <section id="planner" data-nav-theme="dark" className="planner-dark-section landing-dark-section py-16 sm:py-24 lg:py-32 px-4 sm:px-6 scroll-mt-20">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-20 items-center">
              <div>
                <h2 className="planner-dark-title text-xl md:text-2xl lg:text-3xl font-bold tracking-[-0.01em] leading-[1.2] mb-6 sm:mb-10 uppercase">Smarter <br /><span className="text-emerald-500">Adventures</span></h2>
                <p className="planner-dark-copy text-sm md:text-base font-normal leading-relaxed tracking-normal mb-8 sm:mb-12 max-w-lg">Every feature is designed to make your northern Pakistan adventure safer, smarter, and unforgettable using state-of-the-art AI.</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
                  {[
                    { icon:<Brain className="text-emerald-500"/>, title:"AI Itinerary", desc:"Personalized plans based on your budget & time." },
                    { icon:<Shield className="text-rose-500"/>, title:"Safety Tracking", desc:"Real-time risk scoring for every route." },
                    { icon:<Coins className="text-gold"/>, title:"Budget AI", desc:"Visual breakdown of all travel expenses." },
                    { icon:<CloudSun className="text-blue-400"/>, title:"Weather Intel", desc:"Avoid mountain storms with smart alerts." },
                  ].map((item, i) => (
                    <div key={i} className="group">
                      <div className="planner-dark-icon w-12 h-12 bg-white/5 border border-white/5 rounded-2xl flex items-center justify-center mb-4 group-hover:border-emerald-500/30 transition-all">{item.icon}</div>
                      <h4 className="planner-dark-card-title text-sm lg:text-base font-semibold leading-[1.4] mb-2">{item.title}</h4>
                      <p className="planner-dark-card-copy text-sm md:text-base font-normal leading-[1.6]">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="relative group overflow-hidden rounded-[28px] sm:rounded-[48px] border border-white/10 shadow-3xl bg-zinc-900">
                <img src="/images/skardu.png" className="w-full h-[320px] sm:h-[460px] lg:h-full object-cover" alt="Skardu mountain lake" />
              </div>
            </div>
          </div>
        </section>

        {/* 
          ================================================================
          5. ABOUT SECTION
          ================================================================
        */}
        <section id="about" data-nav-theme="light" className="py-16 sm:py-24 lg:py-32 bg-slate-50 text-slate-900 scroll-mt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-20 items-center">
              <div>
                <h2 className="text-xl md:text-2xl lg:text-3xl font-bold text-slate-900 mb-8 uppercase tracking-[-0.01em] leading-[1.2]">About <span className="text-emerald-600">SmartTour</span></h2>
                <p className="text-sm md:text-base text-slate-600 mb-10 font-normal leading-[1.6] tracking-normal">
                  Smart Tour is Pakistan&apos;s first AI-powered travel platform dedicated to the northern regions.
                  Founded by a team of travel enthusiasts and tech innovators, we believe that everyone
                  deserves a safe, personalized, and unforgettable adventure.
                </p>
                <div className="space-y-6">
                  {[
                    { title: "Expert Planning", desc: "AI-powered itinerary suggestions based on deep travel data." },
                    { title: "Best Prices", desc: "Competitive rates from our network of verified global operators." },
                    { title: "24/7 Support", desc: "Round-the-clock customer assistance wherever you are in the world." },
                  ].map((item) => (
                    <div key={item.title} className="flex gap-5 group">
                      <div className="flex-shrink-0">
                        <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20 group-hover:scale-110 transition-transform"><Check size={18} /></div>
                      </div>
                      <div>
                        <h4 className="text-sm lg:text-base font-semibold text-slate-900 leading-[1.4]">{item.title}</h4>
                        <p className="text-sm md:text-base text-slate-500 font-normal leading-[1.6]">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="h-[320px] sm:h-[420px] lg:h-[500px] rounded-[28px] sm:rounded-[48px] overflow-hidden shadow-2xl border-4 sm:border-8 border-white group">
                <img 
                  src="/images/swat.jpg" 
                  alt="About SmartTour"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-[2s]"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 
          ================================================================
          6. CTA SECTION
          ================================================================
        */}
        <section data-nav-theme="dark" className="landing-cta py-16 sm:py-24 lg:py-32 bg-gradient-to-r from-emerald-500 to-emerald-600 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 blur-[120px] rounded-full translate-x-1/2 -translate-y-1/2" />
          <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center relative z-10">
            <h2 className="text-xl md:text-2xl lg:text-3xl font-bold !text-white mb-8 tracking-[-0.01em] leading-[1.2] uppercase">Ready to Explore?</h2>
            <p className="text-sm md:text-base text-white/90 mb-8 sm:mb-12 font-normal leading-[1.6]">Start planning your next adventure with SmartTour intelligence.</p>
            <div className="flex flex-col sm:flex-row gap-5 justify-center">
              <button 
                suppressHydrationWarning
                onClick={() => handleNavigation('/auth/login')} 
                className="w-full sm:w-auto px-6 sm:px-14 py-5 rounded-[24px] bg-white !text-emerald-600 shadow-xl shadow-emerald-950/10 transition-all hover:bg-emerald-700 hover:!text-white active:scale-95 text-sm font-semibold tracking-wide uppercase"
              >
                Start Your Expedition
              </button>
              <button 
                suppressHydrationWarning
                onClick={() => scrollToSection('tours')}
                className="w-full sm:w-auto px-10 py-4 border-2 border-white text-white rounded-2xl hover:bg-white/10 transition-all active:scale-95 text-sm font-semibold tracking-wide uppercase"
              >
                Browse Tours
              </button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
