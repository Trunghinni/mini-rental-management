export interface Payment {
  id: string;
  amount: number;
  method: string;
  status: string;
  transactionCode?: string | null;
  paidAt: string;
}

export interface Invoice {
  id: string;
  month: number;
  year: number;
  roomFee: number;
  electricityFee: number;
  waterFee: number;
  otherFee: number;
  totalAmount: number;
  dueDate: string;
  status: "UNPAID" | "PAID" | "OVERDUE";
  contract: { room: { roomNumber: string }; tenant: { fullName: string } };
  meterReading?: {
    electricityOld: number;
    electricityNew: number;
    waterOld: number;
    waterNew: number;
  } | null;
  payments: Payment[];
}
