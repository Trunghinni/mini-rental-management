export type ContractStatus = "ACTIVE" | "EXPIRING" | "EXPIRED" | "TERMINATED";

export interface Contract {
  id: string;
  roomId: string;
  tenantId: string;
  startDate: string;
  endDate: string;
  monthlyRent: number | string;
  deposit: number | string;
  paymentCycle: string;
  status: ContractStatus;
  documentUrl?: string | null;
  createdAt: string;
  room?: {
    id: string;
    roomNumber: string;
    floor: number;
    price: number | string;
  };
  tenant?: {
    id: string;
    fullName: string;
    phone: string;
    email?: string | null;
  };
  invoices?: {
    id: string;
    month: number;
    year: number;
    totalAmount: number | string;
    status: string;
  }[];
}
