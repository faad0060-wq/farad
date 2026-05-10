import React from "react";
import { MapPin, BedDouble, Bath, Maximize2 } from "lucide-react";
import { Link } from "react-router-dom";

const TYPE_LABELS = {
  villa: "فيلا",
  apartment: "شقة",
  office: "مكتب",
  land: "أرض",
  commercial: "تجاري",
};

const formatPrice = (n) =>
  new Intl.NumberFormat("ar-SA", { maximumFractionDigits: 0 }).format(n);

const PropertyCard = ({ property, index = 0 }) => {
  return (
    <Link
      to={`/property/${property.id}`}
      data-testid={`property-card-${property.id}`}
      className="group bg-white border border-[#E5E0D8] overflow-hidden hover:border-[#C6A87C] transition-all duration-500 animate-fade-up"
      style={{ animationDelay: `${index * 0.08}s` }}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[#F5F2EA]">
        <img
          src={property.image}
          alt={property.title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-[1200ms] ease-out"
        />
        <div className="absolute top-4 right-4 flex gap-2">
          <span className="bg-[#1A1A1A] text-white px-3 py-1 text-xs tracking-wide">
            {TYPE_LABELS[property.type] || property.type}
          </span>
          <span className="bg-[#C6A87C] text-white px-3 py-1 text-xs tracking-wide">
            {property.purpose === "rent" ? "للإيجار" : "للبيع"}
          </span>
        </div>
        {property.featured && (
          <span className="absolute top-4 left-4 bg-white text-[#1A1A1A] px-3 py-1 text-xs tracking-wide border border-[#C6A87C]">
            مميز
          </span>
        )}
      </div>

      <div className="p-7">
        <div className="flex items-center gap-2 text-[#737373] text-sm mb-3">
          <MapPin size={14} strokeWidth={1.5} className="text-[#C6A87C]" />
          <span>
            {property.district ? `${property.district}، ` : ""}
            {property.city}
          </span>
        </div>

        <h3 className="font-display text-2xl font-semibold text-[#1A1A1A] mb-4 group-hover:text-[#C6A87C] transition-colors line-clamp-2">
          {property.title}
        </h3>

        <div className="flex items-center gap-5 text-[#737373] text-sm mb-6 pb-6 border-b border-[#E5E0D8]">
          {property.bedrooms > 0 && (
            <span className="flex items-center gap-1.5">
              <BedDouble size={16} strokeWidth={1.5} />
              {property.bedrooms}
            </span>
          )}
          {property.bathrooms > 0 && (
            <span className="flex items-center gap-1.5">
              <Bath size={16} strokeWidth={1.5} />
              {property.bathrooms}
            </span>
          )}
          {property.area > 0 && (
            <span className="flex items-center gap-1.5">
              <Maximize2 size={16} strokeWidth={1.5} />
              {property.area} م²
            </span>
          )}
        </div>

        <div className="flex items-center justify-between">
          <div>
            <div className="text-[#737373] text-xs tracking-wide uppercase">السعر</div>
            <div className="font-display text-2xl font-bold text-[#1A1A1A]">
              {formatPrice(property.price)}
              <span className="text-sm text-[#C6A87C] mr-2 font-normal">ر.س</span>
            </div>
          </div>
          <span className="text-[#C6A87C] text-sm tracking-wide group-hover:translate-x-[-4px] transition-transform">
            عرض التفاصيل ←
          </span>
        </div>
      </div>
    </Link>
  );
};

export default PropertyCard;
