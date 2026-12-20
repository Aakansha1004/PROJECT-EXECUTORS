import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const messageSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Message cannot be empty")
    .max(2000, "Message is too long (max 2,000 characters)"),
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
