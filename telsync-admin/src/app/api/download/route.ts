import { v2 as cloudinary } from "cloudinary";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import EncryptionRequest from "@/models/EncyptionRequest";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const publicId = searchParams.get("publicId");
    const format = searchParams.get("format") || "jpg";
    const ref = searchParams.get("ref");
    
    const allowedFormats = ["jpg", "jpeg", "png", "webp"];

    if (!allowedFormats.includes(format.toLowerCase())) {
      return NextResponse.json(
        { error: "Unsupported image format" },
        { status: 400 },
      );
    }

    if (!publicId || !ref) {
      return NextResponse.json(
        { error: "Missing publicId or ref" },
        { status: 400 },
      );
    }

    await connectDB();

    // Verify that this image belongs to the requested record.
    const doc = await EncryptionRequest.findOne({
      reference: ref,
      "payment.encryptionCards.image.publicId": publicId,
    }).lean();

    if (!doc) {
      return NextResponse.json({ error: "Image not found" }, { status: 404 });
    }

    const expiresAt = Math.floor(Date.now() / 1000) + 3600;



    const downloadUrl = cloudinary.utils.private_download_url(
      publicId,
      format,
      {
        resource_type: "image",
        type: "upload",
        attachment: true,
        expires_at: expiresAt,
      },
    );

    return NextResponse.redirect(downloadUrl);
  } catch (error) {
    console.error("Cloudinary download error:", error);

    return NextResponse.json(
      { error: "Failed to generate download link" },
      { status: 500 },
    );
  }
}
// import { NextResponse } from 'next/server';
// import { v2 as cloudinary } from 'cloudinary';

// cloudinary.config({
//   cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
//   api_key: process.env.CLOUDINARY_API_KEY,
//   api_secret: process.env.CLOUDINARY_API_SECRET,
//   secure: true,
// });

// export async function GET(request: Request) {
//   const { searchParams } = new URL(request.url);
//   const publicId = searchParams.get('publicId');
//   const format = searchParams.get('format') || 'jpg';

//   if (!publicId) {
//     return NextResponse.json({ error: 'Missing publicId' }, { status: 400 });
//   }

//   // Generate a signed download URL valid for 1 hour (3600 seconds)
// //   const expiresAt = Math.floor(Date.now() / 1000) + 3600;
//   const expiresAt = 300;

//   const downloadUrl = cloudinary.utils.private_download_url(publicId, format, {
//     resource_type: 'image', // Change to 'video' or 'raw' if needed
//     type: 'private',        // Or 'authenticated' / 'upload'
//     attachment: true,       // Forces browser to download instead of displaying
//     expires_at: expiresAt,
//   });

//   // Redirect the browser directly to the signed download URL
//   return NextResponse.redirect(downloadUrl);
// }
