import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { test } from "node:test";
import webhook from "../api/zeffy-webhook.js";

const buyer = "test@example.invalid";
const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
process.env.GOOGLE_SERVICE_ACCOUNT_JSON = JSON.stringify({
  client_email: "test@example.invalid",
  private_key: privateKey.export({ type: "pkcs8", format: "pem" })
});

const roundCases = [
  ["Wild Card", "PLAYOFF_WILD_CARD_SPREADSHEET_ID"],
  ["Divisional Round", "PLAYOFF_DIVISIONAL_SPREADSHEET_ID"],
  ["AFC Championship", "PLAYOFF_AFC_CHAMPIONSHIP_SPREADSHEET_ID"]
];
const playoffDescription = "Playoffs 2026-2027 $25";
const regularDescription = "Buffalo Bills Regular Season 2026-Akron Rescue Cats";
const twoBoardWeeks = [11, 13, 14, 15, 16, 17, 18];
const regularWeeks = [1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18];

function question(question, answer) { return { question, answer }; }
function payment({ game, board, label = "Board #", description = playoffDescription, price = 25, itemQuestions = false, squares = "27", extra = [] }) {
  const questions = [
    question("Enter Square Number(s)", squares),
    ...(game === undefined ? [] : [question("Week #: Opponent", game)]),
    ...(board === undefined ? [] : [question(label, board)]),
    ...extra
  ];
  return { type: "payment.completed", data: {
    id: "synthetic-payment-id", status: "succeeded", currency: "usd",
    amount: price * 100 * squares.split(",").length, description,
    buyer: { email: buyer }, buyer_questions: itemQuestions ? [] : questions,
    items: [{ questions: itemQuestions ? questions : [] }]
  }};
}

async function setup(t, env, price, { pending = true } = {}) {
  const sheetId = "MOCK_" + env;
  process.env[env] = sheetId;
  t.after(() => { delete process.env[env]; });
  const rows = [1, 2].map(() => Array.from({ length: 100 }, (_, i) => [
    String(i + 1), pending ? "Pending" : "Available", "Test Buyer", buyer,
    "", "", "Zeffy", "", "", "", "", ""
  ]));
  const writes = [];
  const reads = [];
  const respond = data => Response.json(data);
  t.mock.method(globalThis, "fetch", async (url, options = {}) => {
    if (url === "https://oauth2.googleapis.com/token") return respond({ access_token: "fake" });
    const prefix = "https://sheets.googleapis.com/v4/spreadsheets/" + sheetId + "/";
    assert.ok(url.startsWith(prefix), "Unexpected network request or spreadsheet: " + url);
    const path = decodeURIComponent(url.slice(prefix.length));
    if (path === "values:batchUpdate") {
      const updates = JSON.parse(options.body).data;
      for (const update of updates) {
        const match = /^(Squares|'Squares 2')!B(\d+):L\d+$/.exec(update.range);
        assert.ok(match, "Unexpected write range " + update.range);
        const index = match[1] === "Squares" ? 0 : 1;
        rows[index][Number(match[2]) - 2].splice(1, 11, ...update.values[0]);
      }
      writes.push(updates);
      return respond({});
    }
    reads.push(path);
    if (/^values\/(Settings|'Settings 2')!B2$/.test(path)) return respond({ values: [[price]] });
    if (/^values\/(Squares|'Squares 2')!A2:L101$/.test(path)) return respond({ values: rows[path.includes("Squares 2") ? 1 : 0] });
    assert.fail("Unexpected read: " + path);
  });
  return { writes, reads, rows };
}

async function send(body) {
  const response = await webhook.fetch(new Request("https://example.invalid/webhook", {
    method: "POST", body: JSON.stringify(body)
  }));
  return { status: response.status, body: await response.json() };
}

async function verify(t, env, price, data, board = 1) {
  const { writes, rows, reads } = await setup(t, env, price);
  const result = await send(data);
  assert.equal(result.status, 200, JSON.stringify(result));
  assert.equal(result.body.success, true);
  assert.deepEqual(result.body.squares, [27]);
  assert.equal(result.body.amount, price);
  assert.equal(writes.length, 1);
  const tab = board === 2 ? "'Squares 2'" : "Squares";
  assert.equal(writes[0][0].range, tab + "!B28:L28");
  assert.ok(reads.includes("values/" + (board === 2 ? "'Settings 2'" : "Settings") + "!B2"));
  assert.equal(rows[board - 1][26][1], "Sold");
  assert.equal(rows[board - 1][26][8], data.data.id);
  assert.equal(rows[2 - board][26][1], "Pending");
  const replay = await send(data);
  assert.equal(replay.status, 200);
  assert.equal(replay.body.alreadyProcessed, true);
  assert.equal(writes.length, 1, "Replay must not write a second time");
}

for (const [game, env] of roundCases) {
  for (const board of [1, 2]) {
    test(game + " Board " + board + " accepts Board # and deduplicates replay", async t => {
      await verify(t, env, 25, payment({ game, board: "Board " + board }), board);
    });
  }
}
test("item-level Board # fallback", async t => {
  await verify(t, roundCases[0][1], 25, payment({ game: "Wild Card", board: "Board 2", itemQuestions: true }), 2);
});
test("legacy label on playoffs", async t => {
  await verify(t, roundCases[0][1], 25, payment({ game: "Wild Card", board: "Board 1", label: "Select Board Number" }));
});
for (const price of [50, 100]) {
  const env = "SUPER_BOWL_" + price + "_SPREADSHEET_ID";
  const description = (price === 50 ? "Buffalo Bills " : "") + "Super Bowl 2026-2027 $" + price;
  for (const game of [undefined, "Super Bowl", "Super Bowl $" + price]) {
    test("Super Bowl $" + price + " campaign, game " + game, async t => {
      await verify(t, env, price, payment({ game, description, price }));
    });
  }
}
for (const week of regularWeeks) {
  for (const board of twoBoardWeeks.includes(week) ? [1, 2] : [1]) {
    test("regular week " + week + " board " + board, async t => {
      await verify(t, "REGULAR_" + week + "_SPREADSHEET_ID", 25, payment({
        description: regularDescription, game: "Week " + week + ": Opponent",
        board: twoBoardWeeks.includes(week) ? "Board " + board : undefined, label: "Select Board Number"
      }), board);
    });
  }
}
for (const [game, env, description, price] of [
  ["Week 16: Christmas Games", "CHRISTMAS_SPREADSHEET_ID", regularDescription, 50],
  ["Week 12: Thanksgiving Games", "THANKSGIVING_SPREADSHEET_ID", regularDescription, 50],
  [undefined, "SEASON_LONG_SPREADSHEET_ID", "Season Long Football Squares", 50],
  ["Preseason 1", "PRESEASON_SPREADSHEET_ID", regularDescription, 25],
  ["Preseason 2", "PRESEASON_2_SPREADSHEET_ID", regularDescription, 25],
  ["Preseason 3", "PRESEASON_3_SPREADSHEET_ID", regularDescription, 25]
]) {
  test("existing special board " + env, async t => {
    await verify(t, env, price, payment({ game, description, price }));
  });
}
test("existing unconnected week 7 stays ignored", async t => {
  const { writes } = await setup(t, "REGULAR_7_SPREADSHEET_ID", 25);
  const result = await send(payment({ game: "Week 7", description: regularDescription }));
  assert.equal(result.body.ignored, true);
  assert.equal(writes.length, 0);
});
for (const [name, data, message] of [
  ["missing playoff board", payment({ game: "Wild Card" }), /Missing or invalid board/],
  ["invalid playoff board", payment({ game: "Wild Card", board: "Board 3" }), /Missing or invalid board/],
  ["conflicting labels", payment({ game: "Wild Card", board: "Board 1", extra: [question("Select Board Number", "Board 2")] }), /Conflicting board/],
  ["missing playoff round", payment({ board: "Board 1" }), /Missing or invalid playoff round/],
  ["invalid playoff round", payment({ game: "Week 17", board: "Board 1" }), /Missing or invalid playoff round/],
  ["Super Bowl price conflict", payment({ description: "Super Bowl 2026-2027 $100", game: "Super Bowl $50", price: 100 }), /do not match/],
  ["invalid super bowl board 2", payment({ description: "Super Bowl 2026-2027 $100", price: 100, board: "Board 2" }), /Board 2 is not available/],
]) {
  test(name + " fails closed", async t => {
    const { writes } = await setup(t, roundCases[0][1], 25);
    const result = await send(data);
    assert.equal(result.status, 500);
    assert.match(result.body.message, message);
    assert.equal(writes.length, 0);
  });
}
test("same payment already recorded on other board is not written again", async t => {
  const { writes, rows } = await setup(t, roundCases[0][1], 25);
  const data = payment({ game: "Wild Card", board: "Board 1" });
  rows[1][26][8] = data.data.id;
  const result = await send(data);
  assert.equal(result.body.alreadyProcessed, true);
  assert.equal(writes.length, 0);
});
test("expired or released reservation is not overwritten", async t => {
  const { writes } = await setup(t, roundCases[0][1], 25, { pending: false });
  const result = await send(payment({ game: "Wild Card", board: "Board 1" }));
  assert.equal(result.status, 500);
  assert.match(result.body.message, /not currently pending/);
  assert.equal(writes.length, 0);
});
test("incorrect amount does not write", async t => {
  const { writes } = await setup(t, roundCases[0][1], 25);
  const result = await send(payment({ game: "Wild Card", board: "Board 1", price: 50 }));
  assert.equal(result.status, 500);
  assert.match(result.body.message, /amount does not match/);
  assert.equal(writes.length, 0);
});
