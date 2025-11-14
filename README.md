
# Cyber Modules — Next.js (Firewall Learning)

A Next.js learning platform that teaches cybersecurity fundamentals (phishing, malware, social engineering, and more). Learners sign up, take modules made of lessons and quizzes, and admins can view detailed progress and reports.

## Key features

- Next.js frontend with server-side rendering and API routes  
- Firebase Authentication (email/password, social providers optional)  
- Firestore for modules, lessons, questions, and user progress  
- Admin dashboard to view and manage user progress and modules  
- Two import modes for modules: flat documents or normalized subcollections  
- Role-based access: admin and regular learner accounts  
- Easy deploy to Vercel

## Live preview

Add `docs/screenshot-home.png` and `docs/screenshot-dashboard.png` to show visuals.

![Home Preview](docs/screenshot-home.png)  
![Admin Dashboard](docs/screenshot-dashboard.png)

## Tech stack

- Next.js (App Router or Pages Router)  
- React  
- Firebase (Auth, Firestore)  
- JavaScript (ESNext)  
- Tailwind CSS (optional)

## Repo structure (recommended)



## Firestore data model

Top-level collections and documents:

- `modules/{moduleId}`  
  - fields: `title`, `description`, `icon`, `order`, `meta`  
  - subcollection `lessons/{lessonId}`: lesson docs `{ title, content, duration, order }`  
  - subcollection `questions/{questionId}`: quiz questions `{ text, options, answer, kind: 'pre'|'post' }`

- `users/{uid}`  
  - fields: `displayName`, `email`, `createdAt`  
  - subcollection `progress/{moduleId}`: progress doc `{ completedLessons: [...], score, lastSeenAt }`

- `admins/{uid}` (optional)
  - a simple admin marker doc `{ role: 'admin' }` or use custom claims with Admin SDK

## Authentication and role management

- Use Firebase Auth for signup/signin.  
- For admin only pages, check `admins/{uid}` document or custom claim `admin:true`.  
- To assign admin, use Firebase Admin SDK (server) to set custom claim or write into `admins` collection.

## Firestore rules (starter)

```js
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // public read of modules
    match /modules/{moduleId} {
      allow read: if true;
      allow write: if request.auth != null && exists(/databases/$(database)/documents/admins/$(request.auth.uid));
      match /lessons/{lessonId} {
        allow read: if true;
        allow write: if request.auth != null && exists(/databases/$(database)/documents/admins/$(request.auth.uid));
      }
      match /questions/{qId} {
        allow read: if request.auth != null; // require auth to view questions
        allow write: if request.auth != null && exists(/databases/$(database)/documents/admins/$(request.auth.uid));
      }
    }

    // user profile and progress
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
      match /progress/{progressId} {
        allow read: if request.auth != null && request.auth.uid == userId;
        allow write: if request.auth != null && request.auth.uid == userId;
      }
    }

    // admins collection
    match /admins/{adminId} {
      allow read: if request.auth != null && exists(/databases/$(database)/documents/admins/$(request.auth.uid));
      allow write: if false; // set admins only with server-side Admin SDK
    }
  }
}
