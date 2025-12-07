"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { addQuestionAction, updateQuizSettingsAction } from "../actions";
import { useToast } from "@/hooks/use-toast";
import type { QuizSettings } from "@/lib/types";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Separator } from "@/components/ui/separator";

const settingsSchema = z.object({
  duration: z.coerce.number().min(1, "Duration must be at least 1 minute."),
  totalQuestions: z.coerce.number().min(1, "Must be at least 1 question."),
});

const questionSchema = z.object({
  questionText: z.string().min(1, "Question text is required."),
  options: z.array(z.string().min(1, "Option text is required.")).length(4),
  correctAnswer: z.string().min(1, "Please select a correct answer."),
  score: z.coerce.number().min(1, "Score must be at least 1."),
});

export default function ExamManager({ initialSettings }: { initialSettings: QuizSettings }) {
  const { toast } = useToast();
  const [isSettingsLoading, setIsSettingsLoading] = useState(false);
  const [isQuestionLoading, setIsQuestionLoading] = useState(false);

  const settingsForm = useForm<z.infer<typeof settingsSchema>>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      duration: initialSettings.duration,
      totalQuestions: initialSettings.totalQuestions,
    },
  });

  const questionForm = useForm<z.infer<typeof questionSchema>>({
    resolver: zodResolver(questionSchema),
    defaultValues: {
      questionText: "",
      options: ["", "", "", ""],
      correctAnswer: "",
      score: 1,
    },
  });

  const handleSettingsSubmit = async (values: z.infer<typeof settingsSchema>) => {
    setIsSettingsLoading(true);
    const formData = new FormData();
    Object.entries(values).forEach(([key, value]) => {
      formData.append(key, String(value));
    });

    const result = await updateQuizSettingsAction(formData);
    if (result.success) {
      toast({ title: "Success", description: "Exam settings updated." });
    } else {
      toast({ variant: "destructive", title: "Error", description: "Failed to update settings." });
    }
    setIsSettingsLoading(false);
  };

  const handleQuestionSubmit = async (values: z.infer<typeof questionSchema>) => {
    setIsQuestionLoading(true);
    const formData = new FormData();
    formData.append("questionText", values.questionText);
    values.options.forEach((opt, i) => formData.append(`option${i}`, opt));
    formData.append("correctAnswer", values.correctAnswer);
    formData.append("score", String(values.score));

    const result = await addQuestionAction(formData);
    if (result.success) {
      toast({ title: "Success", description: "New question added." });
      questionForm.reset();
    } else {
      toast({ variant: "destructive", title: "Error", description: "Failed to add question." });
    }
    setIsQuestionLoading(false);
  };

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Exam Settings</CardTitle>
          <CardDescription>Configure the main parameters for the exam.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...settingsForm}>
            <form onSubmit={settingsForm.handleSubmit(handleSettingsSubmit)} className="space-y-4">
              <FormField
                control={settingsForm.control}
                name="duration"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Exam Duration (minutes)</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={settingsForm.control}
                name="totalQuestions"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Total Questions to Show</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isSettingsLoading}>
                {isSettingsLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Save Settings"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Add New Question</CardTitle>
          <CardDescription>Create a new question with options and score.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...questionForm}>
            <form onSubmit={questionForm.handleSubmit(handleQuestionSubmit)} className="space-y-4">
              <FormField
                control={questionForm.control}
                name="questionText"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Question</FormLabel>
                    <FormControl>
                      <Textarea {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={questionForm.control}
                name="correctAnswer"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel>Options & Correct Answer</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="flex flex-col space-y-2"
                      >
                        {questionForm.watch("options").map((_, index) => (
                          <FormField
                            key={index}
                            control={questionForm.control}
                            name={`options.${index}`}
                            render={({ field: optionField }) => (
                              <FormItem className="flex items-center space-x-3 space-y-0">
                                <FormControl>
                                  <RadioGroupItem value={optionField.value} disabled={!optionField.value} />
                                </FormControl>
                                <Input {...optionField} placeholder={`Option ${index + 1}`} />
                              </FormItem>
                            )}
                          />
                        ))}
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Separator />
              <FormField
                control={questionForm.control}
                name="score"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Score</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isQuestionLoading} className="w-full">
                {isQuestionLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Add Question"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
