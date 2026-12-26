import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db"; // Changed from prisma to db to match user's previous code
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { auth } from "@/lib/auth";
import { hasRole, EDITOR_ROLES } from "@/lib/authz";
import { readUpload } from "@/lib/upload-validation";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!hasRole(session, EDITOR_ROLES)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const title = formData.get("title") as string;
    const description = formData.get("description") as string || "";
    const attachments = formData.getAll("attachments") as File[];

    if (!title || attachments.length === 0) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const filesData: { url: string; fileType: string }[] = [];
    const uploadDir = join(process.cwd(), "public", "uploads", "gallery");
    await mkdir(uploadDir, { recursive: true });

    for (const file of attachments) {
      const { buffer, mimeType, fileName } = await readUpload(file, ["image", "video"]);

      const uniqueName = `${Date.now()}-${fileName.replace(/[^a-zA-Z0-9.-]+/g, "_")}`;
      const filePath = join(uploadDir, uniqueName);
      await writeFile(filePath, buffer);

      const fileType = mimeType.startsWith("video/") ? "VIDEO" : "IMAGE";
      const fileUrl = `/uploads/gallery/${uniqueName}`;

      filesData.push({ url: fileUrl, fileType });
    }

    const galleryAlbum = await db.gallery.create({
      data: {
        title,
        description,
        files: { create: filesData },
      },
    });

    return NextResponse.json({ success: true, data: galleryAlbum });
  } catch (error) {
    console.error("Gallery API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}