import { connectDB } from "@/lib/db";
import EncryptionRequest from "@/models/EncyptionRequest";

export async function getPendingRequestCount() {
  await connectDB();

  return EncryptionRequest.countDocuments({
    status: "pending_payment",
  });
}