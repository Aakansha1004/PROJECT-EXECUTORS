import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

function isSafeAttachmentUrl(url: string): boolean {
  if (url.startsWith("/uploads/")) return true;
  if (
    url.startsWith("data:image/") ||
    url.startsWith("data:application/pdf") ||
    url.startsWith("data:application/msword") ||
    url.startsWith("data:application/vnd.") ||
    url.startsWith("data:application/zip") ||
    url.startsWith("data:application/x-rar") ||
    url.startsWith("data:text/plain") ||
    url.startsWith("data:text/csv") ||
    url.startsWith("data:application/octet-stream")
  ) {
    return true;
  }
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

const messageSchema = z
  .object({
    content: z.string().trim().max(2000, "Message is too long (max 2,000 characters)").optional().default(""),
    attachmentUrl: z
      .string()
      .max(3_200_000, "Attachment is too large")
      .refine(isSafeAttachmentUrl, "Unsupported attachment URL")
      .nullable()
      .optional(),
    attachmentName: z.string().trim().max(220).nullable().optional(),
    attachmentType: z.string().trim().max(120).nullable().optional(),
  })
  .refine((data) => data.content.length > 0 || Boolean(data.attachmentUrl), {
    message: "Type a message or attach a file before sending.",
  });

async function ensureAccess(projectRequestId: string, userId: string, role: string) {
  const projectRequest = await prisma.projectRequest.findUnique({
    where: { id: projectRequestId },
    select: { id: true, studentId: true },
  });
  if (!projectRequest) return { allowed: false, status: 404 as const };
  if (role !== "ADMIN" && projectRequest.studentId !== userId) {
    return { allowed: false, status: 403 as const };
  }
  return { allowed: true, status: 200 as const };
}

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
    const access = await ensureAccess(id, session.userId, session.role);
    if (!access.allowed) {
      return NextResponse.json(
        { error: access.status === 404 ? "Project not found" : "Forbidden" },
        { status: access.status }
      );
    }

    const messages = await prisma.message.findMany({
      where: { projectRequestId: id },
      include: {
        sender: { select: { id: true, name: true, role: true } },
      },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({ messages });
  } catch (error) {
    console.error("GET messages error:", error);
    return NextResponse.json(
      { error: "Unable to load messages." },
      { status: 500 }
    );
  }
}

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const access = await ensureAccess(id, session.userId, session.role);
    if (!access.allowed) {
      return NextResponse.json(
        { error: access.status === 404 ? "Project not found" : "Forbidden" },
        { status: access.status }
      );
    }

    const body = await req.json();
    const parsed = messageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid message" },
        { status: 400 }
      );
    }

    const message = await prisma.message.create({
      data: {
        projectRequestId: id,
        senderId: session.userId,
        content: parsed.data.content,
        attachmentUrl: parsed.data.attachmentUrl || null,
        attachmentName: parsed.data.attachmentName || null,
        attachmentType: parsed.data.attachmentType || null,
      },
      include: {
        sender: { select: { id: true, name: true, role: true } },
      },
    });

    return NextResponse.json({ message }, { status: 201 });
  } catch (error) {
    console.error("POST message error:", error);
    return NextResponse.json(
      { error: "Unable to send message." },
      { status: 500 }
    );
  }
}
