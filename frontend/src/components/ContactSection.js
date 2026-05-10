import React, { useState } from "react";
import axios from "axios";
import { Phone, Mail, MapPin, Send } from "lucide-react";
import { toast } from "sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const ContactSection = () => {
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      toast.error("الرجاء تعبئة الحقول المطلوبة");
      return;
    }
    try {
      setSubmitting(true);
      await axios.post(`${API}/contact`, form);
      toast.success("تم استلام رسالتك، سنتواصل معك قريباً");
      setForm({ name: "", email: "", phone: "", message: "" });
    } catch (err) {
      toast.error("حدث خطأ، الرجاء المحاولة مرة أخرى");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      data-testid="contact-section"
      className="py-28 px-6 lg:px-12 bg-[#1A1A1A] text-white relative overflow-hidden"
    >
      <div className="absolute inset-0 grain opacity-30" />
      <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-12 relative">
        <div className="lg:col-span-5">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-[#C6A87C] text-sm tracking-[0.3em] uppercase">
              Get in Touch
            </span>
            <span className="w-12 h-px bg-[#C6A87C]" />
          </div>
          <h2
            data-testid="contact-title"
            className="font-display text-4xl lg:text-5xl font-bold leading-tight mb-6"
          >
            حدّثنا عن
            <br />
            <span className="text-[#C6A87C] italic">عقارك المثالي</span>
          </h2>
          <p className="text-white/70 leading-relaxed mb-12 text-lg">
            فريقنا من المستشارين العقاريين جاهز للرد على استفسارك خلال 24 ساعة.
          </p>

          <div className="space-y-6">
            <div className="flex items-start gap-4" data-testid="contact-phone">
              <div className="w-12 h-12 border border-[#C6A87C] flex items-center justify-center flex-shrink-0">
                <Phone size={18} strokeWidth={1.5} className="text-[#C6A87C]" />
              </div>
              <div>
                <div className="text-white/50 text-sm tracking-wide">اتصل بنا</div>
                <div className="text-lg" dir="ltr">+966 55 123 4567</div>
              </div>
            </div>
            <div className="flex items-start gap-4" data-testid="contact-email">
              <div className="w-12 h-12 border border-[#C6A87C] flex items-center justify-center flex-shrink-0">
                <Mail size={18} strokeWidth={1.5} className="text-[#C6A87C]" />
              </div>
              <div>
                <div className="text-white/50 text-sm tracking-wide">راسلنا</div>
                <div className="text-lg" dir="ltr">info@sad-realestate.sa</div>
              </div>
            </div>
            <div className="flex items-start gap-4" data-testid="contact-address">
              <div className="w-12 h-12 border border-[#C6A87C] flex items-center justify-center flex-shrink-0">
                <MapPin size={18} strokeWidth={1.5} className="text-[#C6A87C]" />
              </div>
              <div>
                <div className="text-white/50 text-sm tracking-wide">المقر الرئيسي</div>
                <div className="text-lg">طريق الملك فهد، الرياض</div>
              </div>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          data-testid="contact-form"
          className="lg:col-span-7 bg-white/5 backdrop-blur-sm border border-white/10 p-8 lg:p-12 space-y-6"
        >
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="text-white/60 text-sm mb-2 block">الاسم *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="اسمك الكامل"
                data-testid="contact-name-input"
                className="w-full bg-transparent border border-white/20 px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-[#C6A87C] transition-colors"
              />
            </div>
            <div>
              <label className="text-white/60 text-sm mb-2 block">البريد الإلكتروني *</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="example@email.com"
                data-testid="contact-email-input"
                className="w-full bg-transparent border border-white/20 px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-[#C6A87C] transition-colors"
              />
            </div>
          </div>
          <div>
            <label className="text-white/60 text-sm mb-2 block">رقم الجوال</label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="05xxxxxxxx"
              data-testid="contact-phone-input"
              className="w-full bg-transparent border border-white/20 px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-[#C6A87C] transition-colors"
            />
          </div>
          <div>
            <label className="text-white/60 text-sm mb-2 block">رسالتك *</label>
            <textarea
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="أخبرنا عن العقار الذي تبحث عنه..."
              rows={5}
              data-testid="contact-message-input"
              className="w-full bg-transparent border border-white/20 px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-[#C6A87C] transition-colors resize-none"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            data-testid="contact-submit-button"
            className="bg-[#C6A87C] text-white hover:bg-white hover:text-[#1A1A1A] transition-all px-10 py-4 font-medium tracking-wide flex items-center gap-2 disabled:opacity-60"
          >
            {submitting ? "جاري الإرسال..." : "إرسال الرسالة"}
            <Send size={18} strokeWidth={1.5} />
          </button>
        </form>
      </div>
    </section>
  );
};

export default ContactSection;
