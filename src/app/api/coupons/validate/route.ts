import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const rawCode = searchParams.get("code")?.trim().toUpperCase();

    if (!rawCode) {
      return NextResponse.json(
        { valid: false, error: "Please enter a coupon code." },
        { status: 400 }
      );
    }

    const coupon = await prisma.coupon.findUnique({
      where: { code: rawCode },
    });

    if (!coupon || !coupon.active) {
      return NextResponse.json(
        {
          valid: false,
          error: "Invalid or expired coupon code.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      valid: true,
      code: coupon.code,
      discountPercent: coupon.discountPercent,
    });
  } catch (error) {
    console.error("Coupon validation error:", error);
    return NextResponse.json(
      { valid: false, error: "Could not verify coupon right now." },
      { status: 500 }
    );
  }
}
