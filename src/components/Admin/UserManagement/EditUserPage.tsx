// components/Admin/UserManagement/EditUserPage.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, Loader2 } from "lucide-react";
import api from "@/services/api";
import axios from "axios";
import toast from "react-hot-toast";
import { AdminUserManagementResponse, UserManagementResponse } from "@/types/userData";
import { UserRoleBadge }   from "./UserRoleBadge";
import { UserStatusBadge } from "./UserStatusBadge";

type Role = "FARMER" | "HARVESTER_OWNER" | "SYSTEM_ADMIN";

// Separate type for form validation errors — all fields are optional strings
type EditFormErrors = {
  [K in keyof EditForm]?: string;
};

interface EditForm {
  first_name:          string;
  last_name:           string;
  email:               string;
  phone_number:        string;
  business_name:       string;
  address_line1:       string;
  address_line2:       string;
  city:                string;
  state_province:      string;
  postal_code:         string;
  country:             string;
  role:                Role;
  is_active:           boolean;
  language_preference: string;
}

function inputClass(err?: string) {
  return `w-full border rounded-xl px-3 py-2.5 text-sm bg-gray-50 outline-none transition-all ${
    err
      ? "border-red-300 focus:ring-2 focus:ring-red-100"
      : "border-gray-200 focus:ring-2 focus:ring-[#3B6D11]/15 focus:border-[#3B6D11]"
  }`;
}

const SectionLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="text-[10px] font-medium text-gray-400 uppercase tracking-widest mb-3 pb-2 border-b border-gray-100">
    {children}
  </p>
);

interface Props { userId: string }

const EditUserPage: React.FC<Props> = ({ userId }) => {
  const router = useRouter();
  const [user, setUser]     = useState<UserManagementResponse | null>(null);
  const [form, setForm]     = useState<EditForm | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [errors, setErrors] = useState<EditFormErrors>({});

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await api.get<AdminUserManagementResponse>(`/users/${userId}`);
        const u   = res.data;
        setUser(u);
        setForm({
          first_name:          u.UserProfile.first_name          ?? "",
          last_name:           u.UserProfile.last_name           ?? "",
          email:               u.email                           ?? "",
          phone_number:        u.phone_number                    ?? "",
          business_name:       u.UserProfile.business_name       ?? "",
          address_line1:       u.UserProfile.address_line1       ?? "",
          address_line2:       u.UserProfile.address_line2       ?? "",
          city:                u.UserProfile.city                ?? "",
          state_province:      u.UserProfile.state_province      ?? "",
          postal_code:         u.UserProfile.postal_code         ?? "",
          country:             u.UserProfile.country             ?? "Sri Lanka",
          role:                u.role                            as Role,
          is_active:           u.is_active,
          language_preference: u.language_preference             ?? "en",
        });
      } catch {
        toast.error("Failed to load user");
        //router.back();
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [userId, router]);

  const setField = <K extends keyof EditForm>(key: K, value: EditForm[K]) => {
    setForm((p) => p ? { ...p, [key]: value } : p);
    setErrors((p) => ({ ...p, [key]: undefined }));
  };

  const validate = (): boolean => {
  if (!form) return false;
  const errs: EditFormErrors = {};

  if (!form.first_name.trim()) errs.first_name = "Required";
  if (!form.last_name.trim())  errs.last_name  = "Required";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
    errs.email = "Invalid email";
  if (!form.city.trim()) errs.city = "Required";

  setErrors(errs);
  return Object.keys(errs).length === 0;
};

  const handleSave = async () => {
    if (!form || !validate()) return;
    setSaving(true);
    try {
      await api.put(`/users/${userId}/admin`, {
        email:               form.email,
        phone_number:        form.phone_number,
        role:                form.role,
        is_active:           form.is_active,
        language_preference: form.language_preference,
        UserProfile: {
          first_name:     form.first_name,
          last_name:      form.last_name,
          business_name:  form.business_name   || null,
          address_line1:  form.address_line1   || null,
          address_line2:  form.address_line2   || null,
          city:           form.city,
          state_province: form.state_province  || null,
          postal_code:    form.postal_code     || null,
          country:        form.country         || null,
        },
      });
      toast.success("User updated");
      router.push("/en/admin/UserManagement");
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.message || "Update failed");
      } else {
        toast.error("Unexpected error");
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading || !form) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-[#3B6D11]" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto">

      {/* Top bar */}
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => router.back()}
          className="p-2 rounded-full hover:bg-gray-100 transition-colors"
        >
          <ArrowLeft size={18} />
        </button>
        <div className="flex-1">
          <h1 className="text-lg font-medium text-gray-900">Edit user</h1>
          <p className="text-[11px] text-gray-400">
            {user?.UserProfile.first_name} {user?.UserProfile.last_name} · {user?.email}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <UserRoleBadge role={form.role} />
          <UserStatusBadge active={form.is_active} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* ── Left: form ─────────────────────────────────────────────── */}
        <div className="lg:col-span-2 space-y-4">

          {/* Personal info */}
          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
            <SectionLabel>Personal information</SectionLabel>
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <label className="block text-[10px] font-medium text-gray-400 uppercase tracking-widest mb-1.5">
                  First name <span className="text-red-500">*</span>
                </label>
                <input type="text" value={form.first_name}
                  onChange={(e) => setField("first_name", e.target.value)}
                  className={inputClass(errors.first_name as string)} />
                {errors.first_name && <p className="text-[10px] text-red-600 mt-1">{errors.first_name as string}</p>}
              </div>
              <div>
                <label className="block text-[10px] font-medium text-gray-400 uppercase tracking-widest mb-1.5">
                  Last name <span className="text-red-500">*</span>
                </label>
                <input type="text" value={form.last_name}
                  onChange={(e) => setField("last_name", e.target.value)}
                  className={inputClass(errors.last_name as string)} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <label className="block text-[10px] font-medium text-gray-400 uppercase tracking-widest mb-1.5">
                  Email <span className="text-red-500">*</span>
                </label>
                <input type="email" value={form.email}
                  onChange={(e) => setField("email", e.target.value)}
                  className={inputClass(errors.email as string)} />
              </div>
              <div>
                <label className="block text-[10px] font-medium text-gray-400 uppercase tracking-widest mb-1.5">
                  Phone
                </label>
                <input type="tel" value={form.phone_number}
                  onChange={(e) => setField("phone_number", e.target.value)}
                  className={inputClass()} />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-medium text-gray-400 uppercase tracking-widest mb-1.5">
                Business name
              </label>
              <input type="text" value={form.business_name}
                onChange={(e) => setField("business_name", e.target.value)}
                placeholder="Optional"
                className={inputClass()} />
            </div>
          </div>

          {/* Address */}
          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
            <SectionLabel>Address</SectionLabel>
            <div className="space-y-3">
              <input type="text" value={form.address_line1} placeholder="Address line 1"
                onChange={(e) => setField("address_line1", e.target.value)}
                className={inputClass()} />
              <input type="text" value={form.address_line2} placeholder="Address line 2 (optional)"
                onChange={(e) => setField("address_line2", e.target.value)}
                className={inputClass()} />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <input type="text" value={form.city} placeholder="City *"
                    onChange={(e) => setField("city", e.target.value)}
                    className={inputClass(errors.city as string)} />
                  {errors.city && <p className="text-[10px] text-red-600 mt-1">{errors.city as string}</p>}
                </div>
                <input type="text" value={form.state_province} placeholder="Province"
                  onChange={(e) => setField("state_province", e.target.value)}
                  className={inputClass()} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input type="text" value={form.postal_code} placeholder="Postal code"
                  onChange={(e) => setField("postal_code", e.target.value)}
                  className={inputClass()} />
                <input type="text" value={form.country} placeholder="Country"
                  onChange={(e) => setField("country", e.target.value)}
                  className={inputClass()} />
              </div>
            </div>
          </div>
        </div>

        {/* ── Right: role, status, settings ─────────────────────────── */}
        <div className="space-y-4">

          {/* Role */}
          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
            <SectionLabel>Role</SectionLabel>
            <div className="flex flex-col gap-2">
              {(["FARMER", "HARVESTER_OWNER", "SYSTEM_ADMIN"] as Role[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setField("role", r)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-left transition-colors ${
                    form.role === r
                      ? "border-[#3B6D11] bg-[#EAF3DE]"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className={`w-3 h-3 rounded-full border-2 shrink-0 ${
                    form.role === r ? "bg-[#3B6D11] border-[#3B6D11]" : "border-gray-300"
                  }`} />
                  <UserRoleBadge role={r} />
                </button>
              ))}
            </div>
          </div>

          {/* Account status */}
          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
            <SectionLabel>Account status</SectionLabel>
            <div className="flex items-center justify-between bg-gray-50 border border-gray-100 rounded-xl px-3 py-2.5">
              <div>
                <p className="text-sm font-medium text-gray-900">
                  {form.is_active ? "Account active" : "Account disabled"}
                </p>
                <p className="text-[10px] text-gray-400 mt-0.5">
                  {form.is_active
                    ? "User can log in and use the platform"
                    : "User cannot log in to the platform"}
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer ml-3">
                <input type="checkbox" className="sr-only peer"
                  checked={form.is_active}
                  onChange={(e) => setField("is_active", e.target.checked)} />
                <div className="w-10 h-6 bg-gray-200 rounded-full peer
                  peer-checked:bg-[#3B6D11] transition-colors
                  after:content-[''] after:absolute after:top-[3px] after:left-[3px]
                  after:bg-white after:rounded-full after:w-[18px] after:h-[18px]
                  after:transition-all peer-checked:after:translate-x-4" />
              </label>
            </div>
          </div>

          {/* Language */}
          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
            <SectionLabel>Preferences</SectionLabel>
            <div>
              <label className="block text-[10px] font-medium text-gray-400 uppercase tracking-widest mb-1.5">
                Language
              </label>
              <select value={form.language_preference}
                onChange={(e) => setField("language_preference", e.target.value)}
                className={inputClass() + " appearance-none"}>
                <option value="en">English</option>
                <option value="si">Sinhala</option>
                <option value="ta">Tamil</option>
              </select>
            </div>
          </div>

          {/* Save button */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => router.back()}
              className="py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-red-100 bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#3B6D11] text-[#EAF3DE] text-sm font-medium hover:bg-[#2f5a0e] disabled:opacity-50 transition-colors"
            >
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={11} />}
              {saving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default EditUserPage;