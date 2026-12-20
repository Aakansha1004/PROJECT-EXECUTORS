import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const MAX_BLOB_OR_LOCAL_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_INLINE_DB_BYTES = 2 * 1024 * 1024; // 2 MB fallback when Vercel Blob isn't configured

const ALLOWED_EXTENSIONS = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".gif",
  ".pdf",
  ".doc",
  ".docx",
  ".ppt",
  ".pptx",
  ".xls",
  ".xlsx",
  ".zip",
  ".rar",
  ".txt",
  ".csv",
]);

const EXT_MIME_MAP: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx":
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".ppt": "application/vnd.ms-powerpoint",
  ".pptx":
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ".xls": "application/vnd.ms-excel",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".zip": "application/zip",
  ".rar": "application/x-rar-compressed",
  ".txt": "text/plain",
  ".csv": "text/csv",
};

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
      select: { id: true, studentId: true },
    });

    if (!projectRequest) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }
    if (session.role !== "ADMIN" && projectRequest.studentId !== session.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file selected." }, { status: 400 });
    }
    if (file.size === 0) {
      return NextResponse.json({ error: "File is empty." }, { status: 400 });
    }

    const originalName = path.basename(file.name);
    const ext = path.extname(originalName).toLowerCase();

    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        {
          error: `Unsupported file type (${ext || "unknown"}). Allowed: images, PDF, Office docs, ZIP, TXT, CSV.`,
        },
        { status: 400 }
      );
    }

    const mimeType = file.type || EXT_MIME_MAP[ext] || "application/octet-stream";
    const safeFileName = `chat-${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;

    // 1. Vercel Blob (when BLOB_READ_WRITE_TOKEN is configured)
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      if (file.size > MAX_BLOB_OR_LOCAL_BYTES) {
        return NextResponse.json(
          { error: "File exceeds the 10 MB upload limit." },
          { status: 400 }
        );
      }
      const blob = await put(`chat/${id}/${safeFileName}`, file, {
        access: "public",
        contentType: mimeType,
      });
      return NextResponse.json({
        url: blob.url,
        fileName: originalName,
        fileType: mimeType,
        size: file.size,
      });
    }

    // 2. Vercel without Blob token: store compact images/docs as safe data URLs
    // so attachments work immediately out of the box!
    if (process.env.VERCEL === "1") {
      if (file.size > MAX_INLINE_DB_BYTES) {
        return NextResponse.json(
          {
            error:
              "Files larger than 2 MB require Vercel Blob enabled — compress the file or paste a Google Drive link in chat.",
          },
          { status: 400 }
        );
      }
      const bytes = await file.arrayBuffer();
      const base64 = Buffer.from(bytes).toString("base64");
      return NextResponse.json({
        url: `data:${mimeType};base64,${base64}`,
        fileName: originalName,
        fileType: mimeType,
        size: file.size,
      });
    }

    // 3. Local dev: write to public/uploads/
    if (file.size > MAX_BLOB_OR_LOCAL_BYTES) {
      return NextResponse.json(
        { error: "File exceeds the 10 MB upload limit." },
        { status: 400 }
      );
    }
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadsDir, { recursive: true });
    const bytes = await file.arrayBuffer();
    await writeFile(path.join(uploadsDir, safeFileName), Buffer.from(bytes));

    return NextResponse.json({
      url: `/uploads/${safeFileName}`,
      fileName: originalName,
      fileType: mimeType,
      size: file.size,
    });
  } catch (error) {
    console.error("Chat upload error:", error);
    return NextResponse.json(
      { error: "Failed to upload attachment." },
      { status: 500 }
    );
  }
}
