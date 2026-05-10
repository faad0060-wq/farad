import React from "react";

const Footer = () => {
  return (
    <footer
      data-testid="footer"
      className="bg-[#0F0F10] text-white/70 py-12 px-6 lg:px-12 border-t border-white/5"
    >
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 flex items-center justify-center border border-[#C6A87C]">
            <span className="font-display text-2xl font-bold text-[#C6A87C]">S</span>
          </div>
          <div className="leading-tight">
            <div className="font-display text-lg font-bold text-white">ساد العقارية</div>
            <div className="text-[10px] tracking-[0.3em] uppercase text-[#C6A87C]">
              SAD REAL ESTATE
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-6 text-sm">
          <a href="#home" className="hover:text-[#C6A87C] transition-colors">
            الرئيسية
          </a>
          <a href="#properties" className="hover:text-[#C6A87C] transition-colors">
            العقارات
          </a>
          <a href="#services" className="hover:text-[#C6A87C] transition-colors">
            خدماتنا
          </a>
          <a href="#about" className="hover:text-[#C6A87C] transition-colors">
            من نحن
          </a>
          <a href="#contact" className="hover:text-[#C6A87C] transition-colors">
            تواصل
          </a>
        </div>

        <div className="text-sm text-white/50">
          © 2026 ساد العقارية — جميع الحقوق محفوظة
        </div>
      </div>
    </footer>
  );
};

export default Footer;
