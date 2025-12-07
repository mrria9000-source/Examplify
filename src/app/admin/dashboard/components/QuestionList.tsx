"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { db } from "@/lib/firebase";
import type { Question } from "@/lib/types";
import { collection, onSnapshot, query } from "firebase/firestore";
import { Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { deleteQuestionAction } from "../actions";

export default function QuestionList({ initialQuestions }: { initialQuestions: Question[] }) {
  const [questions, setQuestions] = useState<Question[]>(initialQuestions);
  const { toast } = useToast();

  useEffect(() => {
    const q = query(collection(db, "questions"));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const questionsData: Question[] = [];
      querySnapshot.forEach((doc) => {
        questionsData.push({ id: doc.id, ...doc.data() } as Question);
      });
      setQuestions(questionsData);
    });

    return () => unsubscribe();
  }, []);

  const handleDelete = async (id: string) => {
    if (!id) return;
    if (confirm("Are you sure you want to delete this question?")) {
        const result = await deleteQuestionAction(id);
        if (result.success) {
            toast({ title: "Success", description: "Question deleted." });
        } else {
            toast({ variant: "destructive", title: "Error", description: result.error });
        }
    }
  };


  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Question Bank</CardTitle>
        <CardDescription>A live view of all questions in the database.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4 max-h-[80vh] overflow-y-auto pr-2">
          {questions.length > 0 ? (
            questions.map((q, index) => (
              <div key={q.id} className="p-4 border rounded-lg flex justify-between items-start">
                <div>
                  <p className="font-semibold">
                    {index + 1}. {q.questionText}
                  </p>
                  <div className="flex flex-wrap gap-2 mt-2 text-sm">
                    {q.options.map((opt, i) => (
                      <Badge
                        key={i}
                        variant={opt === q.correctAnswer ? "default" : "secondary"}
                        className={opt === q.correctAnswer ? "bg-green-600 text-white" : ""}
                      >
                        {opt}
                      </Badge>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">Score: {q.score}</p>
                </div>
                <Button variant="ghost" size="icon" onClick={() => handleDelete(q.id!)} className="text-destructive shrink-0">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))
          ) : (
            <p className="text-center text-muted-foreground py-8">No questions added yet.</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
