
import crypto from "crypto";
import safety from "../lib/board-safety.cjs";
const {withBoardLock,recordFailure,clearFailure,sheetsFetch}=safety;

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
  const tokens=cleanText(value).split(/[,;\s]+/).filter(Boolean);
  if (!tokens.length || tokens.some(x=>!/^\d{1,3}$/.test(x)||Number(x)<1||Number(x)>100))
    throw Error("Invalid square numbers. Manual review required.");
  const squares=tokens.map(Number);
  if(new Set(squares).size!==squares.length) throw Error("Duplicate square numbers.");
  return squares.sort((a,b)=>a-b);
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

function sheetRange(tab, cells) {
  return (tab.includes(" ") ? "'" + tab + "'" : tab)+"!"+cells;
}
function squareTab(number) {return number===2?"Squares 2":"Squares";}
function settingsTab(number) {return number===2?"Settings 2":"Settings";}
async function readBoard(token, board, boardNumber, hasTwoBoards) {
  const ranges=[sheetRange(settingsTab(boardNumber),"B2"),sheetRange(squareTab(boardNumber),"A2:L101")];
  if(hasTwoBoards) ranges.push(sheetRange(squareTab(boardNumber===1?2:1),"A2:L101"));
  const query=new URLSearchParams();
  for(const range of ranges)query.append("ranges",range);
  const url="https://sheets.googleapis.com/v4/spreadsheets/"+getSpreadsheetId(board)+"/values:batchGet?"+query;
  const response=await sheetsFetch(url,{headers:{Authorization:"Bearer "+token},cache:"no-store"});
  const data=await response.json();
  if(!response.ok)throw Error(data?.error?.message||"Could not read board.");
  if(data.valueRanges?.length!==ranges.length)throw Error("Incomplete spreadsheet read.");
  const price=Number(data.valueRanges[0].values?.[0]?.[0]);
  if(!Number.isFinite(price)||price<=0)throw Error("Invalid board price.");
  function rows(range) {
    const values=range.values||[];
    if(values.length!==100||values.some((r,i)=>Number(r[0])!==i+1))
      throw Error("Invalid or incomplete square numbering. Manual review required.");
    return values;
  }
  return {price,rows:rows(data.valueRanges[1]),otherRows:hasTwoBoards?rows(data.valueRanges[2]):[]};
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

function questionAnswers(payment, phrases) {
  const groups=[payment.buyer_questions,...(payment.items||[]).map(i=>i.questions)];
  const answers=groups.flatMap(qs=>Array.isArray(qs)?qs.filter(q=>phrases.some(p=>normalizeGameName(q.question).includes(p))).map(q=>cleanText(q.answer)):[]).filter(Boolean);
  const unique=[...new Map(answers.map(x=>[normalizeGameName(x),x])).values()];
  if(unique.length>1)throw Error("Conflicting "+phrases[0]+" answers. Manual review required.");
  return unique[0]||"";
}
function routePayment(payment) {
  const game=questionAnswers(payment,["week #: opponent","which game","playoff round"]);
  const boardAnswer=normalizeGameName(questionAnswers(payment,["select board number","board #"]));
  const squareAnswer=questionAnswers(payment,["square number"]);
  const description=normalizeGameName(payment.description);
  const regular=payment.campaign_id==="186267a9-006f-4bcc-b5bb-435b3e5bffc8"||description==="buffalo bills regular season 2026-akron rescue cats";
  const playoffs=/^playoffs 2026[-–—]2027 \$25$/.test(description)||Boolean(process.env.ZEFFY_PLAYOFF_CAMPAIGN_ID&&payment.campaign_id===process.env.ZEFFY_PLAYOFF_CAMPAIGN_ID);
  const superBowl=description.match(/^(?:buffalo bills )?super bowl(?: 2026[-–—]2027)?\s+\$(50|100)$/)||
    [50,100].map(price=>process.env["ZEFFY_SUPER_BOWL_"+price+"_CAMPAIGN_ID"]===payment.campaign_id&&payment.campaign_id?[null,String(price)]:null).find(Boolean);
  const holiday=/^buffalo bills regular season 2026\s*-\s*akron rescue cats[- ]holiday$/.test(description);
  const preseason=/^buffalo bills pre[- ]season 2026\s*-\s*akron rescue cats$/.test(description);
  const seasonLong=/season[- ]long/.test(description);
  let matched=findBoard(game);
  if(superBowl){
    const key="superbowl"+superBowl[1];
    if((matched&&matched.key!==key)||(!matched&&game&&normalizeGameName(game)!=="super bowl"))
      throw Error("Super Bowl campaign and game selection do not match.");
    matched={key,config:BOARDS[key]};
  } else if(playoffs){
    if(!["wildcard","divisional","afcchampionship"].includes(matched?.key))throw Error("Missing or invalid playoff round. Manual review required.");
  } else if(seasonLong){
    if(matched&&matched.key!=="seasonLong")throw Error("Season-long campaign and game selection do not match.");
    matched={key:"seasonLong",config:BOARDS.seasonLong};
  } else if(holiday){
    if(!["christmas","thanksgiving"].includes(matched?.key))throw Error("Missing or invalid holiday game. Manual review required.");
  } else if(preseason){
    if(!/^preseason[123]$/.test(matched?.key||""))throw Error("Missing or invalid preseason game. Manual review required.");
  } else if(regular){
    if(matched&&/^(wildcard|divisional|afcchampionship|superbowl|seasonLong)/.test(matched.key))throw Error("Regular campaign and game selection do not match.");
    if(!matched&&normalizeGameName(game)==="week 7")return null;
  } else {
    if(game||squareAnswer||boardAnswer||/football squares|playoffs|super bowl|regular season/.test(description))
      throw Error("Unrecognized football campaign. Manual review required.");
    return null;
  }
  if(!matched)throw Error("Missing or invalid game selection. Manual review required.");
  const hasTwoBoards=TWO_BOARD_WEEKS.has(matched.key);
  if(boardAnswer==="board 2"&&!hasTwoBoards)throw Error("Board 2 is not available for this game.");
  if((hasTwoBoards||boardAnswer)&&!["board 1","board 2"].includes(boardAnswer))
    throw Error("Missing or invalid board selection. Manual review required.");
  return {...matched,hasTwoBoards,boardNumber:boardAnswer==="board 2"?2:1,squares:parseSquares(squareAnswer)};
}

async function processPayment(payment, route) {
  const paymentId=cleanText(payment.id), email=normalizeGameName(payment.buyer?.email);
  const name=[payment.buyer?.first_name,payment.buyer?.last_name].map(cleanText).filter(Boolean).join(" ")||cleanText(payment.buyer?.company_name);
  const phone=questionAnswers(payment,["phone number"]);
  if(!paymentId||!email)throw Error("Missing payment ID or buyer email.");
  if(payment.status!=="succeeded"||normalizeGameName(payment.currency)!=="usd")throw Error("Payment is not a successful USD payment.");
  if(payment.refund_status&&payment.refund_status!=="none"||payment.dispute)throw Error("Refunded or disputed payment requires review.");
  return withBoardLock(getSpreadsheetId(route.config),async()=>{
    const token=await getGoogleAccessToken();
    const {price,rows,otherRows}=await readBoard(token,route.config,route.boardNumber,route.hasTwoBoards);
    const fixedPrice=route.key==="superbowl50"?50:route.key==="superbowl100"?100:route.hasTwoBoards&&["wildcard","divisional","afcchampionship"].includes(route.key)?25:null;
    if(fixedPrice!==null&&price!==fixedPrice)throw Error("Campaign price and spreadsheet price do not match.");
    const expected=Math.round(route.squares.length*price*100);
    if(Number(payment.amount)!==expected)throw Error("Zeffy payment amount does not match the selected squares.");
    if(otherRows.some(row=>cleanText(row[8])===paymentId)||rows.some((r,i)=>cleanText(r[8])===paymentId&&!route.squares.includes(i+1)))
      throw Error("Payment ID is already recorded on an unexpected square. Manual review required.");
    const updates=[];
    const paymentDate=Number.isFinite(Number(payment.created))&&Number(payment.created)>0?new Date(Number(payment.created)*1000).toISOString():new Date().toISOString();
    for(const square of route.squares){
      const row=rows[square-1], status=normalizeStatus(row[1]), owner=normalizeGameName(row[3]);
      const ref=cleanText(row[8]), method=normalizeGameName(row[6]), paid=normalizeGameName(row[7])==="paid";
      if(ref===paymentId&&status==="sold"&&method==="zeffy"&&paid&&owner===email)continue;
      if(ref||paid||status==="sold")throw Error("Square "+square+" is already paid or sold. Manual review required.");
      const pending=status==="pending"&&owner===email&&(!method||method==="zeffy");
      const available=(status==="available"||status==="")&&row.slice(2,12).every(x=>!cleanText(x));
      if(!pending&&!available)throw Error("Square "+square+" has a conflicting reservation or status. Manual review required.");
      if(!pending&&!name)throw Error("Direct purchase is missing buyer name.");
      updates.push({range:sheetRange(squareTab(route.boardNumber),"B"+(square+1)+":L"+(square+1)),values:[[
        "Sold",pending?row[2]||name:name,email,pending?row[4]||phone:phone,pending?row[5]||"": "",
        "Zeffy","Paid",paymentId,price,paymentDate,pending?row[11]||"":""
      ]]});
    }
    await batchUpdateRows(token,route.config,updates);
    return {success:true,alreadyProcessed:updates.length===0,paymentId,squares:route.squares,amount:expected/100};
  });
}
function verifySignature(request,raw) {
  const secret=process.env.ZEFFY_WEBHOOK_SIGNING_SECRET;
  if(!secret)throw Error("Zeffy webhook signing secret is not configured.");
  const header=request.headers.get("Zeffy-Signature")||"";
  const parts=Object.fromEntries(header.split(",").map(x=>x.trim().split("=")));
  if(!/^\d+$/.test(parts.t||"")||!/^([0-9a-f]{64})$/i.test(parts.v1||"")||Math.abs(Date.now()/1000-Number(parts.t))>300)return false;
  const digest=crypto.createHmac("sha256",secret).update(parts.t+"."+raw).digest();
  return crypto.timingSafeEqual(digest,Buffer.from(parts.v1,"hex"));
}
export default {
  async fetch(request) {
    if(request.method!=="POST")return Response.json({success:true,message:"Zeffy webhook endpoint is active."});
    let event,route;
    try {
      const raw=await request.text();
      if(!verifySignature(request,raw))return Response.json({success:false,message:"Invalid webhook signature."},{status:401});
      event=JSON.parse(raw);
      if(event.type!=="payment.completed")return Response.json({success:true,ignored:true});
      if(!event.data)throw Error("Zeffy payment data is missing.");
      route=routePayment(event.data);
      if(!route){console.info("ZEFFY NON-BOARD PAYMENT IGNORED",event.id,event.data.campaign_id);return Response.json({success:true,ignored:true});}
      const result=await processPayment(event.data,route);
      await clearFailure(event.id||event.data.id);
      console.info("ZEFFY PAYMENT PROCESSED",event.id,route.key,route.boardNumber,result.squares);
      return Response.json(result);
    }catch(error){
      const id=event?.id||event?.data?.id;
      const details={eventId:id,paymentId:event?.data?.id,campaignId:event?.data?.campaign_id,game:route?.key,board:route?.boardNumber,squares:route?.squares,amount:event?.data?.amount,reason:error.message,at:new Date().toISOString()};
      console.error("ZEFFY PAYMENT REVIEW REQUIRED",JSON.stringify(details));
      if(id)try{await recordFailure(id,details);}catch{console.error("ZEFFY REVIEW STORAGE FAILED",id);}
      return Response.json({success:false,message:error.message},{status:500});
    }
  }
};
