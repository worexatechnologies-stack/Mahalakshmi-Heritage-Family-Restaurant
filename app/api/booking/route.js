import { NextResponse } from "next/server";
import {
  cleanEnv,
  escapeHtml,
  sanitizeHeaderText,
  sendSmtpEmailNode,
} from "@/lib/smtp";
import { getUpcomingSundayEvent } from "@/lib/sundayEvent";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
};

export async function POST(request) {
  try {
    const contentType = request.headers.get("content-type") || "";
    if (!contentType.toLowerCase().includes("application/json")) {
      return NextResponse.json(
        { success: false, error: "Unsupported Media Type. Expected application/json." },
        { status: 415, headers: NO_STORE_HEADERS }
      );
    }

    let data;
    try {
      data = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid JSON request body." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    // Input validation
    const rawName = typeof data?.name === "string" ? data.name.trim() : "";
    const rawPhone = typeof data?.phone === "string" ? data.phone.trim() : "";
    const rawEmail = typeof data?.email === "string" ? data.email.trim() : "";

    if (rawName.length < 2 || rawName.length > 100) {
      return NextResponse.json(
        { success: false, error: "Full Name is required (2-100 characters)." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const phoneDigits = rawPhone.replace(/\D/g, "");
    if (phoneDigits.length < 8 || phoneDigits.length > 15) {
      return NextResponse.json(
        { success: false, error: "Valid contact phone number (8-15 digits) is required." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (rawEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
      return NextResponse.json(
        { success: false, error: "Invalid Email Address format." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const safeRef = sanitizeHeaderText(
      `MSH-${Math.floor(100000 + Math.random() * 900000)}`,
      40
    );
    const subjectName = sanitizeHeaderText(rawName, 80);

    const sundayEvent = getUpcomingSundayEvent();

    // Sanitize and HTML-escape guest fields to prevent email HTML injection
    const safeName = escapeHtml(sanitizeHeaderText(rawName, 100));
    const safePhone = escapeHtml(sanitizeHeaderText(rawPhone, 30));
    const safeEmail = escapeHtml(sanitizeHeaderText(rawEmail || "Not provided", 100));
    const safeDate = escapeHtml(`${sundayEvent.displayDate} (${sundayEvent.isoDate})`);
    const safeTime = escapeHtml(sanitizeHeaderText(data?.time || "7:30 PM", 20));
    const safeSeats = escapeHtml(sanitizeHeaderText(data?.seats || "Family Table", 50));
    const safeSeating = escapeHtml(sanitizeHeaderText(data?.seating || "Executive Family AC Hall", 50));
    const safeNotes = escapeHtml(String(data?.notes || "None").trim().slice(0, 500) || "None");
    const safeRefHtml = escapeHtml(safeRef);
    const phoneHref = encodeURIComponent(rawPhone.slice(0, 30));
    const emailHref = encodeURIComponent(rawEmail.slice(0, 100));

    // Dispatch lead email via Node.js TLS SMTP
    const smtpHost = cleanEnv(process.env.SMTP_HOST) || "smtp.gmail.com";
    const smtpPort = parseInt(cleanEnv(process.env.SMTP_PORT) || "465", 10) || 465;
    const smtpUser = cleanEnv(process.env.SMTP_USER);
    const smtpPass = cleanEnv(process.env.SMTP_PASS).replace(/\s+/g, "");
    const recipientEmail = cleanEnv(process.env.RECIPIENT_EMAIL) || smtpUser;

    if (!smtpUser || !smtpPass || !recipientEmail) {
      console.error("[SMTP Configuration Error]: SMTP_USER, SMTP_PASS, or RECIPIENT_EMAIL is missing.");
      return NextResponse.json(
        { success: false, error: "Booking notification email is not configured on the server." },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }

    const emailSubject = `Sunday Event Booking Lead (${sundayEvent.shortDateTitle}): ${subjectName} (#${safeRef})`;
    const emailBody = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0c0c0d; color: #f4ede4; padding: 25px; border-radius: 12px; border: 1px solid #cba158;">
        <h2 style="color: #cba158; border-bottom: 1px solid #cba158; padding-bottom: 10px; margin-top: 0;">
          Mahalakshmi Spice Heritage &mdash; Sunday Event Booking Lead
        </h2>
        <p style="font-size: 15px; color: #4ade80;">
          <strong>&#10003; Sunday Heritage Gala Reservation Request (No Advance Payment)</strong>
        </p>
        <table style="width: 100%; border-collapse: collapse; margin-top: 15px; color: #f4ede4;">
          <tr style="border-bottom: 1px solid #2b2b2e;"><td style="padding: 8px 0; color: #a1a1aa;">Booking Ref:</td><td style="padding: 8px 0; font-weight: bold; color: #cba158;">#${safeRefHtml}</td></tr>
          <tr style="border-bottom: 1px solid #2b2b2e;"><td style="padding: 8px 0; color: #a1a1aa;">Payment Status:</td><td style="padding: 8px 0; color: #f4ede4;">No Online Payment (Pay at Restaurant)</td></tr>
          <tr style="border-bottom: 1px solid #2b2b2e;"><td style="padding: 8px 0; color: #a1a1aa;">Guest Name:</td><td style="padding: 8px 0; font-weight: bold;">${safeName}</td></tr>
          <tr style="border-bottom: 1px solid #2b2b2e;"><td style="padding: 8px 0; color: #a1a1aa;">Phone:</td><td style="padding: 8px 0;"><a href="tel:${phoneHref}" style="color: #cba158; text-decoration: none;">${safePhone}</a></td></tr>
          <tr style="border-bottom: 1px solid #2b2b2e;"><td style="padding: 8px 0; color: #a1a1aa;">Email:</td><td style="padding: 8px 0;">${
            rawEmail
              ? `<a href="mailto:${emailHref}" style="color: #cba158; text-decoration: none;">${safeEmail}</a>`
              : safeEmail
          }</td></tr>
          <tr style="border-bottom: 1px solid #2b2b2e;"><td style="padding: 8px 0; color: #a1a1aa;">Date:</td><td style="padding: 8px 0;">${safeDate}</td></tr>
          <tr style="border-bottom: 1px solid #2b2b2e;"><td style="padding: 8px 0; color: #a1a1aa;">Time Slot:</td><td style="padding: 8px 0;">${safeTime}</td></tr>
          <tr style="border-bottom: 1px solid #2b2b2e;"><td style="padding: 8px 0; color: #a1a1aa;">Seats / Party:</td><td style="padding: 8px 0;">${safeSeats}</td></tr>
          <tr style="border-bottom: 1px solid #2b2b2e;"><td style="padding: 8px 0; color: #a1a1aa;">Seating Area:</td><td style="padding: 8px 0;">${safeSeating}</td></tr>
          <tr><td style="padding: 8px 0; color: #a1a1aa;">Special Notes:</td><td style="padding: 8px 0;">${safeNotes}</td></tr>
        </table>
        <p style="margin-top: 20px; font-size: 13px; color: #a1a1aa;">
          Lead submitted via website reservation form. Tables are prepared 15 minutes prior to guest arrival.
        </p>
      </div>
    `;

    try {
      await sendSmtpEmailNode({
        host: smtpHost,
        port: smtpPort,
        user: smtpUser,
        pass: smtpPass,
        to: recipientEmail,
        subject: emailSubject,
        htmlBody: emailBody,
      });
    } catch (mailErr) {
      console.error("[Node SMTP Error]:", mailErr?.message || mailErr);
      return NextResponse.json(
        {
          success: false,
          error: "Unable to send your booking request right now. Please try again or call us directly.",
        },
        { status: 500, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      {
        success: true,
        bookingRef: safeRef,
        eventDate: sundayEvent.displayDate,
        emailSent: true,
        message: "Sunday event reservation request submitted! Our team has received your booking lead.",
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    console.error("[Booking Lead Error]:", err);
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to submit booking request." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function GET() {
  return NextResponse.json(
    { success: false, error: "Method Not Allowed. Please use POST to submit a booking." },
    { status: 405, headers: { Allow: "POST", ...NO_STORE_HEADERS } }
  );
}
