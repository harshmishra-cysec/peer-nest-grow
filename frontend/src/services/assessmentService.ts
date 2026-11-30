import { QUIZ_SCORE_THRESHOLDS } from "@/constants";
import type { SkillLevel } from "@/types";

export interface AssessmentOption {
  id: string;
  label: string;
  score: number;
}

export interface AssessmentQuestion {
  id: string;
  prompt: string;
  options: AssessmentOption[];
}

export interface AssessmentResult {
  score: number;
  maxScore: number;
  percentage: number;
  skillLevel: SkillLevel;
  explanation: string;
  answers: number[];
}

/**
 * One answer choice. The score is 0-3 and is exactly what the backend adds up,
 * so every question must keep its scores inside that range.
 */
type ScoredChoice = readonly [label: string, score: 0 | 1 | 2 | 3];

interface RawAssessmentQuestion {
  id: string;
  question: string;
  options: readonly ScoredChoice[];
}

type TopicKey = "dsa" | "web" | "ui" | "ml" | "system" | "mobile" | "java";

/** The backend expects exactly this many answers, each between 0 and 3. */
const QUESTIONS_PER_QUIZ = 5;
const MAX_ANSWER_SCORE = 3;
const MAX_QUIZ_SCORE = QUESTIONS_PER_QUIZ * MAX_ANSWER_SCORE;

/**
 * Experience question: the four answers go from "none" to "expert", so the
 * score is simply the position of the answer (0, 1, 2, 3).
 */
function ladderQuestion(
  id: string,
  question: string,
  labels: readonly [string, string, string, string],
): RawAssessmentQuestion {
  return {
    id,
    question,
    options: [
      [labels[0], 0],
      [labels[1], 1],
      [labels[2], 2],
      [labels[3], 3],
    ],
  };
}

/**
 * Question bank. Every topic has 5 questions:
 *  - 3 concept questions: one correct answer (3 points), one half-right answer
 *    (1 point) and two wrong answers (0 points), so guessing alone cannot reach
 *    a high level.
 *  - 2 experience questions on a 0-3 ladder.
 * Best possible score is 15. The level thresholds live in constants.
 */
const QUESTIONS_BY_TOPIC: Record<TopicKey, RawAssessmentQuestion[]> = {
  dsa: [
    {
      id: "dsa-1",
      question: "What is the time complexity of binary search on a sorted array of n elements?",
      options: [
        ["O(n)", 1],
        ["O(log n)", 3],
        ["O(1)", 0],
        ["O(n²)", 0],
      ],
    },
    {
      id: "dsa-2",
      question:
        "You must detect a cycle in a linked list using only O(1) extra space. Which approach works?",
      options: [
        ["Store every visited node in a hash set", 1],
        ["Sort the nodes by value first", 0],
        ["Move two pointers at different speeds until they meet", 3],
        ["Reverse the list and compare it with the original", 0],
      ],
    },
    {
      id: "dsa-3",
      question: "Why does BFS find the shortest path (fewest edges) in an unweighted graph?",
      options: [
        ["It always follows the smallest edge weight first", 1],
        ["It explores nodes level by level using a queue", 3],
        ["It goes as deep as possible using recursion", 0],
        ["It visits nodes in sorted order", 0],
      ],
    },
    ladderQuestion("dsa-4", "How have you practised data structures and algorithms so far?", [
      "I have not solved DSA problems yet",
      "I have solved a few easy problems, often with hints",
      "I regularly solve easy to medium problems on my own",
      "I solve medium to hard problems and explain the trade-offs",
    ]),
    ladderQuestion("dsa-5", "How comfortable are you with recursion, trees and graphs?", [
      "Recursion still confuses me",
      "I understand recursion, but trees and graphs are new",
      "I can implement tree traversals and basic graph search",
      "I can apply dynamic programming and graph algorithms to new problems",
    ]),
  ],

  web: [
    {
      id: "web-1",
      question: "Which HTTP method is normally used to create a new resource in a REST API?",
      options: [
        ["GET", 0],
        ["PUT", 1],
        ["POST", 3],
        ["DELETE", 0],
      ],
    },
    {
      id: "web-2",
      question: "In React, what happens when you call the setter returned by useState?",
      options: [
        ["The whole page reloads from the server", 0],
        ["Only the DOM changes; your component does not run again", 1],
        ["The state is saved to the database", 0],
        ["React re-renders the component with the new state", 3],
      ],
    },
    {
      id: "web-3",
      question: "What does CORS control in a browser?",
      options: [
        ["Whether a request is encrypted", 1],
        ["How quickly a server responds", 0],
        ["Which websites may read responses from an API", 3],
        ["How CSS files are bundled", 0],
      ],
    },
    ladderQuestion("web-4", "What have you built with web technologies?", [
      "Nothing yet",
      "Static pages with HTML and CSS",
      "Interactive apps with JavaScript or React",
      "Complete apps with a frontend, an API and a database",
    ]),
    ladderQuestion("web-5", "How comfortable are you with calling APIs and handling async code?", [
      "I have not used APIs yet",
      "I can adapt examples with fetch or Axios",
      "I can fetch data and handle loading and error states",
      "I design API contracts and handle auth, caching and retries",
    ]),
  ],

  ui: [
    {
      id: "ui-1",
      question: "What does visual hierarchy help users do?",
      options: [
        ["Load the page faster", 0],
        ["Notice the most important content first", 3],
        ["Use fewer colours", 1],
        ["Print the page correctly", 0],
      ],
    },
    {
      id: "ui-2",
      question: "Why do accessibility guidelines (WCAG) ask for a minimum text contrast ratio?",
      options: [
        ["It makes designs look more modern", 1],
        ["It reduces image file sizes", 0],
        ["It keeps text readable for people with low vision", 3],
        ["It speeds up page rendering", 0],
      ],
    },
    {
      id: "ui-3",
      question: "What is the main purpose of a design system?",
      options: [
        ["A shared set of components and rules for a consistent interface", 3],
        ["A tool that writes the code for you", 0],
        ["A style guide that only lists brand colours", 1],
        ["A library of stock photos", 0],
      ],
    },
    ladderQuestion("ui-4", "What design work have you done?", [
      "None yet",
      "I have copied or edited existing designs",
      "I have designed complete screens in Figma or a similar tool",
      "I have built component libraries and tested designs with users",
    ]),
    ladderQuestion("ui-5", "How do you decide whether a design works?", [
      "I go by what looks good to me",
      "I ask friends for their opinion",
      "I apply usability heuristics and collect feedback",
      "I run user tests and iterate on measured results",
    ]),
  ],

  ml: [
    {
      id: "ml-1",
      question: "What is overfitting?",
      options: [
        ["The model performs poorly on both training and new data", 1],
        ["The model performs well on training data but poorly on new data", 3],
        ["The model trains faster than expected", 0],
        ["The dataset has too many rows", 0],
      ],
    },
    {
      id: "ml-2",
      question: "Why do we keep a separate test set?",
      options: [
        ["To make training faster", 1],
        ["To remove outliers from the data", 0],
        ["To balance the classes", 0],
        ["To measure performance on data the model has not seen", 3],
      ],
    },
    {
      id: "ml-3",
      question: "Which of these is a supervised learning task?",
      options: [
        ["Grouping customers into segments without labels", 1],
        ["Predicting house prices from past labelled sales", 3],
        ["Compressing an image", 0],
        ["Finding the shortest route on a map", 0],
      ],
    },
    ladderQuestion("ml-4", "What is your hands-on machine learning experience?", [
      "None yet",
      "I have watched tutorials or run notebooks",
      "I have trained models with scikit-learn on a dataset",
      "I have built, evaluated and tuned models end to end",
    ]),
    ladderQuestion("ml-5", "How comfortable are you with Python data tools like NumPy and pandas?", [
      "I have not used them",
      "I know the basics",
      "I can clean and analyse a dataset",
      "I build data pipelines and visualisations confidently",
    ]),
  ],

  system: [
    {
      id: "sd-1",
      question: "What does a load balancer do?",
      options: [
        ["Stores user sessions permanently", 0],
        ["Adds more RAM to a single server", 1],
        ["Distributes incoming requests across several servers", 3],
        ["Encrypts the database", 0],
      ],
    },
    {
      id: "sd-2",
      question: "What is a cache mainly used for?",
      options: [
        ["Serving frequently read data faster than the database", 3],
        ["Replacing the database entirely", 1],
        ["Authenticating users", 0],
        ["Backing up data permanently", 0],
      ],
    },
    {
      id: "sd-3",
      question: "Which one describes horizontal scaling?",
      options: [
        ["Upgrading one machine with more CPU and RAM", 1],
        ["Splitting source code into smaller files", 0],
        ["Adding more machines to share the load", 3],
        ["Blocking traffic during peak hours", 0],
      ],
    },
    ladderQuestion("sd-4", "What system design experience do you have?", [
      "None yet",
      "I have drawn simple architecture diagrams",
      "I have designed a small app with an API, a database and a cache",
      "I reason about scale, consistency and failure modes",
    ]),
    ladderQuestion(
      "sd-5",
      "How familiar are you with trade-offs such as SQL vs NoSQL or REST vs message queues?",
      [
        "Not familiar",
        "I know the terms",
        "I can choose between them for simple cases",
        "I can justify choices with clear trade-offs",
      ],
    ),
  ],

  mobile: [
    {
      id: "mob-1",
      question: "Which of these is a cross-platform mobile framework?",
      options: [
        ["Swift", 1],
        ["Django", 0],
        ["Flutter", 3],
        ["Bootstrap", 0],
      ],
    },
    {
      id: "mob-2",
      question: "In Android, what does an Activity traditionally represent?",
      options: [
        ["A background service with no interface", 1],
        ["A single screen with a user interface", 3],
        ["A network protocol", 0],
        ["A build tool", 0],
      ],
    },
    {
      id: "mob-3",
      question: "Why should long network calls not run on the main (UI) thread?",
      options: [
        ["Mobile systems forbid networking", 1],
        ["They can freeze the interface", 3],
        ["They corrupt local storage", 0],
        ["They only affect battery life on iOS", 0],
      ],
    },
    ladderQuestion("mob-4", "What mobile apps have you built?", [
      "None yet",
      "I followed a tutorial app",
      "I built an app with several screens and local data",
      "I built an app that uses an API and shared it with users",
    ]),
    ladderQuestion("mob-5", "How comfortable are you with navigation, state and the app lifecycle?", [
      "Not comfortable yet",
      "I understand the basics",
      "I can manage state across several screens",
      "I handle lifecycle, offline use and performance confidently",
    ]),
  ],

  java: [
    {
      id: "java-1",
      question: "Which Spring Boot annotation marks a class that handles REST requests?",
      options: [
        ["@Repository", 1],
        ["@Entity", 0],
        ["@RestController", 3],
        ["@Configuration", 0],
      ],
    },
    {
      id: "java-2",
      question: "What does a Spring Data JPA repository give you?",
      options: [
        ["Common database operations without hand-writing SQL for each one", 3],
        ["Direct database access through raw JDBC code only", 1],
        ["Automatic deployment to the cloud", 0],
        ["A ready-made login page", 0],
      ],
    },
    {
      id: "java-3",
      question: "What is the purpose of a JWT in a login system?",
      options: [
        ["A database password", 0],
        ["A signed token the client sends to prove who it is", 3],
        ["A way to encrypt the whole database", 1],
        ["A CSS framework", 0],
      ],
    },
    ladderQuestion("java-4", "What Java backend experience do you have?", [
      "Only Java basics and OOP",
      "Small console or tutorial projects",
      "A REST API connected to a database",
      "Authentication, validation, tests and deployment",
    ]),
    ladderQuestion("java-5", "How comfortable are you connecting a React frontend to a Spring Boot API?", [
      "I have not tried it",
      "I can follow a tutorial",
      "I can call endpoints and handle errors",
      "I handle auth, CORS and deployment confidently",
    ]),
  ],
};

/** Used only for custom topics that are not in the bank above. */
const FALLBACK_QUESTIONS: RawAssessmentQuestion[] = [
  ladderQuestion("general-1", "How comfortable are you with the fundamentals of this topic?", [
    "I am completely new to it",
    "I understand some basics",
    "I am comfortable with the basics",
    "I can explain and apply the fundamentals",
  ]),
  ladderQuestion("general-2", "How often have you practiced this topic?", [
    "Never",
    "A few times",
    "Regularly",
    "Very frequently",
  ]),
  ladderQuestion("general-3", "How confidently can you solve basic problems in this topic?", [
    "I need complete guidance",
    "I can solve some with help",
    "I can solve most independently",
    "I can solve and explain them confidently",
  ]),
  ladderQuestion("general-4", "How would you rate your practical experience?", [
    "No practical experience",
    "Limited practice",
    "Several small projects",
    "Strong practical experience",
  ]),
  ladderQuestion("general-5", "How confident are you in learning advanced concepts in this topic?", [
    "I need to strengthen the basics first",
    "I can learn with guidance",
    "I can learn independently",
    "I can learn and help others",
  ]),
];

/**
 * Maps the circle's topic text (for example "Data Structures & Algorithms")
 * to a question set. Order matters: "System Design" must be checked before
 * the generic "design" rule that belongs to UI design.
 */
function resolveTopicKey(topic: string): TopicKey | undefined {
  const text = topic
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  const words = text.split(" ");
  const hasWord = (...candidates: string[]) => candidates.some((word) => words.includes(word));

  if (text.includes("system design")) return "system";
  if (text.includes("full stack java") || hasWord("spring", "java")) return "java";
  if (text.includes("data structures") || hasWord("dsa", "algorithms", "algorithm")) return "dsa";
  if (text.includes("machine learning") || hasWord("ml", "ai")) return "ml";
  if (hasWord("mobile", "android", "ios", "flutter")) return "mobile";
  if (hasWord("ui", "ux", "design")) return "ui";
  if (hasWord("web", "frontend", "backend", "react")) return "web";
  return undefined;
}

function convertQuestions(questions: RawAssessmentQuestion[]): AssessmentQuestion[] {
  return questions.map((question) => ({
    id: question.id,
    prompt: question.question,
    options: question.options.map(([label, score], index) => ({
      id: `${question.id}-option-${index}`,
      label,
      score,
    })),
  }));
}

export function getQuestionsForTopic(topic: string): AssessmentQuestion[] {
  const topicKey = resolveTopicKey(topic);
  return convertQuestions(topicKey ? QUESTIONS_BY_TOPIC[topicKey] : FALLBACK_QUESTIONS);
}

function levelFromScore(score: number): SkillLevel {
  if (score >= QUIZ_SCORE_THRESHOLDS.ADVANCED_MIN) {
    return "Advanced";
  }

  if (score >= QUIZ_SCORE_THRESHOLDS.INTERMEDIATE_MIN) {
    return "Intermediate";
  }

  return "Beginner";
}

export function calculateAssessmentResult(
  answers: Record<string, number>,
  questionIds: string[] = Object.keys(answers),
): AssessmentResult {
  if (questionIds.length !== QUESTIONS_PER_QUIZ) {
    throw new Error("Quiz must have exactly 5 integer answers, each from 0 to 3.");
  }

  const orderedAnswers = questionIds.map((id) => {
    const answer = answers[id];

    if (
      answer === undefined ||
      !Number.isInteger(answer) ||
      answer < 0 ||
      answer > MAX_ANSWER_SCORE
    ) {
      throw new Error("Quiz must have exactly 5 integer answers, each from 0 to 3.");
    }

    return answer;
  });

  const score = orderedAnswers.reduce((sum, value) => sum + value, 0);
  const percentage = Math.round((score / MAX_QUIZ_SCORE) * 10000) / 100;
  const skillLevel = levelFromScore(score);

  const explanation =
    skillLevel === "Advanced"
      ? "You'll be placed as a Strong (Advanced) learner in a balanced group, eligible to lead sub-group activities."
      : skillLevel === "Intermediate"
        ? "You'll be placed as an Average (Intermediate) learner, bridging foundational and advanced concepts."
        : "You'll be placed as a Developing (Beginner) learner to master fundamentals alongside peers.";

  return {
    score,
    maxScore: MAX_QUIZ_SCORE,
    percentage,
    skillLevel,
    explanation,
    answers: orderedAnswers,
  };
}
