import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { createRoom, updateRoom, getRoom } from "./api";

const AMENITIES = [
  "Điều hòa",
  "Nóng lạnh",
  "Gác lửng",
  "Máy giặt riêng",
  "Ban công",
];

export default function RoomFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  type RoomFormState = {
    roomNumber: string;
    floor: string;
    area: string;
    price: string;
    status: "VACANT" | "OCCUPIED" | "REPAIR";
    amenities: string[];
    description: string;
  };

  const [form, setForm] = useState<RoomFormState>({
    roomNumber: "",
    floor: "",
    area: "",
    price: "",
    status: "VACANT",
    amenities: [],
    description: "",
  });

  useEffect(() => {
    if (isEdit && id) {
      getRoom(id).then((room) =>
        setForm({
          roomNumber: room.roomNumber,
          floor: String(room.floor),
          area: String(room.area),
          price: String(room.price),
          status: room.status,
          amenities: room.amenities,
          description: room.description || "",
        }),
      );
    }
  }, [id, isEdit]);

  function toggleAmenity(a: string) {
    setForm((f) => ({
      ...f,
      amenities: f.amenities.includes(a)
        ? f.amenities.filter((x) => x !== a)
        : [...f.amenities, a],
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      ...form,
      floor: Number(form.floor),
      area: Number(form.area),
      price: Number(form.price),
    };
    if (isEdit && id) await updateRoom(id, payload);
    else await createRoom(payload);
    navigate("/owner/rooms");
  }

  return (
    <div className="max-w-xl">
      <h1 className="text-xl font-bold text-slate-900 mb-4">
        {isEdit ? "Sửa phòng" : "Thêm phòng"}
      </h1>
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
      >
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-slate-600">Số phòng *</label>
            <input
              required
              className="w-full border border-slate-300 rounded-lg px-3 py-2 mt-1"
              value={form.roomNumber}
              onChange={(e) => setForm({ ...form, roomNumber: e.target.value })}
            />
          </div>
          <div>
            <label className="text-sm text-slate-600">Tầng *</label>
            <input
              required
              type="number"
              className="w-full border border-slate-300 rounded-lg px-3 py-2 mt-1"
              value={form.floor}
              onChange={(e) => setForm({ ...form, floor: e.target.value })}
            />
          </div>
          <div>
            <label className="text-sm text-slate-600">Diện tích (m²) *</label>
            <input
              required
              type="number"
              className="w-full border border-slate-300 rounded-lg px-3 py-2 mt-1"
              value={form.area}
              onChange={(e) => setForm({ ...form, area: e.target.value })}
            />
          </div>
          <div>
            <label className="text-sm text-slate-600">Giá thuê/tháng *</label>
            <input
              required
              type="number"
              className="w-full border border-slate-300 rounded-lg px-3 py-2 mt-1"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className="text-sm text-slate-600">Trạng thái *</label>
          <select
            className="w-full border border-slate-300 rounded-lg px-3 py-2 mt-1"
            value={form.status}
            onChange={(e) =>
              setForm({
                ...form,
                status: e.target.value as RoomFormState["status"],
              })
            }
          >
            <option value="VACANT">Trống</option>
            <option value="OCCUPIED">Đang thuê</option>
            <option value="REPAIR">Đang sửa chữa</option>
          </select>
        </div>

        <div>
          <label className="text-sm text-slate-600 block mb-2">Tiện ích</label>
          <div className="flex flex-wrap gap-2">
            {AMENITIES.map((a) => (
              <button
                type="button"
                key={a}
                onClick={() => toggleAmenity(a)}
                className={`text-xs px-3 py-1.5 rounded-full border ${form.amenities.includes(a) ? "bg-teal-600 text-white border-teal-600" : "border-slate-300 text-slate-600"}`}
              >
                {a}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-sm text-slate-600">Mô tả</label>
          <textarea
            className="w-full border border-slate-300 rounded-lg px-3 py-2 mt-1"
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate("/owner/rooms")}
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
