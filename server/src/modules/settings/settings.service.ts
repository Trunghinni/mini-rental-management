import { prisma } from "../../lib/prisma";

export async function listSettings() {
  const settings = await (prisma as any).setting.findMany();
  // Trả về cả dạng mảng và dạng key-value map để frontend/backend dễ dùng
  const map: Record<string, string> = {};
  for (const s of settings) {
    map[s.key] = s.value;
  }
  return { list: settings, map };
}

export async function getSetting(key: string): Promise<string | null> {
  const setting = await (prisma as any).setting.findUnique({
    where: { key },
  });
  return setting ? setting.value : null;
}

export async function upsertSetting(key: string, value: string) {
  return (prisma as any).setting.upsert({
    where: { key },
    update: { value },
    create: { key, value },
  });
}

export async function bulkUpsertSettings(entries: Record<string, string>) {
  const results = [];
  for (const [key, value] of Object.entries(entries)) {
    results.push(await upsertSetting(key, String(value)));
  }
  return results;
}
