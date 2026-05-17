import { NextRequest, NextResponse } from "next/server";
import {
  createAppointment,
  getAppointments,
  updateAppointmentStatus,
} from "@/lib/appointments";
import { BARBER_PIN } from "@/lib/constants";
import type { ServiceId } from "@/lib/types";

export async function GET(request: NextRequest) {
  const pin = request.headers.get("x-barber-pin");
  if (pin !== BARBER_PIN) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const appointments = await getAppointments();
  return NextResponse.json(appointments);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { customerName, customerPhone, customerEmail, serviceId, date, time, notes } =
      body;

    if (!customerName?.trim() || !customerPhone?.trim() || !serviceId || !date || !time) {
      return NextResponse.json(
        { error: "Please fill in all required fields." },
        { status: 400 }
      );
    }

    const appointment = await createAppointment({
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerEmail: customerEmail?.trim() || undefined,
      serviceId: serviceId as ServiceId,
      date,
      time,
      notes: notes?.trim() || undefined,
    });

    return NextResponse.json(appointment, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Booking failed.";
    return NextResponse.json({ error: message }, { status: 409 });
  }
}

export async function PATCH(request: NextRequest) {
  const pin = request.headers.get("x-barber-pin");
  if (pin !== BARBER_PIN) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id, status } = await request.json();
  if (!id || !status) {
    return NextResponse.json({ error: "Missing id or status" }, { status: 400 });
  }

  const updated = await updateAppointmentStatus(id, status);
  if (!updated) {
    return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
  }
  return NextResponse.json(updated);
}
