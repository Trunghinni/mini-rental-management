const API = "http://localhost:4000/api";
const FRONTEND = "http://localhost:5173";

let ownerToken = "";
let tenantToken = "";
let sampleInvoiceId = "";
let sampleRoomId = "";

const results: { test: string; status: "PASS" | "FAIL"; detail?: string }[] = [];

function assert(testName: string, condition: boolean, detail = "") {
  if (condition) {
    results.push({ test: testName, status: "PASS", detail });
    console.log(`✅ PASS: ${testName} ${detail ? `(${detail})` : ""}`);
  } else {
    results.push({ test: testName, status: "FAIL", detail });
    console.error(`❌ FAIL: ${testName} - ${detail}`);
  }
}

async function request(url: string, options: any = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  let data: any = null;
  const text = await res.text();
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }
  return { status: res.status, ok: res.ok, data };
}

async function runTests() {
  console.log("=== BẮT ĐẦU TEST TOÀN BỘ HỆ THỐNG BOARDINGSAAS ===\n");

  // 1. Test Server & Frontend HTTP availability
  try {
    const health = await request("http://localhost:4000/health");
    assert("Backend Health Check", health.data?.status === "ok");
  } catch (e: any) {
    assert("Backend Health Check", false, e.message);
  }

  try {
    const fe = await fetch(FRONTEND);
    const text = await fe.text();
    assert("Frontend Vite Server is serving index.html", fe.status === 200 && text.includes("root"));
  } catch (e: any) {
    assert("Frontend Vite Server is serving index.html", false, e.message);
  }

  // 2. Auth Flow: Owner & Tenant Login
  try {
    const ownerLogin = await request(`${API}/auth/login`, {
      method: "POST",
      body: { emailOrPhone: "owner@test.vn", password: "Test@1234" },
    });
    ownerToken = ownerLogin.data?.token;
    assert("Owner Login", ownerLogin.data?.user?.role === "OWNER", `User: ${ownerLogin.data?.user?.fullName}`);
  } catch (e: any) {
    assert("Owner Login", false, e.message);
  }

  try {
    const tenantLogin = await request(`${API}/auth/login`, {
      method: "POST",
      body: { emailOrPhone: "tenant@test.vn", password: "Test@1234" },
    });
    tenantToken = tenantLogin.data?.token;
    assert("Tenant Login", tenantLogin.data?.user?.role === "TENANT", `User: ${tenantLogin.data?.user?.fullName}`);
  } catch (e: any) {
    assert("Tenant Login", false, e.message);
  }

  const ownerHeaders = { Authorization: `Bearer ${ownerToken}` };
  const tenantHeaders = { Authorization: `Bearer ${tenantToken}` };

  // 3. Profile API (GET & PUT /auth/me)
  try {
    const profile = await request(`${API}/auth/me`, { headers: tenantHeaders });
    assert("Get Tenant Profile (/auth/me)", profile.data?.email === "tenant@test.vn");

    const updateProfile = await request(`${API}/auth/me`, {
      method: "PUT",
      headers: tenantHeaders,
      body: { fullName: "Trần Thị Thuê Phòng (Đã cập nhật)", phone: "0902222222" },
    });
    assert("Update Tenant Profile (/auth/me)", updateProfile.data?.fullName?.includes("Đã cập nhật"));
  } catch (e: any) {
    assert("Profile API (/auth/me)", false, e.message);
  }

  // 4. Dashboard API (Owner)
  try {
    const dashboard = await request(`${API}/dashboard/overview`, { headers: ownerHeaders });
    assert("Owner Dashboard Overview KPIs", typeof dashboard.data?.kpis?.totalRooms === "number", `Total rooms: ${dashboard.data?.kpis?.totalRooms}`);
    assert("Owner Dashboard Revenue Chart", Array.isArray(dashboard.data?.revenueChart) && dashboard.data?.revenueChart.length > 0);
  } catch (e: any) {
    assert("Owner Dashboard API", false, e.message);
  }

  // 5. Rooms API (Owner)
  try {
    const rooms = await request(`${API}/rooms`, { headers: ownerHeaders });
    assert("List Rooms", Array.isArray(rooms.data) && rooms.data.length > 0, `Count: ${rooms.data?.length}`);
    sampleRoomId = rooms.data?.[0]?.id;

    if (sampleRoomId) {
      const roomDetail = await request(`${API}/rooms/${sampleRoomId}`, { headers: ownerHeaders });
      assert("Get Room Detail", roomDetail.data?.id === sampleRoomId, `Room: ${roomDetail.data?.roomNumber}`);
    }
  } catch (e: any) {
    assert("Rooms API", false, e.message);
  }

  // 6. Contracts API (Owner)
  try {
    const contracts = await request(`${API}/contracts`, { headers: ownerHeaders });
    assert("List Contracts", Array.isArray(contracts.data) && contracts.data.length > 0, `Count: ${contracts.data?.length}`);
  } catch (e: any) {
    assert("Contracts API", false, e.message);
  }

  // 7. Utilities API (Owner)
  try {
    const meterReadings = await request(`${API}/utilities?month=8&year=2026`, { headers: ownerHeaders });
    assert("List Meter Readings", Array.isArray(meterReadings.data));
  } catch (e: any) {
    assert("Utilities API", false, e.message);
  }

  // 8. Invoices API (Owner & Tenant)
  try {
    const invoices = await request(`${API}/invoices`, { headers: ownerHeaders });
    assert("List Invoices (Owner)", Array.isArray(invoices.data) && invoices.data.length > 0);
    sampleInvoiceId = invoices.data?.[0]?.id;

    if (sampleInvoiceId) {
      const invoiceDetail = await request(`${API}/invoices/${sampleInvoiceId}`, { headers: ownerHeaders });
      assert("Get Invoice Detail (Owner)", invoiceDetail.data?.id === sampleInvoiceId, `Total: ${invoiceDetail.data?.totalAmount}`);
    }
  } catch (e: any) {
    assert("Invoices API (Owner)", false, e.message);
  }

  // 9. Tenant Portal APIs
  try {
    const myContract = await request(`${API}/tenant-portal/contract`, { headers: tenantHeaders });
    assert("Get My Contract (Tenant)", myContract.data !== null, `Room: ${myContract.data?.room?.roomNumber}`);

    const myInvoices = await request(`${API}/tenant-portal/invoices`, { headers: tenantHeaders });
    assert("Get My Invoices (Tenant)", Array.isArray(myInvoices.data) && myInvoices.data.length > 0);

    const myMeter = await request(`${API}/tenant-portal/meter-readings`, { headers: tenantHeaders });
    assert("Get My Meter Readings (Tenant)", Array.isArray(myMeter.data));
  } catch (e: any) {
    assert("Tenant Portal APIs", false, e.message);
  }

  // 10. Repairs API (Tenant create & Owner update)
  let createdRepairId = "";
  try {
    const myContract = await request(`${API}/tenant-portal/contract`, { headers: tenantHeaders });
    const tenantRoomId = myContract.data?.roomId || sampleRoomId;
    if (tenantRoomId) {
      const newRepair = await request(`${API}/repairs/my`, {
        method: "POST",
        headers: tenantHeaders,
        body: {
          roomId: tenantRoomId,
          title: "Đèn trần bị chớp nháy",
          category: "Điện",
          priority: "NORMAL",
          description: "Cần thợ kiểm tra chấn lưu",
        },
      });
      createdRepairId = newRepair.data?.id;
      assert("Create Repair Request (Tenant)", newRepair.data?.title === "Đèn trần bị chớp nháy", `Repair ID: ${createdRepairId}`);

      const myRepairs = await request(`${API}/repairs/my`, { headers: tenantHeaders });
      assert("List My Repairs (Tenant)", myRepairs.data?.some((r: any) => r.id === createdRepairId));

      const ownerRepairs = await request(`${API}/repairs`, { headers: ownerHeaders });
      assert("List All Repairs (Owner)", ownerRepairs.data?.some((r: any) => r.id === createdRepairId));

      const updateRepair = await request(`${API}/repairs/${createdRepairId}`, {
        method: "PUT",
        headers: ownerHeaders,
        body: { status: "IN_PROGRESS" },
      });
      assert("Update Repair Status (Owner: IN_PROGRESS)", updateRepair.data?.status === "IN_PROGRESS");
    }
  } catch (e: any) {
    assert("Repairs Module", false, e.message);
  }

  // 11. Payment APIs: Simulated & VNPay URL generation
  try {
    // Find an UNPAID invoice or fetch the invoice
    const allInvoices = await request(`${API}/invoices`, { headers: ownerHeaders });
    let testInvoice = allInvoices.data?.find((i: any) => i.status !== "PAID") || allInvoices.data?.[0];

    if (testInvoice) {
      // If invoice was already paid in a previous run, create a fresh unpaid invoice for testing
      let targetInvoiceId = testInvoice.id;
      if (testInvoice.status === "PAID") {
        // Find contract to generate next month invoice
        const contracts = await request(`${API}/contracts`, { headers: ownerHeaders });
        const contractId = contracts.data?.[0]?.id;
        if (contractId) {
          // Use another month to avoid unique constraint
          const testMonth = (new Date().getMonth() + 2) % 12 || 12;
          const freshInvoice = await request(`${API}/invoices`, {
            method: "POST",
            headers: ownerHeaders,
            body: {
              contractId,
              month: testMonth,
              year: 2026,
              roomFee: 3500000,
              electricityFee: 200000,
              waterFee: 150000,
              otherFee: 0,
              dueDate: new Date(2026, testMonth - 1, 28).toISOString(),
            },
          });
          if (freshInvoice.data?.id) {
            targetInvoiceId = freshInvoice.data.id;
          }
        }
      }

      // VNPay URL generation test
      const vnpayRes = await request(`${API}/payments/vnpay/create`, {
        method: "POST",
        headers: tenantHeaders,
        body: { invoiceId: targetInvoiceId },
      });
      assert(
        "Generate VNPay Payment URL",
        typeof vnpayRes.data?.paymentUrl === "string" && vnpayRes.data.paymentUrl.includes("sandbox.vnpayment.vn"),
        `URL: ${vnpayRes.data?.paymentUrl?.substring(0, 60)}...`
      );

      // Simulated Payment test
      const paySimulated = await request(`${API}/tenant-portal/invoices/${targetInvoiceId}/pay`, {
        method: "POST",
        headers: tenantHeaders,
      });
      assert("Simulated Payment Execution", paySimulated.data?.status === "PAID");

      // Verify invoice status is updated to PAID
      const verifiedInvoice = await request(`${API}/invoices/${targetInvoiceId}`, { headers: ownerHeaders });
      assert("Verify Invoice Status after Payment", verifiedInvoice.data?.status === "PAID");
    }
  } catch (e: any) {
    assert("Payment Flow", false, e.message);
  }

  // 12. Security & Role Permissions verification
  try {
    const forbiddenTest = await request(`${API}/rooms`, { headers: tenantHeaders });
    assert("Security Guard: Tenant cannot access Owner endpoints (/rooms)", forbiddenTest.status === 403, `Status code: ${forbiddenTest.status}`);
  } catch (e: any) {
    assert("Security Role Guard", false, e.message);
  }

  console.log("\n=== TỔNG KẾT KIỂM THỬ ===");
  const passed = results.filter((r) => r.status === "PASS").length;
  const failed = results.filter((r) => r.status === "FAIL").length;
  console.log(`Tổng số tests: ${results.length} | Đạt: ${passed} | Không đạt: ${failed}`);
}

runTests();
