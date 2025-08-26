import mongoose, { Schema } from "mongoose";
const progressSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", index: true, required: true },
  courseId: { type: Schema.Types.ObjectId, ref: "Course", index: true, required: true },
  completedLessonIds: [{ type: Schema.Types.ObjectId, ref: "Lesson" }],
  updatedAt: { type: Date, default: Date.now },
});
progressSchema.index({ userId: 1, courseId: 1 }, { unique: true });
export const Progress = mongoose.models.Progress ?? mongoose.model("Progress", progressSchema);
