import { VNPay, HashAlgorithm, VnpLocale, VnpCurrCode, ProductCode, dateFormat } from "vnpay";
import { prisma } from "../../lib/prisma";

// VNPay Sandbox config — thay bằng credentials thật khi ra production
const vnpay = new VNPay({
  tmnCode: process.env.VNP_TMN_CODE ?? "BOARDING01",
  secureSecret: process.env.VNP_HASH_SECRET ?? "BOARDINGSAASSECRET12345678901234",
  vnpayHost: "https://sandbox.vnpayment.vn",
  testMode: true,
  hashAlgorithm: HashAlgorithm.SHA512,
  enableLog: false,
});

const CLIENT_URL = process.env.CLIENT_URL ?? "http://localhost:5173";

/** Tạo URL thanh toán VNPay cho một invoice (OWNER hoặc TENANT đều dùng được) */
export async function createVnpayUrl(invoiceId: string, ipAddr: string) {
  const invoice = await prisma.invoice.findUniqueOrThrow({
    where: { id: invoiceId },
    include: { contract: { include: { room: true, tenant: true } } },
  });

  if (invoice.status === "PAID") {
    const err: any = new Error("Hóa đơn này đã được thanh toán.");
    err.status = 400;
    throw err;
  }

  const amount = Number(invoice.totalAmount);
  const orderInfo = `Hoa don phong ${invoice.contract.room.roomNumber} T${invoice.month}/${invoice.year}`;
  const txnRef = `INV-${invoiceId.slice(-8)}-${Date.now()}`;

  // vnp_CreateDate must be a number in yyyyMMddHHmmss format
  const createDate = Number(dateFormat(new Date(), "yyyyMMddHHmmss"));

  const paymentUrl = vnpay.buildPaymentUrl({
    vnp_Amount: amount,
    vnp_IpAddr: ipAddr,
    vnp_TxnRef: txnRef,
    vnp_OrderInfo: orderInfo,
    vnp_OrderType: ProductCode.Other,
    vnp_ReturnUrl: `${CLIENT_URL}/owner/payments/vnpay-return?invoiceId=${invoiceId}`,
    vnp_Locale: VnpLocale.VN,
    vnp_CurrCode: VnpCurrCode.VND,
    vnp_CreateDate: createDate,
  });

  return { paymentUrl, txnRef };
}

/** Xác minh callback từ VNPay và đánh dấu invoice đã thanh toán nếu hợp lệ */
export async function verifyVnpayReturn(
  query: Record<string, string>,
  invoiceId: string,
) {
  // Cast to the expected type — vnp_OrderInfo and vnp_TxnRef are always present in VNPay returns
  const vnpQuery = query as any;
  const isValid = vnpay.verifyReturnUrl(vnpQuery);
  const responseCode = query["vnp_ResponseCode"];
  const txnRef = query["vnp_TxnRef"] ?? "";

  if (!isValid || responseCode !== "00") {
    return { success: false, message: "Thanh toán thất bại hoặc chữ ký không hợp lệ." };
  }

  const invoice = await prisma.invoice.findUnique({ where: { id: invoiceId } });
  if (!invoice || invoice.status === "PAID") {
    return { success: true, alreadyPaid: true };
  }

  await prisma.invoice.update({
    where: { id: invoiceId },
    data: {
      status: "PAID",
      payments: {
        create: {
          amount: invoice.totalAmount,
          method: "VNPAY",
          transactionCode: txnRef,
          paidAt: new Date(),
        },
      },
    },
  });

  return { success: true, invoiceId };
}

/** IPN endpoint — VNPay server gọi trực tiếp để xác nhận GD (không qua browser) */
export async function handleVnpayIpn(query: Record<string, string>) {
  const vnpQuery = query as any;
  const isValid = vnpay.verifyIpnCall(vnpQuery);
  if (!isValid) return { RspCode: "97", Message: "Fail checksum" };

  const txnRef = query["vnp_TxnRef"] ?? "";
  // txnRef format: "INV-{invoiceId.slice(-8)}-{timestamp}"
  const parts = txnRef.split("-");
  const invoiceIdSuffix = parts[1];
  if (!invoiceIdSuffix) return { RspCode: "01", Message: "Order not found" };

  const invoice = await prisma.invoice.findFirst({
    where: { id: { endsWith: invoiceIdSuffix } },
  });
  if (!invoice) return { RspCode: "01", Message: "Order not found" };
  if (invoice.status === "PAID") return { RspCode: "02", Message: "Order already confirmed" };

  const vnpAmount = Number(query["vnp_Amount"]) / 100;
  if (Math.abs(vnpAmount - Number(invoice.totalAmount)) > 1) {
    return { RspCode: "04", Message: "Invalid amount" };
  }

  if (query["vnp_TransactionStatus"] !== "00") {
    return { RspCode: "00", Message: "Confirm success (failed transaction)" };
  }

  await prisma.invoice.update({
    where: { id: invoice.id },
    data: {
      status: "PAID",
      payments: {
        create: {
          amount: invoice.totalAmount,
          method: "VNPAY",
          transactionCode: txnRef,
          paidAt: new Date(),
        },
      },
    },
  });

  return { RspCode: "00", Message: "Confirm success" };
}
