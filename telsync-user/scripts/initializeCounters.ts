import { connectDB } from "@/lib/db";
import Counter from "@/models/Counter";

async function initializeCounters() {
  try {
    await connectDB();

    const year = new Date().getFullYear();

    await Counter.findOneAndUpdate(
      { name: `EQ-${year}` },
      {
        $setOnInsert: { sequence: 5000 },
      },
      {
        upsert: true,
        returnDocument: "after",
      },
    );

    console.log("Counters initialized successfully.");
    process.exit(0);
  } catch (error) {
    console.error("Counter initialization failed:", error);
    process.exit(1);
  }
}

initializeCounters();
