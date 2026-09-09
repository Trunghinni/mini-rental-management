export interface Room {
  id: string;
  roomNumber: string;
  floor: number;
  area: number;
  price: number;
  status: "VACANT" | "OCCUPIED" | "REPAIR";
  amenities: string[];
  images?: string[];
  description?: string;
  contracts?: {
    id: string;
    startDate: string;
    endDate: string;
    monthlyRent: number;
    deposit?: number;
    status: "ACTIVE" | "EXPIRING" | "EXPIRED" | "TERMINATED";
    tenant: {
      id: string;
      fullName: string;
      phone: string;
      email?: string | null;
    };
  }[];
  meterReadings?: {
    id: string;
    month: number;
    year: number;
    electricityOld: number;
    electricityNew: number;
    waterOld: number;
    waterNew: number;
  }[];
  repairRequests?: {
    id: string;
    title: string;
    status: "PENDING" | "IN_PROGRESS" | "DONE";
    createdAt: string;
  }[];
}
