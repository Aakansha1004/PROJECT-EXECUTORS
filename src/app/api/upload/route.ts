import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { getSession } from "@/lib/auth";

const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB
const ALLOWED_EXTENSIONS = new Set([
  ".pdf",
  ".doc",
  ".docx",
  ".ppt",
  ".pptx",
  ".xls",
  ".xlsx",
  ".zip",
  ".rar",
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".txt",
  ".csv",
]);

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (session.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Only admins can upload final project deliverables." },
        { status: 403 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
    }

    if (file.size === 0) {
      return NextResponse.json({ error: "File is empty." }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: "File exceeds the 15 MB upload limit." },
        { status: 400 }
      );
    }

    const originalName = path.basename(file.name);
    const ext = path.extname(originalName).toLowerCase();

    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        {
          error: `Unsupported file type (${ext || "unknown"}). Allowed: PDF, Office docs, ZIP, images, TXT, CSV.`,
        },
        { status: 400 }
      );
    }

    const safeFileName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;

    // Production on Vercel: store persistently in Vercel Blob
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const blob = await put(`deliverables/${safeFileName}`, file, {
        access: "public",
        contentType: file.type || undefined,
      });

      return NextResponse.json({
        url: blob.url,
        fileName: originalName,
        size: file.size,
      });
    }

    // Serverless without Blob token configured: guide Admin to paste a link
    if (process.env.VERCEL === "1") {
      return NextResponse.json(
        {
          error:
            "File uploads require Vercel Blob (BLOB_READ_WRITE_TOKEN). Enable Blob in your Vercel project or paste a Google Drive / Dropbox link instead.",
        },
        { status: 400 }
      );
    }

    // Local development fallback: save to public/uploads/
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadsDir, { recursive: true });
    const bytes = await file.arrayBuffer();
    await writeFile(path.join(uploadsDir, safeFileName), Buffer.from(bytes));

    return NextResponse.json({
      url: `/uploads/${safeFileName}`,
      fileName: originalName,
      size: file.size,
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Failed to upload file." },
      { status: 500 }
    );
  }
}
