import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const feedbackSchema = z.object({
  rating: z.number().int().min(1, "Please select a star rating").max(5),
  comment: z
    .string()
    .trim()
    .max(1000, "Feedback comment must be under 1,000 characters")
    .optional()
    .nullable(),
});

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
    const projectRequest = await prisma.projectRequest.findUnique({
      where: { id },
    });

    if (!projectRequest) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    if (projectRequest.studentId !== session.userId) {
      return NextResponse.json(
        { error: "Only the submitting student can leave feedback." },
        { status: 403 }
      );
    }

    if (projectRequest.status !== "DELIVERED") {
      return NextResponse.json(
        { error: "Feedback can only be submitted after delivery." },
        { status: 400 }
      );
    }

    const body = await req.json();
    const parsed = feedbackSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid feedback" },
        { status: 400 }
      );
    }

    const updated = await prisma.projectRequest.update({
      where: { id },
      data: {
        feedbackRating: parsed.data.rating,
        feedbackComment: parsed.data.comment || null,
      },
      include: {
        student: { select: { id: true, name: true, email: true } },
        _count: { select: { messages: true } },
      },
    });

    return NextResponse.json({ request: updated });
  } catch (error) {
    console.error("POST feedback error:", error);
    return NextResponse.json(
      { error: "Unable to save feedback." },
      { status: 500 }
    );
  }
}
