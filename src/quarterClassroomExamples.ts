// Public, read-only 2026–27 classroom examples. Update by school year; do not
// copy live classroom documents, assessment prompts, links or student records here.
export type PublicQuarterKey = "q2" | "q3";
type Cell = string | null;
type QuarterExample = {
  year: string; quarter: string; status: string; intro: string;
  calendarNote: string; question: string;
  path: { title: string; description: string }[];
  shape: { meetings: string; description: string }[];
  lessons: string[][]; lessonHeaders: string[];
  checklistHeaders: string[]; checklist: string[][]; checklistNote: string;
  gradeNote: string;
  tracker: {
    title: string; groups: { title: string; columns: number }[];
    columns: string[]; maximum: number[]; reality: null[]; whatIf: null[];
    dateRows: { label: string; cells: Cell[] }[];
    instructions: string[]; atAGlance: string[];
  };
};

export const quarterClassroomExamples: Record<PublicQuarterKey, QuarterExample> = {
  "q2": {
    "year": "2026–27",
    "quarter": "Q2",
    "status": "Completed quarter",
    "intro": "Public example of the classroom roadmap, updated to reflect the final quarter.",
    "calendarNote": "Dates below are the documented class sequence and scheduled class meetings, not exact individual assignment releases or deadlines. Regular Q2 work closed December 18, 2026. Classroom was the source of the actual submission and correction windows.",
    "question": "Where does my time actually go, what can the evidence prove, and what should I do with what I learn?",
    "path": [
      {
        "title": "Ask",
        "description": "Choose a tracking question; estimate and reconstruct a 24-hour day. Work toward S1."
      },
      {
        "title": "Define",
        "description": "Decide what one observation, unit, category and missing value mean. Work toward S1 and F1."
      },
      {
        "title": "Plan",
        "description": "Decide how to measure and compare time; audit your starting estimate. S1: Measurement Plan + Baseline Audit (250 points)."
      },
      {
        "title": "Try",
        "description": "Attempt paper, personal form and digital activity tracking where accessible. Keep real attempts and record gaps honestly. No need to invent missing data."
      },
      {
        "title": "Check",
        "description": "Learn from prepared cases: compare recorded totals, identify wrong SUM ranges, missing time, samples and unsupported claims. F2 practices survey and sampling; S2 uses supplied data."
      },
      {
        "title": "Clean",
        "description": "Use provided datasets to repair spreadsheet ranges, organize responses and calculate useful summaries. Build toward S3."
      },
      {
        "title": "Summarize and display",
        "description": "Use supplied survey datasets to answer questions about time, habits and related topics. Calculate summaries and comparisons; create graphs only when useful and taught."
      },
      {
        "title": "Interpret",
        "description": "Support a claim with numbers and a limitation. S4 applies these skills to the mathematics of changing habits."
      },
      {
        "title": "Apply",
        "description": "S5: Can You Trust the Graph? Interpret scales, time windows, rates and claims."
      },
      {
        "title": "Revise and decide",
        "description": "S6: quarter synthesis. Apply measurement, sampling, data quality, graphs, habits and evidence-based decisions. Use feedback to improve eligible work."
      }
    ],
    "shape": [
      {
        "meetings": "Q2-01 through Q2-06",
        "description": "Estimate time, define measurement, try tracking, repair spreadsheet formulas, critique evidence, complete F1/F2 and S1/S2."
      },
      {
        "meetings": "Q2-07 through Q2-11",
        "description": "Practice with prepared fictional spreadsheet and survey cases; support claims with accurate numbers and limits. F3 is team-supported with individual submission, S3 is individual reasoning, F4 is a data game, and Day 11 is recovery."
      },
      {
        "meetings": "Q2-12 through Q2-14",
        "description": "Changing habits and interpreting graphs, followed by independent assessment and priority work."
      },
      {
        "meetings": "Q2-15 through Q2-17 and finals",
        "description": "Continue available summatives, corrections, weekly Catchers and grade checks. The last class is for finishing, correcting and verifying work, not a surprise new assignment."
      }
    ],
    "lessons": [
      [
        "Q2-01",
        "Oct 19–20",
        "Where does my time actually go?",
        "Estimate a normal 24-hour day, reconstruct yesterday, compare memory with evidence, and launch the quarter question.",
        "Baseline estimate and yesterday reconstruction ready; no major grade."
      ],
      [
        "Q2-02",
        "Oct 22–23",
        "What exactly are we measuring?",
        "Define observations, units, categories, overlap and unknown time. Start paper tracking. Complete team-supported and independent reasoning.",
        "F1 — Measurement & Variables (150 points)."
      ],
      [
        "Q2-03",
        "Oct 26–27",
        "Build a measurement system",
        "Develop a realistic measurement plan, assess an estimate and baseline, and learn what tools can and cannot record. Identify missing evidence rather than invent it.",
        "C1; S1 — Measurement Plan + Baseline Audit (250 points)."
      ],
      [
        "Q2-04",
        "Oct 28–29",
        "Why is tracking time so hard?",
        "Study prepared measurement-error cases and repair SUM ranges in a spreadsheet; examine gaps, recall, overlap and digital-app limitations. Personal tools are trials, not prerequisites for reasoning.",
        "No new graded assessment."
      ],
      [
        "Q2-05",
        "Nov 2–3",
        "Other people are data too",
        "Vocabulary practice; survey, sample and bias instruction; practical spreadsheet evidence; team-supported and individual work; feedback-based correction.",
        "C2; F2 — Survey / Sampling Quality (150 points)."
      ],
      [
        "Q2-06",
        "Nov 4–5",
        "Can you trust the data?",
        "Check grades and update Grade Tracker; improve eligible prior work; find, fix and explain spreadsheet SUM errors; examine supplied tracking data independently.",
        "S2 — Can You Trust the Data? (300 points)."
      ],
      [
        "Q2-07",
        "Nov 9–10",
        "The Juniper Ridge Time Study",
        "Update the Grade Tracker and examine a fictional time-use workbook; practice SUM, AVERAGE, MAX and MIN, and explain incorrect formulas. No graph required.",
        "C3 (320 points). Spreadsheet work is practice."
      ],
      [
        "Q2-08",
        "Nov 11–12",
        "Cedar Valley: Ask, confirm, contest the data",
        "Use a fictional survey workbook, practice median and other spreadsheet functions, discuss data-quality and claim questions as a team, and submit individual assessment work.",
        "F3 — The Cedar Valley Data Investigation (150 points)."
      ],
      [
        "Q2-09",
        "Nov 16–17",
        "Use the data, show what you know",
        "Check grades and update the Grade Tracker; vocabulary practice; reason from data, make claims and state limitations. Complete individual work.",
        "C4; S3 — Check the Numbers, Make the Claim (300 points)."
      ],
      [
        "Q2-10",
        "Nov 18–19",
        "Beat the Bad Data",
        "Team-supported game using spreadsheets and familiar calculations, formula checks, data-quality questions and supported claims. Each student submits individually.",
        "F4 — Beat the Bad Data (150 regular points, with eligible in-class bonus)."
      ],
      [
        "Q2-11",
        "Nov 20",
        "Recovery",
        "Use actual feedback to improve eligible work while correction windows were open.",
        "No new assessment."
      ],
      [
        "Thanksgiving break",
        "Nov 23–27",
        "Thanksgiving break",
        "No scheduled class meetings.",
        "No new scheduled assessment."
      ],
      [
        "Q2-12",
        "Nov 30–Dec 1",
        "The Mathematics of Changing Habits",
        "Use realistic What If scores. Learn about habit research, median, cues, changing environments, success rates, sample size and measuring progress. Then work independently.",
        "C5; S4 — The Mathematics of Changing Habits (300 points)."
      ],
      [
        "Q2-13",
        "Dec 2–3",
        "Can You Trust the Graph?",
        "Practice graph scales and time windows, rates, association versus causation, team claim challenges and independent priority work.",
        "S5 — Can You Trust the Graph? (250 points)."
      ],
      [
        "Q2-14",
        "Dec 4",
        "Weekly finish-line check",
        "Check submissions and feedback; complete still-available work and plan the following week.",
        "Continue eligible work; no new major assessment."
      ],
      [
        "Q2-15 to Q2-17 and finals",
        "Dec 7–17",
        "Finish, revise, verify and reflect",
        "Work from actual gaps, review feedback, revise eligible assignments, use evidence behind claims, check scores and submissions and plan the next priority. C6 applied learning; C7 resource exploration; C8 reflected on the quarter. No surprise final assignment.",
        "S6 — Quarter Synthesis (400 points); C6–C8 (320 each). All regular quarter work closed Dec 18."
      ]
    ],
    "lessonHeaders": [
      "Class sequence",
      "Scheduled meetings",
      "Lesson",
      "Work",
      "Assessment / evidence"
    ],
    "checklistHeaders": [
      "Assignment",
      "Scheduled",
      "Closed by"
    ],
    "checklist": [
      [
        "F1 · Measurement & Variables",
        "Oct 22–23",
        "Dec 7"
      ],
      [
        "C1 · Learning Catcher 1",
        "Week of Oct 26",
        "Dec 7"
      ],
      [
        "S1 · Measurement Plan + Baseline Audit",
        "Oct 26–27",
        "Dec 18"
      ],
      [
        "C2 · Learning Catcher 2",
        "Week of Nov 2",
        "Dec 7"
      ],
      [
        "F2 · Survey / Sampling Quality",
        "Nov 2–3",
        "Dec 7"
      ],
      [
        "S2 · Can You Trust the Data?",
        "Nov 4–5",
        "Dec 18"
      ],
      [
        "C3 · Learning Catcher 3",
        "Week of Nov 9",
        "Dec 7"
      ],
      [
        "F3 · The Cedar Valley Data Investigation",
        "Nov 11–12",
        "Dec 7"
      ],
      [
        "C4 · Learning Catcher 4",
        "Week of Nov 16",
        "Dec 7"
      ],
      [
        "S3 · Check the Numbers, Make the Claim",
        "Nov 16–17",
        "Dec 18"
      ],
      [
        "F4 · Beat the Bad Data",
        "Nov 18–19",
        "Dec 7"
      ],
      [
        "C5 · Learning Catcher 5",
        "Week of Nov 30",
        "Dec 18"
      ],
      [
        "S4 · The Mathematics of Changing Habits",
        "Nov 30–Dec 1",
        "Dec 18"
      ],
      [
        "S5 · Can You Trust the Graph?",
        "Dec 2–3",
        "Dec 18"
      ],
      [
        "C6 · Learning Catcher 6",
        "December",
        "Dec 18"
      ],
      [
        "C7 · Learning Catcher 7",
        "December",
        "Dec 18"
      ],
      [
        "S6 · Quarter Synthesis",
        "December finish period",
        "Dec 18"
      ],
      [
        "C8 · Quarter Reflection",
        "December finish period",
        "Dec 18"
      ]
    ],
    "checklistNote": "Check the box when submitted. The classroom checklist included assigned/due and last-accepted dates. This archival example shows the documented class sequence in place of stale exact deadlines. By Dec 7, F1–F4 and C1–C4 were closed; S1–S6 and C5–C8 continued through the final work period. All regular Q2 work was closed Dec 18. The actual Classroom announcements governed individual deadlines and correction windows.",
    "gradeNote": "4,000 regular raw points. Catchers: best five of eight at 320 points each (1,600 possible, 40% of raw points). Formatives: four at 150 points each (600 possible, 15%). Summatives: six (1,800 possible, 45%). These are the tracker’s raw-point proportions, not necessarily the official gradebook’s category calculation.",
    "tracker": {
      "title": "AQR · Q2 — Grade Tracker · 4,000-point model",
      "groups": [
        {
          "title": "Learning Catchers · best 5 of 8",
          "columns": 8
        },
        {
          "title": "Formatives",
          "columns": 4
        },
        {
          "title": "Summatives",
          "columns": 6
        }
      ],
      "columns": [
        "C1",
        "C2",
        "C3",
        "C4",
        "C5",
        "C6",
        "C7",
        "C8",
        "F1",
        "F2",
        "F3",
        "F4",
        "S1",
        "S2",
        "S3",
        "S4",
        "S5",
        "S6"
      ],
      "maximum": [
        320,
        320,
        320,
        320,
        320,
        320,
        320,
        320,
        150,
        150,
        150,
        150,
        250,
        300,
        300,
        300,
        250,
        400
      ],
      "reality": [
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null
      ],
      "whatIf": [
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null
      ],
      "dateRows": [
        {
          "label": "Scheduled class sequence",
          "cells": [
            "Oct 26 week",
            "Nov 2 week",
            "Nov 9 week",
            "Nov 16 week",
            "Nov 30 week",
            "December",
            "December",
            "December",
            "Oct 22–23",
            "Nov 2–3",
            "Nov 11–12",
            "Nov 18–19",
            "Oct 26–27",
            "Nov 4–5",
            "Nov 16–17",
            "Nov 30–Dec 1",
            "Dec 2–3",
            "December"
          ]
        },
        {
          "label": "Closed by",
          "cells": [
            "Dec 7",
            "Dec 7",
            "Dec 7",
            "Dec 7",
            "Dec 18",
            "Dec 18",
            "Dec 18",
            "Dec 18",
            "Dec 7",
            "Dec 7",
            "Dec 7",
            "Dec 7",
            "Dec 18",
            "Dec 18",
            "Dec 18",
            "Dec 18",
            "Dec 18",
            "Dec 18"
          ]
        }
      ],
      "instructions": [
        "In the actual classroom sheet, only white cells are editable. Enter actual points in REALITY, then use WHAT IF to model future scores. Blank = not yet graded.",
        "Enter earned points in REALITY. WHAT IF copies each score until you overwrite it with a prediction.",
        "Eight opportunities; your best five count automatically. Green scores count; gray scores are dropped.",
        "Scheduled class meetings, not exact due dates. The original Classroom assignments controlled deadlines and revision windows."
      ],
      "atAGlance": [
        "Reality points banked",
        "Reality grade on entered work",
        "Reality share of full quarter",
        "What If projected points",
        "What If final-quarter %"
      ]
    }
  },
  "q3": {
    "year": "2026–27",
    "quarter": "Q3",
    "status": "Pre-launch edition · planned / TBD",
    "intro": "Public example of the student roadmap and tracking materials before the quarter begins.",
    "calendarNote": "Planned instructional dates and assignment windows only. The first regular instructional meetings are January 11–12, 2027; the working quarter close is March 11. Confirm actual deadlines in Google Classroom.",
    "question": "Build a useful tool that helps someone make a real decision. Make its reasoning visible: what information goes in, how options are compared, why a recommendation changes, what the tool cannot know, and how you tested it. The interface is not the goal; trustworthy decision-making is.",
    "path": [
      {
        "title": "Define a decision",
        "description": "Identify the user, goal, options and constraints. Explain why the question matters."
      },
      {
        "title": "Build the reasoning",
        "description": "Choose criteria and evidence; decide how to handle cost, time, risk, uncertainty and tradeoffs. Work an example manually before automating it."
      },
      {
        "title": "Make a working prototype",
        "description": "Use an approved accessible tool and AI assistance where appropriate. Make inputs and decision rules inspectable."
      },
      {
        "title": "Test it",
        "description": "Try realistic cases and at least one difficult or changed input. Compare the result with what you expected. Investigate unexpected behavior."
      },
      {
        "title": "Revise and explain",
        "description": "Change a rule, input or assumption, rerun the test, and explain why the result changed or did not change. Demonstrate the tool and its limitations yourself."
      }
    ],
    "shape": [
      {
        "meetings": "Class routine",
        "description": "Check Classroom and today's Daily Brief; reconcile your actual grade in the tracker; choose the next visible task; attempt it; use Help or the teacher when stuck; submit and verify your work. Use AI to learn, test and revise, not to substitute for your own judgment."
      },
      {
        "meetings": "Cycle 2 — Jan 25–29 (planned)",
        "description": "Make decision logic visible, record inputs and units, apply a rule and test a changed input. C2 covers the preceding week’s work; S1 and C3 are prepared, with release dates to be confirmed."
      },
      {
        "meetings": "Later instructional cycles",
        "description": "The rest of Q3 will be filled in two-week cycles as teaching materials and assessment windows are confirmed. The final week is for completion, correction and verification, not a new major assignment."
      }
    ],
    "lessons": [
      [
        "Q3-01",
        "Jan 11–12",
        "Start the system",
        "Make your own Grade Tracker copy in Classroom, try REALITY/WHAT IF and begin choosing a user and decision.",
        "Tracker activity is ungraded."
      ],
      [
        "Q3-02",
        "Jan 13–14",
        "SLO Part 2",
        "Team practice first; then complete the independent assessment as directed.",
        "Independent assessment."
      ],
      [
        "Q3-03",
        "Jan 15",
        "Refine your user and question",
        "Record two plausible options, recover unfinished opening work and check what you can honestly show for Catcher 1.",
        "C1 opening-week evidence."
      ],
      [
        "No school",
        "Jan 18",
        "Martin Luther King Jr. Day",
        "No school in the working calendar.",
        "—"
      ],
      [
        "Q3-04",
        "Jan 19–20",
        "Expand options and criteria",
        "Expand to three options, distinguish hard constraints from preferences and choose meaningful criteria.",
        "C1 (opening-week evidence)."
      ],
      [
        "Q3-05",
        "Jan 21–22",
        "Compare feasible options quantitatively",
        "Explain tradeoffs and make a recommendation; team paper first, then independent work as directed.",
        "F1."
      ]
    ],
    "lessonHeaders": [
      "Class sequence",
      "Planned meetings",
      "Lesson",
      "Work",
      "Assessment / evidence"
    ],
    "checklistHeaders": [
      "ASSIGNMENT",
      "ASSIGNED / DUE",
      "LAST ACCEPTED"
    ],
    "checklist": [
      [
        "C1 · Learning Catcher",
        "Jan 19–20*",
        "Jan 23*"
      ],
      [
        "F1 · Comparing Options & Decisions",
        "Jan 21–22*",
        "Classroom"
      ],
      [
        "C2 · Learning Catcher",
        "Jan 25–26*",
        "Classroom"
      ],
      [
        "S1 · Define the Decision",
        "Jan 25–29*",
        "Quarter close"
      ],
      [
        "C3 · Learning Catcher",
        "TBD",
        "Classroom"
      ],
      [
        "C4 · Learning Catcher",
        "TBD",
        "Classroom"
      ],
      [
        "C5 · Learning Catcher",
        "TBD",
        "Classroom"
      ],
      [
        "C6 · Learning Catcher",
        "TBD",
        "Classroom"
      ],
      [
        "C7 · Learning Catcher",
        "TBD",
        "Classroom"
      ],
      [
        "C8 · Q3 Feedback Catcher",
        "TBD",
        "Classroom"
      ],
      [
        "F2 · Formative 2",
        "TBD",
        "Classroom"
      ],
      [
        "F3 · Formative 3",
        "TBD",
        "Classroom"
      ],
      [
        "F4 · Formative 4",
        "TBD",
        "Classroom"
      ],
      [
        "S2 · Summative 2",
        "TBD",
        "Quarter close"
      ],
      [
        "S3 · Summative 3",
        "TBD",
        "Quarter close"
      ],
      [
        "S4 · Summative 4",
        "TBD",
        "Quarter close"
      ],
      [
        "S5 · Summative 5",
        "TBD",
        "Quarter close"
      ],
      [
        "S6 · Quarter 3 Synthesis",
        "TBD",
        "Quarter close"
      ]
    ],
    "checklistNote": "Check when submitted in the actual classroom checklist. Planned dates only; confirm actual deadlines in Google Classroom. TBD means not scheduled; remaining slots are grouped by type. Confirm final acceptance in Google Classroom.",
    "gradeNote": "4,000 regular raw points. Catchers: best five of eight at 320 points (1,600, 40% of raw points); Formatives: four at 150 points (600, 15%); Summatives: six at 300 points (1,800, 45%). These are raw-point shares, not official district gradebook weights. Bonus points are added separately.",
    "tracker": {
      "title": "AQR · Q3 — Grade Tracker · 4,000-point model",
      "groups": [
        {
          "title": "Learning Catchers · best 5 of 8",
          "columns": 9
        },
        {
          "title": "Formatives",
          "columns": 5
        },
        {
          "title": "Summatives",
          "columns": 7
        }
      ],
      "columns": [
        "C1",
        "C2",
        "C3",
        "C4",
        "C5",
        "C6",
        "C7",
        "C8",
        "Learning process bonus",
        "F1",
        "F2",
        "F3",
        "F4",
        "Formative bonus",
        "S1",
        "S2",
        "S3",
        "S4",
        "S5",
        "S6",
        "Summative bonus"
      ],
      "maximum": [
        320,
        320,
        320,
        320,
        320,
        320,
        320,
        320,
        0,
        150,
        150,
        150,
        150,
        0,
        300,
        300,
        300,
        300,
        300,
        300,
        0
      ],
      "reality": [
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null
      ],
      "whatIf": [
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null
      ],
      "dateRows": [
        {
          "label": "Assigned",
          "cells": [
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null
          ]
        },
        {
          "label": "Due",
          "cells": [
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null
          ]
        }
      ],
      "instructions": [
        "Enter earned points in REALITY. Use WHAT IF to model scores. Enter bonus points separately; they add to the category without increasing possible points.",
        "Enter regular scores and cumulative bonus points in REALITY. WHAT IF copies scores until you replace them with predictions.",
        "Best FIVE of eight regular catchers count. Classwork bonus is added separately and never dropped.",
        "Q3 assignment and due dates will be added when the schedule is finalized."
      ],
      "atAGlance": [
        "Reality points banked",
        "Reality grade on entered work",
        "Reality share of full quarter",
        "What If projected points",
        "What If final-quarter %"
      ]
    }
  }
};
