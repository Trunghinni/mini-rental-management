import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("Test@1234", 10);

  // 1. Ensure Owner
  const owner = await prisma.user.upsert({
    where: { email: "owner@test.vn" },
    update: { role: "OWNER", fullName: "Nguyễn Văn Chủ Trọ", phone: "0901111111" },
    create: {
      email: "owner@test.vn",
      phone: "0901111111",
      fullName: "Nguyễn Văn Chủ Trọ",
      passwordHash,
      role: "OWNER",
    },
  });
  console.log("Owner ready:", owner.email, owner.role);

  // 2. Ensure Tenant User
  const tenantUser = await prisma.user.upsert({
    where: { email: "tenant@test.vn" },
    update: { role: "TENANT", fullName: "Trần Thị Thuê Phòng", phone: "0902222222" },
    create: {
      email: "tenant@test.vn",
      phone: "0902222222",
      fullName: "Trần Thị Thuê Phòng",
      passwordHash,
      role: "TENANT",
    },
  });
  console.log("Tenant user ready:", tenantUser.email, tenantUser.role);

  // 3. Ensure Tenant Record
  let tenant = await prisma.tenant.findUnique({
    where: { phone: "0902222222" },
  });
  if (!tenant) {
    tenant = await prisma.tenant.create({
      data: {
        fullName: "Trần Thị Thuê Phòng",
        phone: "0902222222",
        email: "tenant@test.vn",
        idCardNumber: "012345678901",
        userId: tenantUser.id,
      },
    });
  } else if (!tenant.userId) {
    tenant = await prisma.tenant.update({
      where: { id: tenant.id },
      data: { userId: tenantUser.id },
    });
  }
  console.log("Tenant record linked:", tenant.id);

  // 4. Ensure Sample Rooms
  let room101 = await prisma.room.findFirst({ where: { roomNumber: "101" } });
  if (!room101) {
    room101 = await prisma.room.create({
      data: {
        roomNumber: "101",
        floor: 1,
        area: 25,
        price: 3500000,
        status: "OCCUPIED",
        amenities: ["Điều hòa", "Nóng lạnh", "Gác lửng"],
        description: "Phòng thoáng mát, có ban công nhỏ",
      },
    });
  } else {
    room101 = await prisma.room.update({
      where: { id: room101.id },
      data: { status: "OCCUPIED" },
    });
  }

  let room102 = await prisma.room.findFirst({ where: { roomNumber: "102" } });
  if (!room102) {
    room102 = await prisma.room.create({
      data: {
        roomNumber: "102",
        floor: 1,
        area: 22,
        price: 3000000,
        status: "VACANT",
        amenities: ["Nóng lạnh", "Máy giặt riêng"],
        description: "Phòng đơn tầng 1",
      },
    });
  }

  // 5. Ensure Active Contract for room 101 and tenant
  let contract = await prisma.contract.findFirst({
    where: { roomId: room101.id, tenantId: tenant.id, status: "ACTIVE" },
  });
  if (!contract) {
    contract = await prisma.contract.create({
      data: {
        roomId: room101.id,
        tenantId: tenant.id,
        startDate: new Date(2026, 0, 1),
        endDate: new Date(2026, 11, 31),
        monthlyRent: 3500000,
        deposit: 3500000,
        status: "ACTIVE",
      },
    });
  }
  console.log("Contract ready:", contract.id);

  // 6. Ensure Meter Readings & Invoices
  let reading = await prisma.meterReading.findFirst({
    where: { roomId: room101.id, month: 8, year: 2026 },
  });
  if (!reading) {
    reading = await prisma.meterReading.create({
      data: {
        roomId: room101.id,
        month: 8,
        year: 2026,
        electricityOld: 150,
        electricityNew: 210,
        waterOld: 30,
        waterNew: 38,
      },
    });
  }

  let invoice = await prisma.invoice.findFirst({
    where: { contractId: contract.id, month: 8, year: 2026 },
  });
  if (!invoice) {
    const electricityFee = (210 - 150) * 3500; // 210.000đ
    const waterFee = (38 - 30) * 20000; // 160.000đ
    const roomFee = 3500000;
    const totalAmount = roomFee + electricityFee + waterFee;

    invoice = await prisma.invoice.create({
      data: {
        contractId: contract.id,
        meterReadingId: reading.id,
        month: 8,
        year: 2026,
        roomFee,
        electricityFee,
        waterFee,
        otherFee: 0,
        totalAmount,
        dueDate: new Date(2026, 7, 28),
        status: "UNPAID",
      },
    });
  }
  console.log("Invoice ready:", invoice.id, "Total:", invoice.totalAmount);

  // 7. Ensure a Repair request
  let repair = await prisma.repairRequest.findFirst({
    where: { roomId: room101.id, title: "Sửa vòi nước bồn rửa mặt" },
  });
  if (!repair) {
    repair = await prisma.repairRequest.create({
      data: {
        roomId: room101.id,
        tenantId: tenant.id,
        title: "Sửa vòi nước bồn rửa mặt",
        category: "Nước",
        priority: "NORMAL",
        status: "PENDING",
        description: "Vòi nước bị rò rỉ nhẹ ở khớp nối dưới chậu rửa.",
      },
    });
  }
  console.log("Repair request ready:", repair.id);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
