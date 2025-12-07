import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center p-4">
      <div className="flex flex-col items-center space-y-8 text-center">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl font-headline">
            Welcome to Examplify
          </h1>
          <p className="max-w-[700px] text-foreground/80 md:text-xl">
            The modern, streamlined solution for online assessments. Manage exams and test your knowledge with ease.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:w-full max-w-2xl">
          <Card className="hover:shadow-lg transition-shadow duration-300">
            <CardHeader>
              <CardTitle className="font-headline">For Students</CardTitle>
              <CardDescription>Ready to test your knowledge?</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="mb-4">
                Access your assigned exam, manage your time, and get instant results upon completion.
              </p>
              <Button asChild className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
                <Link href="/login">
                  Go to Student Portal <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
          
          <Card className="hover:shadow-lg transition-shadow duration-300">
            <CardHeader>
              <CardTitle className="font-headline">For Admins</CardTitle>
              <CardDescription>Manage your exams and questions.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="mb-4">
                Create and configure exams, add questions, and view student results all in one place.
              </p>
              <Button asChild className="w-full">
                <Link href="/admin/dashboard">
                  Go to Admin Portal <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
