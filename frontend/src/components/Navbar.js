import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";

const links = [
  { href: "#home", label: "الرئيسية" },
  { href: "#properties", label: "العقارات" },
  { href: "#services", label: "خدماتنا" },
  { href: "#about", label: "من نحن" },
  { href: "#contact", label: "تواصل" },
];

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isHome = location.pathname === "/";

  return (
    <nav
      data-testid="navbar"
      className={`fixed top-0 right-0 left-0 z-50 transition-all duration-300 ${
        scrolled || !isHome
          ? "backdrop-blur-xl bg-[#FDFBF7]/90 border-b border-[#E5E0D8]"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-12 flex items-center justify-between py-5">
        <Link to="/" className="flex items-center gap-3" data-testid="logo-link">
          <div
            className={`w-10 h-10 flex items-center justify-center border ${
              scrolled || !isHome ? "border-[#C6A87C]" : "border-white/60"
            }`}
          >
            <span
              className={`font-display text-2xl font-bold ${
                scrolled || !isHome ? "text-[#C6A87C]" : "text-white"
              }`}
            >
              S
            </span>
          </div>
          <div className="flex flex-col leading-tight">
            <span
              className={`font-display text-xl font-bold tracking-wide ${
                scrolled || !isHome ? "text-[#1A1A1A]" : "text-white"
              }`}
            >
              ساد العقارية
            </span>
            <span
              className={`text-[10px] tracking-[0.3em] uppercase ${
                scrolled || !isHome ? "text-[#C6A87C]" : "text-[#C6A87C]"
              }`}
            >
              SAD REAL ESTATE
            </span>
          </div>
        </Link>

        <ul className="hidden md:flex items-center gap-10">
          {links.map((l) => (
            <li key={l.href}>
              <a
                href={isHome ? l.href : `/${l.href}`}
                data-testid={`nav-link-${l.href.replace("#", "")}`}
                className={`text-sm font-medium tracking-wide transition-colors hover:text-[#C6A87C] ${
                  scrolled || !isHome ? "text-[#1A1A1A]" : "text-white/90"
                }`}
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="hidden md:flex items-center gap-4">
          <Link
            to="/login"
            data-testid="admin-login-link"
            className={`text-sm transition-colors hover:text-[#C6A87C] ${
              scrolled || !isHome ? "text-[#1A1A1A]" : "text-white/80"
            }`}
          >
            دخول الإدارة
          </Link>
        </div>

        <button
          onClick={() => setOpen(!open)}
          data-testid="mobile-menu-toggle"
          className={`md:hidden ${scrolled || !isHome ? "text-[#1A1A1A]" : "text-white"}`}
        >
          {open ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {open && (
        <div className="md:hidden bg-[#FDFBF7] border-t border-[#E5E0D8]">
          <ul className="px-6 py-6 space-y-4">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={isHome ? l.href : `/${l.href}`}
                  onClick={() => setOpen(false)}
                  className="block text-[#1A1A1A] hover:text-[#C6A87C]"
                  data-testid={`mobile-nav-${l.href.replace("#", "")}`}
                >
                  {l.label}
                </a>
              </li>
            ))}
            <li>
              <Link to="/login" className="block text-[#C6A87C] font-medium">
                دخول الإدارة
              </Link>
            </li>
          </ul>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
