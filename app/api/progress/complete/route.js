import { NextResponse } from "next/server";
import { dbConnect } from "@/service/mongo";
import { Progress } from "@/models/Progress";
import { getLoggedInUser } from "@/lib/loggedin-user";

export async function POST(req) {
  try {
    await dbConnect();
  } catch (e) {
    console.error("dbConnect failed", e);
  }
  const body = await req.json().catch(() => ({}));
  const { courseId, lessonId } = body || {};
  // user
  let userId = null;
  try {
    const user = await getLoggedInUser();
    userId = user?.id || user?._id || null;
  } catch {}
  if (!userId || !courseId || !lessonId) {
    return NextResponse.json({ ok: false, error: "missing_fields", userId, courseId, lessonId }, { status: 400 });
  }
  // upsert
  const doc = await Progress.findOneAndUpdate(
    { userId, courseId },
    { $addToSet: { completedLessonIds: lessonId }, $set: { updatedAt: new Date() } },
    { new: true, upsert: true }
  );
  return NextResponse.json({ ok: true, progress: { count: doc.completedLessonIds.length } });
}
