import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { PROJECT_STATUSES } from "@/lib/constants";

function isSafeUrl(url: string): boolean {
  if (!url) return true;
  if (url.startsWith("/uploads/")) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

const patchRequestSchema = z.object({
  finalPrice: z.number().int().min(100).max(500000).nullable().optional(),
  status: z.enum(PROJECT_STATUSES).optional(),
  deliveryFileUrl: z
    .string()
    .trim()
    .max(1000)
    .refine(isSafeUrl, "Delivery link must start with https://, http://, or /uploads/")
    .nullable()
    .optional(),
  deliveryFileName: z.string().trim().max(200).nullable().optional(),
});

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const projectRequest = await prisma.projectRequest.findUnique({
      where: { id },
      include: {
        student: { select: { id: true, name: true, email: true } },
        _count: { select: { messages: true } },
      },
    });

    if (!projectRequest) {
      return NextResponse.json({ error: "Project request not found" }, { status: 404 });
    }

    if (
      session.role !== "ADMIN" &&
      projectRequest.studentId !== session.userId
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({ request: projectRequest });
  } catch (error) {
    console.error("GET /api/requests/[id] error:", error);
    return NextResponse.json(
      { error: "Unable to load project request." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (session.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Only admins can update request pricing, status, or deliverables." },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const existing = await prisma.projectRequest.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Project request not found" }, { status: 404 });
    }

    const body = await req.json();
    const parsed = patchRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid update payload" },
        { status: 400 }
      );
    }

    const data: {
      finalPrice?: number | null;
      status?: string;
      deliveryFileUrl?: string | null;
      deliveryFileName?: string | null;
    } = {};

    if (parsed.data.finalPrice !== undefined) {
      data.finalPrice = parsed.data.finalPrice;
    }
    if (parsed.data.status !== undefined) {
      data.status = parsed.data.status;
    }
    if (parsed.data.deliveryFileUrl !== undefined) {
      data.deliveryFileUrl = parsed.data.deliveryFileUrl || null;
    }
    if (parsed.data.deliveryFileName !== undefined) {
      data.deliveryFileName = parsed.data.deliveryFileName || null;
    }

    const updated = await prisma.projectRequest.update({
      where: { id },
      data,
      include: {
        student: { select: { id: true, name: true, email: true } },
        _count: { select: { messages: true } },
      },
    });

    return NextResponse.json({ request: updated });
  } catch (error) {
    console.error("PATCH /api/requests/[id] error:", error);
    return NextResponse.json(
      { error: "Unable to update project request." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const existing = await prisma.projectRequest.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Project request not found" }, { status: 404 });
    }

    const isOwner = existing.studentId === session.userId;
    if (session.role !== "ADMIN" && !isOwner) {
      return NextResponse.json(
        { error: "You do not have permission to delete this request." },
        { status: 403 }
      );
    }

    await prisma.projectRequest.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/requests/[id] error:", error);
    return NextResponse.json(
      { error: "Unable to delete project request." },
      { status: 500 }
    );
  }
}
