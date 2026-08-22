import bcrypt from "bcryptjs";
import { prisma } from "../../lib/prisma";
import { signToken } from "../../lib/jwt";
import { RegisterInput, LoginInput } from "./auth.schema";

function sanitize(user: any) {
  const { passwordHash, ...rest } = user;
  return rest;
}

export async function registerUser(input: RegisterInput) {
  const existing = await prisma.user.findFirst({
    where: { OR: [{ email: input.email }, { phone: input.phone }] },
  });
  if (existing) {
    const err: any = new Error("Email hoặc số điện thoại đã được sử dụng");
    err.status = 409;
    throw err;
  }

  const passwordHash = await bcrypt.hash(input.password, 10);
  const user = await prisma.user.create({
    data: {
      fullName: input.fullName,
      email: input.email,
      phone: input.phone,
      passwordHash,
      role: "TENANT",
    },
  });

  // Link with Tenant profile if exists with matching phone
  if (user.role === "TENANT" && input.phone) {
    try {
      const existingTenant = await prisma.tenant.findUnique({
        where: { phone: input.phone },
      });
      if (existingTenant && !existingTenant.userId) {
        await prisma.tenant.update({
          where: { id: existingTenant.id },
          data: { userId: user.id, email: user.email },
        });
      }
    } catch {
      // Ignore link error if tenant table update fails
    }
  }

  return {
    token: signToken({ userId: user.id, role: user.role }),
    user: sanitize(user),
  };
}

export async function loginUser(input: LoginInput) {
  const user = await prisma.user.findFirst({
    where: {
      OR: [{ email: input.emailOrPhone }, { phone: input.emailOrPhone }],
    },
  });

  if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
    const err: any = new Error("Email/số điện thoại hoặc mật khẩu không đúng");
    err.status = 401;
    throw err;
  }

  return {
    token: signToken({ userId: user.id, role: user.role }),
    user: sanitize(user),
  };
}

export async function getProfile(userId: string) {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  return sanitize(user);
}

export async function updateProfile(userId: string, data: { fullName?: string; phone?: string }) {
  if (data.phone) {
    const existing = await prisma.user.findFirst({ where: { phone: data.phone, NOT: { id: userId } } });
    if (existing) {
      const err: any = new Error("Số điện thoại này đã được sử dụng."); err.status = 409; throw err;
    }
  }
  const user = await prisma.user.update({ where: { id: userId }, data });
  return sanitize(user);
}

export async function changeUserPassword(userId: string, currentPassword: string, newPassword: string) {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
    const err: any = new Error("Mật khẩu hiện tại không đúng."); err.status = 400; throw err;
  }
  const passwordHash = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({ where: { id: userId }, data: { passwordHash } });
  return { message: "Mật khẩu đã được cập nhật." };
}
