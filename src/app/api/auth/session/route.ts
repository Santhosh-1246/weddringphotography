import { NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/auth";

export async function GET() {
  const session = await getServerAdminSession();
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  return NextResponse.json({
    authenticated: true,
    email: session.sub,
  });
}
