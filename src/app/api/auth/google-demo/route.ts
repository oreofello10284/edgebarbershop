import { NextResponse } from "next/server";
import { BARBER_PIN } from "@/lib/constants";

export async function POST() {
  return NextResponse.json({
    name: "Google Barber",
    pin: BARBER_PIN,
  });
}
