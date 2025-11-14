// Script to initialize the modules collection with default modules
import { initializeApp } from "firebase/app"
import { getFirestore, collection, addDoc, getDocs } from "firebase/firestore"

const firebaseConfig = {
  apiKey: "AIzaSyBMyKdkitFGajm_eci-GYyrfYdB5MZIKoE",
  authDomain: "cybersecurity-d53a0.firebaseapp.com",
  databaseURL: "https://cybersecurity-d53a0-default-rtdb.firebaseio.com",
  projectId: "cybersecurity-d53a0",
  storageBucket: "cybersecurity-d53a0.firebasestorage.app",
  messagingSenderId: "820051064929",
  appId: "1:820051064929:web:d3813f202525e21eca9220",
  measurementId: "G-JC63H0K8BH",
}

const app = initializeApp(firebaseConfig)
const db = getFirestore(app)

const defaultModules = [
  {
    title: "Phishing Awareness",
    description: "Learn to identify and protect yourself from phishing attacks",
    icon: "Mail",
    order: 0,
    lessons: [
      {
        id: "phishing-lesson-1",
        title: "What is Phishing?",
        type: "video",
        content: "https://www.youtube.com/watch?v=Y3zSkVFd0dU",
        description: "Introduction to phishing attacks and how they work",
        order: 0,
        duration: 5,
      },
      {
        id: "phishing-lesson-2",
        title: "Common Phishing Tactics",
        type: "video",
        content: "https://www.youtube.com/watch?v=XBkzBrXlle0",
        description: "Learn about the most common phishing techniques used by attackers",
        order: 1,
        duration: 7,
      },
      {
        id: "phishing-lesson-3",
        title: "How to Spot Phishing Emails",
        type: "text",
        content:
          "Key indicators of phishing emails:\n\n1. Suspicious sender address\n2. Generic greetings\n3. Urgent or threatening language\n4. Suspicious links or attachments\n5. Poor grammar and spelling\n6. Requests for personal information\n7. Too good to be true offers",
        description: "Detailed guide on identifying phishing attempts",
        order: 2,
      },
      {
        id: "phishing-lesson-4",
        title: "Real Phishing Examples",
        type: "video",
        content: "https://www.youtube.com/watch?v=m8jlnZuV1i4",
        description: "Analysis of real-world phishing attacks",
        order: 3,
        duration: 6,
      },
    ],
    preTestQuestions: [
      {
        id: "pre-q1",
        question: "What is phishing?",
        options: [
          "A type of fishing technique",
          "A fraudulent attempt to obtain sensitive information",
          "A computer virus",
          "A type of firewall",
        ],
        correctAnswer: 1,
        explanation:
          "Phishing is a fraudulent attempt to obtain sensitive information by disguising as a trustworthy entity.",
      },
      {
        id: "pre-q2",
        question: "Which of these is a common sign of a phishing email?",
        options: [
          "Professional formatting",
          "Personalized greeting",
          "Urgent requests for personal information",
          "Company logo",
        ],
        correctAnswer: 2,
        explanation:
          "Phishing emails often create a sense of urgency to pressure victims into acting quickly without thinking.",
      },
      {
        id: "pre-q3",
        question: "What should you do if you receive a suspicious email?",
        options: [
          "Click the link to verify",
          "Reply with your information",
          "Delete it and report it",
          "Forward it to friends",
        ],
        correctAnswer: 2,
        explanation: "Always delete suspicious emails and report them to your IT department or email provider.",
      },
    ],
    postTestQuestions: [
      {
        id: "post-q1",
        question: "Which URL is most likely a phishing attempt?",
        options: [
          "https://amazon.com",
          "https://amaz0n-security.com",
          "https://www.amazon.com",
          "https://smile.amazon.com",
        ],
        correctAnswer: 1,
        explanation: "Phishing sites often use similar-looking domains with slight variations like '0' instead of 'o'.",
      },
      {
        id: "post-q2",
        question: "What is spear phishing?",
        options: [
          "Phishing with a spear",
          "Targeted phishing aimed at specific individuals",
          "Phishing through phone calls",
          "Automated phishing attacks",
        ],
        correctAnswer: 1,
        explanation:
          "Spear phishing is a targeted attack aimed at specific individuals or organizations using personalized information.",
      },
      {
        id: "post-q3",
        question: "How can you verify if an email is legitimate?",
        options: [
          "Click all links to check",
          "Reply and ask if it's real",
          "Check the sender's email address and contact the company directly",
          "Trust it if it has a logo",
        ],
        correctAnswer: 2,
        explanation:
          "Always verify by checking the sender's address and contacting the company through official channels, not through the email.",
      },
      {
        id: "post-q4",
        question: "What is the best protection against phishing?",
        options: [
          "Antivirus software only",
          "Education and awareness",
          "Ignoring all emails",
          "Using simple passwords",
        ],
        correctAnswer: 1,
        explanation:
          "Education and awareness are the best defenses against phishing, as they help you recognize and avoid attacks.",
      },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    title: "Credential Reuse & Password Security",
    description: "Understand the risks of password reuse and learn best practices",
    icon: "Lock",
    order: 1,
    lessons: [
      {
        id: "cred-lesson-1",
        title: "The Danger of Password Reuse",
        type: "video",
        content: "https://www.youtube.com/watch?v=aEmF3Iylvr4",
        description: "Why using the same password across multiple accounts is dangerous",
        order: 0,
        duration: 4,
      },
      {
        id: "cred-lesson-2",
        title: "Creating Strong Passwords",
        type: "video",
        content: "https://www.youtube.com/watch?v=0RCsHJfHL_4",
        description: "Learn how to create strong, memorable passwords",
        order: 1,
        duration: 5,
      },
      {
        id: "cred-lesson-3",
        title: "Password Managers Explained",
        type: "video",
        content: "https://www.youtube.com/watch?v=Q0GeMSFGIgI",
        description: "How password managers work and why you should use one",
        order: 2,
        duration: 6,
      },
      {
        id: "cred-lesson-4",
        title: "Two-Factor Authentication",
        type: "text",
        content:
          "Two-Factor Authentication (2FA) adds an extra layer of security:\n\n1. Something you know (password)\n2. Something you have (phone, security key)\n3. Something you are (fingerprint, face)\n\nTypes of 2FA:\n- SMS codes\n- Authenticator apps (Google Authenticator, Authy)\n- Hardware keys (YubiKey)\n- Biometric verification\n\nAlways enable 2FA on important accounts!",
        description: "Understanding and implementing two-factor authentication",
        order: 3,
      },
    ],
    preTestQuestions: [
      {
        id: "pre-q1",
        question: "Why is password reuse dangerous?",
        options: [
          "It's not dangerous",
          "If one account is breached, all accounts are at risk",
          "It makes passwords easier to remember",
          "It's required by most websites",
        ],
        correctAnswer: 1,
        explanation:
          "If one account is compromised, attackers can access all your other accounts using the same password.",
      },
      {
        id: "pre-q2",
        question: "What makes a password strong?",
        options: [
          "Using your name and birthday",
          "Using common words",
          "Long, random, and unique combinations",
          "Using 'password123'",
        ],
        correctAnswer: 2,
        explanation:
          "Strong passwords are long, random, unique, and include a mix of characters, numbers, and symbols.",
      },
      {
        id: "pre-q3",
        question: "What is two-factor authentication?",
        options: [
          "Using two passwords",
          "An additional security layer beyond passwords",
          "A type of password manager",
          "A backup password",
        ],
        correctAnswer: 1,
        explanation:
          "2FA adds an extra security layer by requiring a second form of verification beyond your password.",
      },
    ],
    postTestQuestions: [
      {
        id: "post-q1",
        question: "What is the recommended minimum password length?",
        options: ["6 characters", "8 characters", "12 characters", "20 characters"],
        correctAnswer: 2,
        explanation: "Security experts recommend passwords of at least 12 characters for adequate security.",
      },
      {
        id: "post-q2",
        question: "Which is the most secure type of 2FA?",
        options: ["SMS codes", "Email codes", "Authenticator apps", "Hardware security keys"],
        correctAnswer: 3,
        explanation:
          "Hardware security keys are the most secure form of 2FA as they're immune to phishing and interception.",
      },
      {
        id: "post-q3",
        question: "What should you do if a service you use has a data breach?",
        options: [
          "Nothing, it's not your fault",
          "Change your password on that service only",
          "Change passwords on all services where you used the same password",
          "Delete your account",
        ],
        correctAnswer: 2,
        explanation:
          "Change passwords on all services where you reused the compromised password to prevent account takeovers.",
      },
      {
        id: "post-q4",
        question: "What is a password manager?",
        options: [
          "A person who manages passwords",
          "Software that securely stores and generates passwords",
          "A type of 2FA",
          "A password recovery tool",
        ],
        correctAnswer: 1,
        explanation:
          "Password managers securely store your passwords and can generate strong, unique passwords for each account.",
      },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    title: "Fake & Malicious Mobile Apps",
    description: "Learn to identify and avoid malicious mobile applications",
    icon: "Smartphone",
    order: 2,
    lessons: [
      {
        id: "apps-lesson-1",
        title: "Introduction to Malicious Apps",
        type: "video",
        content: "https://www.youtube.com/watch?v=hABj_mrP-no",
        description: "Understanding the threat of fake and malicious mobile applications",
        order: 0,
        duration: 5,
      },
      {
        id: "apps-lesson-2",
        title: "App Permissions Explained",
        type: "video",
        content: "https://www.youtube.com/watch?v=XXbR2hV9_gs",
        description: "What app permissions mean and which ones to watch out for",
        order: 1,
        duration: 6,
      },
      {
        id: "apps-lesson-3",
        title: "Red Flags in Mobile Apps",
        type: "text",
        content:
          "Warning signs of malicious apps:\n\n1. Excessive permissions requests\n2. Poor reviews or fake reviews\n3. Unknown developer\n4. Spelling errors in app name/description\n5. Requests for unnecessary personal information\n6. Too good to be true promises\n7. Unofficial app stores\n8. Suspicious battery drain\n9. Unexpected ads or pop-ups\n10. Unusual data usage",
        description: "Key indicators that an app might be malicious",
        order: 2,
      },
      {
        id: "apps-lesson-4",
        title: "Safe App Download Practices",
        type: "video",
        content: "https://www.youtube.com/watch?v=YXFAC7r3ojU",
        description: "Best practices for safely downloading and using mobile apps",
        order: 3,
        duration: 4,
      },
    ],
    preTestQuestions: [
      {
        id: "pre-q1",
        question: "What is a malicious mobile app?",
        options: [
          "An app that crashes frequently",
          "An app designed to harm users or steal data",
          "An app with ads",
          "An expensive app",
        ],
        correctAnswer: 1,
        explanation:
          "Malicious apps are designed to harm users, steal data, or perform unauthorized actions on your device.",
      },
      {
        id: "pre-q2",
        question: "Where is the safest place to download apps?",
        options: [
          "Any website",
          "Email attachments",
          "Official app stores (Google Play, App Store)",
          "Social media links",
        ],
        correctAnswer: 2,
        explanation:
          "Official app stores have security measures and review processes to reduce the risk of malicious apps.",
      },
      {
        id: "pre-q3",
        question: "What are app permissions?",
        options: [
          "The cost of the app",
          "Access rights the app requests to device features",
          "App store ratings",
          "Developer credentials",
        ],
        correctAnswer: 1,
        explanation:
          "App permissions are access rights that apps request to use device features like camera, contacts, or location.",
      },
    ],
    postTestQuestions: [
      {
        id: "post-q1",
        question: "Which permission request is suspicious for a flashlight app?",
        options: ["Camera access", "Access to contacts and messages", "Storage access", "None of these"],
        correctAnswer: 1,
        explanation:
          "A flashlight app has no legitimate reason to access your contacts or messages - this is a red flag.",
      },
      {
        id: "post-q2",
        question: "What should you check before installing an app?",
        options: [
          "Only the app icon",
          "Developer name, reviews, permissions, and download count",
          "Just the app name",
          "Only the file size",
        ],
        correctAnswer: 1,
        explanation:
          "Always verify the developer, read reviews, check permissions, and look at download counts before installing.",
      },
      {
        id: "post-q3",
        question: "What should you do if you suspect you've installed a malicious app?",
        options: [
          "Keep using it",
          "Uninstall immediately and change passwords",
          "Just disable notifications",
          "Share it with friends",
        ],
        correctAnswer: 1,
        explanation:
          "Immediately uninstall the app, change your passwords, and monitor your accounts for suspicious activity.",
      },
      {
        id: "post-q4",
        question: "What is app cloning?",
        options: [
          "Making a backup of an app",
          "Creating fake versions of legitimate apps",
          "Running two instances of an app",
          "Updating an app",
        ],
        correctAnswer: 1,
        explanation:
          "App cloning is when attackers create fake versions of popular apps to trick users into downloading malware.",
      },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
]

async function initializeModules() {
  try {
    console.log("Checking existing modules...")
    const modulesRef = collection(db, "modules")
    const snapshot = await getDocs(modulesRef)

    if (snapshot.size > 0) {
      console.log(`Found ${snapshot.size} existing modules. Skipping initialization.`)
      return
    }

    console.log("No modules found. Initializing default modules...")

    for (const module of defaultModules) {
      const docRef = await addDoc(modulesRef, module)
      console.log(`Created module: ${module.title} (ID: ${docRef.id})`)
    }

    console.log("✅ Successfully initialized all modules!")
  } catch (error) {
    console.error("❌ Error initializing modules:", error)
  }
}

initializeModules()
