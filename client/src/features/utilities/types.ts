export interface MeterReading {
  id: string;
  roomId: string;
  month: number;
  year: number;
  electricityOld: number | string;
  electricityNew: number | string;
  waterOld: number | string;
  waterNew: number | string;
  createdAt: string;
  room?: { roomNumber: string; floor: number };
  invoice?: { id: string; status: string; totalAmount: number | string } | null;
}

export interface BulkReadingItem {
  roomId: string;
  month: number;
  year: number;
  electricityOld: number;
  electricityNew: number;
  waterOld: number;
  waterNew: number;
}

export interface BulkResult {
  success: string[];
  errors: { roomId: string; error: string }[];
}
