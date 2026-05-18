"use client";

import { useCallback, useEffect, useState } from "react";
import api from "@/services/api";
import { User } from "@/types/userData";
import axios from "axios";
import toast from "react-hot-toast";
import { FormErrors, ProfileForm, Tab } from "@/types/userProfile";
import FormField from "./FormField";
import SecurityTab from "./SecurityTab";

// ─── Validators ───────────────────────────────────────────────────────────────

const VALIDATORS: Record<keyof ProfileForm, (v: string) => string | null> = {
  first_name:          (v) => v.trim() ? null : "First name is required",
  last_name:           (v) => v.trim() ? null : "Last name is required",
  email:               (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? null : "Enter a valid email address",
  phone_number:        (v) => /^(\+94|0)?[0-9\s]{9,13}$/.test(v.trim().replace(/\s/g, "")) ? null : "Enter a valid Sri Lankan phone number",
  city:                (v) => v.trim() ? null : "City is required",
  // Optional fields — always valid
  business_name:       () => null,
  language_preference: () => null,
  address_line1:       () => null,
  address_line2:       () => null,
  state_province:      () => null,
  postal_code:         () => null,
  country:             () => null,
};

function validateProfileForm(form: ProfileForm): FormErrors<ProfileForm> {
  const errors: FormErrors<ProfileForm> = {};
  (Object.keys(VALIDATORS) as (keyof ProfileForm)[]).forEach((key) => {
    const err = VALIDATORS[key](form[key]);
    if (err) errors[key] = err;
  });
  return errors;
}

// ─── Info tile ────────────────────────────────────────────────────────────────

const InfoTile: React.FC<{ label: string; value?: string; wide?: boolean }> = ({
  label, value, wide,
}) => (
  <div className={`bg-gray-50 border border-gray-100 rounded-xl px-3 py-2.5 ${wide ? "col-span-2" : ""}`}>
    <p className="text-[9px] font-medium text-gray-400 uppercase tracking-widest mb-1">{label}</p>
    <p className={`text-sm font-medium ${value ? "text-gray-900" : "text-gray-400 italic font-normal"}`}>
      {value || "Not set"}
    </p>
  </div>
);

function inputClass(hasError: boolean) {
  return `w-full border rounded-xl px-3 py-2.5 text-sm font-medium bg-gray-50 outline-none transition-all ${
    hasError
      ? "border-red-300 focus:ring-2 focus:ring-red-100"
      : "border-gray-200 focus:ring-2 focus:ring-[#3B6D11]/20 focus:border-[#3B6D11]"
  }`;
}

// Section divider inside edit form
const EditSection: React.FC<{ title: string }> = ({ title }) => (
  <p className="text-[10px] font-medium text-gray-400 uppercase tracking-widest mb-3 mt-4 pb-2 border-b border-gray-100 first:mt-0">
    {title}
  </p>
);

// ─── Default form state matching DB columns ───────────────────────────────────

const DEFAULT_FORM: ProfileForm = {
  first_name:          "",
  last_name:           "",
  email:               "",
  phone_number:        "",
  business_name:       "",
  language_preference: "en",
  address_line1:       "",
  address_line2:       "",
  city:                "",
  state_province:      "",
  postal_code:         "",
  country:             "Sri Lanka",
};

// ─── Main component ───────────────────────────────────────────────────────────

const UserProfile: React.FC = () => {
  const [userData, setUserData]   = useState<User | null>(null);
  const [loading, setLoading]     = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>("info");
  const [form, setForm]           = useState<ProfileForm>(DEFAULT_FORM);
  const [errors, setErrors]       = useState<FormErrors<ProfileForm>>({});
  const [saving, setSaving]       = useState(false);
  const [dirty, setDirty]         = useState(false);

  // ── Fetch ───────────────────────────────────────────────────────────────────
  const fetchUserData = useCallback(async () => {
    setLoading(true);
    try {
      const res        = await api.get("/users/me");
      const data: User = res.data;
      setUserData(data);

      // Map every DB column to the form — nulls become empty strings
      setForm({
        first_name:          data.UserProfile.first_name          ?? "",
        last_name:           data.UserProfile.last_name           ?? "",
        email:               data.email                           ?? "",
        phone_number:        data.phone_number                    ?? "",
        business_name:       data.UserProfile.business_name       ?? "",
        language_preference: data.language_preference             ?? "en",
        address_line1:       data.UserProfile.address_line1       ?? "",
        address_line2:       data.UserProfile.address_line2       ?? "",
        city:                data.UserProfile.city                ?? "",
        state_province:      data.UserProfile.state_province      ?? "",
        postal_code:         data.UserProfile.postal_code         ?? "",
        country:             data.UserProfile.country             ?? "Sri Lanka",
      });
    } catch {
      toast.error("Failed to load profile data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchUserData(); }, [fetchUserData]);

  // ── Field setter ──────────────────────────────────────────────────────────
  const setField = (key: keyof ProfileForm) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      setForm((p) => ({ ...p, [key]: e.target.value }));
      if (errors[key]) setErrors((p) => ({ ...p, [key]: undefined }));
      setDirty(true);
    };

  // ── Save ─────────────────────────────────────────────────────────────────
  const handleSave = async () => {
    const errs = validateProfileForm(form);
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setSaving(true);
    try {
      await api.put("/users/me", {
        email:               form.email,
        phone_number:        form.phone_number,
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
      toast.success("Profile updated successfully");
      setDirty(false);
      setActiveTab("info");
      await fetchUserData();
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

  // ── Cancel — reset to last server state ────────────────────────────────────
  const handleCancel = () => {
    if (userData) {
      setForm({
        first_name:          userData.UserProfile.first_name          ?? "",
        last_name:           userData.UserProfile.last_name           ?? "",
        email:               userData.email                           ?? "",
        phone_number:        userData.phone_number                    ?? "",
        business_name:       userData.UserProfile.business_name       ?? "",
        language_preference: userData.language_preference             ?? "en",
        address_line1:       userData.UserProfile.address_line1       ?? "",
        address_line2:       userData.UserProfile.address_line2       ?? "",
        city:                userData.UserProfile.city                ?? "",
        state_province:      userData.UserProfile.state_province      ?? "",
        postal_code:         userData.UserProfile.postal_code         ?? "",
        country:             userData.UserProfile.country             ?? "Sri Lanka",
      });
    }
    setErrors({});
    setDirty(false);
    setActiveTab("info");
  };

  // Helper: build a formatted full address for the info view
  const fullAddress = [
    userData?.UserProfile.address_line1,
    userData?.UserProfile.address_line2,
    userData?.UserProfile.city,
    userData?.UserProfile.state_province,
    userData?.UserProfile.postal_code,
    userData?.UserProfile.country,
  ].filter(Boolean).join(", ");

  const initials = `${userData?.UserProfile.first_name?.[0] ?? ""}${userData?.UserProfile.last_name?.[0] ?? ""}`.toUpperCase();

  // ── Loading skeleton ────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="p-4 max-w-lg mx-auto space-y-3">
        <div className="h-32 rounded-2xl bg-gray-200 animate-pulse" />
        <div className="h-64 rounded-2xl bg-gray-100 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="p-4 max-w-2xl mx-auto">

      {/* ── Hero header ──────────────────────────────────────────────────────── */}
      <div className="bg-[#3B6D11] rounded-2xl px-5 pt-5 pb-14 mb-[-36px] relative overflow-hidden">
        <div className="absolute -top-8 -right-8 w-32 h-32 bg-white/8 rounded-full pointer-events-none" />
        <div className="flex items-center gap-4 relative z-10">
          <div className="w-14 h-14 rounded-full bg-white/18 border-2 border-white/30 flex items-center justify-center text-xl font-serif text-[#EAF3DE] shrink-0">
            {initials || "?"}
          </div>
          <div>
            <p className="font-serif text-lg text-[#EAF3DE] leading-tight">
              {userData?.UserProfile.first_name} {userData?.UserProfile.last_name}
            </p>
            {userData?.UserProfile.business_name && (
              <p className="text-[11px] text-[#EAF3DE]/65 mt-0.5">
                {userData.UserProfile.business_name}
              </p>
            )}
            <span className="inline-block mt-1.5 text-[10px] text-[#EAF3DE] bg-white/15 border border-white/25 rounded-full px-2.5 py-0.5">
              {userData?.role?.replace(/_/g, " ")}
            </span>
          </div>
        </div>
      </div>

      {/* ── Tab card ─────────────────────────────────────────────────────────── */}
      <div className="bg-white border border-gray-100 shadow-sm overflow-hidden relative z-10">

        {/* Tab bar */}
        <div className="flex border-b border-gray-100">
          {(["info", "edit", "security"] as Tab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-3 text-xs font-medium capitalize border-b-2 transition-colors ${
                activeTab === tab
                  ? "border-[#3B6D11] text-[#3B6D11]"
                  : "border-transparent text-gray-400 hover:text-gray-600"
              }`}
            >
              {tab === "info" ? "Profile" : tab === "edit" ? "Edit info" : "Security"}
            </button>
          ))}
        </div>

        {/* ── Profile read-only tab ─────────────────────────────────────────── */}
        {activeTab === "info" && (
          <div className="p-4">
            <div className="grid grid-cols-2 gap-2">
              <InfoTile label="First name"  value={userData?.UserProfile.first_name} />
              <InfoTile label="Last name"   value={userData?.UserProfile.last_name} />
              <InfoTile label="Email"       value={userData?.email}         wide />
              <InfoTile label="Phone"       value={userData?.phone_number}  wide />
              <InfoTile label="Business"    value={userData?.UserProfile.business_name} wide />
              <InfoTile label="Language"    value={userData?.language_preference?.toUpperCase()} />
              <InfoTile label="City"        value={userData?.UserProfile.city} />

              {/* Show address as a single formatted block when any part exists */}
              {fullAddress ? (
                <InfoTile label="Address" value={fullAddress} wide />
              ) : (
                <InfoTile label="Address" wide />
              )}
            </div>

            <button
              onClick={() => setActiveTab("edit")}
              className="w-full mt-4 py-2.5 rounded-xl bg-[#3B6D11] text-[#EAF3DE] text-sm font-medium hover:bg-[#2f5a0e] transition-colors"
            >
              Edit profile
            </button>
          </div>
        )}

        {/* ── Edit tab ─────────────────────────────────────────────────────── */}
        {activeTab === "edit" && (
          <>
            <div className="p-4 pb-0">

              {/* Personal info */}
              <EditSection title="Personal information" />
              <div className="grid grid-cols-2 gap-3 mb-4">
                <FormField label="First name" required error={errors.first_name}>
                  <input type="text" value={form.first_name}
                    onChange={setField("first_name")}
                    className={inputClass(!!errors.first_name)} />
                </FormField>
                <FormField label="Last name" required error={errors.last_name}>
                  <input type="text" value={form.last_name}
                    onChange={setField("last_name")}
                    className={inputClass(!!errors.last_name)} />
                </FormField>
              </div>

              <FormField label="Email address" required error={errors.email}>
                <input type="email" value={form.email}
                  onChange={setField("email")}
                  className={inputClass(!!errors.email)} />
              </FormField>

              <FormField label="Phone number" required hint="Format: +94 7X XXX XXXX" error={errors.phone_number}>
                <input type="tel" value={form.phone_number}
                  onChange={setField("phone_number")}
                  className={inputClass(!!errors.phone_number)} />
              </FormField>

              <div className="grid grid-cols-2 gap-3 mb-4">
                <FormField label="Business name" hint="Optional">
                  <input type="text" value={form.business_name}
                    onChange={setField("business_name")}
                    className={inputClass(false)} />
                </FormField>
                <FormField label="Language">
                  <select value={form.language_preference}
                    onChange={setField("language_preference")}
                    className={inputClass(false) + " appearance-none"}>
                    <option value="en">English</option>
                    <option value="si">Sinhala</option>
                    <option value="ta">Tamil</option>
                  </select>
                </FormField>
              </div>

              {/* Address */}
              <EditSection title="Address" />

              <FormField label="Address line 1" hint="Street number and name">
                <input type="text" value={form.address_line1}
                  onChange={setField("address_line1")}
                  placeholder="e.g. 123 Paddy Lane"
                  className={inputClass(false)} />
              </FormField>

              <FormField label="Address line 2" hint="Apartment, village, or landmark (optional)">
                <input type="text" value={form.address_line2}
                  onChange={setField("address_line2")}
                  placeholder="e.g. Near Kurunegala Market"
                  className={inputClass(false)} />
              </FormField>

              <div className="grid grid-cols-2 gap-3 mb-4">
                <FormField label="City" required error={errors.city}>
                  <input type="text" value={form.city}
                    onChange={setField("city")}
                    placeholder="e.g. Kurunegala"
                    className={inputClass(!!errors.city)} />
                </FormField>
                <FormField label="Province">
                  <input type="text" value={form.state_province}
                    onChange={setField("state_province")}
                    placeholder="e.g. North Western"
                    className={inputClass(false)} />
                </FormField>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-4">
                <FormField label="Postal code">
                  <input type="text" value={form.postal_code}
                    onChange={setField("postal_code")}
                    placeholder="e.g. 60000"
                    className={inputClass(false)} />
                </FormField>
                <FormField label="Country">
                  <input type="text" value={form.country}
                    onChange={setField("country")}
                    placeholder="Sri Lanka"
                    className={inputClass(false)} />
                </FormField>
              </div>

              <div className="h-20" /> {/* Spacer for sticky bar */}
            </div>

            {/* Sticky save / cancel bar */}
            <div className="sticky bottom-0 bg-white border-t border-gray-100 px-4 py-3 grid grid-cols-2 gap-2">
              <button onClick={handleCancel}
                className="py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
                Cancel
              </button>
              <button onClick={handleSave} disabled={saving}
                className="py-2.5 rounded-xl bg-[#3B6D11] text-[#EAF3DE] text-sm font-medium hover:bg-[#2f5a0e] disabled:opacity-50 transition-colors">
                {saving ? "Saving…" : "Save changes"}
              </button>
            </div>
          </>
        )}

        {/* ── Security tab ─────────────────────────────────────────────────── */}
        {activeTab === "security" && <SecurityTab />}

      </div>
    </div>
  );
};

export default UserProfile;