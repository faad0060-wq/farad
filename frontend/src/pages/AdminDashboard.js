import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import {
  LogOut,
  Plus,
  Pencil,
  Trash2,
  X,
  Home as HomeIcon,
  Inbox,
  Building2,
} from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const empty = {
  title: "",
  description: "",
  city: "الرياض",
  district: "",
  type: "villa",
  purpose: "sale",
  price: 0,
  area: 0,
  bedrooms: 0,
  bathrooms: 0,
  image: "",
  featured: false,
};

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState("properties");
  const [properties, setProperties] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [showModal, setShowModal] = useState(false);

  const loadProperties = async () => {
    const { data } = await axios.get(`${API}/properties`);
    setProperties(data);
  };

  const loadContacts = async () => {
    try {
      const { data } = await axios.get(`${API}/contact`, { withCredentials: true });
      setContacts(data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadProperties();
    loadContacts();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(empty);
    setShowModal(true);
  };

  const openEdit = (p) => {
    setEditing(p.id);
    setForm({ ...empty, ...p });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        area: Number(form.area),
        bedrooms: Number(form.bedrooms),
        bathrooms: Number(form.bathrooms),
      };
      if (editing) {
        await axios.put(`${API}/properties/${editing}`, payload, { withCredentials: true });
        toast.success("تم تحديث العقار");
      } else {
        await axios.post(`${API}/properties`, payload, { withCredentials: true });
        toast.success("تم إضافة العقار");
      }
      setShowModal(false);
      loadProperties();
    } catch (err) {
      const detail = err.response?.data?.detail;
      toast.error(typeof detail === "string" ? detail : "فشل الحفظ");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("هل أنت متأكد من حذف هذا العقار؟")) return;
    try {
      await axios.delete(`${API}/properties/${id}`, { withCredentials: true });
      toast.success("تم الحذف");
      loadProperties();
    } catch {
      toast.error("فشل الحذف");
    }
  };

  const handleDeleteContact = async (id) => {
    if (!window.confirm("حذف هذه الرسالة؟")) return;
    try {
      await axios.delete(`${API}/contact/${id}`, { withCredentials: true });
      loadContacts();
    } catch {
      toast.error("فشل الحذف");
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div data-testid="admin-dashboard" className="min-h-screen bg-[#F5F2EA]">
      {/* Header */}
      <header className="bg-white border-b border-[#E5E0D8]">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 flex items-center justify-center border border-[#C6A87C]">
              <span className="font-display text-2xl font-bold text-[#C6A87C]">S</span>
            </div>
            <div className="leading-tight">
              <div className="font-display text-lg font-bold">لوحة الإدارة</div>
              <div className="text-xs text-[#737373]">{user?.email}</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/"
              data-testid="view-site-link"
              className="hidden md:inline-flex items-center gap-2 text-sm text-[#737373] hover:text-[#C6A87C]"
            >
              <HomeIcon size={16} />
              عرض الموقع
            </Link>
            <button
              onClick={handleLogout}
              data-testid="logout-button"
              className="flex items-center gap-2 text-sm text-[#1A1A1A] border border-[#E5E0D8] hover:border-[#C6A87C] px-4 py-2 transition-colors"
            >
              <LogOut size={16} />
              خروج
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 lg:px-12 py-10">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-5 mb-10">
          <div className="bg-white border border-[#E5E0D8] p-6">
            <div className="text-[#737373] text-sm mb-1">إجمالي العقارات</div>
            <div
              className="font-display text-4xl font-bold text-[#1A1A1A]"
              data-testid="stat-total-properties"
            >
              {properties.length}
            </div>
          </div>
          <div className="bg-white border border-[#E5E0D8] p-6">
            <div className="text-[#737373] text-sm mb-1">العقارات المميزة</div>
            <div className="font-display text-4xl font-bold text-[#C6A87C]">
              {properties.filter((p) => p.featured).length}
            </div>
          </div>
          <div className="bg-white border border-[#E5E0D8] p-6">
            <div className="text-[#737373] text-sm mb-1">رسائل التواصل</div>
            <div
              className="font-display text-4xl font-bold text-[#1A1A1A]"
              data-testid="stat-contacts"
            >
              {contacts.length}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-[#E5E0D8]">
          <button
            onClick={() => setTab("properties")}
            data-testid="tab-properties"
            className={`flex items-center gap-2 px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
              tab === "properties"
                ? "border-[#C6A87C] text-[#C6A87C]"
                : "border-transparent text-[#737373] hover:text-[#1A1A1A]"
            }`}
          >
            <Building2 size={16} />
            العقارات
          </button>
          <button
            onClick={() => setTab("contacts")}
            data-testid="tab-contacts"
            className={`flex items-center gap-2 px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
              tab === "contacts"
                ? "border-[#C6A87C] text-[#C6A87C]"
                : "border-transparent text-[#737373] hover:text-[#1A1A1A]"
            }`}
          >
            <Inbox size={16} />
            الرسائل
          </button>
        </div>

        {tab === "properties" && (
          <>
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-2xl font-bold">إدارة العقارات</h2>
              <button
                onClick={openCreate}
                data-testid="add-property-button"
                className="btn-primary"
              >
                <Plus size={18} />
                إضافة عقار
              </button>
            </div>

            <div className="bg-white border border-[#E5E0D8] overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#F5F2EA] text-[#737373]">
                  <tr>
                    <th className="text-right p-4">الصورة</th>
                    <th className="text-right p-4">العنوان</th>
                    <th className="text-right p-4">المدينة</th>
                    <th className="text-right p-4">النوع</th>
                    <th className="text-right p-4">السعر</th>
                    <th className="text-right p-4">إجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {properties.map((p) => (
                    <tr
                      key={p.id}
                      data-testid={`property-row-${p.id}`}
                      className="border-t border-[#E5E0D8] hover:bg-[#FDFBF7]"
                    >
                      <td className="p-4">
                        <img
                          src={p.image}
                          alt={p.title}
                          className="w-16 h-16 object-cover"
                        />
                      </td>
                      <td className="p-4 font-medium">{p.title}</td>
                      <td className="p-4 text-[#737373]">{p.city}</td>
                      <td className="p-4 text-[#737373]">{p.type}</td>
                      <td className="p-4 font-display font-bold text-[#1A1A1A]">
                        {new Intl.NumberFormat("ar-SA").format(p.price)}
                      </td>
                      <td className="p-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => openEdit(p)}
                            data-testid={`edit-property-${p.id}`}
                            className="p-2 border border-[#E5E0D8] hover:border-[#C6A87C] hover:text-[#C6A87C]"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            onClick={() => handleDelete(p.id)}
                            data-testid={`delete-property-${p.id}`}
                            className="p-2 border border-[#E5E0D8] hover:border-red-500 hover:text-red-500"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {properties.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-10 text-center text-[#737373]">
                        لا توجد عقارات
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === "contacts" && (
          <>
            <h2 className="font-display text-2xl font-bold mb-6">رسائل التواصل</h2>
            <div className="space-y-4">
              {contacts.map((c) => (
                <div
                  key={c.id}
                  data-testid={`contact-row-${c.id}`}
                  className="bg-white border border-[#E5E0D8] p-6 flex flex-col md:flex-row md:items-start gap-4"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-display text-lg font-bold">{c.name}</span>
                      <span className="text-[#737373] text-sm">{c.email}</span>
                      {c.phone && (
                        <span className="text-[#737373] text-sm" dir="ltr">{c.phone}</span>
                      )}
                    </div>
                    <p className="text-[#4A4A4A] leading-relaxed">{c.message}</p>
                    <div className="text-[#A09988] text-xs mt-3">
                      {new Date(c.created_at).toLocaleString("ar-SA")}
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteContact(c.id)}
                    className="p-2 border border-[#E5E0D8] hover:border-red-500 hover:text-red-500 self-start"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
              {contacts.length === 0 && (
                <div className="bg-white border border-dashed border-[#E5E0D8] p-12 text-center text-[#737373]">
                  لا توجد رسائل
                </div>
              )}
            </div>
          </>
        )}
      </main>

      {/* Modal */}
      {showModal && (
        <div
          data-testid="property-modal"
          className="fixed inset-0 bg-[#1A1A1A]/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          <div className="bg-white max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-[#E5E0D8]">
            <div className="flex items-center justify-between p-6 border-b border-[#E5E0D8] sticky top-0 bg-white">
              <h3 className="font-display text-2xl font-bold">
                {editing ? "تعديل عقار" : "إضافة عقار جديد"}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                data-testid="close-modal-button"
                className="p-2 hover:bg-[#F5F2EA]"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-5">
              <div>
                <label className="text-sm text-[#737373] mb-2 block">العنوان *</label>
                <input
                  required
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  data-testid="form-title"
                  className="input-luxe"
                />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-[#737373] mb-2 block">المدينة *</label>
                  <input
                    required
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    data-testid="form-city"
                    className="input-luxe"
                  />
                </div>
                <div>
                  <label className="text-sm text-[#737373] mb-2 block">الحي</label>
                  <input
                    type="text"
                    value={form.district}
                    onChange={(e) => setForm({ ...form, district: e.target.value })}
                    className="input-luxe"
                  />
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-[#737373] mb-2 block">النوع</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    data-testid="form-type"
                    className="input-luxe"
                  >
                    <option value="villa">فيلا</option>
                    <option value="apartment">شقة</option>
                    <option value="office">مكتب</option>
                    <option value="land">أرض</option>
                    <option value="commercial">تجاري</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm text-[#737373] mb-2 block">الغرض</label>
                  <select
                    value={form.purpose}
                    onChange={(e) => setForm({ ...form, purpose: e.target.value })}
                    className="input-luxe"
                  >
                    <option value="sale">للبيع</option>
                    <option value="rent">للإيجار</option>
                  </select>
                </div>
              </div>
              <div className="grid md:grid-cols-4 gap-4">
                <div>
                  <label className="text-sm text-[#737373] mb-2 block">السعر *</label>
                  <input
                    required
                    type="number"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    data-testid="form-price"
                    className="input-luxe"
                  />
                </div>
                <div>
                  <label className="text-sm text-[#737373] mb-2 block">المساحة (م²)</label>
                  <input
                    type="number"
                    value={form.area}
                    onChange={(e) => setForm({ ...form, area: e.target.value })}
                    className="input-luxe"
                  />
                </div>
                <div>
                  <label className="text-sm text-[#737373] mb-2 block">غرف</label>
                  <input
                    type="number"
                    value={form.bedrooms}
                    onChange={(e) => setForm({ ...form, bedrooms: e.target.value })}
                    className="input-luxe"
                  />
                </div>
                <div>
                  <label className="text-sm text-[#737373] mb-2 block">حمامات</label>
                  <input
                    type="number"
                    value={form.bathrooms}
                    onChange={(e) => setForm({ ...form, bathrooms: e.target.value })}
                    className="input-luxe"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm text-[#737373] mb-2 block">رابط الصورة *</label>
                <input
                  required
                  type="url"
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  data-testid="form-image"
                  placeholder="https://..."
                  className="input-luxe"
                />
              </div>
              <div>
                <label className="text-sm text-[#737373] mb-2 block">الوصف</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={4}
                  className="input-luxe resize-none"
                />
              </div>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  data-testid="form-featured"
                  className="w-4 h-4 accent-[#C6A87C]"
                />
                <span>عقار مميز</span>
              </label>

              <div className="flex gap-3 pt-4 border-t border-[#E5E0D8]">
                <button type="submit" className="btn-primary" data-testid="form-save-button">
                  {editing ? "حفظ التغييرات" : "إضافة العقار"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-outline"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
