import { BookMarked } from 'lucide-react';
import Link from 'next/link';

export default function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2">
      <BookMarked className="h-6 w-6 text-accent" />
      <span className="text-xl font-semibold font-headline tracking-tighter">
        Examplify
      </span>
    </Link>
  );
}
