
import { FOLDER } from "@/lib/constants";
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});


export async function POST(request: Request) {
  try {
    const { timestamp } = await request.json();

    // Validate timestamp
    const now = Math.floor(Date.now() / 1000);

    if (
      typeof timestamp !== "number" ||
      !Number.isSafeInteger(timestamp) ||
      Math.abs(now - timestamp) > 5 * 60
    ) {
      return Response.json(
        { error: "Invalid timestamp" },
        { status: 400 }
      );
    }

    // Only sign parameters controlled by your server.
    const paramsToSign = {
      timestamp,
      folder: FOLDER,
    };

    const signature = cloudinary.utils.api_sign_request(
      paramsToSign,
      process.env.CLOUDINARY_API_SECRET!
    );

    return Response.json({
      signature,
      timestamp,
      folder: FOLDER,
      apiKey: process.env.CLOUDINARY_API_KEY,
    });
  } catch {
    return Response.json(
      { error: "Could not generate signature" },
      { status: 500 }
    );
  }
}
