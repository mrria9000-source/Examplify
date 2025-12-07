"use server";

import { db } from "@/lib/firebase";
import type { Question, Result } from "@/lib/types";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";

export async function submitResultAction(
    answers: { [key: string]: string },
    questions: Question[],
    studentId: string
): Promise<string> {

    let score = 0;
    let totalPossibleScore = 0;

    questions.forEach(q => {
        totalPossibleScore += q.score;
        if (q.id && answers[q.id] === q.correctAnswer) {
            score += q.score;
        }
    });

    const resultData: Omit<Result, "id"> = {
        studentId,
        score,
        totalPossibleScore,
        timestamp: serverTimestamp() as any, // Firestore will replace this
    };

    try {
        const resultsCol = collection(db, "results");
        const docRef = await addDoc(resultsCol, resultData);
        return docRef.id;
    } catch (error) {
        console.error("Error submitting result: ", error);
        throw new Error("Failed to save your exam results.");
    }
}
