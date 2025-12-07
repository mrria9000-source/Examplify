"use server";

import { db } from "@/lib/firebase";
import type { Question, QuizSettings } from "@/lib/types";
import { collection, addDoc, doc, setDoc, getDocs } from "firebase/firestore";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const questionSchema = z.object({
  questionText: z.string().min(1, "Question text cannot be empty."),
  options: z.array(z.string().min(1, "Option cannot be empty.")).length(4, "There must be 4 options."),
  correctAnswer: z.string().min(1, "A correct answer must be selected."),
  score: z.coerce.number().min(1, "Score must be at least 1."),
});

const settingsSchema = z.object({
  duration: z.coerce.number().min(1, "Duration must be at least 1 minute."),
  totalQuestions: z.coerce.number().min(1, "Total questions must be at least 1."),
});

export async function addQuestionAction(formData: FormData) {
  const rawData = {
    questionText: formData.get("questionText"),
    options: [
      formData.get("option0"),
      formData.get("option1"),
      formData.get("option2"),
      formData.get("option3"),
    ],
    correctAnswer: formData.get("correctAnswer"),
    score: formData.get("score"),
  };

  const validation = questionSchema.safeParse(rawData);

  if (!validation.success) {
    return { error: validation.error.flatten().fieldErrors };
  }

  try {
    const questionsCol = collection(db, "questions");
    await addDoc(questionsCol, validation.data as Question);
    revalidatePath("/admin/dashboard");
    return { success: true };
  } catch (error: any) {
    return { error: { _server: [error.message] } };
  }
}

export async function updateQuizSettingsAction(formData: FormData) {
  const rawData = {
    duration: formData.get("duration"),
    totalQuestions: formData.get("totalQuestions"),
  };

  const validation = settingsSchema.safeParse(rawData);

  if (!validation.success) {
    return { error: validation.error.flatten().fieldErrors };
  }

  try {
    const settingsDocRef = doc(db, "quizzes", "mainSettings");
    await setDoc(settingsDocRef, validation.data as QuizSettings);
    revalidatePath("/admin/dashboard");
    return { success: true };
  } catch (error: any) {
    return { error: { _server: [error.message] } };
  }
}

export async function deleteQuestionAction(questionId: string) {
    if (!questionId) {
        return { error: "Question ID is required." };
    }
    try {
        const { doc, deleteDoc } = await import("firebase/firestore");
        await deleteDoc(doc(db, "questions", questionId));
        revalidatePath("/admin/dashboard");
        return { success: true };
    } catch (error: any) {
        return { error: error.message };
    }
}
