import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ContactSection from "@/components/ContactSection";
import { MapPin, BedDouble, Bath, Maximize2, ArrowRight } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const TYPE_LABELS = {
  villa: "فيلا",
  apartment: "شقة",
  office: "مكتب",
  land: "أرض",
  commercial: "تجاري",
};

const PropertyDetailPage = () => {
  const { id } = useParams();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await axios.get(`${API}/properties/${id}`);
        setProperty(data);
      } catch {
        setProperty(null);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FDFBF7]">
        <div className="text-[#C6A87C]">جاري التحميل...</div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FDFBF7] flex-col gap-4">
        <div className="text-[#1A1A1A] text-xl">العقار غير موجود</div>
        <Link to="/" className="text-[#C6A87C] hover:underline">
          العودة للرئيسية
        </Link>
      </div>
    );
  }

  return (
    <div data-testid="property-detail-page" className="bg-[#FDFBF7] min-h-screen">
      <Navbar />

      <div className="pt-28 pb-12 max-w-7xl mx-auto px-6 lg:px-12">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-[#737373] hover:text-[#C6A87C] mb-8"
          data-testid="back-link"
        >
          <ArrowRight size={18} />
          العودة للقائمة
        </Link>

        <div className="grid lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7">
            <div className="relative aspect-[4/3] overflow-hidden border border-[#E5E0D8]">
              <img
                src={property.image}
                alt={property.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-4 right-4 flex gap-2">
                <span className="bg-[#1A1A1A] text-white px-3 py-1 text-xs">
                  {TYPE_LABELS[property.type] || property.type}
                </span>
                <span className="bg-[#C6A87C] text-white px-3 py-1 text-xs">
                  {property.purpose === "rent" ? "للإيجار" : "للبيع"}
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="flex items-center gap-2 text-[#737373] text-sm mb-4">
              <MapPin size={14} strokeWidth={1.5} className="text-[#C6A87C]" />
              <span>
                {property.district ? `${property.district}، ` : ""}
                {property.city}
              </span>
            </div>
            <h1
              data-testid="property-detail-title"
              className="font-display text-4xl lg:text-5xl font-bold text-[#1A1A1A] leading-tight mb-6"
            >
              {property.title}
            </h1>

            <div className="bg-[#1A1A1A] text-white p-6 mb-6">
              <div className="text-white/60 text-sm tracking-wide mb-1">السعر</div>
              <div className="font-display text-4xl font-bold">
                {new Intl.NumberFormat("ar-SA").format(property.price)}
                <span className="text-xl text-[#C6A87C] mr-2 font-normal">ر.س</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-px bg-[#E5E0D8] mb-8 border border-[#E5E0D8]">
              {property.bedrooms > 0 && (
                <div className="bg-white p-5 text-center">
                  <BedDouble size={22} className="mx-auto text-[#C6A87C] mb-2" strokeWidth={1.5} />
                  <div className="font-display text-2xl font-bold">{property.bedrooms}</div>
                  <div className="text-[#737373] text-xs">غرف نوم</div>
                </div>
              )}
              {property.bathrooms > 0 && (
                <div className="bg-white p-5 text-center">
                  <Bath size={22} className="mx-auto text-[#C6A87C] mb-2" strokeWidth={1.5} />
                  <div className="font-display text-2xl font-bold">{property.bathrooms}</div>
                  <div className="text-[#737373] text-xs">حمامات</div>
                </div>
              )}
              {property.area > 0 && (
                <div className="bg-white p-5 text-center">
                  <Maximize2 size={22} className="mx-auto text-[#C6A87C] mb-2" strokeWidth={1.5} />
                  <div className="font-display text-2xl font-bold">{property.area}</div>
                  <div className="text-[#737373] text-xs">متر مربع</div>
                </div>
              )}
            </div>

            {property.description && (
              <>
                <h3 className="font-display text-2xl font-semibold mb-3">الوصف</h3>
                <p className="text-[#4A4A4A] leading-loose mb-8">{property.description}</p>
              </>
            )}

            <a href="#contact" className="btn-primary inline-flex" data-testid="property-contact-cta">
              تواصل مع مستشار
            </a>
          </div>
        </div>
      </div>

      <ContactSection />
      <Footer />
    </div>
  );
};

export default PropertyDetailPage;
