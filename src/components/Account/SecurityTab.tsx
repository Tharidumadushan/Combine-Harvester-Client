import api from "@/services/api";
import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import FormField from "./FormField";
import { PasswordForm } from "@/types/userProfile";
import { Eye, EyeOff } from "lucide-react";

// Password strength: 0–4 score based on rules met
function passwordStrength(pw: string): number {
    let score = 0;
    if (pw.length >= 8) score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    return score;
}

const PW_STRENGTH_LABELS = ["Too weak", "Could be stronger", "Good password", "Strong password"];
const PW_STRENGTH_COLORS = ["bg-red-300", "bg-amber-300", "bg-[#C0DD97]", "bg-[#3B6D11]"];

const SecurityTab: React.FC = () => {
    const [form, setForm] = useState<PasswordForm>({ current: "", next: "", confirm: "" });
    const [errors, setErrors] = useState<Partial<Record<keyof PasswordForm, string>>>({});
    const [show, setShow] = useState({ current: false, next: false, confirm: false });
    const [saving, setSaving] = useState(false);
    const strength = passwordStrength(form.next);

    const set = (key: keyof PasswordForm) => (e: React.ChangeEvent<HTMLInputElement>) => {
        setForm((p) => ({ ...p, [key]: e.target.value }));
        // Clear that field's error on change
        setErrors((p) => ({ ...p, [key]: undefined }));
    };

    // Common input class builder
    function inputClass(hasError: boolean) {
        return `w-full border rounded-xl px-3 py-2.5 text-sm font-medium bg-gray-50 outline-none transition-all ${hasError
                ? "border-red-300 focus:ring-2 focus:ring-red-100"
                : "border-gray-200 focus:ring-2 focus:ring-[#3B6D11]/20 focus:border-[#3B6D11]"
            }`;
    }

    const validate = (): boolean => {
        const e: typeof errors = {};
        if (!form.current.trim()) e.current = "Current password is required";
        if (form.next.length < 8) e.next = "Password must be at least 8 characters";
        if (form.next !== form.confirm) e.confirm = "Passwords do not match";
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const handleSubmit = async () => {
        if (!validate()) return;
        setSaving(true);
        try {
            // TODO: replace with real endpoint when available
            await api.put("/users/me/password", {
                current_password: form.current,
                new_password: form.next,
            });
            toast.success("Password updated successfully");
            setForm({ current: "", next: "", confirm: "" });
        } catch (err: unknown) {
            if (axios.isAxiosError(err)) {
                toast.error(err.response?.data?.message || "Password update failed");
            } else {
                toast.error("Unexpected error");
            }
        } finally {
            setSaving(false);
        }
    };

    const ToggleIcon = ({ field }: { field: keyof typeof show }) => (
        <button
            type="button"
            onClick={() => setShow((p) => ({ ...p, [field]: !p[field] }))}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
        >
            {show[field] ? <EyeOff size={15} /> : <Eye size={15} />}
        </button>
    );

    return (
        <div className="p-4">
            <p className="text-[10px] font-medium text-gray-400 uppercase tracking-widest mb-3 pb-2 border-b border-gray-100">
                Change password
            </p>

            {/* Current password */}
            <FormField label="Current password" required error={errors.current}>
                <div className="relative">
                    <input
                        type={show.current ? "text" : "password"}
                        value={form.current}
                        onChange={set("current")}
                        placeholder="Enter current password"
                        className={inputClass(!!errors.current) + " pr-10"}
                    />
                    <ToggleIcon field="current" />
                </div>
            </FormField>

            {/* New password + strength meter */}
            <FormField label="New password" required error={errors.next}
                hint="Use 8+ characters with uppercase, numbers & symbols"
            >
                <div className="relative">
                    <input
                        type={show.next ? "text" : "password"}
                        value={form.next}
                        onChange={set("next")}
                        placeholder="Min 8 characters"
                        className={inputClass(!!errors.next) + " pr-10"}
                    />
                    <ToggleIcon field="next" />
                </div>
                {/* Strength bar — only shows when user has typed something */}
                {form.next.length > 0 && (
                    <div className="mt-2">
                        <div className="h-[3px] bg-gray-100 rounded-full overflow-hidden">
                            <div
                                className={`h-full rounded-full transition-all duration-300 ${PW_STRENGTH_COLORS[strength - 1] ?? "bg-gray-100"}`}
                                style={{ width: `${strength * 25}%` }}
                            />
                        </div>
                        <p className="text-[10px] text-gray-400 mt-1">
                            {form.next.length >= 8 ? PW_STRENGTH_LABELS[strength - 1] : "Too short"}
                        </p>
                    </div>
                )}
            </FormField>

            {/* Confirm password */}
            <FormField label="Confirm new password" required error={errors.confirm}>
                <div className="relative">
                    <input
                        type={show.confirm ? "text" : "password"}
                        value={form.confirm}
                        onChange={set("confirm")}
                        placeholder="Repeat new password"
                        className={inputClass(!!errors.confirm) + " pr-10"}
                    />
                    <ToggleIcon field="confirm" />
                </div>
            </FormField>

            <button
                onClick={handleSubmit}
                disabled={saving}
                className="w-full py-2.5 rounded-xl bg-[#3B6D11] text-[#EAF3DE] text-sm font-medium hover:bg-[#2f5a0e] disabled:opacity-50 transition-colors"
            >
                {saving ? "Updating…" : "Update password"}
            </button>

            {/* Danger zone */}
            <p className="text-[10px] font-medium text-gray-400 uppercase tracking-widest mt-6 mb-3 pb-2 border-b border-gray-100">
                Danger zone
            </p>
            <button className="w-full py-2.5 rounded-xl bg-red-50 text-red-800 border border-red-100 text-sm font-medium hover:bg-red-100 transition-colors">
                Delete account
            </button>
        </div>
    );
};

export default SecurityTab;