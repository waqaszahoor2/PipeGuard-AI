import { NextResponse } from "next/server";
import { convertToCSV } from "@/lib/pipeline-data";
import fs from "fs";
import path from "path";

export async function GET() {
  try {
    const jsonPath = path.resolve(process.cwd(), "public", "data", "pipelines.json");
    const rawData = fs.readFileSync(jsonPath, "utf-8");
    const records = JSON.parse(rawData);
    const csvContent = convertToCSV(records);

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="pipeguard_assets_${new Date().toISOString().split("T")[0]}.csv"`
      }
    });
  } catch (err) {
    return new NextResponse("Failed to export assets CSV", { status: 500 });
  }
}
