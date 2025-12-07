# **App Name**: Examplify

## Core Features:

- Admin Authentication: Secure admin portal using Firebase Authentication to manage exams and questions.
- Question Management: Admin adds questions with text, options, correct answer, and score to Firestore.
- Exam Settings: Admin sets total exam duration and number of questions.
- Real-time Preview: Display a list of added questions with scores in the admin portal.
- Student Authentication: Simple login using Firebase Anonymous Auth or Email/Password.
- Exam Timer: Countdown timer with auto-submit on timeout. Persists on refresh using localStorage or Firestore.
- Result Display: Show total score and pass/fail status after exam completion.

## Style Guidelines:

- Primary color: Deep indigo (#4F5D75) to evoke a sense of trust and focus.
- Background color: Light gray (#F4F4F4) to maintain a clean and distraction-free environment.
- Accent color: Soft coral (#EF8354) for CTAs and important notifications.
- Body text: 'Inter', a sans-serif font, known for its readability and neutral appearance.
- Headline font: 'Space Grotesk', a sans-serif font that gives a slightly techy, scientific feel that matches Inter well.
- Use a set of minimalistic icons from Phosphor Icons for a consistent design.
- Use Tailwind CSS grid and flexbox to create a responsive and user-friendly layout.
- Subtle transitions and animations using Tailwind CSS's transition utilities to enhance user experience.