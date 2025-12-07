"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { collection, doc, getDoc, getDocs, limit, query } from "firebase/firestore";
import { Loader2, TimerIcon } from "lucide-react";
import { useForm } from "react-hook-form";

import { db } from "@/lib/firebase";
import type { Question, QuizSettings } from "@/lib/types";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { submitResultAction } from "./actions";


const Timer = ({ endTime, onTimeUp }: { endTime: number; onTimeUp: () => void }) => {
  const [timeLeft, setTimeLeft] = useState(endTime - Date.now());

  useEffect(() => {
    const interval = setInterval(() => {
      const remaining = endTime - Date.now();
      if (remaining <= 0) {
        clearInterval(interval);
        onTimeUp();
      }
      setTimeLeft(remaining);
    }, 1000);

    return () => clearInterval(interval);
  }, [endTime, onTimeUp]);

  const minutes = Math.floor((timeLeft / 1000 / 60) % 60);
  const seconds = Math.floor((timeLeft / 1000) % 60);

  return (
    <div className="flex items-center gap-2 font-mono text-lg font-semibold">
      <TimerIcon className="h-5 w-5" />
      <span>{String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}</span>
    </div>
  );
};


export default function ExamPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [settings, setSettings] = useState<QuizSettings | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [examEndTime, setExamEndTime] = useState<number | null>(null);

  const form = useForm<{ answer: string }>();

  const handleSubmitExam = useCallback(async () => {
    if (isSubmitting || !user || questions.length === 0) return;
    setIsSubmitting(true);

    let finalAnswers = { ...answers };
    const currentAnswer = form.getValues("answer");
    if(currentAnswer && questions[currentQuestionIndex]?.id){
      finalAnswers[questions[currentQuestionIndex].id!] = currentAnswer;
    }

    try {
      const resultId = await submitResultAction(finalAnswers, questions, user.uid);
      localStorage.removeItem("examEndTime");
      toast({ title: "Exam Finished!", description: "Your results have been submitted." });
      router.replace(`/results/${resultId}`);
    } catch (error: any) {
      toast({ variant: "destructive", title: "Submission Error", description: error.message });
      setIsSubmitting(false);
    }
  }, [isSubmitting, user, questions, answers, form, currentQuestionIndex, router, toast]);

  useEffect(() => {
    async function initializeExam() {
      try {
        const settingsDocRef = doc(db, 'quizzes', 'mainSettings');
        const settingsSnap = await getDoc(settingsDocRef);
        if (!settingsSnap.exists()) throw new Error("Exam settings not found.");
        
        const fetchedSettings = settingsSnap.data() as QuizSettings;
        setSettings(fetchedSettings);
        
        const q = query(collection(db, "questions"), limit(fetchedSettings.totalQuestions));
        const questionsSnap = await getDocs(q);
        const fetchedQuestions = questionsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Question[];
        setQuestions(fetchedQuestions);
        
        let endTime = localStorage.getItem("examEndTime");
        if (!endTime) {
          endTime = String(Date.now() + fetchedSettings.duration * 60 * 1000);
          localStorage.setItem("examEndTime", endTime);
        }
        setExamEndTime(Number(endTime));

      } catch (error: any) {
        toast({ variant: "destructive", title: "Failed to load exam", description: error.message });
        router.replace("/");
      } finally {
        setLoading(false);
      }
    }
    initializeExam();
  }, [router, toast]);


  const handleNext = (data: { answer: string }) => {
    setAnswers(prev => ({ ...prev, [questions[currentQuestionIndex].id!]: data.answer }));
    form.reset();
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      handleSubmitExam();
    }
  };

  const progressValue = useMemo(() => ((currentQuestionIndex + 1) / questions.length) * 100, [currentQuestionIndex, questions.length]);
  const currentQuestion = useMemo(() => questions[currentQuestionIndex], [questions, currentQuestionIndex]);

  if (loading || !examEndTime) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="ml-4 text-lg">Preparing your exam...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <div className="flex justify-between items-center mb-4">
             <CardTitle className="text-2xl font-headline">Exam in Progress</CardTitle>
             <Timer endTime={examEndTime} onTimeUp={handleSubmitExam} />
          </div>
          <Progress value={progressValue} className="w-full" />
          <CardDescription className="text-center pt-2">
            Question {currentQuestionIndex + 1} of {questions.length}
          </CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleNext)}>
            <CardContent className="space-y-6">
              <p className="text-lg font-semibold text-center">{currentQuestion.questionText}</p>
              <FormField
                control={form.control}
                name="answer"
                rules={{ required: "Please select an answer." }}
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormControl>
                      <RadioGroup onValueChange={field.onChange} value={field.value} className="flex flex-col space-y-2">
                        {currentQuestion.options.map((option, index) => (
                          <FormItem key={index} className="flex items-center space-x-3 space-y-0 rounded-md border p-4 hover:bg-accent/10 transition-colors">
                            <FormControl>
                              <RadioGroupItem value={option} />
                            </FormControl>
                            <FormLabel className="font-normal flex-1 cursor-pointer">{option}</FormLabel>
                          </FormItem>
                        ))}
                      </RadioGroup>
                    </FormControl>
                    {form.formState.errors.answer && <p className="text-sm font-medium text-destructive">{form.formState.errors.answer.message}</p>}
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : (currentQuestionIndex < questions.length - 1 ? "Next Question" : "Finish Exam")}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>
    </div>
  );
}
