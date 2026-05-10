import React from "react";
import { CheckCircle2 } from "lucide-react";

const POINTS = [
  "خبرة تتجاوز 15 عاماً في السوق العقاري السعودي",
  "فريق مستشارين معتمدين من الهيئة العامة للعقار",
  "محفظة عقارية تشمل أرقى أحياء المملكة",
  "شفافية كاملة في جميع التعاملات والعقود",
];

const ABOUT_IMG =
  "https://images.unsplash.com/photo-1622015663381-d2e05ae91b72?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NDh8MHwxfHNlYXJjaHwyfHxsdXh1cnklMjBtb2Rlcm4lMjB2aWxsYSUyMGFyY2hpdGVjdHVyZSUyMGV4dGVyaW9yfGVufDB8fHx8MTc3ODQ1MjEzNXww&ixlib=rb-4.1.0&q=85";

const AboutSection = () => {
  return (
    <section
      id="about"
      data-testid="about-section"
      className="py-28 px-6 lg:px-12 bg-[#FDFBF7]"
    >
      <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 order-2 lg:order-1">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-[#C6A87C] text-sm tracking-[0.3em] uppercase">
              About Sad Real Estate
            </span>
            <span className="w-12 h-px bg-[#C6A87C]" />
          </div>
          <h2
            data-testid="about-title"
            className="font-display text-4xl lg:text-5xl font-bold text-[#1A1A1A] leading-tight mb-6"
          >
            رواد العقار الفاخر
            <br />
            في المملكة
          </h2>
          <p className="text-[#4A4A4A] leading-loose text-lg mb-8">
            تأسست <strong className="text-[#1A1A1A]">ساد العقارية</strong> برؤية واضحة: إعادة تعريف
            التجربة العقارية في المملكة العربية السعودية. نؤمن أن كل عميل يستحق مستشاراً مخلصاً،
            وعقاراً يعكس طموحه، وصفقة بشروط منصفة وواضحة.
          </p>

          <ul className="space-y-4 mb-10">
            {POINTS.map((p, i) => (
              <li
                key={i}
                data-testid={`about-point-${i}`}
                className="flex items-start gap-3 text-[#1A1A1A]"
              >
                <CheckCircle2
                  size={22}
                  strokeWidth={1.5}
                  className="text-[#C6A87C] mt-0.5 flex-shrink-0"
                />
                <span>{p}</span>
              </li>
            ))}
          </ul>

          <a href="#contact" className="btn-outline" data-testid="about-cta">
            ابدأ رحلتك معنا
          </a>
        </div>

        <div className="lg:col-span-6 order-1 lg:order-2 relative">
          <div className="relative aspect-[4/5] overflow-hidden">
            <img
              src={ABOUT_IMG}
              alt="ساد العقارية"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="absolute -bottom-8 -right-8 bg-[#1A1A1A] text-white p-8 lg:p-10 max-w-[260px] hidden md:block">
            <div className="font-display text-5xl font-bold text-[#C6A87C]">15+</div>
            <div className="text-white/70 mt-2 tracking-wide">
              عاماً من الريادة في السوق العقاري
            </div>
          </div>
          <div className="absolute -top-6 -left-6 w-32 h-32 border-2 border-[#C6A87C] hidden md:block" />
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
