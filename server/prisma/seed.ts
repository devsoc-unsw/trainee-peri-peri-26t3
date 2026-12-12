// Sample data for local development. Run from server/:  npx prisma db seed
// Safe to run more than once: it updates rows instead of duplicating them.
//
// The two "SAMPLE" DevSoc questions are placeholders. Replace them with real DevSoc facts
// before the booth goes live.
import { createHash } from "node:crypto";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../src/generated/prisma/client.js";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

/** Local-only test player. Send "Authorization: Bearer dev-player-token" to act as them. */
const DEMO_PLAYER_TOKEN = "dev-player-token";

/** Same hash as hashToken() in src/auth.ts. */
const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

const questions = [
  {
    id: "11111111-0000-4000-8000-000000000001",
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
    difficulty: 1,
  },
  {
    id: "11111111-0000-4000-8000-000000000002",
    text: "Which of these is NOT a programming language?",
    options: ["Rust", "Go", "HTML", "Kotlin"],
    correctIndex: 2,
    fact: "HTML describes the structure of a page, but it can't loop or make decisions.",
    category: "tech-trivia",
    difficulty: 1,
  },
  {
    id: "11111111-0000-4000-8000-000000000003",
    text: "In Git, which command uploads your commits to GitHub?",
    options: ["git pull", "git push", "git commit", "git clone"],
    correctIndex: 1,
    fact: "git push sends your commits up; git pull brings other people's commits down.",
    category: "tech-trivia",
    difficulty: 1,
  },
  {
    id: "11111111-0000-4000-8000-000000000004",
    text: "How many steps does binary search need for about 1,000,000 sorted items?",
    options: ["About 20", "About 1,000", "About 500,000", "About 1,000,000"],
    correctIndex: 0,
    fact: "Each step halves what's left, and 2 to the power of 20 is just over a million.",
    category: "tech-trivia",
    difficulty: 2,
  },
  {
    id: "11111111-0000-4000-8000-000000000005",
    text: "Which data structure is first in, first out?",
    options: ["Stack", "Queue", "Tree", "Hash map"],
    correctIndex: 1,
    fact: "A queue works like the line at the booth: first to arrive is first to play.",
    category: "tech-trivia",
    difficulty: 1,
  },
  {
    id: "11111111-0000-4000-8000-000000000006",
    text: "SAMPLE: What does DevSoc build?",
    options: ["Software projects for students", "Robots only", "Board games", "Nothing"],
    correctIndex: 0,
    fact: "Placeholder question. Replace with a real DevSoc fact.",
    category: "devsoc-about",
    difficulty: 1,
  },
  {
    id: "11111111-0000-4000-8000-000000000007",
    text: "SAMPLE: How can a first-year get involved with DevSoc?",
    options: ["Join a trainee program", "Wait until final year", "Invitation only", "You can't"],
    correctIndex: 0,
    fact: "Placeholder question. Replace with real get-involved info.",
    category: "devsoc-get-involved",
    difficulty: 1,
  },
];

async function main() {
  for (const question of questions) {
    await prisma.question.upsert({
      where: { id: question.id },
      create: question,
      update: question,
    });
  }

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
    where: { usernameLower: "demo_player" },
    create: {
      username: "demo_player",
      usernameLower: "demo_player",
      tokenHash: hashToken(DEMO_PLAYER_TOKEN),
    },
    update: { tokenHash: hashToken(DEMO_PLAYER_TOKEN) },
  });

  console.log(`Seeded ${questions.length} questions, 1 event and the demo_player test account.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
