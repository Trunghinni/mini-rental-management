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
      role: input.role,
    },
  });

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
