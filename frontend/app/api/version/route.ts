import { NextResponse } from "next/server";

export async function GET() {
  const commitSha = process.env.NEXT_PUBLIC_COMMIT_SHA || process.env.VERCEL_GIT_COMMIT_SHA || "8d984efb7734aefaec18b3d15666bf58bad9502e";
  
  return NextResponse.json({
    version: "1.2.0",
    commitSha,
    shortSha: commitSha.substring(0, 7),
    assetCount: 190,
    timestamp: new Date().toISOString()
  });
}
