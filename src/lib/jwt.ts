import { SignJWT, jwtVerify } from "jose";
import type { Role } from "./constants";

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: Role;
}

function getSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret && process.env.VERCEL === "1") {
    throw new Error("Missing JWT_SECRET environment variable in Vercel production.");
  }
  return new TextEncoder().encode(
    secret ?? "our-pe-dev-secret-change-in-production-9f4e2a7c"
  );
}

export async function signSessionToken(
  payload: SessionPayload
): Promise<string> {
  return new SignJWT({
    email: payload.email,
    name: payload.name,
    role: payload.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.userId)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecretKey());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    const userId = payload.sub;
    const email = payload.email;
    const name = payload.name;
    const role = payload.role;

    if (
      typeof userId !== "string" ||
      typeof email !== "string" ||
      typeof name !== "string" ||
      (role !== "STUDENT" && role !== "ADMIN")
    ) {
      return null;
    }

    return { userId, email, name, role };
  } catch {
    return null;
  }
}
