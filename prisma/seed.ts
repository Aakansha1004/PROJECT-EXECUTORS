import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding YOUR PE's database...");

  // 1. Seed default Admin (override with ADMIN_EMAIL / ADMIN_PASSWORD env vars in production!)
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@ourpe.com").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123";
  const adminPasswordHash = await bcrypt.hash(adminPassword, 10);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { name: "YOUR PE's Admin", passwordHash: adminPasswordHash, role: "ADMIN" },
    create: {
      name: "YOUR PE's Admin",
      email: adminEmail,
      passwordHash: adminPasswordHash,
      role: "ADMIN",
    },
  });

  // 2. Seed Coupons
  const coupons = [
    { code: "STUDENT10", discountPercent: 10, active: true },
    { code: "WELCOME15", discountPercent: 15, active: true },
    { code: "GROUP20", discountPercent: 20, active: true },
    { code: "EXPIRED5", discountPercent: 5, active: false },
  ];

  for (const c of coupons) {
    await prisma.coupon.upsert({
      where: { code: c.code },
      update: { discountPercent: c.discountPercent, active: c.active },
      create: c,
    });
  }

  console.log("Seed complete!");
  console.log(`  Admin account: ${adminEmail}`);
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
