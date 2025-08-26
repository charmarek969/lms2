import { NextResponse } from "next/server";
import { dbConnect } from "@/service/mongo";
import { Progress } from "@/models/Progress";
import { getCourseDetails } from "@/queries/courses";
import { getLoggedInUser } from "@/lib/loggedin-user";

export async function GET(req) {
  const url = new URL(req.url);
  const courseId = url.searchParams.get("courseId");
  if (!courseId) return NextResponse.json({ ok:false, error:"missing_courseId" }, { status:400 });
  try { await dbConnect(); } catch {}
  let userId = null;
  try {
    const user = await getLoggedInUser();
    userId = user?.id || user?._id || null;
  } catch {}
  if (!userId) return NextResponse.json({ ok:false, error:"not_logged_in" }, { status:401 });

  const course = await getCourseDetails(courseId).catch(()=>null);
  const totalLessons = (course?.modules ?? []).reduce((s,m)=> s + (m?.lessonIds?.length || 0), 0);
  const progress = await Progress.findOne({ userId, courseId }).lean().catch(()=>null);
  const completed = (progress?.completedLessonIds || []).length;
  const percent = totalLessons > 0 ? Math.round((completed / totalLessons) * 100) : 0;
  return NextResponse.json({ ok:true, completed, totalLessons, percent });
}
