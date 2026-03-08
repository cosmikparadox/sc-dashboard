import { useState, useEffect, useRef } from "react";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend, Cell,
  ScatterChart, Scatter, ZAxis,
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
} from "recharts";
import * as THREE from "three";
import * as d3 from "d3";

const FONTS = `@import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Mono:wght@400;500&family=DM+Sans:wght@300;400;500;600&display=swap');`;

function useBreakpoint() {
  const [w, setW] = useState(typeof window !== "undefined" ? window.innerWidth : 1200);
  useEffect(() => {
    const fn = () => setW(window.innerWidth);
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);
  return { w, isMobile: w < 640, isTablet: w < 960 };
}

const C = {
  bg:      "#05080f",
  surface: "#0b1120",
  card:    "#0e1628",
  border:  "#1a2540",
  teal:    "#00e5b0",
  blue:    "#4b8cff",
  purple:  "#a06fff",
  amber:   "#ffb444",
  red:     "#ff5b5b",
  text:    "#e8eef8",
  muted:   "#7a8aaa",
  faint:   "#2a3550",
};

/* ══════════════════════════════════════════════════════════════════════════════
   DATA
══════════════════════════════════════════════════════════════════════════════ */

const TAM = [
  { seg:"AI in SC",          s25:11.0, s30:43.0, cagr:35.7, c:C.teal   },
  { seg:"SC ESG / Carbon",   s25:2.5,  s30:9.0,  cagr:29.0, c:C.teal   },
  { seg:"SC Analytics",      s25:10.0, s30:22.0, cagr:17.4, c:C.blue   },
  { seg:"WMS",               s25:5.2,  s30:12.5, cagr:16.4, c:C.blue   },
  { seg:"SC Visibility",     s25:3.3,  s30:10.0, cagr:15.0, c:C.blue   },
  { seg:"SC Compliance",     s25:5.0,  s30:15.0, cagr:21.0, c:C.purple },
  { seg:"SC Planning",       s25:9.0,  s30:17.5, cagr:12.0, c:C.purple },
  { seg:"TMS",               s25:17.0, s30:40.0, cagr:13.0, c:C.amber  },
  { seg:"Trade Compliance",  s25:1.95, s30:4.5,  cagr:9.0,  c:C.amber  },
];

const VC_DATA = [
  { year:"2018", funding:3.8  }, { year:"2019", funding:5.2  },
  { year:"2020", funding:7.8  }, { year:"2021", funding:25.6 },
  { year:"2022", funding:13.0 }, { year:"2023", funding:2.9  },
  { year:"2024", funding:9.5  }, { year:"2025E",funding:12.0 },
];

const VC_SECTORS = [
  { s:"AI / Agentic SC",      pct:25, c:C.teal   },
  { s:"Freight Tech",         pct:22, c:C.blue   },
  { s:"Risk / Compliance",    pct:18, c:C.purple },
  { s:"Sustainability",       pct:16, c:C.amber  },
  { s:"Planning / Analytics", pct:11, c:"#ff8870"},
  { s:"Robotics / Auto",      pct:8,  c:C.muted  },
];

const UNICORNS = [
  { name:"project44",  rev:210,  raised:912, val:2.7, growth:40,  eff:0.23 },
  { name:"FourKites",  rev:115,  raised:292, val:1.0, growth:22,  eff:0.39 },
  { name:"Altana AI",  rev:40,   raised:343, val:1.0, growth:150, eff:0.12 },
  { name:"Interos",    rev:39.7, raised:224, val:1.0, growth:50,  eff:0.18 },
  { name:"EcoVadis",   rev:162,  raised:400, val:1.0, growth:59,  eff:0.41 },
  { name:"Assent",     rev:60,   raised:497, val:1.0, growth:30,  eff:0.12 },
];

const EXITS = [
  { co:"Anaplan (Thoma Bravo)",     yr:2022, price:10.7, mult:"~14× ARR"      },
  { co:"Coupa (Thoma Bravo)",       yr:2023, price:8.0,  mult:"8.4× NTM Rev"  },
  { co:"Blue Yonder (Panasonic)",   yr:2021, price:7.1,  mult:"~6× Rev"       },
  { co:"Transporeon (Trimble)",     yr:2023, price:1.98, mult:">90% recurring" },
  { co:"One Network (Blue Yonder)", yr:2024, price:0.84, mult:"Multi-enterprise" },
  { co:"E2open (WiseTech)",         yr:2025, price:2.1,  mult:"~3.5× Rev"     },
];

const ADOPTION = [
  { tech:"ERP",         ent:90, mid:80, smb:42 },
  { tech:"TMS",         ent:72, mid:38, smb:12 },
  { tech:"WMS",         ent:68, mid:45, smb:18 },
  { tech:"Visibility",  ent:44, mid:19, smb:5  },
  { tech:"Risk Mgmt",   ent:36, mid:14, smb:3  },
  { tech:"AI / ML",     ent:29, mid:12, smb:4  },
  { tech:"Planning",    ent:54, mid:22, smb:5  },
];

const ROI_DATA = [
  { method:"AI Control Tower",      roi:307, mo:18, c:C.teal   },
  { method:"Real-time Visibility",  roi:187, mo:24, c:C.blue   },
  { method:"SC Analytics",          roi:143, mo:30, c:C.blue   },
  { method:"Traditional Dashboard", roi:87,  mo:36, c:C.purple },
  { method:"Manual Processes",      roi:12,  mo:48, c:C.faint  },
];

const REG_COL = { active:C.red, imminent:C.amber, upcoming:C.blue, future:C.faint };
const REG = [
  { name:"UFLPA — Forced Labour Enforcement",  date:"Active",   penalty:"Up to $810K / detention",   s:"active"   },
  { name:"Germany LkSG",                        date:"Active",   penalty:"€8M or 2% global turnover", s:"active"   },
  { name:"CBAM — Definitive Phase",             date:"Jan 2026", penalty:"€100 / tonne undeclared",   s:"imminent" },
  { name:"CA SB 253 — Scope 1 & 2",            date:"Aug 2026", penalty:"$500K / year",              s:"imminent" },
  { name:"EUDR — Large Companies",              date:"Dec 2026", penalty:"4% global turnover",        s:"imminent" },
  { name:"EUDR — SMEs",                         date:"Jun 2027", penalty:"4% global turnover",        s:"upcoming" },
  { name:"CSDDD Wave 1 — 5,000+ employees",     date:"Jul 2027", penalty:"3–5% global turnover",     s:"upcoming" },
  { name:"CSDDD Wave 2 — 3,000+ employees",     date:"Jul 2028", penalty:"3–5% global turnover",     s:"future"   },
  { name:"CSDDD Wave 3 — 1,000+ employees",     date:"Jul 2029", penalty:"3–5% global turnover",     s:"future"   },
];

const GAPS = [
  { gap:"Unified Compliance Orch.",  sev:8.8, mkt:9.0, urg:9.5, c:C.teal   },
  { gap:"Sub-tier Visibility",       sev:9.2, mkt:8.5, urg:8.0, c:C.teal   },
  { gap:"Agentic Exception Mgmt",    sev:8.5, mkt:8.8, urg:8.5, c:C.blue   },
  { gap:"Mid-market SC Planning",    sev:8.0, mkt:9.2, urg:7.5, c:C.blue   },
  { gap:"Carbon-Embedded Procure.",  sev:8.3, mkt:8.0, urg:9.0, c:C.purple },
  { gap:"Reshoring Infrastructure",  sev:7.8, mkt:7.5, urg:8.5, c:C.purple },
  { gap:"Planning→Execution Bridge", sev:9.0, mkt:8.8, urg:7.0, c:C.amber  },
  { gap:"Cross-company Data Net",    sev:9.0, mkt:7.5, urg:6.0, c:C.amber  },
];

const CAP_EFF = [
  { co:"Resilinc",   rev:42.5, raised:22,  ratio:1.93, growth:70  },
  { co:"EcoVadis",   rev:162,  raised:400, ratio:0.41, growth:59  },
  { co:"FourKites",  rev:115,  raised:292, ratio:0.39, growth:22  },
  { co:"Sourcemap",  rev:17.4, raised:47,  ratio:0.37, growth:180 },
  { co:"project44",  rev:210,  raised:912, ratio:0.23, growth:40  },
  { co:"Interos",    rev:39.7, raised:224, ratio:0.18, growth:50  },
  { co:"Altana AI",  rev:40,   raised:343, ratio:0.12, growth:150 },
];

const DISRUPTIONS = [
  { yr:"2017", n:1931  }, { yr:"2018", n:2629  }, { yr:"2019", n:3700  },
  { yr:"2020", n:6000  }, { yr:"2021", n:11000 }, { yr:"2022", n:15000 },
  { yr:"2023", n:16268 }, { yr:"2024", n:22522 },
];

const AI_ADOPT = [
  { yr:"2023",  deployed:13, pilot:22, plan:30, none:35 },
  { yr:"2024",  deployed:19, pilot:28, plan:28, none:25 },
  { yr:"2025E", deployed:28, pilot:32, plan:25, none:15 },
  { yr:"2027E", deployed:54, pilot:26, plan:12, none:8  },
  { yr:"2030E", deployed:82, pilot:12, plan:4,  none:2  },
];

const WORKFORCE = [
  { yr:"2024", total:3000, gap:800  }, { yr:"2026", total:3400, gap:1200 },
  { yr:"2028", total:3700, gap:1600 }, { yr:"2030", total:3800, gap:1900 },
  { yr:"2032", total:3900, gap:2300 },
];

/* ── ECOSYSTEM DATA ─────────────────────────────────────────────────────────── */

const LAYERS = [
  {
    id:"data", num:"01", name:"Data Infrastructure & Ingestion",
    tam:"$7–10B", cagr:"15%", tam30:"$20–25B",
    maturity:"CONSOLIDATING", matColor:C.blue, color:C.teal,
    acv:"$200K–$1M",
    desc:"Collects, normalises, and distributes SC data. EDI/API, real-time tracking, IoT, multi-enterprise sharing.",
    gorillas:  [{ n:"SAP SCM",       s:"~$2B cloud" },{ n:"Oracle SCM",      s:"+22% growth" },{ n:"Descartes",      s:"$651M, 44% EBITDA" },{ n:"Blue Yonder",    s:"$1.42B revenue" }],
    challengers:[{ n:"project44",    s:"$210M, $912M raised" },{ n:"Transporeon",    s:"$1.98B acq. (Trimble)" },{ n:"Crisp",          s:"$127M raised, 7K+ customers" },{ n:"FourKites",      s:"$115M est., AI agents" }],
    insurgents: [{ n:"Shippeo",      s:"$22M, 210% NA growth" },{ n:"Portcast",       s:"AI-native ocean" },{ n:"Elementum",      s:"Snowflake-native" }],
    gap:"No SWIFT equivalent for SC data. 22% visibility beyond Tier 2. Mid-market severely underserved.",
    seam:"47% cite data quality as #1 AI barrier — context lost on every handoff to Layer 2",
    seamPain:"HIGH",
  },
  {
    id:"ai", num:"02", name:"AI / ML Intelligence Layer",
    tam:"$9–15B", cagr:"30%", tam30:"$35–50B",
    maturity:"GROWTH", matColor:C.teal, color:C.blue,
    acv:"$100K–$5M",
    desc:"Generates predictions, risk scores, and autonomous decisions. Demand sensing, risk analytics, digital twins, agentic AI.",
    gorillas:  [{ n:"Blue Yonder Luminate", s:"Embedded AI, $1.42B" },{ n:"Kinaxis Maestro",    s:"$548M, AI agents" },{ n:"SAP IBP",            s:"Massive installed base" }],
    challengers:[{ n:"o9 Solutions",    s:"$157M, $3.7B val, 37% growth" },{ n:"Aera Technology",  s:"~$97M, Gartner MQ Leader" },{ n:"C3.ai",            s:"$388M, 100%+ GenAI rev" },{ n:"Altana AI",        s:"$343M raised, 500M+ co. KG" }],
    insurgents: [{ n:"Interos",         s:"$40M, $224M raised, 50% ARR" },{ n:"Everstream",       s:"$74M raised, Google/Bayer" },{ n:"Palantir AIP",     s:"$30M+ SC deals" }],
    gap:"No vendor has unified multi-layer intelligence. GenAI hallucination in SC decisions unsolved. Agentic AI is 25% real, 75% marketing.",
    seam:"AI outputs get exported to spreadsheets for manual re-entry into planning — critical context loss",
    seamPain:"HIGH",
  },
  {
    id:"compliance", num:"03", name:"Compliance & Regulatory Tech",
    tam:"$4–6B", cagr:"21%", tam30:"$12–18B",
    maturity:"GROWTH", matColor:C.teal, color:C.purple,
    acv:"$50K–$500K",
    desc:"Trade compliance, ESG reporting, human rights due diligence, customs classification, carbon tracking, origin verification.",
    gorillas:  [{ n:"EcoVadis",      s:"$162M, 89K+ rated co.s, 59% growth" },{ n:"Descartes Customs",s:"$651M parent" },{ n:"Assent",          s:"$497M raised, >30% S&P 500" }],
    challengers:[{ n:"Sedex/SMETA",  s:"Dominant social audit" },{ n:"QIMA",            s:"~$400M est., 30K clients" },{ n:"Sourcemap",       s:"$17M, $47M raised, 180% growth" },{ n:"Sphera/Blackstone",s:"riskmethods + SupplyShift" }],
    insurgents: [{ n:"Oritain",      s:"$70M raised, forensic origin" },{ n:"Certivo",         s:"$6M seed, AI-native CORA" },{ n:"Persefoni",       s:"Scope 3 carbon leader" }],
    gap:"91% of companies non-compliant with new EU rules. No platform covers trade + ESG + product + customs + carbon together.",
    seam:"Compliance data lives parallel to procurement — carbon impact invisible at point-of-purchase decision",
    seamPain:"HIGH",
  },
  {
    id:"planning", num:"04", name:"Planning & Decision Systems",
    tam:"$8–10B", cagr:"12%", tam30:"$15–20B",
    maturity:"DISRUPTION", matColor:C.amber, color:C.amber,
    acv:"$100K–$5M+",
    desc:"Demand, supply, production and distribution planning. Undergoing platform transition: SAP APO sunset 2027 + AI-native challengers.",
    gorillas:  [{ n:"Blue Yonder",  s:"$1.42B, NRR 103.8%, 900+ patents" },{ n:"Kinaxis",        s:"$548M, 25% EBITDA, 21 deals>$1M" },{ n:"SAP IBP",        s:"APO sunset → 1K+ migrations" },{ n:"Oracle SCM",     s:"+22%, strong cloud suite" }],
    challengers:[{ n:"o9 Solutions",s:"$157M ARR, $3.7B val, 37% growth" },{ n:"OMP",            s:"€219M, 15% growth every yr for 40yrs" },{ n:"Anaplan/Workday",s:"~$600M ARR at acq. ($10.7B)" }],
    insurgents: [{ n:"Flowlity",    s:"€7M raised, probabilistic AI" },{ n:"Optilogic",      s:"$55M raised, cloud network design" },{ n:"ketteQ",          s:"$20M raised, Salesforce-native" }],
    gap:"66% of firms plan in Excel. Enterprise tools $500K–$5M+ inaccessible to mid-market. No truly autonomous planner in production.",
    seam:"Plans generated weekly; execution happens real-time — the gap destroys 2–4pp ROE",
    seamPain:"CRITICAL",
  },
  {
    id:"execution", num:"05", name:"Execution & Visibility (TMS / WMS / Last Mile)",
    tam:"$30–40B", cagr:"14%", tam30:"$80–120B",
    maturity:"AI RETROFIT", matColor:C.amber, color:C.red,
    acv:"$50K–$2M",
    desc:"TMS, WMS, order management, last-mile, fleet telematics, yard management. Largest layer by TAM — ripe for AI disruption.",
    gorillas:  [{ n:"SAP TM",       s:"Embedded in ERP, $1B+ segment" },{ n:"Oracle TMS",     s:"Part of $1.7B SCM suite" },{ n:"Manhattan Assoc.",s:"$1.08B, 36.7% EBITDA" },{ n:"Samsara",        s:"$1.89B ARR, +30%, GAAP profit" }],
    challengers:[{ n:"project44",   s:"$210M, Intelligent TMS launched" },{ n:"Uber Freight",   s:"$5.2B rev, 30 AI agents" },{ n:"Stord",          s:"$200M+ run-rate, $1.5B val" }],
    insurgents: [{ n:"Locus Robotics",s:"6B+ picks, RaaS model" },{ n:"FourKites agents",s:"Tracy/Alan/Sam, 95% task reduct." },{ n:"Portcast",        s:"AI-native ocean visibility" }],
    gap:"Only 17% of companies respond to disruption in <24h. Warehouse robotics at ~5% penetration. No feedback loop execution → planning.",
    seam:"Execution data rarely flows back to planning models — the loop that would close the system is missing",
    seamPain:"MEDIUM",
  },
];

/* Seam pain colours for the connectors */
const SEAM_COLORS = { CRITICAL:C.red, HIGH:C.amber, MEDIUM:C.blue };

/* ── PLAYER UNIVERSE (for bubble chart) ────────────────────────────────────── */
/* x = Revenue $M, y = ARR growth %, z = capital raised $M, c = layer colour */
const PLAYER_UNIVERSE = [
  { n:"project44",   x:210,  y:40,  z:912, c:C.teal   },
  { n:"FourKites",   x:115,  y:22,  z:292, c:C.teal   },
  { n:"Descartes",   x:651,  y:18,  z:80,  c:C.teal   },
  { n:"Shippeo",     x:22,   y:210, z:133, c:C.teal   },
  { n:"Crisp",       x:25,   y:40,  z:127, c:C.teal   },
  { n:"o9 Solutions",x:157,  y:37,  z:536, c:C.blue   },
  { n:"Altana AI",   x:40,   y:150, z:343, c:C.blue   },
  { n:"Interos",     x:40,   y:50,  z:224, c:C.blue   },
  { n:"Aera Tech",   x:97,   y:30,  z:150, c:C.blue   },
  { n:"EcoVadis",    x:162,  y:59,  z:400, c:C.purple },
  { n:"Assent",      x:60,   y:30,  z:497, c:C.purple },
  { n:"Sourcemap",   x:17,   y:180, z:47,  c:C.purple },
  { n:"Resilinc",    x:42.5, y:70,  z:22,  c:C.purple },
  { n:"OMP",         x:245,  y:15,  z:20,  c:C.amber  },
  { n:"Flowlity",    x:5,    y:200, z:7,   c:C.amber  },
  { n:"Stord",       x:200,  y:35,  z:300, c:C.red    },
];
/* Outliers noted separately: Samsara $1.89B, Manhattan $1.08B, Kinaxis $548M */

/* ── OPPORTUNITY SCORES ─────────────────────────────────────────────────────── */
/* dims: urgency, mktSize used for quadrant plot */
const OPPS = [
  { rank:1,  name:"Unified Compliance Orchestration",      score:52, layer:"Compliance", color:C.teal,
    urgency:10, mktSize:8,  whitespace:8,  feasibility:6,  gtm:7,  moat:7,  capeff:6,
    acv:"$100K–$500K",  stage:"Series A",   horizon:"Now",
    thesis:"No single platform covers trade + ESG + product + customs + carbon. 91% of companies non-compliant with EU rules. UFLPA blocked $3.17B in shipments. Regulation compresses sales cycles from 18 months to 3–6 months." },
  { rank:2,  name:"Carbon-Embedded Procurement",           score:51, layer:"Compliance", color:C.teal,
    urgency:9,  mktSize:7,  whitespace:9,  feasibility:6,  gtm:6,  moat:7,  capeff:7,
    acv:"$75K–$300K",   stage:"Seed–A",     horizon:"Now",
    thesis:"Scope 3 = 80–90% of corporate emissions but no procurement system surfaces carbon at point-of-sourcing. CSRD and CBAM create legal requirements. Embed emission factor databases into procurement workflows for real-time cost–service–carbon trade-off analysis." },
  { rank:3,  name:"AI-Native Mid-Market Planning",         score:49, layer:"Planning",   color:C.blue,
    urgency:6,  mktSize:8,  whitespace:8,  feasibility:7,  gtm:7,  moat:6,  capeff:7,
    acv:"$50K–$200K",   stage:"Seed–A",     horizon:"12–18mo",
    thesis:"66% of firms plan in Excel. Enterprise tools cost $500K–$5M+ with 12-month implementations. SAP APO sunset 2027 is the forced migration catalyst for 1,000+ enterprises. An AI-native platform auto-configuring from ERP data in weeks at $50–200K ACV wins this cohort." },
  { rank:4,  name:"Autonomous Procurement Agents",         score:49, layer:"Planning",   color:C.blue,
    urgency:6,  mktSize:9,  whitespace:6,  feasibility:7,  gtm:8,  moat:5,  capeff:8,
    acv:"$200K–$1M",    stage:"Series A–B", horizon:"12–18mo",
    thesis:"Gartner projects $15T+ flowing through automated exchanges by 2028. Pactum has proven the model at Walmart and Maersk (2–30% value generation). The next layer: end-to-end sourcing agents for tail spend." },
  { rank:5,  name:"Reshoring Network Design Platform",     score:49, layer:"Data",       color:C.blue,
    urgency:8,  mktSize:6,  whitespace:8,  feasibility:8,  gtm:7,  moat:5,  capeff:7,
    acv:"$100K–$500K",  stage:"Seed–A",     horizon:"Now",
    thesis:"93% of plants accelerating reshoring. No purpose-built platform combines domestic supplier discovery, multi-factor TCO modelling, and compliance mapping. CFOs are making multi-billion-dollar decisions with spreadsheets." },
  { rank:6,  name:"Agentic Exception Management",          score:48, layer:"AI / ML",    color:C.purple,
    urgency:5,  mktSize:7,  whitespace:7,  feasibility:8,  gtm:8,  moat:5,  capeff:8,
    acv:"$200K–$800K",  stage:"Seed–A",     horizon:"Now",
    thesis:"FourKites proved AI agents (Tracy, Alan, Sam) reduce manual logistics tasks by 95% at Unilever. Build bounded-autonomy agents for specific exception types — carrier no-shows, ETA changes, doc gaps — with clear ROI and a VP Logistics buyer." },
  { rank:7,  name:"Multi-Tier Risk Network w/ AI",         score:48, layer:"AI / ML",    color:C.purple,
    urgency:9,  mktSize:7,  whitespace:6,  feasibility:6,  gtm:7,  moat:8,  capeff:5,
    acv:"$80K–$400K",   stage:"Series A",   horizon:"12–18mo",
    thesis:"CSDDD mandates full value chain due diligence with 5% global turnover fines. Only 30% see beyond Tier 1. Altana and Interos serve large enterprise only — AI-powered sub-tier mapping at mid-market price points is the gap." },
  { rank:8,  name:"Real-Time Planning–Execution Bridge",   score:48, layer:"Execution",  color:C.amber,
    urgency:6,  mktSize:8,  whitespace:8,  feasibility:6,  gtm:7,  moat:7,  capeff:6,
    acv:"$200K–$1M",    stage:"Series A–B", horizon:"18–24mo",
    thesis:"The planning–execution seam destroys 2–4pp of ROE. Plans from Kinaxis/o9 are manually translated into SAP TM execution. A bidirectional middleware layer maintaining real-time synchronisation captures value from both sides of the stack." },
  { rank:9,  name:"LLM-Powered Unstructured SC Ingestion", score:45, layer:"Data",       color:C.teal,
    urgency:4,  mktSize:6,  whitespace:8,  feasibility:9,  gtm:6,  moat:4,  capeff:8,
    acv:"$30K–$150K",   stage:"Seed",       horizon:"Now",
    thesis:"Massive share of SC data flows through emails, PDFs, and faxes. LLMs excel at extraction. Purpose-built SC extraction layer converting supplier comms, BOL docs, and compliance certs into structured feeds. Best as a module within a larger platform." },
  { rank:10, name:"Supply Chain Data Fabric",              score:43, layer:"Data",       color:C.teal,
    urgency:5,  mktSize:9,  whitespace:6,  feasibility:5,  gtm:5,  moat:9,  capeff:4,
    acv:"$500K–$5M",    stage:"Series B+",  horizon:"3–5 years",
    thesis:"No SWIFT/FIX equivalent exists for supply chain data. A universal data fabric with standardised schemas becomes the most defensible infrastructure play — but building a 150K+ carrier/supplier network requires $200M+ and years." },
];

/* ── M&A TIMELINE ───────────────────────────────────────────────────────────── */
/* pct = % position along 0–100 timeline; up = above the line */
const MA_DEALS = [
  { yr:2021, co:"Blue Yonder",    acq:"Panasonic",    price:"$7.1B",   pct:5,  up:true  },
  { yr:2022, co:"Anaplan",        acq:"Thoma Bravo",  price:"$10.7B",  pct:18, up:false },
  { yr:2023, co:"Coupa",          acq:"Thoma Bravo",  price:"$8.0B",   pct:32, up:true  },
  { yr:2023, co:"Transporeon",    acq:"Trimble",      price:"$1.98B",  pct:42, up:false },
  { yr:2024, co:"One Network",    acq:"Blue Yonder",  price:"$839M",   pct:57, up:true  },
  { yr:2024, co:"Covariant",      acq:"Amazon",       price:"N/A",     pct:67, up:false },
  { yr:2025, co:"E2open",         acq:"WiseTech",     price:"$2.1B",   pct:82, up:true  },
  { yr:2025, co:"Logility",       acq:"Aptean",       price:"<$100M",  pct:92, up:false },
];

/* ══════════════════════════════════════════════════════════════════════════════
   PRIMITIVE COMPONENTS
══════════════════════════════════════════════════════════════════════════════ */

const Card = ({ children, accent, style = {} }) => (
  <div className="card-pad" style={{
    background:C.card, border:`1px solid ${accent ? accent+"28" : C.border}`,
    borderRadius:14, padding:"18px", position:"relative", overflow:"hidden", ...style,
  }}>
    {accent && <div style={{ position:"absolute", top:0, left:0, right:0, height:2,
      background:`linear-gradient(90deg, transparent, ${accent}70, transparent)` }} />}
    {children}
  </div>
);

const SecHead = ({ label, sub }) => (
  <div style={{ marginBottom:14 }}>
    <div style={{ display:"flex", alignItems:"center", gap:8 }}>
      <div style={{ width:3, height:16, background:C.teal, borderRadius:2, flexShrink:0 }} />
      <span style={{ color:C.text, fontSize:13, fontFamily:"'Syne', sans-serif", fontWeight:700 }}>{label}</span>
    </div>
    {sub && <div style={{ color:C.muted, fontSize:10, fontFamily:"'DM Mono', monospace", marginTop:3, marginLeft:11, lineHeight:1.5, wordBreak:"break-word" }}>{sub}</div>}
  </div>
);

const Tip = ({ active, payload, label, suf = "" }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:"#08111e", border:`1px solid ${C.border}`, borderRadius:8,
      padding:"10px 14px", fontFamily:"'DM Sans', sans-serif", maxWidth:200 }}>
      <div style={{ color:C.muted, fontSize:10, marginBottom:5, textTransform:"uppercase", letterSpacing:"0.06em" }}>{label}</div>
      {payload.map((p,i) => (
        <div key={i} style={{ color:p.color||C.teal, fontSize:13, fontWeight:600 }}>
          {p.name}: {typeof p.value === "number" ? p.value.toFixed(1) : p.value}{suf}
        </div>
      ))}
    </div>
  );
};

const Pill = ({ text, color = C.teal }) => (
  <span style={{
    background:`${color}14`, border:`1px solid ${color}35`, color,
    fontSize:9, fontFamily:"'DM Mono', monospace", padding:"2px 7px",
    borderRadius:20, fontWeight:500, letterSpacing:"0.04em", textTransform:"uppercase", whiteSpace:"nowrap",
  }}>{text}</span>
);

const StatCard = ({ val, label, sub, accent = C.teal }) => (
  <div style={{ background:C.surface, border:`1px solid ${accent}18`, borderRadius:12,
    padding:"14px 15px", position:"relative", overflow:"hidden" }}>
    <div style={{ position:"absolute", top:0, left:0, right:0, height:2,
      background:`linear-gradient(90deg, transparent, ${accent}50, transparent)` }} />
    <div style={{ color:C.muted, fontSize:9, fontFamily:"'DM Mono', monospace",
      textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:5 }}>{label}</div>
    <div style={{ color:accent, fontSize:"clamp(16px,4.5vw,22px)", fontFamily:"'Syne', sans-serif",
      fontWeight:800, lineHeight:1, marginBottom:3 }}>{val}</div>
    {sub && <div style={{ color:C.faint, fontSize:9, fontFamily:"'DM Mono', monospace", lineHeight:1.4 }}>{sub}</div>}
  </div>
);

const Conclusions = ({ title, items, accent = C.teal }) => (
  <Card accent={accent}>
    <div style={{ color:accent, fontSize:10, fontFamily:"'DM Mono', monospace",
      textTransform:"uppercase", letterSpacing:"0.1em", marginBottom:14 }}>▶ {title}</div>
    <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
      {items.map((item, i) => (
        <div key={i} style={{ display:"flex", gap:12, alignItems:"flex-start" }}>
          <div style={{ color:accent, fontFamily:"'DM Mono', monospace", fontSize:11,
            fontWeight:700, minWidth:22, paddingTop:2 }}>{String(i+1).padStart(2,"0")}</div>
          <div style={{ color:"#9aaccc", fontSize:13, fontFamily:"'DM Sans', sans-serif", lineHeight:1.65 }}>{item}</div>
        </div>
      ))}
    </div>
  </Card>
);

const HBar = ({ label, value, max, color, right, note }) => (
  <div>
    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:3, gap:8 }}>
      <span style={{ color:C.muted, fontSize:11, fontFamily:"'DM Sans', sans-serif", flex:1, minWidth:0 }}>{label}</span>
      <div style={{ display:"flex", gap:6, alignItems:"center", flexShrink:0 }}>
        {note && <span style={{ color:C.faint, fontSize:9, fontFamily:"DM Mono" }}>{note}</span>}
        <span style={{ color, fontFamily:"'DM Mono', monospace", fontSize:12, fontWeight:700, minWidth:40, textAlign:"right" }}>{right}</span>
      </div>
    </div>
    <div style={{ background:C.surface, borderRadius:3, height:7, overflow:"hidden" }}>
      <div style={{ width:`${Math.min((value/max)*100,100)}%`, height:"100%", background:color, borderRadius:3 }} />
    </div>
  </div>
);

/* ══════════════════════════════════════════════════════════════════════════════
   VIEW 1 — VC INVESTOR
══════════════════════════════════════════════════════════════════════════════ */
function VCView({ isMobile }) {
  const sorted = [...TAM].sort((a,b) => b.cagr - a.cagr);
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:18 }}>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
        <StatCard val="$64B"  label="Composite TAM 2025"     sub="Across all 5 stack layers"          accent={C.teal}  />
        <StatCard val="35.7%" label="Fastest Segment CAGR"   sub="AI in supply chain"                 accent={C.teal}  />
        <StatCard val="$9.5B" label="VC Deployed 2024"       sub="+227% vs 2023 trough; PE = 59%"    accent={C.blue}  />
        <StatCard val="$7B+"  label="M&A (12 months to Q3 25)" sub="78 transactions; PE-led roll-up" accent={C.amber} />
      </div>

      <Card>
        <SecHead label="Segment CAGR Ranking" sub="% compound annual growth rate · all sub-markets" />
        <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
          {sorted.map((s,i) => (
            <HBar key={i} label={s.seg} value={s.cagr} max={40} color={s.c}
              right={`${s.cagr}%`} note={`$${s.s25}B→$${s.s30}B`} />
          ))}
        </div>
      </Card>

      <Card>
        <SecHead label="TAM 2025 vs 2030 Forecast" sub="USD billions — lighter bar = 2025, coloured = 2030" />
        <ResponsiveContainer width="100%" height={isMobile ? 240 : 280}>
          <BarChart data={sorted} layout="vertical" margin={{ left:0, right:24 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.faint} horizontal={false} />
            <XAxis type="number" tick={{ fill:C.muted, fontSize:9, fontFamily:"DM Mono" }} tickFormatter={v=>`$${v}B`} />
            <YAxis type="category" dataKey="seg" tick={{ fill:C.muted, fontSize:isMobile?9:10, fontFamily:"DM Sans" }} width={isMobile?100:120} />
            <Tooltip content={<Tip suf="B" />} />
            <Bar dataKey="s25" name="2025 ($B)" fill={C.faint} radius={[0,0,0,0]} />
            <Bar dataKey="s30" name="2030E ($B)" radius={[0,4,4,0]}>
              {sorted.map((e,i) => <Cell key={i} fill={e.c} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <Card>
        <SecHead label="VC Funding Trajectory 2018–2025E" sub="USD billions deployed annually into SC tech" />
        <ResponsiveContainer width="100%" height={180}>
          <AreaChart data={VC_DATA}>
            <defs>
              <linearGradient id="vg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor={C.teal} stopOpacity={0.25} />
                <stop offset="95%" stopColor={C.teal} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={C.faint} />
            <XAxis dataKey="year" tick={{ fill:C.muted, fontSize:9, fontFamily:"DM Mono" }} />
            <YAxis tick={{ fill:C.muted, fontSize:9, fontFamily:"DM Mono" }} tickFormatter={v=>`$${v}B`} />
            <Tooltip content={<Tip suf="B" />} />
            <Area type="monotone" dataKey="funding" name="Funding" stroke={C.teal}
              strokeWidth={2.5} fill="url(#vg)" dot={{ fill:C.teal, r:3, strokeWidth:0 }} />
          </AreaChart>
        </ResponsiveContainer>
        <div style={{ display:"flex", justifyContent:"space-between", marginTop:8, flexWrap:"wrap", gap:6 }}>
          <span style={{ color:C.faint, fontSize:9, fontFamily:"DM Mono" }}>2021 peak: $25.6B</span>
          <span style={{ color:C.amber, fontSize:9, fontFamily:"DM Mono" }}>2023 trough: $2.9B (−89%)</span>
          <span style={{ color:C.teal, fontSize:9, fontFamily:"DM Mono" }}>2024: $9.5B recovery</span>
        </div>
      </Card>

      <Card>
        <SecHead label="Sub-sector Deal Flow 2024" sub="Share of VC/PE investment by category" />
        <div style={{ display:"flex", flexDirection:"column", gap:9 }}>
          {VC_SECTORS.map((s,i) => (
            <HBar key={i} label={s.s} value={s.pct} max={28} color={s.c} right={`${s.pct}%`} />
          ))}
        </div>
      </Card>

      <Card>
        <SecHead label="Unicorn Landscape — Updated 2025/26" sub="SC intelligence / compliance companies at $1B+ valuation" />
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          {UNICORNS.map((u,i) => (
            <div key={i} style={{ background:C.surface, borderRadius:10, padding:"13px 14px", border:`1px solid ${C.border}` }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:9 }}>
                <span style={{ color:C.teal, fontFamily:"'Syne', sans-serif", fontWeight:700, fontSize:14 }}>{u.name}</span>
                <Pill text={`+${u.growth}% growth`} color={u.growth > 50 ? C.teal : C.blue} />
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
                {[["Revenue",`$${u.rev}M`],["Raised",`$${u.raised}M`],["Valuation",`$${u.val}B`],["Eff",`${u.eff.toFixed(2)}×`]].map(([k,v]) => (
                  <div key={k}>
                    <div style={{ color:C.faint, fontSize:8, fontFamily:"DM Mono", textTransform:"uppercase", letterSpacing:"0.05em", marginBottom:2 }}>{k}</div>
                    <div style={{ color:C.text, fontSize:12, fontFamily:"'DM Mono', monospace", fontWeight:500 }}>{v}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div style={{ color:C.faint, fontSize:9, fontFamily:"DM Mono", marginTop:10 }}>
          Efficiency = Revenue ÷ $ Raised. Resilinc (non-unicorn) leads all comers at 1.93×.
        </div>
      </Card>

      <Card>
        <SecHead label="M&A Exit Comparables 2021–2025" sub="Terminal value anchor multiples" />
        <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
          {EXITS.map((e,i) => (
            <div key={i} style={{ display:"flex", alignItems:"center", justifyContent:"space-between",
              padding:"10px 12px", background:C.surface, borderRadius:8, border:`1px solid ${C.border}` }}>
              <div>
                <div style={{ color:C.text, fontSize:12, fontFamily:"'DM Sans', sans-serif", fontWeight:600, marginBottom:2 }}>{e.co}</div>
                <div style={{ color:C.muted, fontSize:10, fontFamily:"DM Mono" }}>{e.yr}</div>
              </div>
              <div style={{ textAlign:"right" }}>
                <div style={{ color:C.teal, fontFamily:"'DM Mono', monospace", fontSize:15, fontWeight:700 }}>${e.price}B</div>
                <div style={{ color:C.muted, fontFamily:"'DM Mono', monospace", fontSize:9 }}>{e.mult}</div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Conclusions title="Investment Thesis: Where to Bet" accent={C.teal} items={[
        "Compliance tech is the 2026 vintage — CSDDD + CSRD + EUDR + CBAM converging creates a GDPR-scale buying wave. Fines reach 5% of global turnover. Sales cycles compress to 3–6 months. ACV $50K–$500K. Seed/Series A now.",
        "AI-native mid-market planning is the largest underserved cohort — 66% still plan in Excel; SAP APO sunset 2027 forces $5B+ in replacement spend. Enterprise tools too expensive, SMB tools too shallow.",
        "Capital efficiency is the new valuation signal — Resilinc ($42.5M revenue, 1.93× rev/raised ratio, 70% growth) is the benchmark to beat. Avoid capital-heavy logistics tech; favour pure software with network effects and NRR 110%+.",
        "PE is the dominant force — Thoma Bravo controls Coupa + Anaplan + PROS. Descartes has done 55+ acquisitions. VC-backed $30–100M ARR companies with moats are prime 2026–2028 targets.",
        "Avoid: standalone TMS visibility (commoditising fast), pure-play blockchain (TradeLens failed), digital freight brokerage at scale (Convoy $3.8B→$0).",
      ]} />
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════════
   VIEW 2 — ENTERPRISE BUYER
══════════════════════════════════════════════════════════════════════════════ */
function BuyerView({ isMobile }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:18 }}>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
        <StatCard val="$184M" label="Avg Annual Disruption Cost"  sub="Per company (Interos, n=900)"    accent={C.red}   />
        <StatCard val="6%"    label="Have Full SC Visibility"     sub="Only 6% globally (GEODIS)"       accent={C.red}   />
        <StatCard val="307%"  label="AI Control Tower ROI"        sub="Within 18 months of deployment"  accent={C.teal}  />
        <StatCard val="66%"   label="Still Plan in Excel/Sheets"  sub="S&OP professionals, 2025"        accent={C.amber} />
      </div>
      <Card>
        <SecHead label="ROI by Approach" sub="% return on investment within the payback window shown" />
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          {ROI_DATA.map((r,i) => (
            <HBar key={i} label={r.method} value={r.roi} max={310} color={r.c}
              right={`${r.roi}%`} note={`${r.mo} mo payback`} />
          ))}
        </div>
      </Card>
      <Card>
        <SecHead label="Technology Adoption by Company Size" sub="% of companies with deployed solutions" />
        <ResponsiveContainer width="100%" height={isMobile ? 210 : 240}>
          <BarChart data={ADOPTION}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.faint} />
            <XAxis dataKey="tech" tick={{ fill:C.muted, fontSize:isMobile?9:11, fontFamily:"DM Sans" }} />
            <YAxis tick={{ fill:C.muted, fontSize:9, fontFamily:"DM Mono" }} tickFormatter={v=>`${v}%`} />
            <Tooltip content={<Tip suf="%" />} />
            <Legend wrapperStyle={{ color:C.muted, fontSize:10, fontFamily:"DM Sans" }} />
            <Bar dataKey="ent" name="Enterprise $1B+" fill={C.teal}   radius={[3,3,0,0]} />
            <Bar dataKey="mid" name="Mid-market"       fill={C.blue}   radius={[3,3,0,0]} />
            <Bar dataKey="smb" name="SMB <$100M"       fill={C.purple} radius={[3,3,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>
      <Card>
        <SecHead label="Operational Pain — Key Benchmarks" />
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
          {[
            { stat:"17%",    label:"Can respond to disruption in <24h",    note:"83% take days or weeks",              c:C.red    },
            { stat:"85%",    label:"Disruptions from Tier 2+ suppliers",   note:"Most orgs have zero Tier 2 visibility",c:C.amber  },
            { stat:"40–60%", label:"Planner time on exception management", note:"#1 AI use case target",               c:C.blue   },
            { stat:"9%",     label:"SC compliant with new EU rules",       note:"91% non-compliant, McKinsey 2024",    c:C.red    },
            { stat:"30%",    label:"Have visibility beyond Tier 1",        note:"CSDDD requires full chain coverage",  c:C.purple },
            { stat:"$810K",  label:"Cost per UFLPA detention",             note:"7,325 detentions in FY2025 (+51%)",   c:C.teal   },
          ].map((m,i) => (
            <div key={i} style={{ background:C.surface, border:`1px solid ${m.c}18`, borderRadius:10, padding:"12px 13px" }}>
              <div style={{ color:m.c, fontSize:"clamp(14px,4vw,20px)", fontFamily:"'Syne', sans-serif", fontWeight:800, lineHeight:1, marginBottom:4 }}>{m.stat}</div>
              <div style={{ color:C.muted, fontSize:11, fontFamily:"'DM Sans', sans-serif", lineHeight:1.4, marginBottom:3 }}>{m.label}</div>
              <div style={{ color:C.faint, fontSize:9, fontFamily:"DM Mono", lineHeight:1.4 }}>{m.note}</div>
            </div>
          ))}
        </div>
      </Card>
      <Card>
        <SecHead label="Compliance Deadline Tracker" sub="Active and upcoming mandates — colour = urgency" />
        <div style={{ display:"flex", flexDirection:"column", gap:7 }}>
          {REG.map((r,i) => (
            <div key={i} style={{ display:"flex", alignItems:"flex-start", gap:10,
              padding:"10px 12px", background:C.surface, borderRadius:8, border:`1px solid ${REG_COL[r.s]}22` }}>
              <div style={{ width:8, height:8, borderRadius:"50%", background:REG_COL[r.s], marginTop:4, flexShrink:0 }} />
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:8, flexWrap:"wrap", marginBottom:3 }}>
                  <span style={{ color:C.text, fontSize:12, fontFamily:"'DM Sans', sans-serif", fontWeight:600 }}>{r.name}</span>
                  <Pill text={r.date} color={REG_COL[r.s]} />
                </div>
                <div style={{ color:C.muted, fontSize:10, fontFamily:"DM Mono" }}>{r.penalty}</div>
              </div>
            </div>
          ))}
        </div>
      </Card>
      <Conclusions title="What Enterprise Buyers Should Do Now" accent={C.blue} items={[
        "Start EU compliance preparation immediately — 91% of supply chains are not compliant with new EU rules. EUDR enforcement begins December 2026 (4% global turnover fines); CSDDD Wave 1 in July 2027 (up to 5%). Budget 12–18 months for supplier mapping and data collection.",
        "Map sub-tier suppliers before the next disruption — 85% of disruptions originate at Tier 2+, yet 70% of companies have no visibility there. Tools like Sourcemap, Altana AI, and Interos now offer AI-inferred mapping at accessible price points.",
        "Replace Excel-based S&OP planning — 66% of companies still plan on spreadsheets. Modern AI planning tools deliver 20–35% inventory reduction and 35% better forecast accuracy within 18–24 months.",
        "Calculate your disruption cost baseline before the next budget cycle — the average is $184M/year. Without this number anchoring the conversation, SC tech investment stays stuck in discretionary budgets.",
        "Audit your planning-to-execution gap — the translation between planning and execution destroys 2–4pp of ROE. Piloting a bidirectional bridge should be on every CSCO's 2026 roadmap.",
      ]} />
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════════
   VIEW 3 — FOUNDER / BUILDER
══════════════════════════════════════════════════════════════════════════════ */
function FounderView({ isMobile }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:18 }}>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
        <StatCard val="52/70"  label="Top Opp Score"         sub="Unified Compliance Orchestration"   accent={C.teal}   />
        <StatCard val="10"     label="Scored Opportunities"  sub="See Opportunities tab for detail"   accent={C.blue}   />
        <StatCard val="5"      label="Emerging Value Chains" sub="$50B+ new market creation"          accent={C.purple} />
        <StatCard val="1.93×"  label="Capital Eff Benchmark" sub="Resilinc: the bar to beat"          accent={C.amber}  />
      </div>
      <Card>
        <SecHead label="Top 8 White Space Gaps" sub="Scored on severity · market size · urgency (0–10 each)" />
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          {GAPS.map((g,i) => (
            <div key={i}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:5, gap:8, flexWrap:"wrap" }}>
                <span style={{ color:C.text, fontSize:12, fontFamily:"'DM Sans', sans-serif", fontWeight:500, flex:1, minWidth:0 }}>{g.gap}</span>
                <div style={{ display:"flex", gap:4, flexShrink:0, flexWrap:"wrap" }}>
                  <Pill text={`Sev ${g.sev}`} color={g.c} />
                  <Pill text={`Urg ${g.urg}`} color={g.c} />
                </div>
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:4 }}>
                {[g.sev,g.mkt,g.urg].map((v,j)=>(
                  <div key={j} style={{ background:C.surface, borderRadius:4, height:5, overflow:"hidden" }}>
                    <div style={{ width:`${(v/10)*100}%`, height:"100%", background:g.c, opacity:0.7 }} />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Card>
      <Card>
        <SecHead label="Capital Efficiency Benchmarks" sub="Revenue ÷ $ raised — the single most important VC filter in 2025/26" />
        <div style={{ display:"flex", flexDirection:"column", gap:9 }}>
          {CAP_EFF.map((c,i) => (
            <div key={i} style={{ display:"flex", alignItems:"center", gap:10 }}>
              <div style={{ width: isMobile ? 70 : 90, color:C.muted, fontSize:11, fontFamily:"DM Sans", flexShrink:0 }}>{c.co}</div>
              <div style={{ flex:1 }}>
                <div style={{ background:C.surface, borderRadius:3, height:8, overflow:"hidden" }}>
                  <div style={{ width:`${Math.min((c.ratio/2)*100,100)}%`, height:"100%",
                    background: c.ratio > 1 ? C.teal : c.ratio > 0.3 ? C.blue : C.purple, borderRadius:3 }} />
                </div>
              </div>
              <span style={{ color:C.text, fontFamily:"DM Mono", fontSize:isMobile?10:11, fontWeight:700, flexShrink:0, textAlign:"right" }}>{c.ratio.toFixed(2)}×</span>
              <span style={{ color:C.muted, fontFamily:"DM Mono", fontSize:isMobile?8:9, flexShrink:0 }}>+{c.growth}%</span>
            </div>
          ))}
        </div>
        <div style={{ color:C.faint, fontSize:9, fontFamily:"DM Mono", marginTop:10 }}>
          Above 1× = generating more revenue than capital raised. Below 0.25× signals capital inefficiency.
        </div>
      </Card>
      <Card>
        <SecHead label="Three Innovation Vectors" sub="Ranked by founder conviction" />
        {[
          { label:"A — Unified Compliance Platform", conviction:"HIGHEST", c:C.teal,
            acv:"$50K–$500K", impl:"3–9 months", wedge:"UFLPA / EUDR forced buying event",
            why:"EU regulation creates board-level mandate with fixed deadlines. No incumbent covers trade + ESG + product + customs + carbon in one workflow. First-mover builds supplier network effects." },
          { label:"B — Agentic AI Exception Layer", conviction:"HIGH", c:C.blue,
            acv:"$200K–$1M", impl:"6–12 months", wedge:"Overlay on SAP/Oracle ERP",
            why:"80% of planner time is exceptions. FourKites proved 95% task reduction at Unilever. LLM infra makes this feasible now at <$2M to build. Platform risk from SAP Joule is 3–4 years out." },
          { label:"C — AI-Native Mid-Market Planning", conviction:"HIGH", c:C.purple,
            acv:"$50K–$200K", impl:"4–8 weeks", wedge:"SAP APO sunset → 1,000+ forced migrations",
            why:"66% still on Excel. Kinaxis/o9 are $500K–$5M enterprise-only. SAP APO sunset in 2027 creates urgency. Target 4–8 week implementation to win the mid-market." },
        ].map((v,i) => (
          <div key={i} style={{ marginBottom:14, padding:"14px", background:C.surface, borderRadius:10, border:`1px solid ${v.c}20` }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
              <span style={{ color:v.c, fontFamily:"'Syne', sans-serif", fontWeight:700, fontSize:13 }}>{v.label}</span>
              <Pill text={v.conviction} color={v.c} />
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:10 }}>
              {[["ACV",v.acv],["Impl.",v.impl],["Wedge",v.wedge]].map(([k,val])=>(
                <div key={k}>
                  <div style={{ color:C.faint, fontSize:8, fontFamily:"DM Mono", textTransform:"uppercase", marginBottom:2 }}>{k}</div>
                  <div style={{ color:C.text, fontSize:10, fontFamily:"DM Sans", lineHeight:1.4 }}>{val}</div>
                </div>
              ))}
            </div>
            <div style={{ color:"#8899bb", fontSize:12, fontFamily:"DM Sans", lineHeight:1.6 }}>{v.why}</div>
          </div>
        ))}
      </Card>
      <Conclusions title="Builder Playbook: How to Win" accent={C.teal} items={[
        "Attack the seams, not the layers — the biggest value destruction happens between layers, not within them. The planning-to-execution seam alone destroys 2–4pp ROE across the enterprise market.",
        "Regulation is the best GTM engine in supply chain — EU compliance mandates with fixed deadlines and 4–5% global turnover penalties compress sales cycles from 18 months to 90 days. Build your product roadmap around enforcement timelines.",
        "Mid-market is structurally underserved across every layer — enterprise tools are too expensive; SMB tools too shallow. $100M–$2B revenue companies planning in Excel are your beachhead. Target 4–8 week implementation.",
        "Capital efficiency is the valuation signal — Resilinc at 1.93× is the benchmark. Investors will pay 20–30× ARR for high-NRR, capital-efficient SC software companies in 2026–2028.",
        "Defensibility comes from data network effects — like Transporeon's 150K carrier network or EcoVadis's 89K rated supplier database. Design your product to get stickier and more accurate with every additional supplier.",
      ]} />
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════════
   VIEW 4 — STRATEGY & MACRO
══════════════════════════════════════════════════════════════════════════════ */
function StrategyView({ isMobile }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:18 }}>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
        <StatCard val="+38%" label="SC Disruption Alerts YoY (2024)" sub="+1,066% since 2017 (Resilinc)" accent={C.red}   />
        <StatCard val="82%"  label="AI Adoption by 2030E"            sub="From 28% today (MHI/Deloitte)" accent={C.teal}  />
        <StatCard val="50%"  label="Trade Will Be Regional by 2030"  sub="Up from 30% in 2020 (BCG)"     accent={C.blue}  />
        <StatCard val="1.9M" label="Unfilled Mfg Jobs by 2030"       sub="$2.5T GDP impact (Deloitte)"   accent={C.amber} />
      </div>
      <Card>
        <SecHead label="Supply Chain Disruption Alerts 2017–2024" sub="Exponential growth — secular, not cyclical" />
        <ResponsiveContainer width="100%" height={180}>
          <AreaChart data={DISRUPTIONS}>
            <defs>
              <linearGradient id="dg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor={C.red} stopOpacity={0.28} />
                <stop offset="95%" stopColor={C.red} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={C.faint} />
            <XAxis dataKey="yr" tick={{ fill:C.muted, fontSize:9, fontFamily:"DM Mono" }} />
            <YAxis tick={{ fill:C.muted, fontSize:9, fontFamily:"DM Mono" }} tickFormatter={v=>v>=1000?`${(v/1000).toFixed(0)}K`:v} />
            <Tooltip content={<Tip />} />
            <Area type="monotone" dataKey="n" name="Disruption Alerts" stroke={C.red}
              strokeWidth={2.5} fill="url(#dg)" dot={{ fill:C.red, r:3, strokeWidth:0 }} />
          </AreaChart>
        </ResponsiveContainer>
        <div style={{ display:"flex", justifyContent:"space-between", marginTop:8, flexWrap:"wrap", gap:6 }}>
          <span style={{ color:C.faint, fontSize:9, fontFamily:"DM Mono" }}>2017 baseline: 1,931</span>
          <span style={{ color:C.red, fontSize:9, fontFamily:"DM Mono", fontWeight:700 }}>2024: 22,522 (+1,066%)</span>
        </div>
      </Card>
      <Card>
        <SecHead label="AI Adoption Trajectory 2023–2030E" sub="% of companies by deployment stage" />
        <ResponsiveContainer width="100%" height={190}>
          <BarChart data={AI_ADOPT}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.faint} />
            <XAxis dataKey="yr" tick={{ fill:C.muted, fontSize:9, fontFamily:"DM Mono" }} />
            <YAxis tick={{ fill:C.muted, fontSize:9, fontFamily:"DM Mono" }} tickFormatter={v=>`${v}%`} />
            <Tooltip content={<Tip suf="%" />} />
            <Legend wrapperStyle={{ color:C.muted, fontSize:10, fontFamily:"DM Sans" }} />
            <Bar dataKey="deployed" name="Deployed at scale" stackId="a" fill={C.teal}   />
            <Bar dataKey="pilot"    name="Piloting"           stackId="a" fill={C.blue}   />
            <Bar dataKey="plan"     name="Planning"           stackId="a" fill={C.purple} />
            <Bar dataKey="none"     name="No plans"           stackId="a" fill={C.faint}  />
          </BarChart>
        </ResponsiveContainer>
      </Card>
      {[
        { title:"Red Sea / Houthi Crisis", c:C.red, rows:[
          ["Suez container traffic drop","90% (2024)"],["Canal revenue decline",">50%"],
          ["Asia–EU shipping rate surge","+600% peak"],["Inflation impact","+0.7pp (H1 2024)"],["Trade rerouted","$200B+"],
        ]},
        { title:"US–China Tariff War", c:C.amber, rows:[
          ["Peak China tariff rate","145% (Apr 2025)"],["Current effective rate","~55%"],
          ["% borne by US importers","94% (NY Fed)"],["Annual tariff revenue","$250.9B (2025)"],["Cumulative export losses","$119B (PIIE)"],
        ]},
        { title:"Semiconductor & Reshoring", c:C.blue, rows:[
          ["CHIPS Act investments","$102.6B committed"],["Vehicles cut (chip shortage)","19.6M (2021–23)"],
          ["Auto revenue loss","$210B"],["Reshoring jobs announced","244K (2024)"],["Plants accelerating reshoring","93% (BCG 2025)"],
        ]},
      ].map((box,i) => (
        <Card key={i} accent={box.c}>
          <div style={{ color:box.c, fontSize:10, fontFamily:"DM Mono", textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:11 }}>⬡ {box.title}</div>
          {box.rows.map(([k,v]) => (
            <div key={k} style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start",
              gap:8, padding:"7px 0", borderBottom:`1px solid ${C.border}`, flexWrap:"wrap" }}>
              <span style={{ color:C.muted, fontSize:11, fontFamily:"'DM Sans', sans-serif", flex:1, minWidth:0 }}>{k}</span>
              <span style={{ color:C.text, fontSize:isMobile?11:12, fontFamily:"'DM Mono', monospace", fontWeight:600, flexShrink:0 }}>{v}</span>
            </div>
          ))}
        </Card>
      ))}
      <Conclusions title="Strategic Implications 2025–2028" accent={C.amber} items={[
        "The disruption frequency trend (+38% YoY in 2024, +1,066% since 2017) is secular — it reflects geopolitical fragmentation, climate events, and the structural unwinding of decades of just-in-time globalisation.",
        "Regionalisation will reshape buyer–supplier maps: BCG projects 50% of global trade becomes regional by 2030 (up from 30% in 2020), creating an entirely new wave of sub-tier mapping requirements.",
        "AI adoption will nearly triple in five years (28% → 82%, MHI/Deloitte) — this gap is the single largest near-term demand driver for SC tech investment, largely independent of macroeconomic cycles.",
        "Regulatory complexity is permanently higher. UFLPA + EUDR + CBAM + CSDDD + CA SB 253 converging creates a compliance crisis analogous to GDPR — except penalties reach 5% of global turnover.",
        "The 'Palantir for Supply Chain' prize is still unclaimed — no vendor has unified multi-layer intelligence across planning, execution, visibility, and compliance. The builder who cracks multi-enterprise data sharing will create a generational company.",
      ]} />
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════════
   VIEW 5 — ECOSYSTEM MAP  ★ redesigned with visual maps
══════════════════════════════════════════════════════════════════════════════ */
function EcosystemView({ isMobile }) {
  const [hovered, setHovered] = useState(null);

  /* Custom bubble renderer for the player universe scatter chart */
  const BubbleDot = (props) => {
    const { cx, cy, payload } = props;
    if (cx === undefined || cy === undefined) return null;
    const r = Math.max(7, Math.min(Math.sqrt(payload.z || 10) * 0.95, 26));
    return (
      <g>
        <circle cx={cx} cy={cy} r={r} fill={payload.c} fillOpacity={0.55}
          stroke={payload.c} strokeWidth={1.5} />
        <text x={cx} y={cy - r - 5} textAnchor="middle" fill={payload.c}
          fontSize={isMobile ? 7 : 8} fontFamily="DM Mono" fontWeight="700">{payload.n}</text>
      </g>
    );
  };

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:18 }}>

      {/* KPI row */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
        <StatCard val="5"    label="Value Chain Layers"   sub="Data → AI → Compliance → Planning → Execution" accent={C.teal}   />
        <StatCard val="$64B" label="Composite TAM 2025"   sub="→ $150–200B by 2030"                           accent={C.blue}   />
        <StatCard val="60+"  label="Companies Profiled"   sub="Gorillas · Challengers · Insurgents"           accent={C.purple} />
        <StatCard val="$7B+" label="M&A (12 months)"      sub="78 transactions · PE = 59% of deals"           accent={C.amber}  />
      </div>

      {/* ── VISUAL LAYER STACK MAP ─────────────────────────────────────────────── */}
      <Card>
        <SecHead label="5-Layer Stack Architecture Map"
          sub="Each band = one value chain layer · chip size reflects revenue tier · seam connectors show pain level" />

        <div style={{ display:"flex", flexDirection:"column", gap:0 }}>
          {LAYERS.map((layer, idx) => (
            <div key={layer.id}>

              {/* ─ Layer band ─ */}
              <div style={{
                background:`linear-gradient(135deg, ${layer.color}10 0%, ${layer.color}04 100%)`,
                border:`1px solid ${layer.color}30`,
                borderRadius:12, padding: isMobile ? "12px 12px" : "14px 18px",
              }}>
                {/* Layer label row */}
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center",
                  marginBottom:10, flexWrap:"wrap", gap:6 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                    <div style={{
                      background:layer.color, color:"#050810", borderRadius:5,
                      padding:"2px 8px", fontSize:9, fontFamily:"DM Mono", fontWeight:800,
                    }}>{layer.num}</div>
                    <span style={{ color:C.text, fontFamily:"'Syne', sans-serif", fontWeight:700,
                      fontSize: isMobile ? 11 : 13 }}>{layer.name}</span>
                  </div>
                  <div style={{ display:"flex", gap:6, flexWrap:"wrap", alignItems:"center" }}>
                    <Pill text={layer.maturity} color={layer.matColor} />
                    <span style={{ color:layer.color, fontFamily:"DM Mono", fontSize:9,
                      background:layer.color+"12", padding:"2px 7px", borderRadius:10,
                      border:`1px solid ${layer.color}25` }}>CAGR {layer.cagr}</span>
                    <span style={{ color:C.muted, fontFamily:"DM Mono", fontSize:9 }}>
                      {layer.tam} → {layer.tam30}
                    </span>
                  </div>
                </div>

                {/* Player chip tiers */}
                {[
                  { tier:"GORILLA",    data:layer.gorillas,    c:layer.color, big:true  },
                  { tier:"CHALLENGER", data:layer.challengers, c:C.blue,      big:false },
                  { tier:"INSURGENT",  data:layer.insurgents,  c:C.purple,    big:false },
                ].map(({ tier, data, c, big }) => (
                  <div key={tier} style={{ display:"flex", alignItems:"flex-start", gap:8, marginBottom:8 }}>
                    {/* Tier label */}
                    <div style={{
                      color:C.faint, fontSize:7, fontFamily:"DM Mono",
                      textTransform:"uppercase", letterSpacing:"0.06em",
                      minWidth: isMobile ? 46 : 64, paddingTop:6, flexShrink:0, lineHeight:1.3,
                    }}>{tier}</div>

                    {/* Chips */}
                    <div style={{ display:"flex", flexWrap:"wrap", gap:5, flex:1 }}>
                      {data.map((p, i) => {
                        const hk = `${layer.id}-${tier}-${i}`;
                        return (
                          <div
                            key={i}
                            onMouseEnter={() => setHovered(hk)}
                            onMouseLeave={() => setHovered(null)}
                            style={{
                              background: hovered === hk ? c+"30" : c+"12",
                              border: `1px solid ${c}${big ? "55" : "28"}`,
                              borderRadius: 8,
                              padding: big
                                ? (isMobile ? "5px 8px" : "6px 11px")
                                : (isMobile ? "4px 6px" : "4px 9px"),
                              cursor:"default",
                              transition:"background 0.15s ease",
                            }}
                          >
                            <div style={{
                              color: big ? C.text : "#9aaccc",
                              fontSize: big ? (isMobile ? 10 : 11) : (isMobile ? 9 : 10),
                              fontFamily:"'DM Sans', sans-serif",
                              fontWeight: big ? 600 : 400,
                              marginBottom:2,
                            }}>{p.n}</div>
                            <div style={{ color:c, fontSize:isMobile?7.5:8, fontFamily:"DM Mono",
                              lineHeight:1.35 }}>{p.s}</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}

                {/* Gap note */}
                <div style={{ marginTop:6, padding:"7px 10px", background:C.surface,
                  borderRadius:7, border:`1px solid ${C.red}18` }}>
                  <span style={{ color:C.red, fontSize:8, fontFamily:"DM Mono", textTransform:"uppercase",
                    letterSpacing:"0.06em", marginRight:6 }}>GAP</span>
                  <span style={{ color:C.muted, fontSize:10, fontFamily:"DM Sans" }}>{layer.gap}</span>
                </div>
              </div>

              {/* ─ Seam connector between layers ─ */}
              {idx < LAYERS.length - 1 && (() => {
                const seamColor = SEAM_COLORS[layer.seamPain] || C.faint;
                return (
                  <div style={{
                    display:"flex", alignItems:"center", gap:10,
                    padding:"8px 14px", margin:"0 10px",
                  }}>
                    {/* Left dotted line */}
                    <div style={{ flex:1, height:0,
                      borderTop:`1.5px dashed ${seamColor}55` }} />

                    {/* Seam badge */}
                    <div style={{
                      display:"flex", alignItems:"center", gap:6,
                      background:seamColor+"12", border:`1px solid ${seamColor}35`,
                      borderRadius:10, padding:"4px 10px", flexShrink:0,
                    }}>
                      <span style={{ color:seamColor, fontSize:10 }}>⚡</span>
                      <span style={{ color:seamColor, fontSize:8, fontFamily:"DM Mono",
                        textTransform:"uppercase", letterSpacing:"0.05em" }}>SEAM · PAIN: {layer.seamPain}</span>
                    </div>

                    {/* Right dotted line */}
                    <div style={{ flex:1, height:0,
                      borderTop:`1.5px dashed ${seamColor}55` }} />
                  </div>
                );
              })()}

            </div>
          ))}
        </div>
      </Card>

      {/* ── PLAYER UNIVERSE BUBBLE CHART ─────────────────────────────────────── */}
      <Card>
        <SecHead label="Player Universe: Revenue vs ARR Growth"
          sub="Bubble size = capital raised $M · hover for details · outliers note: Samsara $1.89B, Manhattan $1.08B, Kinaxis $548M" />
        <div style={{ display:"flex", gap:10, flexWrap:"wrap", marginBottom:10 }}>
          {[["Data & Ingestion",C.teal],["AI / ML",C.blue],["Compliance",C.purple],["Planning",C.amber],["Execution",C.red]].map(([l,c])=>(
            <div key={l} style={{ display:"flex", alignItems:"center", gap:5 }}>
              <div style={{ width:9, height:9, borderRadius:"50%", background:c, opacity:0.7 }} />
              <span style={{ color:C.muted, fontSize:9, fontFamily:"DM Mono" }}>{l}</span>
            </div>
          ))}
        </div>
        <ResponsiveContainer width="100%" height={isMobile ? 300 : 380}>
          <ScatterChart margin={{ top:20, right:24, bottom:30, left:14 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.faint} />
            <XAxis
              type="number" dataKey="x" name="Revenue ($M)"
              domain={[0, 700]}
              tick={{ fill:C.muted, fontSize:9, fontFamily:"DM Mono" }}
              tickFormatter={v=>`$${v}M`}
              label={{ value:"Revenue ($M) →", position:"insideBottom", offset:-12,
                fill:C.muted, fontSize:9, fontFamily:"DM Mono" }}
            />
            <YAxis
              type="number" dataKey="y" name="ARR Growth %"
              domain={[0, 230]}
              tick={{ fill:C.muted, fontSize:9, fontFamily:"DM Mono" }}
              tickFormatter={v=>`${v}%`}
              label={{ value:"ARR Growth % ↑", angle:-90, position:"insideLeft", offset:14,
                fill:C.muted, fontSize:9, fontFamily:"DM Mono" }}
            />
            <ZAxis type="number" dataKey="z" range={[30, 700]} name="$ Raised ($M)" />
            <Tooltip
              cursor={{ strokeDasharray:"4 4", stroke:C.faint }}
              content={({ active, payload }) => {
                if (!active || !payload?.[0]) return null;
                const d = payload[0].payload;
                return (
                  <div style={{ background:"#08111e", border:`1px solid ${d.c}50`,
                    borderRadius:8, padding:"10px 13px", minWidth:140 }}>
                    <div style={{ color:d.c, fontFamily:"'Syne', sans-serif",
                      fontWeight:700, fontSize:13, marginBottom:6 }}>{d.n}</div>
                    {[["Revenue",`$${d.x}M`],["ARR Growth",`+${d.y}%`],["Raised",`$${d.z}M`]].map(([k,v])=>(
                      <div key={k} style={{ display:"flex", justifyContent:"space-between", gap:12 }}>
                        <span style={{ color:C.muted, fontSize:10, fontFamily:"DM Mono" }}>{k}</span>
                        <span style={{ color:C.text, fontSize:10, fontFamily:"DM Mono", fontWeight:700 }}>{v}</span>
                      </div>
                    ))}
                  </div>
                );
              }}
            />
            <Scatter data={PLAYER_UNIVERSE} shape={<BubbleDot />} />
          </ScatterChart>
        </ResponsiveContainer>

        {/* Quadrant legend annotations */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginTop:10 }}>
          {[
            { q:"↖ Low revenue, high growth",  label:"Insurgent zone",     c:C.teal   },
            { q:"↗ High revenue, high growth",  label:"Breakout zone",      c:C.amber  },
            { q:"↙ Low revenue, low growth",    label:"Stuck / early",      c:C.faint  },
            { q:"↘ High revenue, low growth",   label:"Incumbent zone",     c:C.purple },
          ].map((qd,i)=>(
            <div key={i} style={{ background:C.surface, borderRadius:7, padding:"7px 10px" }}>
              <div style={{ color:qd.c, fontSize:8, fontFamily:"DM Mono", textTransform:"uppercase",
                letterSpacing:"0.06em", marginBottom:2 }}>{qd.label}</div>
              <div style={{ color:C.faint, fontSize:9, fontFamily:"DM Sans" }}>{qd.q}</div>
            </div>
          ))}
        </div>
      </Card>

      {/* ── M&A TIMELINE ──────────────────────────────────────────────────────── */}
      <Card>
        <SecHead label="M&A Timeline 2021–2025"
          sub="78 transactions · $7B+ in 12 months · PE-led consolidation reshaping the landscape" />

        {/* SVG timeline — deals alternating above/below the line */}
        <div className="mob-scroll" style={{ overflowX:"auto", WebkitOverflowScrolling:"touch", borderRadius:8, background:C.surface+"50" }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"flex-end", padding:"4px 8px 0" }}>
            <span style={{ color:C.faint, fontSize:8, fontFamily:"DM Mono" }}>← scroll →</span>
          </div>
          <svg width={isMobile?640:800} height={220} viewBox="0 0 800 220" style={{ display:"block", minWidth:isMobile?640:700 }}>

            {/* Year markers */}
            {[["2021",50],["2022",180],["2023",310],["2024",530],["2025",700]].map(([yr,x])=>(
              <g key={yr}>
                <line x1={x} y1={70} x2={x} y2={155} stroke={C.faint} strokeWidth={1} strokeDasharray="3 3" />
                <text x={x} y={165} textAnchor="middle" fill={C.muted} fontSize={10} fontFamily="DM Mono">{yr}</text>
              </g>
            ))}

            {/* Timeline axis */}
            <line x1={30} y1={110} x2={770} y2={110} stroke={C.border} strokeWidth={2} />
            <polygon points="770,106 780,110 770,114" fill={C.border} />

            {/* Deals */}
            {MA_DEALS.map((d, i) => {
              const x = 30 + (d.pct / 100) * 740;
              const lineY1 = d.up ? 110 : 110;
              const lineY2 = d.up ? 50  : 170;
              const textY  = d.up ? 44  : 195;
              const subY   = d.up ? 35  : 205;
              const dotC   = d.price.startsWith("$10") || d.price.startsWith("$8") ? C.teal
                           : d.price.startsWith("$7") || d.price.startsWith("$2") ? C.blue
                           : C.purple;
              return (
                <g key={i}>
                  {/* Vertical stem */}
                  <line x1={x} y1={lineY1} x2={x} y2={lineY2}
                    stroke={dotC} strokeWidth={1.5} strokeOpacity={0.6} />

                  {/* Dot on timeline */}
                  <circle cx={x} cy={110} r={5} fill={dotC} fillOpacity={0.9} />

                  {/* Price tag box */}
                  <rect x={x - 32} y={d.up ? 14 : 174} width={64} height={19}
                    rx={5} fill={dotC+"22"} stroke={dotC+"40"} />
                  <text x={x} y={d.up ? 26 : 187} textAnchor="middle"
                    fill={dotC} fontSize={9} fontFamily="DM Mono" fontWeight="700">{d.price}</text>

                  {/* Company name */}
                  <text x={x} y={textY} textAnchor="middle"
                    fill={C.text} fontSize={9} fontFamily="DM Sans" fontWeight="600">{d.co}</text>

                  {/* Acquirer */}
                  <text x={x} y={subY} textAnchor="middle"
                    fill={C.muted} fontSize={8} fontFamily="DM Mono">→{d.acq}</text>
                </g>
              );
            })}
          </svg>
        </div>
        <div style={{ display:"flex", gap:14, marginTop:10, flexWrap:"wrap" }}>
          {[["$7B+ deal",C.teal],["$1–7B deal",C.blue],["<$1B deal",C.purple]].map(([l,c])=>(
            <div key={l} style={{ display:"flex", alignItems:"center", gap:5 }}>
              <div style={{ width:8, height:8, borderRadius:"50%", background:c }} />
              <span style={{ color:C.muted, fontSize:9, fontFamily:"DM Mono" }}>{l}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* ── HYPERSCALER THREAT MAP ────────────────────────────────────────────── */}
      <Card>
        <SecHead label="Hyperscaler Threat Map"
          sub="Which layers each cloud giant is entering — and whether they are competitor or enabler" />
        {/* Grid: rows = hyperscalers, columns = layers */}
        <div className="mob-scroll" style={{ overflowX:"auto", WebkitOverflowScrolling:"touch" }}>
          <div style={{ minWidth: 520 }}>
            {/* Header */}
            <div style={{ display:"grid", gridTemplateColumns:"120px repeat(5,1fr)", gap:4, marginBottom:6 }}>
              <div />
              {LAYERS.map(l => (
                <div key={l.id} style={{ textAlign:"center" }}>
                  <div style={{ color:l.color, fontSize:7, fontFamily:"DM Mono", textTransform:"uppercase" }}>{l.num}</div>
                  <div style={{ color:C.muted, fontSize:8, fontFamily:"DM Sans", lineHeight:1.3 }}>
                    {l.name.split(" ")[0]}
                  </div>
                </div>
              ))}
            </div>

            {/* Rows */}
            {[
              { cloud:"AWS SC",        cells:[
                {v:"API/IoT",    c:C.amber},{v:"ML Platform",c:C.amber},{v:"Neutral",  c:C.faint},
                {v:"Direct Comp",c:C.red}, {v:"TMS layer",  c:C.amber}]},
              { cloud:"MS Dynamics",   cells:[
                {v:"D365 EDI",   c:C.blue}, {v:"Copilot",   c:C.blue}, {v:"Neutral",  c:C.faint},
                {v:"Direct Comp",c:C.amber},{v:"Direct Comp",c:C.amber}]},
              { cloud:"Snowflake",     cells:[
                {v:"Data Cloud", c:C.teal}, {v:"Partner",   c:C.teal}, {v:"Partner",  c:C.teal},
                {v:"Partner",    c:C.teal}, {v:"Neutral",   c:C.faint}]},
              { cloud:"Databricks",   cells:[
                {v:"Lakehouse",  c:C.teal}, {v:"Vertex AI",  c:C.teal}, {v:"Neutral",  c:C.faint},
                {v:"Partner",    c:C.teal}, {v:"Neutral",   c:C.faint}]},
              { cloud:"Google Cloud",  cells:[
                {v:"Neutral",    c:C.faint},{v:"Vertex AI",  c:C.blue}, {v:"Neutral",  c:C.faint},
                {v:"Neutral",    c:C.faint},{v:"project44 partner",c:C.teal}]},
            ].map((row, ri) => (
              <div key={ri} style={{ display:"grid", gridTemplateColumns:"120px repeat(5,1fr)", gap:4, marginBottom:4 }}>
                <div style={{ color:C.text, fontSize:11, fontFamily:"DM Sans", fontWeight:600,
                  display:"flex", alignItems:"center", padding:"0 4px" }}>{row.cloud}</div>
                {row.cells.map((cell, ci) => (
                  <div key={ci} style={{
                    background:cell.c+"14", border:`1px solid ${cell.c}30`,
                    borderRadius:6, padding:"5px 4px", textAlign:"center",
                  }}>
                    <div style={{ color:cell.c, fontSize:8, fontFamily:"DM Mono", lineHeight:1.4 }}>{cell.v}</div>
                  </div>
                ))}
              </div>
            ))}

            {/* Legend */}
            <div style={{ display:"flex", gap:12, marginTop:8, flexWrap:"wrap" }}>
              {[[C.red,"Direct competitor"],[C.amber,"Competitive risk"],[C.teal,"Partner/enabler"],[C.faint,"Neutral/minimal"]].map(([c,l])=>(
                <div key={l} style={{ display:"flex", alignItems:"center", gap:5 }}>
                  <div style={{ width:8, height:8, borderRadius:2, background:c, opacity:0.7 }} />
                  <span style={{ color:C.muted, fontSize:9, fontFamily:"DM Mono" }}>{l}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════════
   VIEW 6 — OPPORTUNITIES  ★ redesigned with quadrant matrix
══════════════════════════════════════════════════════════════════════════════ */
function OppsView({ isMobile }) {
  const [selected, setSelected] = useState(0);
  const opp = OPPS[selected];
  const scoreColor = opp.score >= 50 ? C.teal : opp.score >= 47 ? C.blue : C.purple;

  /* ── Opportunity Quadrant (SVG) ────────────────────────────────────────── */
  /* X = Urgency score (4–10), Y = Market Size score (5–10) */
  /* Bubble size = composite score (43–52) */
  const QW = 500, QH = 360;
  const QL = 52, QR = 24, QT = 28, QB = 42;
  const plotW = QW - QL - QR;
  const plotH = QH - QT - QB;
  const xScale = v => QL + ((v - 4) / 6) * plotW;
  const yScale = v => QH - QB - ((v - 5) / 5) * plotH;
  const xMid = xScale(7);
  const yMid = yScale(7.5);

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:18 }}>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
        <StatCard val="10"   label="Scored Opportunities"   sub="7 dimensions each · max 70 composite"  accent={C.teal}  />
        <StatCard val="52"   label="Top Score"              sub="Unified Compliance Orchestration"       accent={C.teal}  />
        <StatCard val="$15T" label="Autonomous Procurement" sub="B2B via AI agents by 2028 (Gartner)"   accent={C.blue}  />
        <StatCard val="91%"  label="EU-Non-Compliant"       sub="Supply chains failing new EU rules"    accent={C.red}   />
      </div>

      {/* ── OPPORTUNITY QUADRANT MATRIX ──────────────────────────────────────── */}
      <Card>
        <SecHead label="Opportunity Matrix: Urgency × Market Size"
          sub="Bubble size = composite score · click any bubble to load detail below · number = opportunity rank" />

        <div style={{ overflowX:"auto", display:"flex", justifyContent:"center" }}>
          <svg
            viewBox={`0 0 ${QW} ${QH}`}
            style={{ width:"100%", maxWidth: QW, cursor:"default" }}
          >
            {/* Quadrant background fills */}
            {/* Top-right: BUILD NOW */}
            <rect x={xMid} y={QT} width={QW-QR-xMid} height={yMid-QT}
              fill={C.teal+"09"} rx={4} />
            {/* Top-left: HIGH POTENTIAL */}
            <rect x={QL} y={QT} width={xMid-QL} height={yMid-QT}
              fill={C.blue+"06"} rx={4} />
            {/* Bottom-right: QUICK WIN */}
            <rect x={xMid} y={yMid} width={QW-QR-xMid} height={QH-QB-yMid}
              fill={C.amber+"06"} rx={4} />
            {/* Bottom-left: WATCH */}
            <rect x={QL} y={yMid} width={xMid-QL} height={QH-QB-yMid}
              fill={C.faint+"40"} rx={4} />

            {/* Quadrant dividers */}
            <line x1={xMid} y1={QT} x2={xMid} y2={QH-QB}
              stroke={C.border} strokeWidth={1.5} strokeDasharray="5 3" />
            <line x1={QL} y1={yMid} x2={QW-QR} y2={yMid}
              stroke={C.border} strokeWidth={1.5} strokeDasharray="5 3" />

            {/* Quadrant labels */}
            <text x={(QL+xMid)/2} y={QT+14} textAnchor="middle"
              fill={C.blue} fontSize={9} fontFamily="DM Mono" fontWeight="700">HIGH POTENTIAL</text>
            <text x={(xMid+QW-QR)/2} y={QT+14} textAnchor="middle"
              fill={C.teal} fontSize={9} fontFamily="DM Mono" fontWeight="700">BUILD NOW ★</text>
            <text x={(QL+xMid)/2} y={QH-QB-6} textAnchor="middle"
              fill={C.faint} fontSize={9} fontFamily="DM Mono">WATCH</text>
            <text x={(xMid+QW-QR)/2} y={QH-QB-6} textAnchor="middle"
              fill={C.amber} fontSize={9} fontFamily="DM Mono">QUICK WIN</text>

            {/* Axis labels */}
            <text x={(QL+QW-QR)/2} y={QH-4} textAnchor="middle"
              fill={C.muted} fontSize={9} fontFamily="DM Mono">URGENCY SCORE →</text>
            <text x={10} y={(QT+QH-QB)/2} textAnchor="middle"
              fill={C.muted} fontSize={9} fontFamily="DM Mono"
              transform={`rotate(-90, 10, ${(QT+QH-QB)/2})`}>MARKET SIZE →</text>

            {/* Axis ticks */}
            {[4,5,6,7,8,9,10].map(v=>(
              <text key={v} x={xScale(v)} y={QH-QB+12} textAnchor="middle"
                fill={C.faint} fontSize={8} fontFamily="DM Mono">{v}</text>
            ))}
            {[5,6,7,8,9,10].map(v=>(
              <text key={v} x={QL-5} y={yScale(v)} textAnchor="end" dominantBaseline="central"
                fill={C.faint} fontSize={8} fontFamily="DM Mono">{v}</text>
            ))}

            {/* Opportunity bubbles */}
            {OPPS.map((o, i) => {
              const cx = xScale(o.urgency);
              const cy = yScale(o.mktSize);
              const r  = 10 + (o.score - 43) * 1.1;
              const isSelected = i === selected;
              return (
                <g key={i} onClick={() => setSelected(i)} style={{ cursor:"pointer" }}>
                  {/* Glow for selected */}
                  {isSelected && (
                    <circle cx={cx} cy={cy} r={r+6}
                      fill={o.color} fillOpacity={0.15} />
                  )}
                  <circle cx={cx} cy={cy} r={r}
                    fill={o.color} fillOpacity={isSelected ? 0.85 : 0.45}
                    stroke={o.color} strokeWidth={isSelected ? 2.5 : 1} />
                  {/* Rank number */}
                  <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central"
                    fill="white" fontSize={10} fontFamily="DM Mono" fontWeight="800">{o.rank}</text>
                </g>
              );
            })}

            {/* Score legend */}
            <text x={QW-QR-2} y={QT+12} textAnchor="end"
              fill={C.faint} fontSize={7} fontFamily="DM Mono">bubble size = composite score</text>
          </svg>
        </div>

        {/* Layer colour legend */}
        <div style={{ display:"flex", flexWrap:"wrap", gap:10, marginTop:8, justifyContent:"center" }}>
          {[...new Set(OPPS.map(o=>o.layer))].map(l => {
            const o = OPPS.find(o=>o.layer===l);
            return (
              <div key={l} style={{ display:"flex", alignItems:"center", gap:5 }}>
                <div style={{ width:9, height:9, borderRadius:"50%", background:o.color, opacity:0.7 }} />
                <span style={{ color:C.muted, fontSize:9, fontFamily:"DM Mono" }}>{l}</span>
              </div>
            );
          })}
        </div>
      </Card>

      {/* ── SCORE COMPARISON CHART ───────────────────────────────────────────── */}
      <Card>
        <SecHead label="All 10 Opportunities — Score Comparison"
          sub="7 dimensions · max 10 each · sorted by composite" />
        <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
          {OPPS.map((o, i) => {
            const dims = [o.urgency, o.mktSize, o.whitespace, o.feasibility, o.gtm, o.moat, o.capeff];
            const total = dims.reduce((a,v)=>a+v,0);
            const dimColors = [C.red, C.teal, C.blue, C.purple, C.amber, C.teal, C.blue];
            const dimNames  = ["Urg","Mkt","WS","Feas","GTM","Moat","CapEff"];
            return (
              <div
                key={i}
                onClick={() => setSelected(i)}
                style={{
                  padding:"10px 12px",
                  background: i === selected ? o.color+"14" : C.surface,
                  border:`1px solid ${i===selected ? o.color+"50" : C.border}`,
                  borderRadius:10,
                  cursor:"pointer",
                  transition:"all 0.15s",
                }}
              >
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6, gap:8, flexWrap:"wrap" }}>
                  <div style={{ display:"flex", alignItems:"center", gap:7 }}>
                    <span style={{ color:o.color, fontFamily:"DM Mono", fontSize:10, fontWeight:700 }}>#{o.rank}</span>
                    <span style={{ color:i===selected?C.text:C.muted, fontFamily:"DM Sans", fontSize:isMobile?11:12,
                      fontWeight:i===selected?600:400, lineHeight:1.3 }}>{o.name}</span>
                  </div>
                  <span style={{ color:o.score>=50?C.teal:o.score>=47?C.blue:C.purple,
                    fontFamily:"DM Mono", fontSize:14, fontWeight:700, flexShrink:0 }}>{o.score}/70</span>
                </div>
                {/* Stacked score bars — 7 dimensions side by side */}
                <div style={{ display:"flex", height:8, borderRadius:4, overflow:"hidden", gap:1 }}>
                  {dims.map((v,j) => (
                    <div
                      key={j}
                      title={`${dimNames[j]}: ${v}/10`}
                      style={{
                        flex:v, background:dimColors[j], opacity:0.65,
                        transition:"flex 0.3s",
                      }}
                    />
                  ))}
                </div>
                <div style={{ display:"flex", gap:isMobile?5:8, marginTop:4, flexWrap:"wrap" }}>
                  {dimNames.map((dn, j) => (
                    <span key={j} style={{ color:dimColors[j], fontSize:isMobile?6.5:7, fontFamily:"DM Mono", opacity:0.8 }}>
                      {dn}:{dims[j]}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* ── SELECTED OPPORTUNITY DETAIL PANEL ───────────────────────────────── */}
      <Card accent={scoreColor}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:14, gap:10, flexWrap:"wrap" }}>
          <div style={{ flex:1, minWidth:0 }}>
            <div style={{ color:C.muted, fontSize:9, fontFamily:"DM Mono", textTransform:"uppercase", marginBottom:4 }}>
              #{opp.rank} · {opp.layer}
            </div>
            <div style={{ color:C.text, fontFamily:"'Syne', sans-serif", fontWeight:700,
              fontSize:isMobile?13:17, lineHeight:1.25 }}>{opp.name}</div>
          </div>
          <div style={{ textAlign:"right", flexShrink:0 }}>
            <div style={{ color:scoreColor, fontFamily:"'Syne', sans-serif",
              fontWeight:800, fontSize:"clamp(24px,6vw,34px)", lineHeight:1 }}>{opp.score}</div>
            <div style={{ color:C.faint, fontFamily:"DM Mono", fontSize:9 }}>/ 70</div>
          </div>
        </div>

        {/* Score bar */}
        <div style={{ background:C.surface, borderRadius:5, height:10, marginBottom:16, overflow:"hidden" }}>
          <div style={{ width:`${(opp.score/70)*100}%`, height:"100%",
            background:`linear-gradient(90deg, ${scoreColor}60, ${scoreColor})`,
            borderRadius:5, transition:"width 0.4s ease" }} />
        </div>

        {/* 7-dimension detail bars */}
        <div style={{ marginBottom:16 }}>
          <div style={{ color:C.muted, fontSize:9, fontFamily:"DM Mono",
            textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:8 }}>
            7 Dimensions  (each max 10)
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:6 }}>
            {[
              ["Urgency",        opp.urgency,     C.red   ],
              ["Market Size",    opp.mktSize,     C.teal  ],
              ["Whitespace",     opp.whitespace,  C.blue  ],
              ["Feasibility",    opp.feasibility, C.purple],
              ["GTM Clarity",    opp.gtm,         C.amber ],
              ["Moat",           opp.moat,        C.teal  ],
              ["Cap Efficiency", opp.capeff,      C.blue  ],
            ].map(([dim, val, c]) => (
              <div key={dim}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:3 }}>
                  <span style={{ color:C.muted, fontSize:10, fontFamily:"DM Sans" }}>{dim}</span>
                  <span style={{ color:c, fontFamily:"DM Mono", fontSize:11, fontWeight:700 }}>{val}</span>
                </div>
                <div style={{ background:C.surface, borderRadius:3, height:5, overflow:"hidden" }}>
                  <div style={{ width:`${(val/10)*100}%`, height:"100%",
                    background:val>=9?C.teal:val>=7?C.blue:val>=5?C.purple:C.faint, borderRadius:3 }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Meta grid */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:14 }}>
          {[["Target ACV",opp.acv],["Funding Stage",opp.stage],["Time Horizon",opp.horizon]].map(([k,v])=>(
            <div key={k} style={{ background:C.surface, borderRadius:8, padding:"9px 10px" }}>
              <div style={{ color:C.faint, fontSize:8, fontFamily:"DM Mono", textTransform:"uppercase", marginBottom:3 }}>{k}</div>
              <div style={{ color:C.text, fontSize:11, fontFamily:"DM Sans", fontWeight:600, lineHeight:1.3 }}>{v}</div>
            </div>
          ))}
        </div>

        {/* Thesis */}
        <div style={{ background:C.surface, borderRadius:8, padding:"12px 13px" }}>
          <div style={{ color:scoreColor, fontSize:9, fontFamily:"DM Mono", textTransform:"uppercase",
            letterSpacing:"0.08em", marginBottom:6 }}>Build / Invest Thesis</div>
          <div style={{ color:"#9aaccc", fontSize:12, fontFamily:"DM Sans", lineHeight:1.7 }}>{opp.thesis}</div>
        </div>
      </Card>

      {/* Scoring methodology */}
      <Card>
        <SecHead label="Scoring Methodology" sub="7 dimensions × max 10 each = 70 maximum composite score" />
        <div style={{ display:"grid", gridTemplateColumns:isMobile?"1fr 1fr":"repeat(4,1fr)", gap:8 }}>
          {[
            ["Urgency",         "Regulation / shock / deadline creating now-pressure"],
            ["Market Size",     "How large is the TAM by 2030?"],
            ["Whitespace",      "How underserved is the problem? (10 = no meaningful solutions)"],
            ["Feasibility",     "Can it be built to production with 2025 technology?"],
            ["GTM Clarity",     "Is the buyer obvious and the sales motion defined?"],
            ["Moat",            "Can data network effects create long-term defensibility?"],
            ["Cap Efficiency",  "Can this reach $50M ARR without requiring $500M+ in capital?"],
          ].map(([k,v])=>(
            <div key={k} style={{ background:C.surface, borderRadius:8, padding:"10px 11px" }}>
              <div style={{ color:C.teal, fontSize:9, fontFamily:"DM Mono", textTransform:"uppercase",
                letterSpacing:"0.05em", marginBottom:4 }}>{k}</div>
              <div style={{ color:C.muted, fontSize:10, fontFamily:"DM Sans", lineHeight:1.5 }}>{v}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════════
   GEO DATA — GLOBE
══════════════════════════════════════════════════════════════════════════════ */
const HOTSPOTS = [
  { id:"redsea",    name:"Red Sea / Houthi Crisis",       lat:14,   lon:42,     type:"disruption", c:0xff4444, desc:"90% Suez traffic drop · $200B+ rerouted · +600% shipping rates at peak. Houthi attacks forced Cape of Good Hope rerouting adding 14 days per voyage." },
  { id:"taiwan",    name:"Taiwan Strait Tension",         lat:24,   lon:120.5,  type:"risk",       c:0x4466ff, desc:"Semiconductor chokepoint · $210B auto shortage from 2021–23 crunch · TSMC = 92% of world's most advanced chips. Single biggest systemic risk." },
  { id:"xinjiang",  name:"Xinjiang / UFLPA Enforcement",  lat:41,   lon:80,     type:"regulatory", c:0xaa44ff, desc:"US Uyghur Forced Labour Prevention Act active · $3.17B goods blocked in 2024 · Detentions +51% YoY. Scope expanding to polysilicon, cotton, tomato, steel." },
  { id:"panama",    name:"Panama Canal Drought",          lat:9,    lon:-79.5,  type:"disruption", c:0xffaa00, desc:"Climate-driven low water levels constrained 30% of daily transits in 2024. Secondary chokepoint adding pressure after Red Sea diversions." },
  { id:"ukraine",   name:"Ukraine / Black Sea",           lat:48.5, lon:37.5,   type:"disruption", c:0xff8844, desc:"Grain, sunflower oil, steel disruption · European supply base reshuffling to Turkey, Poland · Energy commodity repricing across entire continent." },
  { id:"shanghai",  name:"Shanghai / Yangtze Delta",      lat:31.2, lon:121.5,  type:"hub",        c:0x00e5b0, desc:"World's largest port · 47M TEU/year · 30% of global container throughput. Apple, Tesla, GM, Volkswagen all anchored here. Tremor = global seizure." },
  { id:"shenzhen",  name:"Shenzhen / Pearl River Delta",  lat:22.5, lon:114,    type:"hub",        c:0x00cc99, desc:"Electronics, PCB, semiconductor assembly hub. 70% of world's consumer electronics. iPhone, AirPods, gaming hardware all made in this 100km radius." },
  { id:"singapore", name:"Singapore — Asia Logistics Hub",lat:1.35, lon:103.82, type:"hub",        c:0x00e5b0, desc:"Asia's logistics, finance & trading HQ · Strait of Malacca gateway · 40% of global oil flows through nearby waters. Free port, ASEAN's nerve centre." },
  { id:"rotterdam", name:"Rotterdam",                     lat:51.9, lon:4.5,    type:"hub",        c:0x4b8cff, desc:"Europe's largest port · Gateway to 500M European consumers · $500B+ annual throughput. Post-Brexit, gained share from Felixstowe and Liverpool." },
  { id:"la",        name:"LA / Long Beach",               lat:33.7, lon:-118.2, type:"hub",        c:0x4b8cff, desc:"Largest US port complex · $800B+ trade value · 40% of all US container imports. 2021 container crisis exposed fragility of single-coast dependency." },
  { id:"detroit",   name:"Detroit / Midwest Reshoring",   lat:42.3, lon:-83,    type:"reshoring",  c:0xffb444, desc:"244K US manufacturing jobs announced 2024 · CHIPS Act driving $52B fab investment · Toyota, Honda, Samsung, TSMC all building in US heartland." },
  { id:"mexico",    name:"Mexico — Nearshoring Boom",     lat:25.7, lon:-100.3, type:"reshoring",  c:0xffcc44, desc:"Mexico overtook China as #1 US goods supplier in 2023. $50B+ FDI inflows from Asia. Nearshoring = fastest-growing supply chain geography globally." },
];

const ROUTES = [
  { from:[31.2,121.5], to:[33.7,-118.2], c:0x00e5b0, label:"Trans-Pacific (main)" },
  { from:[31.2,121.5], to:[51.9,4.5],    c:0x336699, label:"Asia–Europe (Suez)" },
  { from:[1.35,103.82],to:[51.9,4.5],    c:0x334488, label:"SE Asia–Europe" },
  { from:[33.7,-118.2],to:[42.3,-83],    c:0x335566, label:"US West–Midwest" },
  { from:[51.9,4.5],   to:[40.7,-74],    c:0x774499, label:"Trans-Atlantic" },
  { from:[22.5,114],   to:[1.35,103.82], c:0x226655, label:"China–Singapore" },
  { from:[31.2,121.5], to:[-33.9,18.4],  c:0x552222, label:"Cape of Good Hope reroute" },
  { from:[25.7,-100.3],to:[33.7,-118.2], c:0xaa7700, label:"Mexico–US nearshore" },
];

function latLonTo3D(lat, lon, r) {
  const phi   = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
     r * Math.cos(phi),
     r * Math.sin(phi) * Math.sin(theta)
  );
}

/* ══════════════════════════════════════════════════════════════════════════════
   NETWORK DATA — ECOSYSTEM GRAPH
══════════════════════════════════════════════════════════════════════════════ */
const NET_COMPANIES = [
  // Layer 0 — Data Infrastructure
  { id:"p44",      label:"project44",    layer:0, rev:210,  raised:912, val:2.7,  status:"unicorn",    desc:"Real-time multimodal visibility. $912M raised. Dominant in ocean + road." },
  { id:"fk",       label:"FourKites",    layer:0, rev:115,  raised:292, val:1.0,  status:"unicorn",    desc:"Predictive supply chain visibility. Strong in food & grocery verticals." },
  { id:"desc",     label:"Descartes",    layer:0, rev:651,  raised:0,   val:9.0,  status:"public",     desc:"Logistics tech platform. Public, profitable. ELD & compliance leader." },
  { id:"portcast", label:"Portcast",     layer:0, rev:3,    raised:10,  val:0.05, status:"insurgent",  desc:"AI port congestion forecasting. Singapore-based. Early stage insurgent." },
  { id:"crisp",    label:"Crisp",        layer:0, rev:30,   raised:127, val:0.3,  status:"private",    desc:"Retail supply chain data network. CPG-focused demand signal platform." },
  { id:"shippeo",  label:"Shippeo",      layer:0, rev:22,   raised:133, val:0.25, status:"private",    desc:"EU-led real-time freight tracking. Road & rail focus. €133M raised." },
  // Layer 1 — AI / ML
  { id:"o9",       label:"o9 Solutions", layer:1, rev:157,  raised:536, val:3.7,  status:"unicorn",    desc:"AI-native enterprise planning. 37% ARR growth. Pre-IPO. $3.7B valuation." },
  { id:"aera",     label:"Aera Tech",    layer:1, rev:97,   raised:170, val:0.9,  status:"private",    desc:"Self-driving enterprise AI decisions. Strong in CPG & pharma." },
  { id:"altana",   label:"Altana AI",    layer:1, rev:40,   raised:343, val:1.0,  status:"unicorn",    desc:"Supply chain knowledge graph. Maps 900M+ entities. US Customs partner." },
  { id:"interos",  label:"Interos",      layer:1, rev:39.7, raised:224, val:1.0,  status:"unicorn",    desc:"AI risk monitoring. Multi-tier supplier graph. 100+ risk signal types." },
  { id:"ever",     label:"Everstream",   layer:1, rev:20,   raised:74,  val:0.2,  status:"private",    desc:"Supply chain risk intelligence. Weather, geopolitics, financial risk." },
  // Layer 2 — Compliance
  { id:"ecov",     label:"EcoVadis",     layer:2, rev:162,  raised:400, val:1.0,  status:"unicorn",    desc:"ESG supplier ratings. 130K+ companies rated. CSDDD compliance backbone." },
  { id:"assent",   label:"Assent",       layer:2, rev:60,   raised:497, val:1.0,  status:"unicorn",    desc:"Complex supply chain compliance. $497M raised. Aerospace & electronics." },
  { id:"srcmap",   label:"Sourcemap",    layer:2, rev:17,   raised:47,  val:0.2,  status:"acq-target", desc:"Supply chain mapping & transparency. Strong acq candidate for EcoVadis/Assent." },
  { id:"qima",     label:"QIMA",         layer:2, rev:400,  raised:0,   val:0.8,  status:"private",    desc:"Quality inspection & auditing. 500+ offices globally. Profitable." },
  { id:"certivo",  label:"Certivo",      layer:2, rev:2,    raised:6,   val:0.05, status:"insurgent",  desc:"Conflict minerals compliance automation. Pre-seed insurgent." },
  // Layer 3 — Planning
  { id:"by",       label:"Blue Yonder",  layer:3, rev:1420, raised:0,   val:8.5,  status:"subsidiary", desc:"Panasonic subsidiary. $1.42B revenue. NRR 103.8%. Full SC platform." },
  { id:"kin",      label:"Kinaxis",      layer:3, rev:548,  raised:0,   val:5.5,  status:"public",     desc:"RapidResponse planning. 25% EBITDA. SAP APO migration winner." },
  { id:"sap",      label:"SAP IBP",      layer:3, rev:3000, raised:0,   val:200,  status:"public",     desc:"Incumbent ERP/planning gorilla. APO sunset 2027 = $5B migration wave." },
  { id:"omp",      label:"OMP",          layer:3, rev:240,  raised:0,   val:1.5,  status:"private",    desc:"Supply chain planning. Strong in pharma & process industries." },
  { id:"flowlity", label:"Flowlity",     layer:3, rev:5,    raised:7,   val:0.05, status:"insurgent",  desc:"AI inventory optimisation. Mid-market insurgent with strong ROI metrics." },
  // Layer 4 — Execution
  { id:"manh",     label:"Manhattan",    layer:4, rev:1080, raised:0,   val:11,   status:"public",     desc:"WMS/WES market leader. $11B market cap. Cloud transition complete." },
  { id:"sams",     label:"Samsara",      layer:4, rev:1890, raised:0,   val:25,   status:"public",     desc:"IoT fleet operations. $25B market cap. Driver workflow + ELD. Fastest-growing." },
  { id:"uber",     label:"Uber Freight", layer:4, rev:5200, raised:0,   val:3.3,  status:"subsidiary", desc:"Digital freight brokerage. $5.2B revenue. Integrating Transplace acquisition." },
  { id:"stord",    label:"Stord",        layer:4, rev:200,  raised:165, val:1.5,  status:"private",    desc:"Omnichannel fulfillment network. Warehouse + software hybrid model." },
  { id:"flex",     label:"Flexport",     layer:4, rev:2100, raised:900, val:1.6,  status:"distressed", desc:"Digital freight forwarder. Post-Ryan-Petersen-return rebuild. Burning cash." },
];

const NET_EDGES = [
  { s:"p44",    t:"fk",      type:"comp"    },
  { s:"by",     t:"o9",      type:"comp"    },
  { s:"sap",    t:"kin",     type:"comp"    },
  { s:"altana", t:"interos", type:"comp"    },
  { s:"ecov",   t:"assent",  type:"comp"    },
  { s:"p44",    t:"sams",    type:"partner" },
  { s:"fk",     t:"manh",    type:"partner" },
  { s:"srcmap", t:"ecov",    type:"comp"    },
  { s:"uber",   t:"flex",    type:"comp"    },
  { s:"desc",   t:"p44",     type:"partner" },
  { s:"o9",     t:"sap",     type:"comp"    },
  { s:"by",     t:"sap",     type:"partner" },
  { s:"kin",    t:"o9",      type:"comp"    },
  { s:"assent", t:"srcmap",  type:"comp"    },
  { s:"aera",   t:"o9",      type:"comp"    },
  { s:"stord",  t:"flex",    type:"comp"    },
  { s:"ever",   t:"interos", type:"comp"    },
  { s:"fk",     t:"p44",     type:"partner" },
  { s:"kin",    t:"by",      type:"comp"    },
  { s:"qima",   t:"ecov",    type:"partner" },
];

const LAYER_META_G = [
  { name:"Data Infrastructure",    short:"Data",       color:C.teal   },
  { name:"AI / ML Intelligence",   short:"AI/ML",      color:C.blue   },
  { name:"Compliance & RegTech",   short:"Compliance", color:C.purple },
  { name:"Planning & Decision",    short:"Planning",   color:C.amber  },
  { name:"Execution & Visibility", short:"Execution",  color:C.red    },
];

/* ══════════════════════════════════════════════════════════════════════════════
   VIEW 7 — 3D GLOBE
══════════════════════════════════════════════════════════════════════════════ */
function GlobeView({ isMobile }) {
  const mountRef = useRef(null);
  const frameRef = useRef(null);
  const [selected, setSelected] = useState(null);
  const setSelRef = useRef(setSelected);
  useEffect(() => { setSelRef.current = setSelected; }, []);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    const W = el.clientWidth, H = el.clientHeight;

    const renderer = new THREE.WebGLRenderer({ antialias:true, alpha:true });
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    el.appendChild(renderer.domElement);

    const scene  = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, W/H, 0.1, 100);
    camera.position.z = 4.8;

    scene.add(new THREE.AmbientLight(0x334466, 0.5));
    const sun = new THREE.DirectionalLight(0x88aaff, 1.1);
    sun.position.set(5,3,5); scene.add(sun);
    const rim = new THREE.DirectionalLight(0x00e5b0, 0.25);
    rim.position.set(-5,-2,-4); scene.add(rim);

    const gg = new THREE.Group();
    scene.add(gg);

    const globeMesh = new THREE.Mesh(
      new THREE.SphereGeometry(2, 72, 72),
      new THREE.MeshPhongMaterial({ color:0x0a1830, emissive:0x040810, specular:0x3366bb, shininess:55 })
    );
    gg.add(globeMesh);

    const atmMesh = new THREE.Mesh(
      new THREE.SphereGeometry(2.18, 40, 40),
      new THREE.MeshPhongMaterial({ color:0x2244cc, transparent:true, opacity:0.07, side:THREE.BackSide })
    );
    scene.add(atmMesh);

    // Grid lines
    const gridMat = new THREE.LineBasicMaterial({ color:0x1a2d50, transparent:true, opacity:0.45 });
    for (let lat = -60; lat <= 60; lat += 30) {
      const pts = [];
      for (let lon = 0; lon <= 362; lon += 2) pts.push(latLonTo3D(lat, lon, 2.015));
      gg.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), gridMat));
    }
    for (let lon = 0; lon < 360; lon += 30) {
      const pts = [];
      for (let lat = -90; lat <= 90; lat += 2) pts.push(latLonTo3D(lat, lon, 2.015));
      gg.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), gridMat));
    }

    // Hotspot markers
    const hspheres = [], hglows = [];
    HOTSPOTS.forEach((h, i) => {
      const pos = latLonTo3D(h.lat, h.lon, 2.03);
      const core = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 8, 8),
        new THREE.MeshBasicMaterial({ color:h.c })
      );
      core.position.copy(pos);
      core.userData.idx = i;
      gg.add(core); hspheres.push(core);
      const glow = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 8, 8),
        new THREE.MeshBasicMaterial({ color:h.c, transparent:true, opacity:0.22 })
      );
      glow.position.copy(pos);
      gg.add(glow); hglows.push(glow);
    });

    // Trade routes
    const travelers = [];
    ROUTES.forEach(r => {
      const p1  = latLonTo3D(r.from[0], r.from[1], 2.03);
      const p2  = latLonTo3D(r.to[0],   r.to[1],   2.03);
      const mid = p1.clone().add(p2).multiplyScalar(0.5);
      mid.normalize().multiplyScalar(2 + 0.38 + p1.distanceTo(p2) * 0.13);
      const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
      gg.add(new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(curve.getPoints(60)),
        new THREE.LineBasicMaterial({ color:r.c, transparent:true, opacity:0.28 })
      ));
      const traveler = new THREE.Mesh(
        new THREE.SphereGeometry(0.024, 6, 6),
        new THREE.MeshBasicMaterial({ color:r.c })
      );
      gg.add(traveler);
      travelers.push({ curve, mesh:traveler, t:Math.random(), speed:0.0012 + Math.random()*0.0018 });
    });

    // Stars
    const starPos = [];
    for (let i = 0; i < 1800; i++) {
      const t = Math.acos(2*Math.random()-1), p = Math.random()*Math.PI*2, r = 28+Math.random()*18;
      starPos.push(r*Math.sin(t)*Math.cos(p), r*Math.cos(t), r*Math.sin(t)*Math.sin(p));
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.Float32BufferAttribute(starPos, 3));
    scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color:0xffffff, size:0.07, transparent:true, opacity:0.55 })));

    // Interaction
    let isDrag=false, prevX=0, prevY=0;
    const didDrag = { v:false };
    const raycaster = new THREE.Raycaster();
    const mouse2 = new THREE.Vector2();

    const onDown = e => { isDrag=true; prevX=e.clientX; prevY=e.clientY; didDrag.v=false; };
    const onMove = e => {
      if (!isDrag) return;
      const dx=e.clientX-prevX, dy=e.clientY-prevY;
      if (Math.abs(dx)+Math.abs(dy) > 2) didDrag.v=true;
      gg.rotation.y += dx*0.005;
      gg.rotation.x = Math.max(-1.1, Math.min(1.1, gg.rotation.x + dy*0.005));
      prevX=e.clientX; prevY=e.clientY;
    };
    const onUp = e => {
      isDrag=false;
      if (didDrag.v) return;
      const rect = el.getBoundingClientRect();
      mouse2.x = ((e.clientX-rect.left)/W)*2-1;
      mouse2.y = -((e.clientY-rect.top)/H)*2+1;
      raycaster.setFromCamera(mouse2, camera);
      const hits = raycaster.intersectObjects(hspheres);
      if (hits.length) {
        const idx = hits[0].object.userData.idx;
        setSelRef.current(p => p?.id===HOTSPOTS[idx].id ? null : HOTSPOTS[idx]);
      } else {
        setSelRef.current(null);
      }
    };
    let prevTx=null, prevTy=null;
    const onTStart = e => { isDrag=true; prevTx=e.touches[0].clientX; prevTy=e.touches[0].clientY; };
    const onTMove  = e => {
      if (!isDrag) return; e.preventDefault();
      gg.rotation.y += (e.touches[0].clientX-prevTx)*0.005;
      gg.rotation.x = Math.max(-1.1,Math.min(1.1,gg.rotation.x+(e.touches[0].clientY-prevTy)*0.005));
      prevTx=e.touches[0].clientX; prevTy=e.touches[0].clientY;
    };
    const onTEnd = () => { isDrag=false; };
    el.addEventListener("mousedown", onDown);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    el.addEventListener("touchstart", onTStart, { passive:false });
    el.addEventListener("touchmove",  onTMove,  { passive:false });
    el.addEventListener("touchend",   onTEnd);

    const onResize = () => {
      const W2=el.clientWidth, H2=el.clientHeight;
      renderer.setSize(W2,H2); camera.aspect=W2/H2; camera.updateProjectionMatrix();
    };
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    const animate = () => {
      frameRef.current = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      if (!isDrag) gg.rotation.y += 0.0014;
      hglows.forEach((g,i) => {
        const p = 1 + 0.38*Math.sin(t*2.2+i*0.9);
        g.scale.setScalar(p);
        g.material.opacity = 0.18+0.09*Math.sin(t*2.2+i*0.9);
      });
      travelers.forEach(tr => {
        tr.t = (tr.t + tr.speed) % 1;
        tr.mesh.position.copy(tr.curve.getPoint(tr.t));
      });
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameRef.current);
      el.removeEventListener("mousedown", onDown);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      el.removeEventListener("touchstart", onTStart);
      el.removeEventListener("touchmove",  onTMove);
      el.removeEventListener("touchend",   onTEnd);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      if (el.contains(renderer.domElement)) el.removeChild(renderer.domElement);
    };
  }, []);

  const typeColor = t => ({ disruption:C.red, regulatory:C.purple, hub:C.teal, risk:C.blue, reshoring:C.amber }[t] || C.muted);

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
      {/* Stat bar */}
      <div style={{ display:"grid", gridTemplateColumns: isMobile?"repeat(2,1fr)":"repeat(4,1fr)", gap:10 }}>
        {[
          { v:"$200B+", l:"Trade rerouted via Cape",     c:C.red    },
          { v:"145%",   l:"Peak China tariff rate 2025", c:C.amber  },
          { v:"$3.17B", l:"Goods blocked UFLPA 2024",    c:C.purple },
          { v:"22,522", l:"SC disruption events 2024",   c:C.teal   },
        ].map(({v,l,c}) => (
          <div key={l} style={{ background:C.card, border:`1px solid ${c}20`, borderRadius:10, padding:"12px 14px" }}>
            <div style={{ color:c, fontFamily:"'Syne', sans-serif", fontWeight:800, fontSize:20, lineHeight:1 }}>{v}</div>
            <div style={{ color:C.muted, fontSize:9.5, fontFamily:"DM Sans", marginTop:4, lineHeight:1.4 }}>{l}</div>
          </div>
        ))}
      </div>

      {/* Globe */}
      <div style={{ position:"relative", height: isMobile?360:560, background:C.bg, borderRadius:16,
        border:`1px solid ${C.border}`, overflow:"hidden" }}>
        <div ref={mountRef} style={{ width:"100%", height:"100%", cursor:"grab" }} />

        {/* Legend */}
        <div style={{ position:"absolute", top:isMobile?8:14, right:isMobile?8:14,
          background:"rgba(11,17,32,0.92)", border:`1px solid ${C.border}`,
          borderRadius:8, padding:isMobile?"7px 9px":"10px 13px", backdropFilter:"blur(8px)" }}>
          {[
            { label:isMobile?"Disruption":"Disruption zone", c:C.red    },
            { label:isMobile?"Regulatory":"Regulatory risk", c:C.purple },
            { label:isMobile?"Mfg hub":"Manufacturing hub",  c:C.teal  },
            { label:isMobile?"Logistics":"Logistics hub",    c:C.blue   },
            { label:"Reshoring",                              c:C.amber  },
          ].map(({label,c}) => (
            <div key={label} style={{ display:"flex", alignItems:"center", gap:5, marginBottom:isMobile?3:5 }}>
              <div style={{ width:6, height:6, borderRadius:"50%", background:c, boxShadow:`0 0 4px ${c}`, flexShrink:0 }} />
              <span style={{ color:C.muted, fontSize:isMobile?8:9.5, fontFamily:"DM Mono" }}>{label}</span>
            </div>
          ))}
          {!isMobile && <div style={{ borderTop:`1px solid ${C.faint}`, marginTop:6, paddingTop:5 }}>
            <span style={{ color:C.faint, fontSize:7.5, fontFamily:"DM Mono" }}>drag to rotate · click hotspot</span>
          </div>}
        </div>

        {/* Node count */}
        <div style={{ position:"absolute", top:isMobile?8:14, left:isMobile?8:14,
          background:"rgba(11,17,32,0.88)", border:`1px solid ${C.border}`,
          borderRadius:7, padding:isMobile?"5px 8px":"7px 11px" }}>
          <div style={{ color:C.teal, fontSize:isMobile?8:9, fontFamily:"DM Mono", letterSpacing:"0.06em" }}>
            {HOTSPOTS.length} nodes · {ROUTES.length} routes
          </div>
        </div>

        {/* Hotspot detail panel */}
        {selected && (
          <div style={{ position:"absolute", bottom:14, left:14,
            background:"rgba(11,17,32,0.96)", border:`1px solid ${typeColor(selected.type)}40`,
            borderRadius:12, padding:"13px 15px", backdropFilter:"blur(12px)",
            maxWidth: isMobile?"calc(100% - 28px)":360,
            borderLeft:`3px solid ${typeColor(selected.type)}` }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:6, gap:6, flexWrap:"wrap" }}>
              <span style={{ color:C.text, fontFamily:"'Syne', sans-serif", fontWeight:700, fontSize:isMobile?12:13, flex:1, minWidth:0, lineHeight:1.3 }}>{selected.name}</span>
              <span style={{ background:`${typeColor(selected.type)}18`, border:`1px solid ${typeColor(selected.type)}40`,
                color:typeColor(selected.type), fontSize:8, fontFamily:"DM Mono",
                padding:"2px 7px", borderRadius:20, textTransform:"uppercase", flexShrink:0, alignSelf:"flex-start" }}>
                {selected.type}
              </span>
            </div>
            <div style={{ color:C.muted, fontSize:11.5, fontFamily:"DM Sans", lineHeight:1.65 }}>{selected.desc}</div>
          </div>
        )}
      </div>

      {/* Node list */}
      <div style={{ display:"grid", gridTemplateColumns: isMobile?"1fr":"1fr 1fr", gap:8 }}>
        {HOTSPOTS.map(h => (
          <div key={h.id} onClick={() => setSelected(p => p?.id===h.id ? null : h)}
            style={{ padding:"10px 13px", background:C.card, border:`1px solid ${selected?.id===h.id ? typeColor(h.type)+"60" : C.border}`,
              borderRadius:10, cursor:"pointer", borderLeft:`3px solid ${typeColor(h.type)}`,
              transition:"border-color 0.15s" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:8 }}>
              <span style={{ color:C.text, fontSize:isMobile?11:11.5, fontFamily:"DM Sans", fontWeight:500, flex:1, minWidth:0 }}>{h.name}</span>
              <span style={{ color:typeColor(h.type), fontSize:8, fontFamily:"DM Mono", textTransform:"uppercase",
                background:`${typeColor(h.type)}15`, padding:"1px 6px", borderRadius:4, flexShrink:0 }}>{h.type}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════════
   VIEW 8 — ECOSYSTEM NETWORK (D3 Force Graph)
══════════════════════════════════════════════════════════════════════════════ */
function NetworkView({ isMobile }) {
  const svgRef   = useRef(null);
  const [selNode, setSelNode] = useState(null);
  const setSelRef = useRef(setSelNode);
  useEffect(() => { setSelRef.current = setSelNode; }, []);

  const VW=900, VH=560;

  const LAYER_CENTERS = [
    { x:105, y:210 },   // Data
    { x:265, y:400 },   // AI/ML
    { x:455, y:130 },   // Compliance
    { x:650, y:400 },   // Planning
    { x:808, y:210 },   // Execution
  ];

  useEffect(() => {
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    // Defs — glow filter
    const defs = svg.append("defs");
    const filter = defs.append("filter").attr("id","glow");
    filter.append("feGaussianBlur").attr("stdDeviation","2.5").attr("result","coloredBlur");
    const feMerge = filter.append("feMerge");
    feMerge.append("feMergeNode").attr("in","coloredBlur");
    feMerge.append("feMergeNode").attr("in","SourceGraphic");

    // Layer halos
    LAYER_CENTERS.forEach((c, i) => {
      const meta = LAYER_META_G[i];
      svg.append("ellipse").attr("cx",c.x).attr("cy",c.y).attr("rx",100).attr("ry",78)
        .attr("fill",meta.color).attr("opacity",0.045);
      svg.append("ellipse").attr("cx",c.x).attr("cy",c.y).attr("rx",76).attr("ry",58)
        .attr("fill",meta.color).attr("opacity",0.06);
      svg.append("text").attr("x",c.x).attr("y",c.y-65).attr("text-anchor","middle")
        .attr("fill",meta.color).attr("font-size",8.5).attr("font-family","DM Mono")
        .attr("opacity",0.6).attr("letter-spacing","0.12em").text(meta.short.toUpperCase());
    });

    // Seam lines
    [[0,1],[1,2],[2,3],[3,4]].forEach(([a,b]) => {
      svg.append("line")
        .attr("x1",LAYER_CENTERS[a].x).attr("y1",LAYER_CENTERS[a].y)
        .attr("x2",LAYER_CENTERS[b].x).attr("y2",LAYER_CENTERS[b].y)
        .attr("stroke","#1a2540").attr("stroke-width",22).attr("stroke-opacity",0.2)
        .attr("stroke-dasharray","6,10");
    });

    const nodes = NET_COMPANIES.map(c => ({
      ...c,
      x: LAYER_CENTERS[c.layer].x + (Math.random()-0.5)*80,
      y: LAYER_CENTERS[c.layer].y + (Math.random()-0.5)*60,
    }));
    const nodeById = Object.fromEntries(nodes.map(n => [n.id, n]));
    const links = NET_EDGES.map(e => ({ source:nodeById[e.s], target:nodeById[e.t], type:e.type }))
                           .filter(e => e.source && e.target);

    // Edges
    const edgeG = svg.append("g");
    const edgeEls = edgeG.selectAll("line").data(links).enter().append("line")
      .attr("stroke",      d => d.type==="partner" ? C.teal : C.faint)
      .attr("stroke-width",d => d.type==="partner" ? 1.8 : 0.9)
      .attr("stroke-opacity", d => d.type==="partner" ? 0.5 : 0.3)
      .attr("stroke-dasharray", d => d.type==="comp" ? "4,4" : "none");

    // Nodes
    const rScale = d3.scaleSqrt().domain([0, 5200]).range([4.5, 22]);
    const nodeG  = svg.append("g");
    const nodeEls = nodeG.selectAll("g").data(nodes).enter().append("g")
      .style("cursor","pointer")
      .on("click", (evt, d) => {
        setSelRef.current(prev => prev?.id===d.id ? null : d);
      });

    nodeEls.append("circle")
      .attr("r", d => rScale(d.rev)+7)
      .attr("fill", d => LAYER_META_G[d.layer].color)
      .attr("opacity", 0.09)
      .attr("filter","url(#glow)");

    nodeEls.append("circle")
      .attr("r", d => rScale(d.rev))
      .attr("fill", d => LAYER_META_G[d.layer].color)
      .attr("opacity", 0.82)
      .attr("stroke", d => d.status==="acq-target" ? C.amber : d.status==="distressed" ? C.red : "none")
      .attr("stroke-width", 2)
      .attr("stroke-dasharray", d => d.status==="distressed" ? "4,2" : "none");

    nodeEls.append("text")
      .attr("text-anchor","middle").attr("dy", d => rScale(d.rev)+12)
      .attr("fill","#6a7a9a").attr("font-size", isMobile?7:8.5).attr("font-family","DM Sans")
      .text(d => d.label);

    const sim = d3.forceSimulation(nodes)
      .force("link", d3.forceLink(links).distance(60).strength(0.15))
      .force("collide", d3.forceCollide(d => rScale(d.rev)+9))
      .force("x", d3.forceX(d => LAYER_CENTERS[d.layer].x).strength(0.45))
      .force("y", d3.forceY(d => LAYER_CENTERS[d.layer].y).strength(0.40))
      .on("tick", () => {
        edgeEls
          .attr("x1", d => d.source.x).attr("y1", d => d.source.y)
          .attr("x2", d => d.target.x).attr("y2", d => d.target.y);
        nodeEls
          .attr("transform", d => `translate(${Math.max(16,Math.min(VW-16,d.x))},${Math.max(16,Math.min(VH-16,d.y))})`);
      });

    return () => { sim.stop(); svg.selectAll("*").remove(); };
  }, [isMobile]);

  const statusMeta = {
    unicorn:    { label:"Unicorn $1B+",        color:C.teal   },
    public:     { label:"Public",              color:C.blue   },
    private:    { label:"Private",             color:C.muted  },
    subsidiary: { label:"Subsidiary",          color:C.purple },
    "acq-target":{ label:"Acquisition Target", color:C.amber  },
    distressed: { label:"Distressed",          color:C.red    },
    insurgent:  { label:"Insurgent",           color:C.teal   },
  };

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
      {/* Context bar */}
      <div style={{ display:"grid", gridTemplateColumns: isMobile?"repeat(2,1fr)":"repeat(5,1fr)", gap:8 }}>
        {LAYER_META_G.map((m,i) => {
          const companies = NET_COMPANIES.filter(c=>c.layer===i);
          const totalRev = companies.reduce((s,c)=>s+c.rev,0);
          return (
            <div key={i} style={{ background:C.card, border:`1px solid ${m.color}20`,
              borderRadius:10, padding:"10px 12px", borderTop:`2px solid ${m.color}` }}>
              <div style={{ color:m.color, fontSize:10, fontFamily:"DM Mono", letterSpacing:"0.05em", marginBottom:4 }}>{m.short}</div>
              <div style={{ color:C.text, fontSize:isMobile?14:16, fontFamily:"'Syne', sans-serif", fontWeight:800, lineHeight:1 }}>{companies.length}</div>
              <div style={{ color:C.muted, fontSize:8.5, fontFamily:"DM Sans", marginTop:3 }}>${(totalRev/1000).toFixed(1)}B combined rev</div>
            </div>
          );
        })}
      </div>

      {/* Network SVG */}
      <div style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:14, overflow:"hidden", overflowX:"auto", WebkitOverflowScrolling:"touch" }}>
        <svg ref={svgRef} viewBox={`0 0 ${VW} ${VH}`} style={{ width:"100%", minWidth:isMobile?560:"auto", display:"block" }} />
      </div>

      {/* Selected node detail */}
      {selNode && (() => {
        const meta = LAYER_META_G[selNode.layer];
        const sm   = statusMeta[selNode.status] || { label:selNode.status, color:C.muted };
        return (
          <div style={{ padding:"16px 18px", background:C.card,
            border:`1px solid ${meta.color}35`, borderRadius:12,
            borderLeft:`3px solid ${meta.color}` }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10, flexWrap:"wrap", gap:8 }}>
              <div>
                <div style={{ color:meta.color, fontFamily:"'Syne', sans-serif", fontWeight:700, fontSize:17, lineHeight:1 }}>{selNode.label}</div>
                <div style={{ color:C.muted, fontSize:9, fontFamily:"DM Mono", marginTop:4 }}>{meta.name}</div>
              </div>
              <span style={{ background:`${sm.color}18`, border:`1px solid ${sm.color}38`, color:sm.color,
                fontSize:8.5, fontFamily:"DM Mono", padding:"3px 9px", borderRadius:20, textTransform:"uppercase" }}>{sm.label}</span>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:10 }}>
              {[["Revenue",`$${selNode.rev}M`],["Raised", selNode.raised>0?`$${selNode.raised}M`:"n/a"],["Valuation",`$${selNode.val}B`]].map(([k,v]) => (
                <div key={k} style={{ background:C.surface, borderRadius:8, padding:"9px 11px" }}>
                  <div style={{ color:C.faint, fontSize:8, fontFamily:"DM Mono", textTransform:"uppercase", marginBottom:2 }}>{k}</div>
                  <div style={{ color:C.text, fontSize:13, fontFamily:"DM Mono", fontWeight:700 }}>{v}</div>
                </div>
              ))}
            </div>
            <div style={{ color:C.muted, fontSize:12, fontFamily:"DM Sans", lineHeight:1.7 }}>{selNode.desc}</div>
          </div>
        );
      })()}

      {/* Legend */}
      <div style={{ display:"flex", gap:8, flexWrap:"wrap", alignItems:"center", padding:"8px 0" }}>
        <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
          {LAYER_META_G.map((m,i) => (
            <div key={i} style={{ display:"flex", alignItems:"center", gap:4 }}>
              <div style={{ width:7, height:7, borderRadius:"50%", background:m.color, opacity:0.85 }} />
              <span style={{ color:C.muted, fontSize:9, fontFamily:"DM Mono" }}>{m.short}</span>
            </div>
          ))}
        </div>
        <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
          <span style={{ color:C.teal, fontSize:9, fontFamily:"DM Mono" }}>── partner</span>
          <span style={{ color:C.faint, fontSize:9, fontFamily:"DM Mono" }}>- - competitor</span>
          <span style={{ color:C.amber, fontSize:9, fontFamily:"DM Mono" }}>◻ acq target</span>
          <span style={{ color:C.red,   fontSize:9, fontFamily:"DM Mono" }}>⚠ distressed</span>
        </div>
      </div>
      <div style={{ color:C.faint, fontSize:9, fontFamily:"DM Mono" }}>
        Node size = annual revenue · {NET_COMPANIES.length} companies across {LAYER_META_G.length} layers · click any node for details
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════════
   TABS
══════════════════════════════════════════════════════════════════════════════ */
const TABS = [
  { id:"vc",        label:"VC Investor",     icon:"◈", sub:"Market sizing · funding · exits · thesis"                         },
  { id:"buyer",     label:"Enterprise Buyer",icon:"◉", sub:"Adoption · ROI · regulation · vendor landscape"                  },
  { id:"founder",   label:"Founder",         icon:"◍", sub:"Gaps · vectors · capital efficiency · playbook"                  },
  { id:"strategy",  label:"Strategy & Macro",icon:"◎", sub:"Disruptions · geopolitics · AI curve · workforce"                },
  { id:"ecosystem", label:"Ecosystem Map",   icon:"◑", sub:"5-layer stack · company chips · bubble chart · M&A timeline"     },
  { id:"opps",      label:"Opportunities",   icon:"◆", sub:"Quadrant matrix · 10 scored plays · 7-dimension breakdown"       },
  { id:"globe",     label:"SC Globe",        icon:"◎", sub:"12 geopolitical hotspots · 8 live trade routes · drag to rotate · click to explore" },
  { id:"network",   label:"Player Network",  icon:"◈", sub:"26 companies · 5 layers · D3 force graph · competitor & partner edges · click nodes" },
];

/* ══════════════════════════════════════════════════════════════════════════════
   ROOT APP
══════════════════════════════════════════════════════════════════════════════ */
export default function App() {
  const { w, isMobile, isTablet } = useBreakpoint();
  const [active, setActive] = useState("vc");
  const [ready,  setReady]  = useState(false);
  useEffect(() => { setTimeout(() => setReady(true), 80); }, []);
  const px   = isMobile ? 12 : 28;
  const maxW = 960;

  /* Short labels for the 2-row mobile grid */
  const TAB_SHORT = {
    vc:"VC",buyer:"Buyer",founder:"Founder",strategy:"Strategy",
    ecosystem:"Ecosystem",opps:"Opps",globe:"🌐 Globe",network:"Network",
  };

  const activeMeta = TABS.find(t => t.id === active);

  return (
    <>
      <style>{FONTS}</style>
      <style>{`
        *, *::before, *::after { box-sizing: border-box; }
        html { -webkit-text-size-adjust: 100%; }
        body { margin:0; background:${C.bg}; -webkit-font-smoothing:antialiased; overflow-x:hidden; }
        ::-webkit-scrollbar { width:4px; height:4px; }
        ::-webkit-scrollbar-track { background:${C.surface}; }
        ::-webkit-scrollbar-thumb { background:#2a3550; border-radius:4px; }
        .noscroll::-webkit-scrollbar { display:none; }
        .noscroll { scrollbar-width:none; -webkit-overflow-scrolling:touch; }
        @keyframes fadeUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        .fade { animation:fadeUp 0.3s ease forwards; }
        .card-pad { padding:18px; }
        .mob-scroll { overflow-x:auto; -webkit-overflow-scrolling:touch; }
        .tab-btn { -webkit-tap-highlight-color:transparent; }
        @media (max-width:640px) {
          .card-pad { padding:12px !important; }
          .mob-scroll > svg, .mob-scroll > div { min-width:480px; }
        }
      `}</style>

      <div style={{ minHeight:"100vh", background:C.bg, opacity:ready?1:0, transition:"opacity 0.4s ease" }}>

        {/* ── STICKY HEADER ─────────────────────────────────────────────────── */}
        <div style={{
          background:`linear-gradient(180deg,#0a1020 0%,${C.bg} 100%)`,
          borderBottom:`1px solid ${C.border}`,
          position:"sticky", top:0, zIndex:50,
        }}>
          <div style={{ maxWidth:maxW, margin:"0 auto", padding:`${isMobile?12:18}px ${px}px 0` }}>

            {/* ── Brand row ── */}
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center",
              marginBottom:isMobile?10:14, gap:10 }}>
              <div style={{ display:"flex", gap:10, alignItems:"center", minWidth:0 }}>
                <div style={{ width:3, height:isMobile?28:36, flexShrink:0,
                  background:`linear-gradient(180deg,${C.teal},${C.blue})`, borderRadius:2 }} />
                <div style={{ minWidth:0 }}>
                  <div style={{ color:C.text, fontSize:isMobile?13:20, fontFamily:"'Syne',sans-serif",
                    fontWeight:800, letterSpacing:"0.03em", lineHeight:1.1, whiteSpace:"nowrap" }}>
                    {isMobile ? "SC INTELLIGENCE" : "SUPPLY CHAIN INTELLIGENCE"}
                  </div>
                  <div style={{ color:C.teal, fontSize:8, fontFamily:"'DM Mono',monospace",
                    letterSpacing:"0.08em", opacity:0.7, marginTop:2 }}>
                    {isMobile ? "RESEARCH DASHBOARD · 2025–26" : "ECOSYSTEM RESEARCH DASHBOARD · 2025–2026"}
                  </div>
                </div>
              </div>
              {/* Stat pills — desktop only */}
              {!isTablet && (
                <div style={{ display:"flex", gap:6, flexShrink:0 }}>
                  {[["$64B","TAM"],["8","Views"],["60+","Players"],["10","Opps"]].map(([v,l],i) => (
                    <div key={i} style={{ background:C.surface, border:`1px solid ${C.border}`,
                      borderRadius:8, padding:"5px 10px", textAlign:"center" }}>
                      <div style={{ color:C.teal, fontSize:13, fontFamily:"'Syne',sans-serif", fontWeight:800, lineHeight:1 }}>{v}</div>
                      <div style={{ color:C.muted, fontSize:8, fontFamily:"DM Mono", marginTop:1 }}>{l}</div>
                    </div>
                  ))}
                </div>
              )}
              {/* Stat pills — tablet (4-up row) */}
              {isTablet && !isMobile && (
                <div style={{ display:"flex", gap:5, flexShrink:0 }}>
                  {[["$64B","TAM"],["8","Views"],["60+","Cos"],["10","Opps"]].map(([v,l],i) => (
                    <div key={i} style={{ background:C.surface, border:`1px solid ${C.border}`,
                      borderRadius:7, padding:"4px 8px", textAlign:"center" }}>
                      <div style={{ color:C.teal, fontSize:11, fontFamily:"'Syne',sans-serif", fontWeight:800, lineHeight:1 }}>{v}</div>
                      <div style={{ color:C.muted, fontSize:7, fontFamily:"DM Mono", marginTop:1 }}>{l}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* ── MOBILE stat chips (2×2) ── */}
            {isMobile && (
              <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:4, marginBottom:10 }}>
                {[["$64B","TAM",C.teal],["8","Views",C.blue],["60+","Cos",C.purple],["10","Opps",C.amber]].map(([v,l,c],i) => (
                  <div key={i} style={{ background:C.card, border:`1px solid ${c}22`,
                    borderRadius:7, padding:"6px 4px", textAlign:"center" }}>
                    <div style={{ color:c, fontSize:11, fontFamily:"'Syne',sans-serif", fontWeight:800, lineHeight:1 }}>{v}</div>
                    <div style={{ color:C.muted, fontSize:7, fontFamily:"DM Mono", marginTop:1 }}>{l}</div>
                  </div>
                ))}
              </div>
            )}

            {/* ── TAB NAVIGATION ── */}
            {isMobile ? (
              /* MOBILE: 4×2 pill grid — every tab is visible, nothing hidden */
              <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:4, marginBottom:0, paddingBottom:0 }}>
                {TABS.map(t => {
                  const on = active === t.id;
                  const isSpecial = t.id === "globe" || t.id === "network";
                  return (
                    <button key={t.id} className="tab-btn" onClick={() => setActive(t.id)} style={{
                      background: on ? C.teal+"18" : C.surface,
                      border:`1px solid ${on ? C.teal+"60" : isSpecial ? C.teal+"25" : C.border}`,
                      borderRadius:8, padding:"7px 4px",
                      cursor:"pointer", display:"flex", flexDirection:"column",
                      alignItems:"center", gap:3,
                      transition:"all 0.15s ease",
                      outline:"none",
                    }}>
                      <span style={{ fontSize:14, lineHeight:1 }}>{t.icon}</span>
                      <span style={{
                        color: on ? C.teal : C.muted,
                        fontSize:9, fontFamily:"'DM Sans',sans-serif",
                        fontWeight:on?700:400, lineHeight:1.2, textAlign:"center",
                      }}>{TAB_SHORT[t.id]}</span>
                      {on && <div style={{ width:16, height:2, background:C.teal, borderRadius:1 }} />}
                    </button>
                  );
                })}
              </div>
            ) : (
              /* DESKTOP/TABLET: horizontal scroll tab bar with fade edges */
              <div style={{ position:"relative" }}>
                <div className="noscroll" style={{ display:"flex", overflowX:"auto" }}>
                  {TABS.map(t => {
                    const on = active === t.id;
                    const isSpecial = t.id === "globe" || t.id === "network";
                    return (
                      <button key={t.id} className="tab-btn" onClick={() => setActive(t.id)} style={{
                        background:on?C.card:"transparent", border:"none",
                        borderTop:`2px solid ${on?C.teal:isSpecial?C.teal+"35":"transparent"}`,
                        borderLeft:`1px solid ${on?C.border:"transparent"}`,
                        borderRight:`1px solid ${on?C.border:"transparent"}`,
                        color:on?C.text:C.muted,
                        padding:"11px 18px",
                        cursor:"pointer", fontFamily:"'DM Sans',sans-serif",
                        fontSize:13, fontWeight:on?600:400,
                        display:"flex", alignItems:"center", gap:6,
                        whiteSpace:"nowrap", flexShrink:0, marginBottom:-1,
                        transition:"all 0.15s ease", minHeight:44, outline:"none",
                      }}>
                        <span style={{ color:on?C.teal:isSpecial?C.teal+"70":C.faint, fontSize:12 }}>{t.icon}</span>
                        {t.label}
                        {isSpecial && !on && (
                          <span style={{ background:C.teal+"20", color:C.teal, fontSize:7,
                            fontFamily:"DM Mono", padding:"1px 5px", borderRadius:3 }}>NEW</span>
                        )}
                      </button>
                    );
                  })}
                </div>
                {/* Left fade */}
                <div style={{ position:"absolute", left:0, top:0, bottom:0, width:20, pointerEvents:"none",
                  background:`linear-gradient(to right,${C.bg},transparent)` }} />
                {/* Right fade + arrow */}
                <div style={{ position:"absolute", right:0, top:0, bottom:0, width:60, pointerEvents:"none",
                  background:`linear-gradient(to right,transparent,${C.bg} 70%)`,
                  display:"flex", alignItems:"center", justifyContent:"flex-end", paddingRight:8 }}>
                  <span style={{ color:C.teal, fontSize:16, opacity:0.8, fontWeight:700 }}>›</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── ACTIVE TAB LABEL BAR ──────────────────────────────────────────── */}
        <div style={{ background:C.surface, borderBottom:`1px solid ${C.border}`,
          padding:`6px ${px}px` }}>
          <div style={{ maxWidth:maxW, margin:"0 auto", display:"flex", alignItems:"center", gap:10 }}>
            <span style={{ color:C.teal, fontSize:10, fontFamily:"'DM Mono',monospace",
              fontWeight:600, whiteSpace:"nowrap" }}>
              {activeMeta?.icon} {activeMeta?.label.toUpperCase()}
            </span>
            <span style={{ color:C.border, fontSize:10 }}>·</span>
            <span style={{ color:"#2a3550", fontSize:10, fontFamily:"'DM Mono',monospace",
              flex:1, minWidth:0, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
              {activeMeta?.sub}
            </span>
          </div>
        </div>

        {/* MAIN CONTENT */}
        <div key={active} className="fade" style={{ maxWidth:maxW, margin:"0 auto", padding:`${isMobile?16:20}px ${px}px ${isMobile?60:80}px` }}>
          {active === "vc"        && <VCView        isMobile={isMobile} />}
          {active === "buyer"     && <BuyerView     isMobile={isMobile} />}
          {active === "founder"   && <FounderView   isMobile={isMobile} />}
          {active === "strategy"  && <StrategyView  isMobile={isMobile} />}
          {active === "ecosystem" && <EcosystemView isMobile={isMobile} />}
          {active === "opps"      && <OppsView      isMobile={isMobile} />}
          {active === "globe"     && <GlobeView     isMobile={isMobile} />}
          {active === "network"   && <NetworkView   isMobile={isMobile} />}
        </div>

        {/* FOOTER */}
        <div style={{ borderTop:`1px solid ${C.border}`, padding:`14px ${px}px`, background:"#07090e" }}>
          <div style={{ maxWidth:maxW, margin:"0 auto" }}>
            <div style={{ color:"#1e2a3a", fontSize:isMobile?7.5:9, fontFamily:"DM Mono", lineHeight:1.7, wordBreak:"break-word" }}>
              Sources: McKinsey · Gartner · PitchBook · Crunchbase · Tracxn · Contrary Research · Sacra · FreightWaves
              · SupplyChainBrain · Mordor Intelligence · Grand View Research · Resilinc EventWatchAI
              · Interos · MHI/Deloitte · BCG · FOCUS Bankers · SaaS Capital · WiseTech · C3.ai · Panasonic/Blue Yonder
            </div>
            <div style={{ color:"#1e2a3a", fontSize:9, fontFamily:"DM Mono", marginTop:4 }}>
              v5.0 — March 2026 · 8 views · 3D globe · D3 ecosystem network · opportunity quadrant
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
