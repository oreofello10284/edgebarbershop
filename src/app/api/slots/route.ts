import { NextRequest, NextResponse } from "next/server";
import { getAvailableSlots } from "@/lib/appointments";
import { BARBERS, SERVICES } from "@/lib/constants";
import type { BarberId, ServiceId } from "@/lib/types";

export async function GET(request: NextRequest) {
  try {
    const date = request.nextUrl.searchParams.get("date");
    const serviceId = request.nextUrl.searchParams.get("serviceId");
    const barberId = request.nextUrl.searchParams.get("barberId") ?? "anyone";

    if (!date || !serviceId) {
      return NextResponse.json(
        { error: "date and serviceId are required" },
        { status: 400 }
      );
    }

    const knownService = SERVICES.some((service) => service.id === serviceId);
    if (!knownService) {
      return NextResponse.json({ error: "Unknown serviceId" }, { status: 400 });
    }

    const knownBarber = BARBERS.some((barber) => barber.id === barberId);
    if (!knownBarber) {
      return NextResponse.json({ error: "Unknown barberId" }, { status: 400 });
    }

    const slots = await getAvailableSlots(
      date,
      serviceId as ServiceId,
      barberId as BarberId
    );
    return NextResponse.json({ slots });
  } catch {
    return NextResponse.json(
      { error: "Could not load available times right now." },
      { status: 500 }
    );
  }
}
