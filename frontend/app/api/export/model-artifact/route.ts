import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function GET() {
  try {
    const jsonPath = path.resolve(process.cwd(), "public", "model", "evaluation-v1.2.json");
    const rawData = fs.readFileSync(jsonPath, "utf-8");

    return new NextResponse(rawData, {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": 'attachment; filename="evaluation-v1.2.json"'
      }
    });
  } catch (err) {
    return new NextResponse("Failed to export model artifact JSON", { status: 500 });
  }
}
