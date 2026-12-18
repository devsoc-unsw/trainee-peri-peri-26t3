// Run with `npx prisma db seed`. Safe to re-run.
// Add your questions to questionList below, then re-run this.
import { createHash } from "node:crypto";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../src/generated/prisma/client.js";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

// Test player: send "Authorization: Bearer dev-player-token".
const DEMO_PLAYER_TOKEN = "dev-player-token";

// Matches hashToken() in src/auth.ts.
const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

// ============================================================================================
// QUESTIONS. Add yours anywhere in this list, copying the shape of the ones around it.
//   text:         the question, at most 140 characters
//   options:      4 answers, or 2 for yes/no and true/false; each at most 120 characters
//                 (shuffled for every player, except 2-option questions keep their order)
//   correctIndex: which option is right, counting from 0 (first option = 0, last = 3)
//   fact:         shown after answering, at most 240 characters
//   category:     optional, one of: devsoc-about, devsoc-projects, devsoc-get-involved,
//                 devsoc-history, tech-trivia, unsw-campus (defaults to devsoc-about)
// Then run `npx prisma db seed` from server/. Removing a question here retires it, and so does
// editing its text: the edited version is saved as a new question.
// ============================================================================================
type SeedQuestion = {
  text: string;
  options: string[];
  correctIndex: number;
  fact: string;
  category?: string;
  difficulty?: number;
  learnMoreUrl?: string;
};

const questionList: SeedQuestion[] = [
  {
    text: "What does HTTP stand for?",
    options: [
      "HyperText Transfer Protocol",
      "High Transfer Text Protocol",
      "Hyperlink Text Transport Program",
      "Host Transfer Text Process",
    ],
    correctIndex: 0,
    fact: "HTTP is how your browser asks a server for web pages, including this one.",
    category: "tech-trivia",
  },
  {
    text: "Which of these is NOT a programming language?",
    options: ["Rust", "Go", "HTML", "Kotlin"],
    correctIndex: 2,
    fact: "HTML describes the structure of a page, but it can't loop or make decisions.",
    category: "tech-trivia",
  },
  {
    text: "In Git, which command uploads your commits to GitHub?",
    options: ["git pull", "git push", "git commit", "git clone"],
    correctIndex: 1,
    fact: "git push sends your commits up; git pull brings other people's commits down.",
    category: "tech-trivia",
  },
  {
    text: "How many steps does binary search need for about 1,000,000 sorted items?",
    options: ["About 20", "About 1,000", "About 500,000", "About 1,000,000"],
    correctIndex: 0,
    fact: "Each step halves what's left, and 2 to the power of 20 is just over a million.",
    category: "tech-trivia",
    difficulty: 2,
  },
  {
    text: "Which data structure is first in, first out?",
    options: ["Stack", "Queue", "Tree", "Hash map"],
    correctIndex: 1,
    fact: "A queue works like the line at the booth: first to arrive is first to play.",
    category: "tech-trivia",
  },
  {
    text: "What does CPU stand for?",
    options: ["Central Processing Unit", "Computer Power Unit", "Core Program Utility", "Central Peripheral Unit"],
    correctIndex: 0,
    fact: "The CPU runs your program's instructions, billions of them every second.",
    category: "tech-trivia",
  },
  {
    text: "Which company first created JavaScript?",
    options: ["Netscape", "Microsoft", "Sun Microsystems", "Google"],
    correctIndex: 0,
    fact: "Brendan Eich wrote the first version of JavaScript at Netscape in about 10 days in 1995.",
    category: "tech-trivia",
    difficulty: 2,
  },
  {
    text: "What does SQL stand for?",
    options: ["Structured Query Language", "Simple Question Language", "Sequential Query Logic", "Server Query Link"],
    correctIndex: 0,
    fact: "SQL is how programs ask databases questions, like 'who has the top score today?'",
    category: "tech-trivia",
  },
  {
    text: "How many bits are in one byte?",
    options: ["4", "8", "16", "32"],
    correctIndex: 1,
    fact: "8 bits make a byte, enough to store one of 256 different values.",
    category: "tech-trivia",
  },
  {
    text: "What does the S in HTTPS stand for?",
    options: ["Secure", "Server", "Simple", "Speedy"],
    correctIndex: 0,
    fact: "HTTPS encrypts the traffic between your browser and the website.",
    category: "tech-trivia",
  },
  {
    text: "Which character starts a comment in Python?",
    options: ["#", "//", "--", "/*"],
    correctIndex: 0,
    fact: "Everything after # on a line is ignored by Python.",
    category: "tech-trivia",
  },
  {
    text: "What does RAM stand for?",
    options: ["Random Access Memory", "Read And Modify", "Rapid Action Memory", "Remote Access Module"],
    correctIndex: 0,
    fact: "RAM is fast, short-term memory. It's wiped when the power goes off.",
    category: "tech-trivia",
  },
  {
    text: "What does CSS stand for?",
    options: ["Cascading Style Sheets", "Computer Style System", "Creative Screen Styles", "Coded Style Syntax"],
    correctIndex: 0,
    fact: "CSS is what makes a web page look the way it does: colours, fonts and layout.",
    category: "tech-trivia",
  },
  {
    text: "What is 1010 in binary, written in decimal?",
    options: ["10", "8", "12", "1010"],
    correctIndex: 0,
    fact: "1010 = 8 + 0 + 2 + 0 = 10.",
    category: "tech-trivia",
    difficulty: 2,
  },
  {
    text: "Which HTTP status code means 'Not Found'?",
    options: ["404", "200", "500", "301"],
    correctIndex: 0,
    fact: "200 means OK, 301 means moved, 404 means not found, and 500 means the server broke.",
    category: "tech-trivia",
  },
  {
    text: "Who is often called the first computer programmer?",
    options: ["Ada Lovelace", "Alan Turing", "Grace Hopper", "Charles Babbage"],
    correctIndex: 0,
    fact: "In the 1840s, Ada Lovelace wrote an algorithm for Babbage's Analytical Engine.",
    category: "tech-trivia",
  },
  {
    text: "On average, how fast is looking up a key in a hash map?",
    options: ["O(1)", "O(n)", "O(log n)", "O(n^2)"],
    correctIndex: 0,
    fact: "A hash function jumps straight to the right bucket, so lookups don't slow down as it grows.",
    category: "tech-trivia",
    difficulty: 2,
  },
  // Add your questions below this line.
  // ---------- DevSoc question bank (from Question_Bank.docx) ----------
  {
    text: "What is the difference between DevSoc and CSESoc?",
    options: [
      "They do exactly the same thing, but just had a nasty divorce in 2023",
      "CSESoc is a community for CSE students, while DevSoc focuses on upskilling members through coding projects",
      "Only CSESoc is affiliated with the faculty of Computer Science and Engineering",
      "Unlike CSESoc, DevSoc does not run events at UNSW",
    ],
    correctIndex: 1,
    fact: "CSESoc is the community for CSE students. DevSoc is where members build real software projects and level up their skills.",
    category: "devsoc-about",
  },
  {
    text: "What does CSE stand for?",
    options: [
      "Computer Software & Extensions",
      "Computer Science & Engineering",
      "Come to Sanc & Eat nuggets at 1am",
      "Computer Systems & Electricals",
    ],
    correctIndex: 1,
    fact: "CSE is UNSW's School of Computer Science and Engineering. Late-night Sanc nuggets are optional.",
    category: "unsw-campus",
  },
  {
    text: "What is the name of UNSW's student-run clubs and societies organisation?",
    options: ["Rubric", "Nucleus", "Arc", "Moodle"],
    correctIndex: 2,
    fact: "Arc is UNSW's student organisation. It supports the clubs and societies, DevSoc included.",
    category: "unsw-campus",
  },
  {
    text: "Approximately how many societies does UNSW have?",
    options: ["330", "67", "250", "567"],
    correctIndex: 0,
    fact: "UNSW has around 330 clubs and societies, so there's something for everyone.",
    category: "unsw-campus",
  },
  {
    text: "Which one of these is not a UNSW campus location?",
    options: ["Kensington", "Camperdown", "Paddington", "Canberra"],
    correctIndex: 1,
    fact: "Camperdown is home to the University of Sydney. UNSW has campuses at Kensington, Paddington (Art & Design) and Canberra.",
    category: "unsw-campus",
  },
  {
    text: "Which one of these is not a UNSW course?",
    options: [
      "Learning Japanese through Manga and Anime",
      "Is this a joke? Laughter and Literature",
      "Polymer Science",
      "The Mastermind Behind Crimes",
    ],
    correctIndex: 3,
    fact: "The Mastermind Behind Crimes isn't real, but the other three are genuine UNSW courses. The Handbook is worth a browse!",
    category: "unsw-campus",
  },
  {
    text: "Which DevSoc flagship project is used for degree planning?",
    options: ["Circles", "Pentagons", "Squares", "Triangles"],
    correctIndex: 0,
    fact: "Circles is DevSoc's degree planner: map out your courses and check you're on track to graduate.",
    category: "devsoc-projects",
  },
  {
    text: "Which DevSoc flagship project is used for timetable scheduling?",
    options: ["Bridges", "Fractals", "Notangles", "Pyramids"],
    correctIndex: 2,
    fact: "Notangles is DevSoc's timetable planner: drag your classes around to build a clash-free week.",
    category: "devsoc-projects",
  },
  {
    text: "Which of these rooms actually exists on UNSW's Kensington Campus?",
    options: ["Hugh Dixson Theatre", "Stavros Halkias Annex", "Phyllis Amphitheatre", "Brian Scalabrine Hall"],
    correctIndex: 0,
    fact: "Hugh Dixson Theatre is real. The other three rooms are made up.",
    category: "unsw-campus",
  },
  {
    text: "What animal is DevSoc's unofficial mascot?",
    options: ["Penguin", "Hamster", "Cat", "Dragon"],
    correctIndex: 1,
    fact: "DevSoc's unofficial mascot is a hamster. Keep an eye out for it on our merch and socials!",
    category: "devsoc-about",
  },
  {
    text: "What society did DevSoc originate from?",
    options: [
      "Computer Science and Engineering Society",
      "Data Science Society",
      "Competitive Programming and Maths Society",
      "Artificial Intelligence Society",
    ],
    correctIndex: 0,
    fact: "DevSoc grew out of CSESoc before becoming a society of its own.",
    category: "devsoc-history",
  },
  {
    text: "Which platform is commonly used for UNSW course learning materials?",
    options: ["Rubric", "VS Code", "Discord", "Moodle"],
    correctIndex: 3,
    fact: "Moodle is where most UNSW courses post lecture slides, quizzes and assignments.",
    category: "unsw-campus",
  },
  {
    text: "Do you have to be able to code a full-stack website without AI to join DevSoc?",
    options: ["Yes", "No"],
    correctIndex: 1,
    fact: "Nope! DevSoc is about learning. Everyone starts somewhere, and members help each other level up.",
    category: "devsoc-get-involved",
  },
  {
    text: "Do all DevSoc flagship projects have to use the same programming language?",
    options: ["Yes", "No"],
    correctIndex: 1,
    fact: "Each project team picks the tools that suit it, so you'll find several languages across DevSoc.",
    category: "devsoc-projects",
  },
  {
    text: "How many members does DevSoc have in total after inducting subcommittee members (excluding trainees and leads)?",
    options: ["Around 30 people", "Just about 50 people", "Around 120 people", "Around 200 people"],
    correctIndex: 2,
    fact: "After subcommittee inductions, DevSoc has around 120 members across projects, events, marketing and more.",
    category: "devsoc-about",
  },
  {
    text: "Which programming language is not used on our flagship projects yet?",
    options: ["JavaScript", "Rust", "Python", "C#"],
    correctIndex: 3,
    fact: "None of our flagship projects use C# yet, but you'll find JavaScript, Rust and Python. See them all on our GitHub.",
    category: "devsoc-projects",
    learnMoreUrl: "https://github.com/devsoc-unsw",
  },
  {
    text: "True or false: our Platforms portfolio focuses on DevOps for all our other projects.",
    options: ["True", "False"],
    correctIndex: 0,
    fact: "Platforms handles DevOps, keeping all of DevSoc's other projects running.",
    category: "devsoc-get-involved",
  },
  {
    text: "If you're not confident with your programming skills but still want to join DevSoc, which portfolios should you consider applying for?",
    options: ["Marketing", "HR", "Events", "All of the above!"],
    correctIndex: 3,
    fact: "DevSoc needs more than coders: marketing, HR and events teams keep the society running.",
    category: "devsoc-get-involved",
  },
  {
    text: "Which item is not part of the DevSoc 2026 Winter Merch Collection?",
    options: ["Key caps", "Socks", "Hoodies", "Quarter zips"],
    correctIndex: 0,
    fact: "Key caps weren't in the 2026 Winter Merch Collection, but socks, hoodies and quarter zips were!",
    category: "devsoc-about",
  },
  {
    text: "How many website visits did we get across all our websites in September 2026 alone?",
    options: ["Around 2,000 visits", "Around 5,000 visits", "Around 10,000 visits", "Over 30,000 visits"],
    correctIndex: 3,
    fact: "DevSoc's websites got over 30,000 visits in September 2026 alone.",
    category: "devsoc-projects",
  },
  {
    text: "True or false: our flagship projects are public websites that anyone can use for their own purposes.",
    options: ["True", "False"],
    correctIndex: 0,
    fact: "DevSoc's flagship projects, like Circles and Notangles, are free for students to use.",
    category: "devsoc-projects",
  },
];

// Each question gets a fixed id from its position, so re-running the seed updates it in place.
// Worked out from the text, so a question keeps its id wherever it sits in the list.
function questionId(text: string): string {
  const hash = createHash("sha256").update(text).digest("hex");
  return `${hash.slice(0, 8)}-${hash.slice(8, 12)}-4${hash.slice(13, 16)}-8${hash.slice(17, 20)}-${hash.slice(20, 32)}`;
}

const CATEGORIES = ["devsoc-about", "devsoc-projects", "devsoc-get-involved", "devsoc-history", "tech-trivia", "unsw-campus"];

const questions = questionList.map((q, i) => {
  const where = `Question ${i + 1} ("${q.text.slice(0, 40)}")`;
  if (q.options.length !== 4 && q.options.length !== 2) throw new Error(`${where} needs 4 options (or 2 for yes/no)`);
  if (!Number.isInteger(q.correctIndex) || q.correctIndex < 0 || q.correctIndex >= q.options.length) {
    throw new Error(`${where}: correctIndex must be 0 to ${q.options.length - 1}`);
  }
  if (q.text.length > 140) throw new Error(`${where}: text is over 140 characters`);
  if (q.options.some((o) => o.length > 120)) throw new Error(`${where}: an option is over 120 characters`);
  if (q.fact.length > 240) throw new Error(`${where}: fact is over 240 characters`);
  const category = q.category ?? "devsoc-about";
  if (!CATEGORIES.includes(category)) throw new Error(`${where}: unknown category "${category}"`);
  return {
    id: questionId(q.text),
    text: q.text,
    options: q.options,
    correctIndex: q.correctIndex,
    fact: q.fact,
    category,
    difficulty: q.difficulty ?? 1,
    learnMoreUrl: q.learnMoreUrl ?? null,
    active: true,
  };
});

const duplicate = questions.find((q, i) => questions.findIndex((other) => other.id === q.id) !== i);
if (duplicate) throw new Error(`The question "${duplicate.text.slice(0, 40)}" is in the list twice`);

async function main() {
  for (const question of questions) {
    await prisma.question.upsert({
      where: { id: question.id },
      create: question,
      update: question,
    });
  }
  // Questions removed from the list above stop being asked (old answers still point at them).
  await prisma.question.updateMany({
    where: { id: { notIn: questions.map((q) => q.id) } },
    data: { active: false },
  });

  await prisma.event.upsert({
    where: { slug: "o-week-t1-2027" },
    create: {
      slug: "o-week-t1-2027",
      name: "O-Week Term 1 2027",
      startsOn: new Date("2027-02-08"),
      endsOn: new Date("2027-02-12"),
    },
    update: {},
  });

  await prisma.player.upsert({
    where: { tokenHash: hashToken(DEMO_PLAYER_TOKEN) },
    create: { nickname: "demo_player", tokenHash: hashToken(DEMO_PLAYER_TOKEN) },
    update: {},
  });

  console.log(`Seeded ${questions.length} questions, 1 event and the demo_player test account.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
