import { db } from '@/lib/firebase';
import type { Question, QuizSettings } from '@/lib/types';
import { collection, doc, getDoc, getDocs, orderBy, query } from 'firebase/firestore';
import ExamManager from './components/ExamManager';
import QuestionList from './components/QuestionList';

async function getQuizData() {
  const settingsDocRef = doc(db, 'quizzes', 'mainSettings');
  const questionsQuery = query(collection(db, 'questions'));

  const settingsSnap = await getDoc(settingsDocRef);
  const questionsSnap = await getDocs(questionsQuery);

  const settings: QuizSettings = settingsSnap.exists()
    ? (settingsSnap.data() as QuizSettings)
    : { duration: 60, totalQuestions: 10 };

  const questions: Question[] = questionsSnap.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  })) as Question[];

  return { settings, questions };
}

export default async function AdminDashboardPage() {
  const { settings, questions } = await getQuizData();

  return (
    <div className="container mx-auto p-4 md:p-8">
      <h1 className="text-3xl font-bold tracking-tight mb-8 font-headline">Admin Dashboard</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <ExamManager initialSettings={settings} />
        </div>
        <div className="lg:col-span-2">
          <QuestionList initialQuestions={questions} />
        </div>
      </div>
    </div>
  );
}
