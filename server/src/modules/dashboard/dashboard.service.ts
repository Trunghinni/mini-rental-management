import { prisma } from "../../lib/prisma";
import type { DashboardPeriodInput } from "./dashboard.schema";

export async function getDashboardOverview(period: DashboardPeriodInput) {
  const today = new Date();
  const month = period.month ?? today.getMonth() + 1;
  const year = period.year ?? today.getFullYear();
  const [totalRooms, occupiedRooms, monthInvoices, overdueInvoices, expiringContracts, pendingRepairs] = await Promise.all([
    prisma.room.count(),
    prisma.room.count({ where: { status: "OCCUPIED" } }),
    prisma.invoice.findMany({ where: { month, year }, select: { totalAmount: true, status: true } }),
    prisma.invoice.findMany({ where: { status: "OVERDUE" }, include: { contract: { include: { room: true, tenant: true } } }, take: 8 }),
    prisma.contract.findMany({ where: { status: "EXPIRING" }, include: { room: true, tenant: true }, take: 8 }),
    prisma.repairRequest.findMany({ where: { status: "PENDING" }, include: { room: true, tenant: true }, orderBy: { createdAt: "desc" }, take: 8 }),
  ]);
  const revenue = monthInvoices.filter((invoice) => invoice.status === "PAID").reduce((sum, invoice) => sum + Number(invoice.totalAmount), 0);
  const outstanding = monthInvoices.filter((invoice) => invoice.status !== "PAID").reduce((sum, invoice) => sum + Number(invoice.totalAmount), 0);
  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(year, month - 1 - (5 - index), 1);
    return { month: date.getMonth() + 1, year: date.getFullYear() };
  });
  const monthlyInvoices = await Promise.all(months.map(({ month: chartMonth, year: chartYear }) => prisma.invoice.aggregate({ where: { month: chartMonth, year: chartYear, status: "PAID" }, _sum: { totalAmount: true } })));
  return {
    kpis: { totalRooms, occupiedRooms, revenue, outstanding, overdueCount: overdueInvoices.length },
    revenueChart: months.map((item, index) => ({ ...item, revenue: Number(monthlyInvoices[index]._sum.totalAmount ?? 0) })),
    notifications: [
      ...overdueInvoices.map((invoice) => ({ type: "OVERDUE", title: `Hóa đơn phòng ${invoice.contract.room.roomNumber} quá hạn`, description: `${invoice.contract.tenant.fullName} chưa thanh toán`, createdAt: invoice.dueDate })),
      ...expiringContracts.map((contract) => ({ type: "EXPIRING", title: `Hợp đồng phòng ${contract.room.roomNumber} sắp hết hạn`, description: contract.tenant.fullName, createdAt: contract.endDate })),
      ...pendingRepairs.map((repair) => ({ type: "REPAIR", title: `Yêu cầu sửa chữa mới: ${repair.title}`, description: `Phòng ${repair.room.roomNumber} · ${repair.tenant.fullName}`, createdAt: repair.createdAt })),
    ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()),
  };
}
