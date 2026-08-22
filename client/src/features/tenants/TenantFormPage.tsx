import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { createTenant, getTenant, updateTenant } from "./api";

type TenantFormState = Record<
  | "fullName"
  | "phone"
  | "email"
  | "idCardNumber"
  | "dateOfBirth"
  | "permanentAddress"
  | "emergencyContactName"
  | "emergencyContactPhone"
  | "emergencyContactRelation"
  | "notes",
  string
>;

const initialForm: TenantFormState = {
  fullName: "",
  phone: "",
  email: "",
  idCardNumber: "",
  dateOfBirth: "",
  permanentAddress: "",
  emergencyContactName: "",
  emergencyContactPhone: "",
  emergencyContactRelation: "",
  notes: "",
};

function FormField({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </label>
      {children}
    </div>
  );
}

const inputCls =
  "w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm transition focus:border-teal-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-400/20";

export default function TenantFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState<TenantFormState>(initialForm);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(isEdit);

  useEffect(() => {
    if (isEdit && id)
      getTenant(id)
        .then((tenant) =>
          setForm({
            fullName: tenant.fullName,
            phone: tenant.phone,
            email: tenant.email || "",
            idCardNumber: tenant.idCardNumber || "",
            dateOfBirth: tenant.dateOfBirth?.slice(0, 10) || "",
            permanentAddress: tenant.permanentAddress || "",
            emergencyContactName: tenant.emergencyContactName || "",
            emergencyContactPhone: tenant.emergencyContactPhone || "",
            emergencyContactRelation: tenant.emergencyContactRelation || "",
            notes: (tenant as any).notes || "",
          }),
        )
        .finally(() => setLoading(false));
  }, [id, isEdit]);

  function set(name: keyof TenantFormState) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      if (isEdit && id) await updateTenant(id, form);
      else await createTenant(form);
      navigate("/owner/tenants");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-2xl space-y-5">
        <div className="h-8 w-56 animate-pulse rounded bg-slate-200" />
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="rounded-xl border border-slate-200 bg-white p-5 space-y-4"
          >
            <div className="h-5 w-32 animate-pulse rounded bg-slate-100" />
            <div className="grid grid-cols-2 gap-4">
              {[1, 2].map((j) => (
                <div key={j} className="h-10 animate-pulse rounded-lg bg-slate-100" />
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      {/* Title */}
      <div className="mb-5">
        <button
          onClick={() => navigate("/owner/tenants")}
          className="text-sm text-teal-600 hover:text-teal-700 flex items-center gap-1 mb-1"
        >
          ← Danh sách người thuê
        </button>
        <h1 className="text-2xl font-bold text-slate-900">
          {isEdit ? "Chỉnh sửa người thuê" : "Thêm người thuê mới"}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {isEdit
            ? "Cập nhật thông tin người thuê phòng."
            : "Nhập thông tin người thuê mới để quản lý."}
        </p>
      </div>

      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
        {/* Personal Info */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-slate-400">
            <span>👤</span> Thông tin cá nhân
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Họ và tên" required>
              <input
                required
                className={inputCls}
                placeholder="Nguyễn Văn A"
                value={form.fullName}
                onChange={set("fullName")}
              />
            </FormField>

            <FormField label="Số điện thoại" required>
              <input
                required
                type="tel"
                className={inputCls}
                placeholder="0901 234 567"
                value={form.phone}
                onChange={set("phone")}
              />
            </FormField>

            <FormField label="Email">
              <input
                type="email"
                className={inputCls}
                placeholder="email@example.com"
                value={form.email}
                onChange={set("email")}
              />
            </FormField>

            <FormField label="Số CCCD / CMND">
              <input
                className={inputCls}
                placeholder="079123456789"
                value={form.idCardNumber}
                onChange={set("idCardNumber")}
              />
            </FormField>

            <FormField label="Ngày sinh">
              <input
                type="date"
                className={inputCls}
                value={form.dateOfBirth}
                onChange={set("dateOfBirth")}
              />
            </FormField>
          </div>

          <div className="mt-4">
            <FormField label="Địa chỉ thường trú">
              <input
                className={inputCls}
                placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố"
                value={form.permanentAddress}
                onChange={set("permanentAddress")}
              />
            </FormField>
          </div>
        </div>

        {/* Emergency Contact */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-slate-400">
            <span>🆘</span> Liên hệ khẩn cấp
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <FormField label="Họ tên người liên hệ">
              <input
                className={inputCls}
                placeholder="Nguyễn Văn B"
                value={form.emergencyContactName}
                onChange={set("emergencyContactName")}
              />
            </FormField>
            <FormField label="Quan hệ">
              <input
                className={inputCls}
                placeholder="Người nhà / Bạn bè"
                value={form.emergencyContactRelation}
                onChange={set("emergencyContactRelation")}
              />
            </FormField>
            <FormField label="Số điện thoại">
              <input
                type="tel"
                className={inputCls}
                placeholder="0909 676 543"
                value={form.emergencyContactPhone}
                onChange={set("emergencyContactPhone")}
              />
            </FormField>
          </div>
        </div>

        {/* Notes */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-slate-400">
            <span>📝</span> Ghi chú
          </h2>
          <textarea
            rows={3}
            className={inputCls}
            placeholder="Ghi chú thêm về người thuê..."
            value={form.notes}
            onChange={set("notes")}
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pb-4">
          <button
            type="button"
            onClick={() => navigate("/owner/tenants")}
            className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Hủy
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60 transition-colors"
          >
            {saving ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                Đang lưu...
              </>
            ) : (
              <>💾 {isEdit ? "Cập nhật" : "Lưu người thuê"}</>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
