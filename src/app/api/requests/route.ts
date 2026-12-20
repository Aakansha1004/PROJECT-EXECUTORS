import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { BUDGET_RANGES, PROJECT_TYPES, THEMES } from "@/lib/constants";

const createRequestSchema = z.object({
  topic: z.string().trim().min(3, "Project topic must be at least 3 characters").max(160),
  theme: z.enum(THEMES),
  projectType: z.enum(PROJECT_TYPES),
  deadline: z.string().refine((val) => !Number.isNaN(Date.parse(val)), {
    message: "Please choose a valid deadline date",
  }),
  budgetRange: z.enum(BUDGET_RANGES),
  couponCode: z.string().trim().max(32).optional().nullable(),
  specialRequirements: z.string().trim().max(2000).optional().nullable(),
});

export async function GET(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const statusFilter = searchParams.get("status");

    const whereClause =
      session.role === "ADMIN"
        ? statusFilter && statusFilter !== "ALL"
          ? { status: statusFilter }
          : {}
        : {
            studentId: session.userId,
            ...(statusFilter && statusFilter !== "ALL"
              ? { status: statusFilter }
              : {}),
          };

    const requests = await prisma.projectRequest.findMany({
      where: whereClause,
      include: {
        student: {
          select: { id: true, name: true, email: true },
        },
        _count: {
          select: { messages: true },
        },
      },
      orderBy:
        session.role === "ADMIN"
          ? [{ deadline: "asc" }, { createdAt: "desc" }]
          : [{ createdAt: "desc" }],
    });

    return NextResponse.json({ requests });
  } catch (error) {
    console.error("GET /api/requests error:", error);
    return NextResponse.json(
      { error: "Unable to load project requests." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = createRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid request details" },
        { status: 400 }
      );
    }

    const deadlineDate = new Date(parsed.data.deadline);
    if (deadlineDate.getUTCHours() === 0 && deadlineDate.getUTCMinutes() === 0) {
      deadlineDate.setHours(18, 0, 0, 0);
    }

    const normalizedCoupon = parsed.data.couponCode
      ? parsed.data.couponCode.trim().toUpperCase()
      : null;

    let appliedCoupon: string | null = null;
    let couponPercent: number | null = null;

    if (normalizedCoupon) {
      const coupon = await prisma.coupon.findUnique({
        where: { code: normalizedCoupon },
      });
      if (!coupon || !coupon.active) {
        return NextResponse.json(
          { error: `Coupon code "${normalizedCoupon}" is invalid or expired.` },
          { status: 400 }
        );
      }
      appliedCoupon = coupon.code;
      couponPercent = coupon.discountPercent;
    }

    const projectRequest = await prisma.projectRequest.create({
      data: {
        studentId: session.userId,
        topic: parsed.data.topic,
        theme: parsed.data.theme,
        projectType: parsed.data.projectType,
        deadline: deadlineDate,
        budgetRange: parsed.data.budgetRange,
        estimatedPrice: null,
        finalPrice: null,
        couponCode: appliedCoupon,
        specialRequirements: parsed.data.specialRequirements || null,
        status: "NEW",
      },
      include: {
        student: { select: { id: true, name: true, email: true } },
        _count: { select: { messages: true } },
      },
    });

    // Seed a welcoming Admin chat message so discussion can begin immediately
    const adminUser = await prisma.user.findFirst({
      where: { role: "ADMIN" },
      select: { id: true },
    });

    if (adminUser) {
      const couponNote = appliedCoupon
        ? ` We also noted your coupon ${appliedCoupon} (${couponPercent}% off).`
        : "";
      await prisma.message.create({
        data: {
          projectRequestId: projectRequest.id,
          senderId: adminUser.id,
          content: `Hi! Thanks for submitting "${projectRequest.topic}" (budget range: ${projectRequest.budgetRange}).${couponNote} Let's discuss your requirements here and we'll confirm the final price within 24 hours. Feel free to share any reference files, slide counts, or questions!`,
        },
      });
    }

    return NextResponse.json({ request: projectRequest }, { status: 201 });
  } catch (error) {
    console.error("POST /api/requests error:", error);
    return NextResponse.json(
      { error: "Unable to submit your project request." },
      { status: 500 }
    );
  }
}
