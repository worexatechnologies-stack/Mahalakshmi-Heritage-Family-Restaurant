import { NextResponse } from "next/server";
// import crypto from "crypto";
// import Razorpay from "razorpay";
// import { cleanEnv, escapeHtml, sanitizeHeaderText, sendSmtpEmailNode } from "@/lib/smtp";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
};

/**
 * Razorpay verification is disabled — bookings are submitted as email leads via /api/booking.
 */
export async function POST() {
  return NextResponse.json(
    {
      success: false,
      error: "Online payment via Razorpay is disabled. Please submit a booking request without payment.",
    },
    { status: 410, headers: NO_STORE_HEADERS }
  );
}

export async function GET() {
  return NextResponse.json(
    { success: false, error: "Razorpay verification endpoint is disabled." },
    { status: 410, headers: NO_STORE_HEADERS }
  );
}
