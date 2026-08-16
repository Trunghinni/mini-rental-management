export interface Room {
  id: string;
  roomNumber: string;
  floor: number;
  area: number;
  price: number;
  status: "VACANT" | "OCCUPIED" | "REPAIR";
  amenities: string[];
  description?: string;
  contracts?: { tenant: { fullName: string } }[];
}
