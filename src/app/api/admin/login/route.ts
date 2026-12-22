import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    {
      success: false,
      error: "This login endpoint has been replaced. Please sign in at /admin/login.",
    },
    { status: 410 }
  );
}
