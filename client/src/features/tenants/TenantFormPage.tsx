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
  | "emergencyContactRelation",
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
};

export default function TenantFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState<TenantFormState>(initialForm);

  useEffect(() => {
    if (isEdit && id)
      getTenant(id).then((tenant) =>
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
        }),
      );
  }, [id, isEdit]);

  function field(
    label: string,
    name: keyof TenantFormState,
    type = "text",
    required = false,
  ) {
    return (
      <div>
        <label className="text-sm text-slate-600">
          {label}
          {required && " *"}
        </label>
        <input
          required={required}
          type={type}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 mt-1"
          value={form[name]}
          onChange={(e) => setForm({ ...form, [name]: e.target.value })}
        />
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isEdit && id) await updateTenant(id, form);
    else await createTenant(form);
    navigate("/owner/tenants");
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-xl font-bold text-slate-900 mb-4">
        {isEdit ? "Sửa người thuê" : "Thêm người thuê"}
      </h1>
      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
      >
        <div className="grid grid-cols-2 gap-4">
          {field("Họ tên", "fullName", "text", true)}
          {field("Số điện thoại", "phone", "tel", true)}
          {field("Email", "email", "email")}
          {field("Số CCCD/CMND", "idCardNumber")}
          {field("Ngày sinh", "dateOfBirth", "date")}
        </div>
        <div>{field("Địa chỉ thường trú", "permanentAddress")}</div>
        <div className="border-t border-slate-100 pt-4">
          <h2 className="font-medium text-slate-800 mb-3">Liên hệ khẩn cấp</h2>
          <div className="grid grid-cols-3 gap-4">
            {field("Họ tên", "emergencyContactName")}
            {field("Số điện thoại", "emergencyContactPhone", "tel")}
            {field("Mối quan hệ", "emergencyContactRelation")}
          </div>
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate("/owner/tenants")}
            className="px-4 py-2 border border-slate-300 rounded-lg text-sm"
          >
            Hủy
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-teal-700 text-white rounded-lg text-sm font-medium"
          >
            Lưu
          </button>
        </div>
      </form>
    </div>
  );
}
