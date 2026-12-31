
import crypto from "crypto";

const SHEET_NAME = "Squares";
const SETTINGS_SHEET_NAME = "Settings";
const TWO_BOARD_WEEKS = new Set([
  "regular11",
  "regular13",
  "regular14",
  "regular15",
  "regular16",
  "regular17",
  "regular18",
  "wildcard",
  "divisional",
  "afcchampionship"
]);


/*
=====================================================
BOARD DEFINITIONS
=====================================================
*/

const BOARDS = {
  christmas: {
    spreadsheetEnv: "CHRISTMAS_SPREADSHEET_ID",
    gameNames: [
      "christmas",
      "christmas special",
      "christmas football squares",
      "christmas special: december 25–26"
    ]
  },

  
    thanksgiving: {
    spreadsheetEnv: "THANKSGIVING_SPREADSHEET_ID",
    gameNames: [
      "thanksgiving",
      "thanksgiving special"
    ]
  },
  preseason1: {
    spreadsheetEnv: "PRESEASON_SPREADSHEET_ID",
    gameNames: [
      "preseason 1",
      "pre season 1",
      "preseason game 1",
      "pre season game 1"
    ]
  },
  
  preseason2: {
    spreadsheetEnv: "PRESEASON_2_SPREADSHEET_ID",
    gameNames: [
      "preseason 2",
      "pre season 2",
      "preseason game 2",
      "pre season game 2"
    ]
  },

  preseason3: {
    spreadsheetEnv: "PRESEASON_3_SPREADSHEET_ID",
    gameNames: [
      "preseason 3",
      "pre season 3",
      "preseason game 3",
      "pre season game 3"
    ]
  },

  seasonLong: {
    spreadsheetEnv: "SEASON_LONG_SPREADSHEET_ID",
    gameNames: [
      "season long",
      "season-long",
      "season long football squares",
      "season-long football squares"
    ]
  },

  regular1: {
    spreadsheetEnv: "REGULAR_1_SPREADSHEET_ID",
    gameNames: [
      "regular 1",
      "regular season 1",
      "regular season week 1",
      "week 1"
    ]
  },

  regular2: {
    spreadsheetEnv: "REGULAR_2_SPREADSHEET_ID",
    gameNames: [
      "regular 2",
      "regular season 2",
      "regular season week 2",
      "week 2"
    ]
  },

  regular3: {
    spreadsheetEnv: "REGULAR_3_SPREADSHEET_ID",
    gameNames: [
      "regular 3",
      "regular season 3",
      "regular season week 3",
      "week 3"
    ]
  },

  regular4: {
    spreadsheetEnv: "REGULAR_4_SPREADSHEET_ID",
    gameNames: [
      "regular 4",
      "regular season 4",
      "regular season week 4",
      "week 4"
    ]
  },

  regular5: {
    spreadsheetEnv: "REGULAR_5_SPREADSHEET_ID",
    gameNames: [
      "regular 5",
      "regular season 5",
      "regular season week 5",
      "week 5"
    ]
  },

  regular6: {
    spreadsheetEnv: "REGULAR_6_SPREADSHEET_ID",
    gameNames: [
      "regular 6",
      "regular season 6",
      "regular season week 6",
      "week 6"
    ]
  },

  regular8: {
    spreadsheetEnv: "REGULAR_8_SPREADSHEET_ID",
    gameNames: [
      "regular 8",
      "regular season 8",
      "regular season week 8",
      "week 8"
    ]
  },

  regular9: {
    spreadsheetEnv: "REGULAR_9_SPREADSHEET_ID",
    gameNames: [
      "regular 9",
      "regular season 9",
      "regular season week 9",
      "week 9"
    ]
  },

  regular10: {
    spreadsheetEnv: "REGULAR_10_SPREADSHEET_ID",
    gameNames: [
      "regular 10",
      "regular season 10",
      "regular season week 10",
      "week 10"
    ]
  },

  regular11: {
    spreadsheetEnv: "REGULAR_11_SPREADSHEET_ID",
    gameNames: [
      "regular 11",
      "regular season 11",
      "regular season week 11",
      "week 11"
    ]
  },

  regular12: {
    spreadsheetEnv: "REGULAR_12_SPREADSHEET_ID",
    gameNames: [
      "regular 12",
      "regular season 12",
      "regular season week 12",
      "week 12"
    ]
  },

  regular13: {
    spreadsheetEnv: "REGULAR_13_SPREADSHEET_ID",
    gameNames: [
      "regular 13",
      "regular season 13",
      "regular season week 13",
      "week 13"
    ]
  },

  regular14: {
    spreadsheetEnv: "REGULAR_14_SPREADSHEET_ID",
    gameNames: [
      "regular 14",
      "regular season 14",
      "regular season week 14",
      "week 14"
    ]
  },

  regular15: {
    spreadsheetEnv: "REGULAR_15_SPREADSHEET_ID",
    gameNames: [
      "regular 15",
      "regular season 15",
      "regular season week 15",
      "week 15"
    ]
  },

  regular16: {
    spreadsheetEnv: "REGULAR_16_SPREADSHEET_ID",
    gameNames: [
      "regular 16",
      "regular season 16",
      "regular season week 16",
      "week 16"
    ]
  },

  regular17: {
    spreadsheetEnv: "REGULAR_17_SPREADSHEET_ID",
    gameNames: [
      "regular 17",
      "regular season 17",
      "regular season week 17",
      "week 17"
    ]
  },

  regular18: {
    spreadsheetEnv: "REGULAR_18_SPREADSHEET_ID",
    gameNames: [
      "regular 18",
      "regular season 18",
      "regular season week 18",
      "week 18"
    ]
  },

  wildcard: {
    spreadsheetEnv: "PLAYOFF_WILD_CARD_SPREADSHEET_ID",
    gameNames: ["wild card","wild card","playoff wild card"]
  },

  divisional: {
    spreadsheetEnv: "PLAYOFF_DIVISIONAL_SPREADSHEET_ID",
    gameNames: ["divisional round","divisional","playoff divisional round"]
  },

  afcchampionship: {
    spreadsheetEnv: "PLAYOFF_AFC_CHAMPIONSHIP_SPREADSHEET_ID",
    gameNames: ["afc championship","afc championship","playoff afc championship"]
  },

  superbowl50: {
    spreadsheetEnv: "SUPER_BOWL_50_SPREADSHEET_ID",
    gameNames: ["super bowl $50","super bowl 50","super bowl 50"]
  },

  superbowl100: {
    spreadsheetEnv: "SUPER_BOWL_100_SPREADSHEET_ID",
    gameNames: ["super bowl $100","super bowl 100","super bowl 100"]
  }
};


/*
=====================================================
GOOGLE AUTH
=====================================================
*/

function base64Url(input) {
  return Buffer
    .from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}


function getGoogleCredentials() {

  const raw =
    process.env
      .GOOGLE_SERVICE_ACCOUNT_JSON;

  if (!raw) {
    throw new Error(
      "GOOGLE_SERVICE_ACCOUNT_JSON is missing."
    );
  }

  const credentials =
    JSON.parse(raw);

  if (
    !credentials.client_email ||
    !credentials.private_key
  ) {
    throw new Error(
      "Google credentials are incomplete."
    );
  }

  return credentials;
}


async function getGoogleAccessToken() {

  const credentials =
    getGoogleCredentials();

  const now =
    Math.floor(
      Date.now() / 1000
    );

  const header = {
    alg: "RS256",
    typ: "JWT"
  };

  const claims = {
    iss:
      credentials.client_email,

    scope:
      "https://www.googleapis.com/auth/spreadsheets",

    aud:
      "https://oauth2.googleapis.com/token",

    iat:
      now,

    exp:
      now + 3600
  };

  const unsignedToken =
    base64Url(
      JSON.stringify(header)
    ) +
    "." +
    base64Url(
      JSON.stringify(claims)
    );

  const privateKey =
    crypto.createPrivateKey({
      key:
        credentials.private_key,

      format:
        "pem"
    });

  const signature =
    crypto.sign(
      "RSA-SHA256",
      Buffer.from(
        unsignedToken
      ),
      privateKey
    );

  const jwt =
    unsignedToken +
    "." +
    base64Url(
      signature
    );

  const response =
    await fetch(
      "https://oauth2.googleapis.com/token",
      {
        method:
          "POST",

        headers: {
          "Content-Type":
            "application/x-www-form-urlencoded"
        },

        body:
          new URLSearchParams({
            grant_type:
              "urn:ietf:params:oauth:grant-type:jwt-bearer",

            assertion:
              jwt
          })
      }
    );

  const data =
    await response.json();

  if (
    !response.ok ||
    !data.access_token
  ) {
    throw new Error(
      data.error_description ||
      "Google authentication failed."
    );
  }

  return data.access_token;
}


/*
=====================================================
HELPERS
=====================================================
*/

function cleanText(value) {

  return String(
    value ?? ""
  ).trim();
}


function normalizeStatus(value) {

  return cleanText(value)
    .toLowerCase();
}


function getSpreadsheetId(
  board
) {

  const environmentName =
    board.spreadsheetEnv;

  const id =
    process.env[
      environmentName
    ];

  if (!id) {
    throw new Error(
      environmentName +
      " is missing."
    );
  }

  return id;
}


function findQuestionAnswer(
  questions,
  phrase
) {

  if (
    !Array.isArray(
      questions
    )
  ) {
    return "";
  }

  const target =
    phrase.toLowerCase();

  const match =
    questions.find(
      function(item) {

        return cleanText(
          item?.question
        )
          .toLowerCase()
          .includes(
            target
          );
      }
    );

  return cleanText(
    match?.answer
  );
}


function parseSquares(value) {

  const matches =
    cleanText(value)
      .match(/\d+/g) ||
    [];

  const squares =
    Array.from(
      new Set(
        matches
          .map(Number)
          .filter(
            function(number) {

              return (
                Number.isInteger(
                  number
                ) &&
                number >= 1 &&
                number <= 100
              );
            }
          )
      )
    )
      .sort(
        function(a, b) {
          return a - b;
        }
      );

  if (!squares.length) {
    throw new Error(
      "No valid square numbers were found in the Zeffy payment."
    );
  }

  return squares;
}


function normalizeGameName(
  value
) {

  return cleanText(value)
    .toLowerCase()
    .replace(/\s+/g, " ");
}


function findBoard(
  gameAnswer
) {

  const normalized =
    normalizeGameName(
      gameAnswer
    );

  if (normalized === "week 16: christmas games") {
    return { key: "christmas", config: BOARDS.christmas };
  }

  if (normalized === "week 12: thanksgiving games") {
  return {
    key: "thanksgiving",
    config: BOARDS.thanksgiving
  };
}
  const weekMatch = normalized.match(
  /^week\s*(1[0-8]|[1-9])(?:\b|:)/
);

if (weekMatch) {
  const weekNumber = Number(weekMatch[1]);
  const boardKey = `regular${weekNumber}`;

  if (BOARDS[boardKey]) {
    return {
      key: boardKey,
      config: BOARDS[boardKey]
    };
  }
}
  const entries =
    Object.entries(
      BOARDS
    );

  for (
    const [
      boardKey,
      board
    ]
    of entries
  ) {

    if (
      board.gameNames
        .some(
          function(name) {

            return (
              normalized ===
              name
            );
          }
        )
    ) {

      return {
        key:
          boardKey,

        config:
          board
      };
    }
  }

  return null;
}


/*
=====================================================
READ SETTINGS
=====================================================
*/

async function getPricePerSquare(
  token,
  board,
  boardNumber = 1
) {

  const spreadsheetId =
    getSpreadsheetId(
      board
    );

  const range =
    encodeURIComponent(
`${boardNumber === 2 ? "'Settings 2'" : SETTINGS_SHEET_NAME}!B2`    );

  const url =
    "https://sheets.googleapis.com/v4/spreadsheets/" +
    spreadsheetId +
    "/values/" +
    range;

  const response =
    await fetch(
      url,
      {
        headers: {
          Authorization:
            "Bearer " +
            token
        },

        cache:
          "no-store"
      }
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data?.error?.message ||
      "Could not read the board price."
    );
  }

  const price =
    Number(
      data?.values?.[0]?.[0]
    );

  if (
    !Number.isFinite(price) ||
    price <= 0
  ) {
    throw new Error(
      "The price per square in Settings!B2 is invalid."
    );
  }

  return price;
}


/*
=====================================================
READ SQUARES
=====================================================
*/

async function getAllRows(
  token,
  board,
  boardNumber = 1
) {

  const spreadsheetId =
    getSpreadsheetId(
      board
    );

  const range =
    encodeURIComponent(
`${boardNumber === 2 ? "'Squares 2'" : SHEET_NAME}!A2:L101`    );

  const url =
    "https://sheets.googleapis.com/v4/spreadsheets/" +
    spreadsheetId +
    "/values/" +
    range;

  const response =
    await fetch(
      url,
      {
        headers: {
          Authorization:
            "Bearer " +
            token
        },

        cache:
          "no-store"
      }
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data?.error?.message ||
      "Could not read the Squares sheet."
    );
  }

  const sourceRows =
    data.values || [];

  const rows = [];

  for (
    let index = 0;
    index < 100;
    index++
  ) {

    const source =
      sourceRows[index] || [];

    rows.push([
      source[0] ||
        String(index + 1),

      source[1] || "",
      source[2] || "",
      source[3] || "",
      source[4] || "",
      source[5] || "",
      source[6] || "",
      source[7] || "",
      source[8] || "",
      source[9] || "",
      source[10] || "",
      source[11] || ""
    ]);
  }

  return rows;
}


/*
=====================================================
UPDATE SQUARES
=====================================================
*/

async function batchUpdateRows(
  token,
  board,
  updates
) {

  if (!updates.length) {
    return;
  }

  const spreadsheetId =
    getSpreadsheetId(
      board
    );

  const url =
    "https://sheets.googleapis.com/v4/spreadsheets/" +
    spreadsheetId +
    "/values:batchUpdate";

  const response =
    await fetch(
      url,
      {
        method:
          "POST",

        headers: {
          Authorization:
            "Bearer " +
            token,

          "Content-Type":
            "application/json"
        },

        body:
          JSON.stringify({
            valueInputOption:
              "RAW",

            data:
              updates
          })
      }
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data?.error?.message ||
      "Could not update the Squares sheet."
    );
  }
}


/*
=====================================================
PROCESS ZEFFY PAYMENT
=====================================================
*/

async function processPayment(
  payment,
  board,
  boardNumber = 1
) {

  const googleToken =
    await getGoogleAccessToken();

  const paymentId =
    cleanText(
      payment?.id
    );

  const paymentStatus =
    cleanText(
      payment?.status
    ).toLowerCase();

  const currency =
    cleanText(
      payment?.currency
    ).toLowerCase();

  const buyerEmail =
    cleanText(
      payment?.buyer?.email
    ).toLowerCase();

  const amountCents =
    Number(
      payment?.amount
    );

const squareAnswer =
  findQuestionAnswer(
    payment?.buyer_questions,
    "square number"
  ) ||
  findQuestionAnswer(
    payment?.items?.[0]?.questions,
    "square number"
  );

  const squares =
    parseSquares(
      squareAnswer
    );


  if (!paymentId) {
    throw new Error(
      "Zeffy payment ID is missing."
    );
  }


  if (
    paymentStatus !==
    "succeeded"
  ) {
    throw new Error(
      "The Zeffy payment is not successful."
    );
  }


  if (
    currency !==
    "usd"
  ) {
    throw new Error(
      "The Zeffy payment currency is not USD."
    );
  }


  if (!buyerEmail) {
    throw new Error(
      "The Zeffy buyer email is missing."
    );
  }


  const pricePerSquare =
    await getPricePerSquare(
      googleToken,
      board,
      boardNumber
    );


  const expectedCents =
    Math.round(
      squares.length *
      pricePerSquare *
      100
    );


  if (
    amountCents !==
    expectedCents
  ) {

    throw new Error(
      "Zeffy payment amount does not match the selected squares."
    );
  }


  const rows =
    await getAllRows(
      googleToken,
      board,
      boardNumber
    );


  /*
  Duplicate protection.
  */

  const hasTwoBoards = Object.entries(BOARDS).some(
  ([key, config]) =>
    config === board && TWO_BOARD_WEEKS.has(key)
);

let duplicateCheckRows = [...rows];

if (hasTwoBoards) {
  const otherBoardRows = await getAllRows(
    googleToken,
    board,
    boardNumber === 1 ? 2 : 1
  );

  duplicateCheckRows.push(...otherBoardRows);
}

const alreadyRecorded = duplicateCheckRows.some(
  row => cleanText(row[8]) === paymentId
);


  if (
    alreadyRecorded
  ) {

    return {
      success:
        true,

      alreadyProcessed:
        true,

      paymentId:
        paymentId,

      squares:
        squares
    };
  }


  /*
  Verify pending reservation.
  */

  squares.forEach(
    function(squareNumber) {

      const row =
        rows[
          squareNumber - 1
        ];

      const status =
        normalizeStatus(
          row[1]
        );

      const reservedEmail =
        cleanText(
          row[3]
        ).toLowerCase();


      if (
        status !==
        "pending"
      ) {

        throw new Error(
          "Square " +
          squareNumber +
          " is not currently pending."
        );
      }


      if (
        reservedEmail !==
        buyerEmail
      ) {

        throw new Error(
          "Square " +
          squareNumber +
          " belongs to a different reservation email."
        );
      }
    }
  );


  /*
  Mark Sold + Zeffy + Paid.
  */

  const paymentDate =
    new Date()
      .toISOString();

  const updates = [];


  squares.forEach(
    function(squareNumber) {

      const row =
        rows[
          squareNumber - 1
        ];

      const sheetRow =
        squareNumber + 1;


      updates.push({

        range:
`${boardNumber === 2 ? "'Squares 2'" : SHEET_NAME}!B${sheetRow}:L${sheetRow}`,
        values: [[

          "Sold",

          row[2] || "",

          row[3] || "",

          row[4] || "",

          row[5] || "",

          "Zeffy",

          "Paid",

          paymentId,

          pricePerSquare,

          paymentDate,

          row[11] || ""

        ]]
      });
    }
  );


  await batchUpdateRows(
    googleToken,
    board,
    updates
  );


  return {
    success:
      true,

    paymentId:
      paymentId,

    squares:
      squares,

    amount:
      expectedCents /
      100
  };
}


/*
=====================================================
ZEFFY WEBHOOK
=====================================================
*/

export default {

  async fetch(request) {


    /*
    Browser health check.
    */

    if (
      request.method !==
      "POST"
    ) {

      return Response.json(
        {
          success:
            true,

          message:
            "Zeffy webhook endpoint is active."
        },
        {
          status:
            200
        }
      );
    }


    try {

      const body =
        await request.json();


      console.log(
        "ZEFFY WEBHOOK RECEIVED:",
        JSON.stringify(
          body
        )
      );


      /*
      Ignore anything except
      completed payments.
      */

      if (
        cleanText(
          body?.type
        ) !==
        "payment.completed"
      ) {

        return Response.json(
          {
            success:
              true,

            ignored:
              true,

            reason:
              "Not a payment.completed event."
          },
          {
            status:
              200
          }
        );
      }


      const payment =
        body?.data;


      if (!payment) {

        throw new Error(
          "Zeffy payment data is missing."
        );
      }


   const gameAnswer =
  findQuestionAnswer(
    payment?.buyer_questions,
    "week #: opponent"
  ) ||
  findQuestionAnswer(
    payment?.items?.[0]?.questions,
    "week #: opponent"
  );

const description =
  cleanText(
    payment?.description
  ).toLowerCase();

let matchedBoard =
  findBoard(
    gameAnswer
  );

// Each Super Bowl price has its own dedicated Zeffy campaign.
// A missing or generic Super Bowl selection can be resolved from its
// explicit campaign title (never infer the board from payment amount).
const superBowlCampaign = description.match(
  /^(?:buffalo bills )?super bowl(?: 2026[-–—]2027)?\s+\$(50|100)$/
);
if (superBowlCampaign) {
  const key = `superbowl${superBowlCampaign[1]}`;
  if (matchedBoard && matchedBoard.key !== key) {
    throw new Error("Super Bowl campaign and game selection do not match.");
  }
  if (!matchedBoard) {
    const game = normalizeGameName(gameAnswer);
    if (game && game !== "super bowl") {
      throw new Error("Invalid Super Bowl game selection. Manual review required.");
    }
    matchedBoard = { key, config: BOARDS[key] };
  }
}

// A playoff campaign must explicitly identify one of the three rounds.
if (/^playoffs 2026[-–—]2027 \$25$/.test(description) &&
    !["wildcard", "divisional", "afcchampionship"].includes(matchedBoard?.key)) {
  throw new Error("Missing or invalid playoff round. Manual review required.");
}


/*
Season-Long uses its own dedicated
Zeffy campaign, so it does not need
a "Which Game?" answer.

If the Zeffy payment description
identifies the Season-Long campaign,
route it directly to Season-Long.
*/
    
if (
  !matchedBoard &&
  description.includes(
    "season long"
  )
) {
  matchedBoard = {
    key:
      "seasonLong",

    config:
      BOARDS.seasonLong
  };
}


      /*
      Ignore boards we have not
      connected yet.
      */

      if (!matchedBoard) {

        console.log(
          "ZEFFY PAYMENT IGNORED - GAME:",
          gameAnswer
        );


        return Response.json(
          {
            success:
              true,

            ignored:
              true,

            reason:
              "This board has not been connected to the Zeffy webhook yet."
          },
          {
            status:
              200
          }
        );
      }


      // Regular-season forms use "Select Board Number"; playoff forms
      // use "Board #". Preserve both labels and reject conflicting answers.
      const boardAnswers = [
        payment?.buyer_questions,
        payment?.items?.[0]?.questions
      ].flatMap(questions => [
        findQuestionAnswer(questions, "select board number"),
        findQuestionAnswer(questions, "board #")
      ]).map(normalizeGameName).filter(Boolean);

      if (new Set(boardAnswers).size > 1) {
        throw new Error("Conflicting board selections. Manual review required.");
      }

      const boardAnswer = boardAnswers[0] || "";

const hasTwoBoards =
  TWO_BOARD_WEEKS.has(matchedBoard.key);

let boardNumber = 1;

if (normalizeGameName(boardAnswer) === "board 2") {
  if (!hasTwoBoards) {
    throw new Error(
      "Board 2 is not available for this game."
    );
  }

  boardNumber = 2;

} else if (
  normalizeGameName(boardAnswer) !== "board 1" &&
  (hasTwoBoards || boardAnswer)
) {
  throw new Error(
    "Missing or invalid board selection. Manual review required."
  );
}

const result =
  await processPayment(
    payment,
    matchedBoard.config,
    boardNumber
  );


      console.log(
        "ZEFFY PAYMENT PROCESSED:",
        matchedBoard.key,
        JSON.stringify(
          result
        )
      );


      return Response.json(
        result,
        {
          status:
            200
        }
      );


    } catch (error) {

      console.error(
        "ZEFFY WEBHOOK ERROR:",
        error
      );


      return Response.json(
        {
          success:
            false,

          message:
            error?.message ||
            String(error)
        },
        {
          status:
            500
        }
      );
    }
  }
};

