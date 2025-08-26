"use server"

import { dbConnect } from "@/service/mongo";
import { Course } from "@/model/course-model";
import { Testimonial } from "@/model/testimonial-model";

/**
 * Server Action: create a review safely and return a serializable payload.
 * - Ensures db connection
 * - Avoids returning Mongoose documents (not serializable in server actions)
 * - Never throws after a successful insert
 */
export async function createReview(data, loginid, courseId) {
  const { review, rating } = data ?? {};
  if (!courseId || !loginid) {
    throw new Error("Missing courseId or user id");
  }
  if (typeof rating === "undefined") {
    throw new Error("Missing rating");
  }

  await dbConnect();

  try {
    const newTestimonial = await Testimonial.create({
      content: review,
      user: loginid,
      courseId,
      rating,
    });

    // Try to link review to course (non-blocking for the response)
    try {
      await Course.findByIdAndUpdate(
        courseId,
        { $push: { testimonials: newTestimonial._id } },
        { new: true }
      );
    } catch (linkErr) {
      console.error("Link review->course failed:", linkErr);
      // Do not throw — the review was created successfully.
    }

    // Return a serializable DTO
    const dto = {
      id: String(newTestimonial._id),
      user: String(loginid),
      courseId: String(courseId),
      rating: Number(rating),
      content: String(review ?? ""),
      createdAt: newTestimonial?.createdAt ?? null,
    };
    return { ok: true, review: dto };
  } catch (error) {
    // Surface a clean error message
    const msg = error instanceof Error ? error.message : String(error);
    throw new Error(msg);
  }
}
