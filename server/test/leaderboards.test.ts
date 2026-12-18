import assert from "node:assert/strict";
import { once } from "node:events";
import { readdir, readFile } from "node:fs/promises";
import { test } from "node:test";

import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import express from "express";

test("leaderboard periods", async (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: Date.parse("2026-10-04T12:59:59.999Z") });
  const db = await PGlite.create();
  const migrations = new URL("../prisma/migrations/", import.meta.url);
  const dirs = await readdir(migrations, { withFileTypes: true });
  for (const name of dirs.filter((dir) => dir.isDirectory()).map((dir) => dir.name).sort()) {
    await db.exec(await readFile(new URL(`${name}/migration.sql`, migrations), "utf8"));
  }
  const socket = new PGLiteSocketServer({ db, host: "127.0.0.1", port: 0 });
  await socket.start();
  t.after(async () => {
    await socket.stop();
    await db.close();
  });
  // Configure the isolated test database before loading modules that create the Prisma client.
  process.env.DATABASE_URL = `postgresql://postgres@${socket.getServerConn()}/postgres`;
  const { prisma } = await import("../src/db.js");
  const { hashToken } = await import("../src/auth.js");
  const { leaderboardsRouter, sydneyDayBounds } = await import("../src/routes/leaderboards.js");
  const { runsRouter } = await import("../src/routes/runs.js");
  const server = express().use(leaderboardsRouter, runsRouter).listen(0, "127.0.0.1");
  t.after(async () => {
    server.close();
    await prisma.$disconnect();
  });
  await once(server, "listening");
  const address = server.address();
  assert.ok(address && typeof address === "object");
  const base = `http://127.0.0.1:${address.port}`;
  const headers = { authorization: "Bearer alice" };
  async function get(path: string) {
    const response = await fetch(base + path, { headers });
    assert.equal(response.status, 200);
    return response.json();
  }

  await t.test("Sydney midnight, including the 23-hour and 25-hour days", () => {
    for (const [start, end] of [
      ["2026-04-04T13:00Z", "2026-04-05T14:00Z"],
      ["2026-10-03T14:00Z", "2026-10-04T13:00Z"],
      ["2026-12-31T13:00Z", "2027-01-01T13:00Z"],
    ]) {
      const bounds = { gte: new Date(start), lt: new Date(end) };
      assert.deepEqual(sydneyDayBounds(bounds.gte), bounds);
      assert.deepEqual(sydneyDayBounds(new Date(bounds.lt.getTime() - 1)), bounds);
      assert.deepEqual(sydneyDayBounds(bounds.lt).gte, bounds.lt);
    }
  });

  const alice = await prisma.player.create({ data: { nickname: "Alice", tokenHash: hashToken("alice") } });
  const bob = await prisma.player.create({ data: { nickname: "Bob", tokenHash: hashToken("bob") } });
  function finish(playerId: string, gapM: number, finishedAt: string) {
    return prisma.run.create({
      data: {
        playerId, gapM, status: "escaped", outcome: "escaped", survivedMs: 90000,
        startedAt: new Date(Date.parse(finishedAt) - 90000), finishedAt: new Date(finishedAt),
      },
    });
  }
  await finish(alice.id, 100, "2026-10-03T13:59:59.999Z");
  const run = await finish(alice.id, 20, "2026-10-03T14:00Z");
  await finish(alice.id, 10, "2026-10-04T01:00Z");
  await finish(bob.id, 30, "2026-10-04T12:59:59.999Z");
  await finish(bob.id, 90, "2026-10-04T13:00Z");
  await t.test("today filters finishes before choosing each best and returns me beyond the limit", async () => {
    const common = { outcome: "escaped", survivedMs: 90000 };
    assert.deepEqual(await get("/leaderboard?period=today&limit=1"), {
      entries: [{ ...common, rank: 1, nickname: "Bob", distanceM: 30, isMe: false }],
      me: { ...common, rank: 2, nickname: "Alice", distanceM: 20, isMe: true },
      generatedAt: "2026-10-04T12:59:59.999Z",
    });
  });

  await t.test("default, explicit all and run results keep all-time ranks", async () => {
    const board = await get("/leaderboard");
    assert.deepEqual(await get("/leaderboard?period=all"), board);
    assert.equal(board.me.rank, 1);
    assert.equal(board.me.distanceM, 100);
    const { result } = await get(`/runs/${run.id}`);
    assert.equal(result.rank, 1);
    assert.equal(result.personalBest, false);
  });

  await t.test("at the next midnight only the new day's finishes count", async () => {
    t.mock.timers.tick(1);
    const board = await get("/leaderboard?period=today");
    assert.equal(board.entries.length, 1);
    assert.equal(board.entries[0].distanceM, 90);
    assert.ok(!("me" in board));
  });

  await t.test("unknown, empty and repeated periods return a consistent error", async () => {
    for (const period of ["week", "", "all&period=today"]) {
      const response = await fetch(`${base}/leaderboard?period=${period}`);
      assert.equal(response.status, 400);
      assert.deepEqual(await response.json(), { code: "invalid_period", message: "period must be all or today" });
    }
  });
});
