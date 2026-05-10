import React from "react";
import { Home, Key, Briefcase, TrendingUp } from "lucide-react";

const SERVICES = [
  {
    icon: Home,
    title: "بيع العقارات",
    desc: "نسوّق عقارك ونصل به إلى أفضل المشترين بأعلى قيمة سوقية في أقل وقت ممكن.",
    accent: "bg-[#1A1A1A] text-white",
    span: "md:col-span-7",
  },
  {
    icon: Key,
    title: "تأجير",
    desc: "إدارة كاملة لعقارك الإيجاري مع ضمان الدخل الشهري.",
    accent: "bg-[#C6A87C] text-white",
    span: "md:col-span-5",
  },
  {
    icon: Briefcase,
    title: "إدارة الأملاك",
    desc: "خدمات إدارية متكاملة.",
    accent: "bg-white text-[#1A1A1A] border border-[#E5E0D8]",
    span: "md:col-span-4",
  },
  {
    icon: TrendingUp,
    title: "الاستشارات الاستثمارية",
    desc: "تحليل عميق للسوق العقاري، ودراسات جدوى موثوقة، ومحفظة استثمارية مصممة لتنمو معك.",
    accent: "bg-[#F5F2EA] text-[#1A1A1A]",
    span: "md:col-span-8",
  },
];

const ServicesSection = () => {
  return (
    <section
      id="services"
      data-testid="services-section"
      className="py-28 px-6 lg:px-12 bg-[#F5F2EA]"
    >
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-12 gap-10 mb-14 items-end">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-[#C6A87C] text-sm tracking-[0.3em] uppercase">
                Our Services
              </span>
              <span className="w-12 h-px bg-[#C6A87C]" />
            </div>
            <h2
              data-testid="services-title"
              className="font-display text-4xl lg:text-5xl font-bold text-[#1A1A1A] leading-tight"
            >
              خدمات تليق بمستوى استثمارك
            </h2>
          </div>
          <p className="lg:col-span-5 text-[#4A4A4A] leading-relaxed text-lg">
            من البحث الأولي حتى توقيع العقد، فريقنا متواجد في كل خطوة لضمان تجربة عقارية سلسة
            وآمنة.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {SERVICES.map((s, i) => {
            const Icon = s.icon;
            return (
              <div
                key={i}
                data-testid={`service-card-${i}`}
                className={`${s.span} ${s.accent} p-10 lg:p-12 group transition-all duration-300 hover:translate-y-[-4px] cursor-default min-h-[260px] flex flex-col justify-between`}
              >
                <Icon size={36} strokeWidth={1.2} className="mb-6" />
                <div>
                  <h3 className="font-display text-2xl lg:text-3xl font-bold mb-3">{s.title}</h3>
                  <p className="opacity-80 leading-relaxed">{s.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
