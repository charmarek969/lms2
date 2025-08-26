"use client";
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { VideoPlayer } from "@/components/video-player";

export default function LessonVideo({ url, courseId, lesson, module, nextLesson }) {
  const router = useRouter();
  const endedFired = useRef(false);

  const handleEnded = async () => {
    if (endedFired.current) return;
    endedFired.current = true;
    try {
      await fetch("/api/progress/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId, lessonId: lesson?._id || lesson?.id }),
      });
    } catch {}
    router.refresh();
    if (nextLesson?.slug && nextLesson?.moduleSlug) {
      router.push(`/courses/${courseId}/lesson?module=${nextLesson.moduleSlug}&name=${nextLesson.slug}`);
    }
  };

  useEffect(() => {
    const v = document.querySelector("video");
    if (!v) return;
    const onEnded = () => handleEnded();
    const onTime  = () => { if (!endedFired.current && v.duration && v.currentTime >= v.duration - 0.5) handleEnded(); };
    v.addEventListener("ended", onEnded);
    v.addEventListener("timeupdate", onTime);
    return () => { v.removeEventListener("ended", onEnded); v.removeEventListener("timeupdate", onTime); };
  }, [url]);

  useEffect(() => {
    const onMsg = (e) => {
      try {
        const d = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
        if (d?.event === "onStateChange" && d?.info === 0) handleEnded();
      } catch {}
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, []);

  return <VideoPlayer url={url} onEnded={handleEnded} />;
}
