import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { db } from "@/lib/firebase";
import type { Result } from "@/lib/types";
import { doc, getDoc } from "firebase/firestore";
import { CheckCircle2, Home, XCircle } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

async function getResult(id: string) {
    const resultDocRef = doc(db, 'results', id);
    const resultSnap = await getDoc(resultDocRef);

    if (!resultSnap.exists()) {
        return notFound();
    }
    return resultSnap.data() as Result;
}

const PASS_PERCENTAGE = 50;

export default async function ResultPage({ params }: { params: { id: string } }) {
    const result = await getResult(params.id);
    const scorePercentage = Math.round((result.score / result.totalPossibleScore) * 100);
    const isPass = scorePercentage >= PASS_PERCENTAGE;

    return (
        <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center p-4">
            <Card className="w-full max-w-lg text-center">
                <CardHeader>
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full mb-4"
                        style={{ backgroundColor: isPass ? 'hsl(var(--accent))' : 'hsl(var(--destructive))' }}
                    >
                        {isPass ? (
                            <CheckCircle2 className="h-10 w-10 text-accent-foreground" />
                        ) : (
                            <XCircle className="h-10 w-10 text-destructive-foreground" />
                        )}
                    </div>
                    <CardTitle className="text-3xl font-headline">
                        {isPass ? "Congratulations! You Passed!" : "Better Luck Next Time"}
                    </CardTitle>
                    <CardDescription>Here is a summary of your exam performance.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="rounded-lg border bg-card p-6">
                        <p className="text-sm font-medium text-muted-foreground">YOUR SCORE</p>
                        <p className="text-5xl font-bold tracking-tighter">
                            {result.score} / {result.totalPossibleScore}
                        </p>
                        <p className="text-2xl font-semibold text-accent">{scorePercentage}%</p>
                    </div>
                    <p className="text-muted-foreground text-sm">
                        A score of {PASS_PERCENTAGE}% or higher is required to pass.
                    </p>
                    <Button asChild className="w-full">
                        <Link href="/">
                            <Home className="mr-2 h-4 w-4" />
                            Back to Home
                        </Link>
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}
