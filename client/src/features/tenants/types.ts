export interface Tenant {
  id: string;
  fullName: string;
  phone: string;
  email?: string | null;
  idCardNumber?: string | null;
  dateOfBirth?: string | null;
  permanentAddress?: string | null;
  emergencyContactName?: string | null;
  emergencyContactPhone?: string | null;
  emergencyContactRelation?: string | null;
  contracts?: { room: { roomNumber: string } }[];
}
