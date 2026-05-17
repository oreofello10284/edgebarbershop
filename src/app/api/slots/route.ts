import { NextRequest, NextResponse } from "next/server";
import { getAvailableSlots } from "@/lib/appointments";
import type { ServiceId } from "@/lib/types";

export async function GET(request: NextRequest) {
  const date = request.nextUrl.searchParams.get("date");
  const serviceId = request.nextUrl.searchParams.get("serviceId");

  if (!date || !serviceId) {
    return NextResponse.json(
      { error: "date and serviceId are required" },
      { status: 400 }
    );
  }

  const slots = await getAvailableSlots(date, serviceId as ServiceId);
  return NextResponse.json({ slots });
}
