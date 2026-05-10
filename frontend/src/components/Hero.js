import React from "react";
import { ChevronLeft } from "lucide-react";

const HERO_IMG =
  "https://images.unsplash.com/photo-1758798219572-512a03a60ce0?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA2MTJ8MHwxfHNlYXJjaHwyfHxzYXVkaSUyMGFyYWJpYSUyMHJpeWFkaCUyMG1vZGVybiUyMGFyY2hpdGVjdHVyZSUyMHNreWxpbmV8ZW58MHx8fHwxNzc4NDUyMTM1fDA&ixlib=rb-4.1.0&q=85";

const Hero = () => {
  return (
    <section
      id="home"
      data-testid="hero-section"
      className="relative h-screen min-h-[760px] overflow-hidden"
    >
      <div className="absolute inset-0 animate-slow-zoom">
        <img src={HERO_IMG} alt="ساد العقارية" className="w-full h-full object-cover" />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A1A]/85 via-[#1A1A1A]/45 to-[#1A1A1A]/30" />
      <div className="absolute inset-0 grain" />

      <div className="relative h-full max-w-7xl mx-auto px-6 lg:px-12 flex flex-col justify-end pb-20">
        <div className="max-w-3xl">
          <div className="flex items-center gap-3 mb-6 animate-fade-in">
            <span className="w-12 h-px bg-[#C6A87C]" />
            <span className="text-[#C6A87C] text-sm tracking-[0.3em] uppercase">
              SAD · since 2010
            </span>
          </div>

          <h1
            data-testid="hero-title"
            className="font-display text-5xl sm:text-6xl lg:text-7xl text-white leading-[1.1] font-bold mb-6 animate-fade-up"
          >
            عقارات استثنائية
            <br />
            <span className="text-[#C6A87C] italic">لأصحاب الذوق الرفيع</span>
          </h1>

          <p
            className="text-white/85 text-lg lg:text-xl max-w-2xl leading-relaxed font-light mb-10 animate-fade-up"
            style={{ animationDelay: "0.2s" }}
          >
            في <strong className="text-white font-medium">ساد العقارية</strong> نقدم تجربة استثمار
            عقاري لا تُنسى — فلل فاخرة، شقق راقية، ومكاتب تنفيذية في أرقى أحياء المملكة.
          </p>

          <div
            className="flex flex-wrap items-center gap-4 animate-fade-up"
            style={{ animationDelay: "0.4s" }}
          >
            <a
              href="#properties"
              data-testid="hero-explore-btn"
              className="btn-primary group"
            >
              تصفح العقارات
              <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
            </a>
            <a
              href="#contact"
              data-testid="hero-contact-btn"
              className="text-white border border-white/40 hover:bg-white hover:text-[#1A1A1A] px-8 py-4 transition-all font-medium tracking-wide"
            >
              تواصل مع مستشار
            </a>
          </div>
        </div>

        {/* Stats strip */}
        <div className="hidden md:grid grid-cols-4 gap-px bg-white/10 mt-20 border border-white/10">
          {[
            { v: "15+", l: "سنة خبرة" },
            { v: "500+", l: "عقار تم بيعه" },
            { v: "12", l: "مدينة" },
            { v: "1200+", l: "عميل سعيد" },
          ].map((s, i) => (
            <div
              key={i}
              data-testid={`hero-stat-${i}`}
              className="bg-[#1A1A1A]/40 backdrop-blur-md p-6 text-center"
            >
              <div className="font-display text-3xl text-[#C6A87C] font-bold">{s.v}</div>
              <div className="text-white/70 text-sm tracking-wide mt-1">{s.l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Scroll hint */}
      <div className="hidden lg:block absolute bottom-8 left-1/2 -translate-x-1/2 text-white/60 text-xs tracking-[0.3em] uppercase">
        Scroll
      </div>
    </section>
  );
};

export default Hero;
