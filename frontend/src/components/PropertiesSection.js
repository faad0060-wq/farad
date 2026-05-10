import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import PropertyCard from "@/components/PropertyCard";
import { Search } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const CITIES = ["الكل", "الرياض", "جدة", "الدمام", "مكة", "المدينة"];
const TYPES = [
  { v: "", l: "كل الأنواع" },
  { v: "villa", l: "فيلا" },
  { v: "apartment", l: "شقة" },
  { v: "office", l: "مكتب" },
  { v: "land", l: "أرض" },
  { v: "commercial", l: "تجاري" },
];
const PURPOSES = [
  { v: "", l: "للبيع والإيجار" },
  { v: "sale", l: "للبيع" },
  { v: "rent", l: "للإيجار" },
];

const PropertiesSection = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [city, setCity] = useState("الكل");
  const [type, setType] = useState("");
  const [purpose, setPurpose] = useState("");
  const [q, setQ] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const { data } = await axios.get(`${API}/properties`);
        setProperties(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filtered = useMemo(() => {
    return properties.filter((p) => {
      if (city !== "الكل" && p.city !== city) return false;
      if (type && p.type !== type) return false;
      if (purpose && p.purpose !== purpose) return false;
      if (q) {
        const ql = q.toLowerCase();
        const hay = `${p.title} ${p.description} ${p.city} ${p.district}`.toLowerCase();
        if (!hay.includes(ql)) return false;
      }
      return true;
    });
  }, [properties, city, type, purpose, q]);

  return (
    <section
      id="properties"
      data-testid="properties-section"
      className="py-28 px-6 lg:px-12 bg-[#FDFBF7]"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-14">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="text-[#C6A87C] text-sm tracking-[0.3em] uppercase">
                Featured Listings
              </span>
              <span className="w-12 h-px bg-[#C6A87C]" />
            </div>
            <h2
              data-testid="properties-title"
              className="font-display text-4xl lg:text-5xl font-bold text-[#1A1A1A] leading-tight"
            >
              عقارات مختارة بعناية
            </h2>
            <p className="text-[#737373] text-lg mt-3 max-w-xl">
              مجموعة من أرقى العقارات في المملكة، نختارها لك بعناية تامة.
            </p>
          </div>

          <div className="flex items-center gap-3 text-sm text-[#737373]">
            <span>إجمالي:</span>
            <span className="font-display text-2xl text-[#C6A87C] font-bold">
              {filtered.length}
            </span>
            <span>عقار</span>
          </div>
        </div>

        {/* Filter bar */}
        <div className="bg-white border border-[#E5E0D8] p-5 mb-12 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-4 relative">
            <Search
              size={18}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#C6A87C]"
              strokeWidth={1.5}
            />
            <input
              type="text"
              data-testid="search-input"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="ابحث بالمدينة أو الحي أو النوع..."
              className="input-luxe pr-10"
            />
          </div>
          <select
            data-testid="filter-city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="input-luxe md:col-span-3"
          >
            {CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            data-testid="filter-type"
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="input-luxe md:col-span-3"
          >
            {TYPES.map((t) => (
              <option key={t.v} value={t.v}>
                {t.l}
              </option>
            ))}
          </select>
          <select
            data-testid="filter-purpose"
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            className="input-luxe md:col-span-2"
          >
            {PURPOSES.map((p) => (
              <option key={p.v} value={p.v}>
                {p.l}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="text-center py-20 text-[#737373]" data-testid="properties-loading">
            جاري التحميل...
          </div>
        ) : filtered.length === 0 ? (
          <div
            className="text-center py-20 text-[#737373] border border-dashed border-[#E5E0D8]"
            data-testid="no-properties"
          >
            لا توجد عقارات مطابقة للبحث الحالي
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filtered.map((p, i) => (
              <PropertyCard key={p.id} property={p} index={i} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default PropertiesSection;
