
import { FOLDER } from "@/lib/constants";
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(request: Request) {
  try {
    const { publicId } = await request.json();

    if (
      typeof publicId !== "string" ||
      !publicId.startsWith(`${FOLDER}/`)
    ) {
      return Response.json(
        { error: "Invalid public ID" },
        { status: 400 }
      );
    }

    const result = await cloudinary.uploader.destroy(publicId);

    if (result.result !== "ok" && result.result !== "not found") {
      throw new Error("Cloudinary deletion failed");
    }

    return Response.json({ success: true });
  } catch (error) {
    return Response.json(
      { error: "Could not delete image" },
      { status: 500 }
    );
  }
}
