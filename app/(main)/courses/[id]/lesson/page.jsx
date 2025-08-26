import { Separator } from "@/components/ui/separator";
import VideoDescription from "./_components/video-description";
import { getCourseDetails } from "@/queries/courses";
import { replaceMongoIdInArray, replaceMongoIdInObject } from "@/lib/convertData";
import { getLessonBySlug } from "@/queries/lessons";
import { LessonVideo } from "./_components/lesson-video";

const Course = async ({ params, searchParams }) => {
  const p = (await params) || {};
  const { id } = (await params) || {};
  const sp = (await searchParams) || {};
  const name = sp.name;
  const moduleSlug = sp.module;

  const course = await getCourseDetails(id);
  const allModules = replaceMongoIdInArray(course.modules).toSorted((a,b) => a.order - b.order);

  const defaultLesson = replaceMongoIdInObject(
    allModules[0]?.lessonIds?.toSorted((a,b) => a.order - b.order)[0]
  );

  const lessonToPlay = name ? await getLessonBySlug(name) : defaultLesson;
  const defaultModule = moduleSlug ?? allModules[0].slug;

  
// Compute nextLesson (slug & moduleSlug) for auto-next
let nextLesson = null;
try {
  const modulesSorted = allModules;
  const currentModuleSlug = moduleSlug ?? modulesSorted[0]?.slug;
  const currentModule = modulesSorted.find(m => m.slug === currentModuleSlug) || modulesSorted[0];
  const lessonsSorted = (currentModule?.lessonIds ?? []).toSorted((a,b) => a.order - b.order);
  const idx = lessonsSorted.findIndex(l => String(l?.slug || l?.name) === String(lessonToPlay?.slug));
  if (idx >= 0 && idx < lessonsSorted.length - 1) {
    nextLesson = {
      slug: (lessonsSorted[idx+1]?.slug) || (lessonsSorted[idx+1]?.name),
      moduleSlug: currentModule.slug
    };
  } else {
    // move to first lesson of next module if exists
    const mIdx = modulesSorted.findIndex(m => m.slug === currentModule?.slug);
    if (mIdx >= 0 && mIdx < modulesSorted.length - 1) {
      const nm = modulesSorted[mIdx+1];
      const nmLessons = (nm?.lessonIds ?? []).toSorted((a,b) => a.order - b.order);
      if (nmLessons.length > 0) {
        nextLesson = { slug: nmLessons[0]?.slug || nmLessons[0]?.name, moduleSlug: nm.slug };
      }
    }
  }
} catch {}

return (
    <div>
      <div className="flex flex-col max-w-4xl mx-auto pb-20">
        <div className="p-4 w-full">
          <LessonVideo courseId={id} lesson={lessonToPlay} module={defaultModule}  nextLesson={nextLesson} />
        </div>
        {lessonToPlay && (
          <div>
            <div className="p-4 flex flex-col md:flex-row items-center justify-between">
              <h2 className="text-2xl font-semibold mb-2">{lessonToPlay.title}</h2>
            </div>
            <Separator />
            <VideoDescription description={lessonToPlay.description} />
          </div>
        )}
      </div>
    </div>
  );
};

export default Course;
