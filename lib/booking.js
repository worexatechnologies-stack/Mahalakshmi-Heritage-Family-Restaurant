/**
 * Table Reservation Lead Submission Client Helper
 * Submits booking details directly to /api/booking (no online payment)
 */

import { trackMetaEvent } from "@/lib/metaPixel";

export async function submitTableBooking({ formData, onSuccess, onError }) {
  try {
    const res = await fetch("/api/booking", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });

    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.success) {
      throw new Error(
        data?.error || "Unable to submit your reservation request. Please try again."
      );
    }

    const bookingResult = {
      bookingRef: data.bookingRef,
      eventDate: data.eventDate || "",
      emailSent: !!data.emailSent,
    };

    if (onSuccess) {
      onSuccess(bookingResult);
    }

    trackMetaEvent("Lead", {
      content_name: "Table Reservation Lead",
      content_ids: [bookingResult.bookingRef],
    });

    return bookingResult;
  } catch (err) {
    if (onError) {
      onError(err);
    }
    throw err;
  }
}
