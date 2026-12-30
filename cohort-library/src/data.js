// ── EDIT THIS FILE: add resources exactly as posted in Discord ─────────────
// video: full YouTube link (thumbnail + embedded player are automatic)
// type:  Video | Book | Link | Snippet | Career
export const DISCORD_URL = "https://discord.com/"; // ← your invite link

const yt = (id, list) => `https://www.youtube.com/watch?v=${id}${list ? `&list=${list}` : ""}`;
const thumb = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
const img = (id) => `https://images.unsplash.com/${id}?q=80&w=1200&auto=format&fit=crop`;

export const cohorts = [
  { id:"data", name:"Data Engineering", short:"Data", color:"#7CF29C", weekday:5, hour:19,
    blurb:"Books, articles, docs, tutorial videos and blogs for each sprint — your go-to digital library for the cohort.",
    channel:"#📚-learning-resources", members:"" },
  { id:"uiux", name:"UI/UX Design", short:"UI/UX", color:"#FFB224", weekday:6, hour:18,
    blurb:"Design resources, tutorials and notes for the UI/UX cohort — added by admin as classes happen.",
    channel:"#📚-learning-resources", members:"" },
  { id:"rustbridge", name:"RustBridge", short:"Rust", color:"#6EA8FF", weekday:3, hour:20,
    blurb:"RustBridge resources, docs and notes — added by admin as classes happen.",
    channel:"#📚-learning-resources", members:"" },
];

const R = (o) => ({ cohort:"data", tags:[], notes:[], ...o });
export const sessions = [
  R({ id:17, no:"RECAP", title:"Week 2 Quick Recap — Data Structures in Python", date:"Nov 19, 2026", level:"Video · Python",
    img:thumb("h54OmVE5sNA"), video:yt("h54OmVE5sNA"), tags:["python","recap","data-structures"] }),
  R({ id:16, no:"W2·P2", title:"Data Engineering Sprint 1 — Week 2, Part 2", date:"Oct 31, 2026", level:"Video · Sprint 1",
    img:thumb("QUEj_Fu1njM"), video:yt("QUEj_Fu1njM"), tags:["sprint-1","week-2"] }),
  R({ id:15, no:"W2·P1", title:"Data Engineering Sprint 1 — Week 2, Part 1", date:"Oct 28, 2026", level:"Video · Sprint 1",
    img:thumb("v9z99fihX_4"), video:yt("v9z99fihX_4"), tags:["sprint-1","week-2"] }),
  R({ id:14, no:"W1·END", title:"Data Engineering — Week 1, Last Part", date:"Oct 24, 2026", level:"Video · Sprint 1",
    img:thumb("FSX_fjjmpGU"), video:yt("FSX_fjjmpGU"), tags:["sprint-1","week-1"] }),
  R({ id:13, no:"PART 2", title:"Part 2 — class recording", date:"Oct 24, 2026", level:"Video",
    img:thumb("oPRXFsKX1Zg"), video:yt("oPRXFsKX1Zg"), tags:["class-recording"] }),
  R({ id:12, no:"PART 1", title:"Part 1 — class recording", date:"Oct 24, 2026", level:"Video",
    img:thumb("hvMO1EzPrp4"), video:yt("hvMO1EzPrp4"), tags:["class-recording"] }),
  R({ id:11, no:"SNIPPET", title:"Create RSA private & public key (OpenSSL)", date:"Oct 23, 2026", level:"Snippet · Snowflake key-pair auth",
    img:img("photo-1526374965328-7f61d4dc18c5"), video:"https://discord.com/",
    tags:["openssl","security","keys"],
    notes:["Private key:\nopenssl genrsa 2048 | openssl pkcs8 -topk8 -inform PEM -out rsa_key.p8 -nocrypt",
           "Public key:\nopenssl rsa -in rsa_key.p8 -pubout -out rsa_key.pub"] }),
  R({ id:10, no:"DAY 4", title:"Day 4 — Sprint 1, Week 1, Part 1", date:"Oct 20, 2026", level:"Video · Sprint 1",
    img:thumb("eSxYl-4UQAA"), video:yt("eSxYl-4UQAA"), tags:["sprint-1","week-1"] }),
  R({ id:9, no:"PYTHON", title:"Python Tutorial for Beginners — Corey Schafer (playlist)", date:"Oct 13, 2026", level:"Video · Playlist",
    img:thumb("YYXdXT2l-Gg"), video:yt("YYXdXT2l-Gg","PL-osiE80TeTt2d9bfVyTiXJA-UTHn6WwU"), tags:["python","beginners","playlist"],
    notes:["Shared in Discord as the Python learning resource: install & setup, then fundamentals. Work through the playlist in order."] }),
  R({ id:8, no:"DAY 3", title:"Day 3 — Snowflake RBAC and Control", date:"Oct 8, 2026", level:"Video · Snowflake",
    img:thumb("9g9ERcw-ogE"), video:yt("9g9ERcw-ogE"), tags:["snowflake","rbac"] }),
  R({ id:7, no:"BOOK", title:"Fundamentals of Data Engineering — Joe Reis & Matt Housley (PDF)", date:"Oct 7, 2026", level:"Book · PDF · 6.52 MB",
    img:img("photo-1544716278-ca5e3f4abd8c"), video:"https://discord.com/",
    tags:["book","data-engineering","pdf"],
    notes:["PDF shared in #📚-learning-resources on Discord (6.52 MB). Plan and build robust data systems."] }),
  R({ id:6, no:"BOOK", title:"Learning Git — A Hands-On and Visual Guide to the Basics of Git, Anna Skoulikari (PDF)", date:"Oct 7, 2026", level:"Book · PDF · 18.61 MB",
    img:img("photo-1555066931-4365d14bab8c"), video:"https://discord.com/",
    tags:["book","git","pdf"],
    notes:["PDF shared in #📚-learning-resources on Discord (18.61 MB)."] }),
  R({ id:5, no:"DAY 2", title:"Day 2 — Snowflake & SQL Basics", date:"Oct 7, 2026", level:"Video · Snowflake",
    img:thumb("zgzVx6BQc8Q"), video:yt("zgzVx6BQc8Q"), tags:["snowflake","sql"] }),
  R({ id:4, no:"CAREER", title:"LinkedIn Malayalam Tutorial — Profile Tips (CRYPTO MONKEY)", date:"Oct 6, 2026", level:"Video · Career",
    img:thumb("EB942SfI-ew"), video:yt("EB942SfI-ew","PLqSLvFA4I7fvxSsYSAMQAuVllwWYW69nK"), tags:["linkedin","career"] }),
  R({ id:3, no:"SETUP", title:"Snowflake Student Trial Signup", date:"Oct 6, 2026", level:"Link · Setup",
    img:img("photo-1551288049-bebda4e38f71"), video:"https://signup.snowflake.com/?trial=student",
    tags:["snowflake","setup","trial"],
    notes:["Choose region: AWS — US Oregon.","Provide any company and any role you wish during signup."] }),
  R({ id:2, no:"DAY 1", title:"Day 1 — Data Engineering Basics", date:"Oct 6, 2026", level:"Video · Start here",
    img:thumb("BZwJvYdmlEU"), video:yt("BZwJvYdmlEU"), tags:["basics","day-1"] }),
  R({ id:1, no:"SETUP", title:"Install SQL Server 2019 Step by Step — Developer Edition (kudvenkat)", date:"Oct 5, 2026", level:"Video · SQL Server",
    img:thumb("7GVFYt6_ZFM"), video:yt("7GVFYt6_ZFM","PL08903FB7ACA1C2FB"), tags:["sql-server","setup"] }),
];
