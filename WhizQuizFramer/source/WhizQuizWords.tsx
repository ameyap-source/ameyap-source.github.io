// Every word and score in WhizQuiz lives here. Edit the text freely.
// score: 2 = solid, 1 = half done, 0 = missing. Keep seven questions per track, in the same order as AREAS.

export const AREAS = [
    {
        "short": "Performance",
        "name": "performance measurement",
        "half": "You know it roughly. Roughly is how overruns stay hidden until the estimate at completion moves.",
        "why": "Without earned value, green is an opinion. Overruns stay invisible until the estimate at completion moves.",
        "cost": [
            "A cost variance you could still correct.",
            "The overrun is locked into your EAC.",
            "You explain the overrun instead of preventing it."
        ],
        "fix": [
            "Work out CPI and SPI for your biggest project by hand: EV ÷ AC and EV ÷ PV.",
            "Put CPI and SPI next to every RAG colour in your status report.",
            "Make any CPI under 0.95 an automatic amber, whatever the mood in the room."
        ]
    },
    {
        "short": "Decisions",
        "name": "decision governance",
        "half": "You know things are waiting on someone. You just haven’t looked.",
        "why": "Unlogged decisions get re-made, reversed and blamed. Every open one stalls work downstream.",
        "cost": [
            "Teams wait, and book the wait as effort.",
            "Downstream work is built on assumptions.",
            "Rework, raised as change."
        ],
        "fix": [
            "Start a decision log. List every decision waiting on you and close two today.",
            "Give each remaining decision an owner and a decide-by date.",
            "No decision older than 7 days. Review the log every Friday."
        ]
    },
    {
        "short": "Schedule",
        "name": "schedule control",
        "half": "You trust the plan more than the dates that are quietly moving it.",
        "why": "A stale baseline means you’re managing a schedule that no longer exists.",
        "cost": [
            "A slipped activity eats float you didn’t know you had.",
            "The end date moves, and you’re the last to know.",
            "Crashing costs, penalties or a missed launch window."
        ],
        "fix": [
            "Write down the critical-path activities with zero float this week.",
            "Record variance against the baseline, or re-baseline formally. Stop pretending.",
            "Check critical-path float every week, before the status meeting."
        ]
    },
    {
        "short": "Change",
        "name": "change control",
        "half": "You approve by conversation and call it agility.",
        "why": "Scope creep never arrives as one big change. It arrives as forty small favours outside the baseline.",
        "cost": [
            "Unbilled effort walks out of the door.",
            "The scope baseline no longer matches reality.",
            "The margin is gone, and the client thinks it was free."
        ],
        "fix": [
            "List every change absorbed this month without a CR.",
            "Raise a CR for each one, with its scope, schedule and cost impact.",
            "Nothing enters the scope baseline without a logged impact assessment."
        ]
    },
    {
        "short": "Resources",
        "name": "resource management",
        "half": "You know someone is overloaded. Fixing it is awkward, so it waits.",
        "why": "Unlevelled resources are a hidden single point of failure across your whole portfolio.",
        "cost": [
            "Your best person slows down, quietly.",
            "Burnout, errors or a resignation letter.",
            "Key-person loss in the middle of delivery."
        ],
        "fix": [
            "List your three most critical people and their real allocation across projects.",
            "Level one overload yourself: move, defer or drop one task.",
            "Keep a one-page allocation view and check it every week."
        ]
    },
    {
        "short": "Risk",
        "name": "risk management",
        "half": "You know the risk. Owning it would mean acting on it.",
        "why": "A risk without a trigger or a response is a worry with a row number.",
        "cost": [
            "A known risk turns into an issue.",
            "The issue log fills up, unowned.",
            "The post-mortem names a risk you’d already listed."
        ],
        "fix": [
            "Give your top three risks an owner, a trigger and a response plan.",
            "Move any risk that has already happened into the issue log, with an owner.",
            "Review the risk register every Monday for 15 minutes. Never skip it."
        ]
    },
    {
        "short": "Benefits",
        "name": "benefits realisation",
        "half": "You stop at delivery and skip the part that proves value.",
        "why": "Delivery is an output. Benefits are the outcome. Unmeasured benefits make every next business case weaker.",
        "cost": [
            "Nobody can say what the last project returned.",
            "Funding for the next one gets harder to win.",
            "A busy portfolio that proves nothing."
        ],
        "fix": [
            "Find the business case for your last closed project. Write down the benefit it promised.",
            "Measure that benefit yourself, even roughly.",
            "Add a benefits check 90 days after go-live to every project you run."
        ]
    }
]

export const LEVELS = [
    {
        "from": 0,
        "step": "Level 1 of 5",
        "name": "The Firefighter",
        "line": "You don’t run programmes. They run you. Every week starts with someone else’s emergency."
    },
    {
        "from": 30,
        "step": "Level 2 of 5",
        "name": "The Spreadsheet Hero",
        "line": "You hold it together with effort and memory. The week you take leave, it shows."
    },
    {
        "from": 50,
        "step": "Level 3 of 5",
        "name": "The Process Keeper",
        "line": "You have the artefacts. The question is whether anyone, including you, reads them."
    },
    {
        "from": 70,
        "step": "Level 4 of 5",
        "name": "The Portfolio Pilot",
        "line": "You see trouble early. Now make it visible to everyone, not just to you."
    },
    {
        "from": 90,
        "step": "Level 5 of 5",
        "name": "The Outcome Governor",
        "line": "Rare. Either you’re genuinely in control, or you answered like a status report. Only you know which."
    }
]

export const TRACKS = [
    {
        "id": "delivery",
        "label": "Delivery & programmes",
        "questions": [
            {
                "ask": "Your programme is reported green. What’s its CPI today?",
                "answers": [
                    {
                        "text": "Green on RAG. I haven’t worked out CPI.",
                        "score": 1
                    },
                    {
                        "text": "Our RAG isn’t tied to any metric.",
                        "score": 0
                    },
                    {
                        "text": "I know it, and it’s above 0.95.",
                        "score": 2
                    }
                ]
            },
            {
                "ask": "How many items in your decision log are past their due date?",
                "answers": [
                    {
                        "text": "Zero. I review the log every week.",
                        "score": 2
                    },
                    {
                        "text": "Some. I’d need to check.",
                        "score": 1
                    },
                    {
                        "text": "We don’t keep a decision log.",
                        "score": 0
                    }
                ]
            },
            {
                "ask": "Which critical-path activities have zero float this week?",
                "answers": [
                    {
                        "text": "Our baseline hasn’t changed since kickoff.",
                        "score": 0
                    },
                    {
                        "text": "I can name them right now.",
                        "score": 2
                    },
                    {
                        "text": "I’d have to open the schedule.",
                        "score": 1
                    }
                ]
            },
            {
                "ask": "The last change request: was it impact-assessed for scope, schedule and cost before approval?",
                "answers": [
                    {
                        "text": "It was absorbed. No CR was raised.",
                        "score": 0
                    },
                    {
                        "text": "Approved after a quick conversation.",
                        "score": 1
                    },
                    {
                        "text": "Yes, against the baseline, through change control.",
                        "score": 2
                    }
                ]
            },
            {
                "ask": "Your most critical resource is shared across projects. What’s their real allocation?",
                "answers": [
                    {
                        "text": "Over 100%, but they manage.",
                        "score": 1
                    },
                    {
                        "text": "Levelled, under 100%, and I can show it.",
                        "score": 2
                    },
                    {
                        "text": "I can’t see allocation across projects.",
                        "score": 0
                    }
                ]
            },
            {
                "ask": "Your top risk in the register: does it have an owner, a trigger and a response plan?",
                "answers": [
                    {
                        "text": "The register was last opened at kickoff.",
                        "score": 0
                    },
                    {
                        "text": "All three, reviewed this week.",
                        "score": 2
                    },
                    {
                        "text": "An owner. Nothing more.",
                        "score": 1
                    }
                ]
            },
            {
                "ask": "Your last closed project’s business case: did anyone measure the benefits it promised?",
                "answers": [
                    {
                        "text": "Yes, tracked against the business case.",
                        "score": 2
                    },
                    {
                        "text": "We closed it once we’d delivered.",
                        "score": 1
                    },
                    {
                        "text": "Business case? It was a mandate.",
                        "score": 0
                    }
                ]
            }
        ]
    },
    {
        "id": "pmo",
        "label": "PMO & portfolio",
        "questions": [
            {
                "ask": "Your portfolio dashboard is mostly green. How many of those projects report CPI and SPI?",
                "answers": [
                    {
                        "text": "A few of them.",
                        "score": 1
                    },
                    {
                        "text": "None. RAG is self-declared.",
                        "score": 0
                    },
                    {
                        "text": "All of them. It’s mandatory.",
                        "score": 2
                    }
                ]
            },
            {
                "ask": "How many escalations to your steering committee are still waiting for a decision?",
                "answers": [
                    {
                        "text": "None older than two weeks.",
                        "score": 2
                    },
                    {
                        "text": "Several. They roll to the next meeting.",
                        "score": 1
                    },
                    {
                        "text": "We don’t track escalations.",
                        "score": 0
                    }
                ]
            },
            {
                "ask": "How many projects run on their original baseline despite known slippage?",
                "answers": [
                    {
                        "text": "I couldn’t tell you.",
                        "score": 0
                    },
                    {
                        "text": "None. Variance is reported.",
                        "score": 2
                    },
                    {
                        "text": "A few. We re-baseline quietly.",
                        "score": 1
                    }
                ]
            },
            {
                "ask": "Who approved the last scope change on your biggest project?",
                "answers": [
                    {
                        "text": "The PM and the client, on a call.",
                        "score": 1
                    },
                    {
                        "text": "The change control board, impact assessed.",
                        "score": 2
                    },
                    {
                        "text": "I’d find out from the invoice.",
                        "score": 0
                    }
                ]
            },
            {
                "ask": "Can you show cross-project allocation for your 10 most critical people, right now?",
                "answers": [
                    {
                        "text": "No. Each PM owns their own.",
                        "score": 0
                    },
                    {
                        "text": "After a day of spreadsheet work.",
                        "score": 1
                    },
                    {
                        "text": "Yes, in one view.",
                        "score": 2
                    }
                ]
            },
            {
                "ask": "Which portfolio risk could hit three or more projects at once?",
                "answers": [
                    {
                        "text": "I can name it and its owner.",
                        "score": 2
                    },
                    {
                        "text": "We only track risk per project.",
                        "score": 0
                    },
                    {
                        "text": "I know it. Nobody owns it.",
                        "score": 1
                    }
                ]
            },
            {
                "ask": "Your last portfolio review: did it stop or pause any project?",
                "answers": [
                    {
                        "text": "We discussed it and kept everything.",
                        "score": 1
                    },
                    {
                        "text": "Yes, on benefits evidence.",
                        "score": 2
                    },
                    {
                        "text": "Projects are never stopped here.",
                        "score": 0
                    }
                ]
            }
        ]
    },
    {
        "id": "engineering",
        "label": "Engineering",
        "questions": [
            {
                "ask": "Your release is ’on track’. How much of the planned work is actually done?",
                "answers": [
                    {
                        "text": "I know it to within 5%.",
                        "score": 2
                    },
                    {
                        "text": "Roughly, from stand-ups.",
                        "score": 1
                    },
                    {
                        "text": "We don’t measure done against plan.",
                        "score": 0
                    }
                ]
            },
            {
                "ask": "How many design or architecture decisions are blocking your team right now?",
                "answers": [
                    {
                        "text": "One or two, waiting on someone.",
                        "score": 1
                    },
                    {
                        "text": "We find out when work stalls.",
                        "score": 0
                    },
                    {
                        "text": "None. Decisions are logged with owners.",
                        "score": 2
                    }
                ]
            },
            {
                "ask": "Which dependency on another team could move your release date this month?",
                "answers": [
                    {
                        "text": "We find dependencies when they break.",
                        "score": 0
                    },
                    {
                        "text": "I know it and its due date.",
                        "score": 2
                    },
                    {
                        "text": "I know it, not the date.",
                        "score": 1
                    }
                ]
            },
            {
                "ask": "The last ’quick’ feature request mid-sprint. What happened?",
                "answers": [
                    {
                        "text": "Squeezed in. The team stayed late.",
                        "score": 1
                    },
                    {
                        "text": "Shipped. Nobody recorded it.",
                        "score": 0
                    },
                    {
                        "text": "Estimated, logged and traded against scope.",
                        "score": 2
                    }
                ]
            },
            {
                "ask": "Your strongest engineer: how many projects are they on?",
                "answers": [
                    {
                        "text": "One, maybe two, by plan.",
                        "score": 2
                    },
                    {
                        "text": "Whatever’s on fire that week.",
                        "score": 0
                    },
                    {
                        "text": "Three or more. They cope.",
                        "score": 1
                    }
                ]
            },
            {
                "ask": "Your top technical risk: debt, security or scale. Who owns it, and by when?",
                "answers": [
                    {
                        "text": "Everyone knows. No owner.",
                        "score": 1
                    },
                    {
                        "text": "Named owner, date and mitigation.",
                        "score": 2
                    },
                    {
                        "text": "We’ll deal with it after launch.",
                        "score": 0
                    }
                ]
            },
            {
                "ask": "The last feature you shipped: do customers actually use it?",
                "answers": [
                    {
                        "text": "We moved on to the next one.",
                        "score": 0
                    },
                    {
                        "text": "We assume so.",
                        "score": 1
                    },
                    {
                        "text": "Yes. Adoption is tracked against the goal.",
                        "score": 2
                    }
                ]
            }
        ]
    },
    {
        "id": "finance",
        "label": "Project finance",
        "questions": [
            {
                "ask": "Your biggest fixed-bid project: is it profitable today, and by how much?",
                "answers": [
                    {
                        "text": "Probably. We’ll know at closure.",
                        "score": 1
                    },
                    {
                        "text": "Yes. I know the margin to date.",
                        "score": 2
                    },
                    {
                        "text": "Margin is only reviewed annually.",
                        "score": 0
                    }
                ]
            },
            {
                "ask": "How many billing approvals are waiting on someone right now?",
                "answers": [
                    {
                        "text": "We find out when cash is late.",
                        "score": 0
                    },
                    {
                        "text": "I know the count and who holds them.",
                        "score": 2
                    },
                    {
                        "text": "Some. I’d chase on email.",
                        "score": 1
                    }
                ]
            },
            {
                "ask": "A milestone slips by a month. When does finance find out?",
                "answers": [
                    {
                        "text": "The week it slips.",
                        "score": 2
                    },
                    {
                        "text": "At month-end close.",
                        "score": 1
                    },
                    {
                        "text": "When the client doesn’t pay.",
                        "score": 0
                    }
                ]
            },
            {
                "ask": "Last quarter, how much work was done but never billed as a change?",
                "answers": [
                    {
                        "text": "Some. Call it goodwill.",
                        "score": 1
                    },
                    {
                        "text": "No way to know.",
                        "score": 0
                    },
                    {
                        "text": "Close to zero. CRs get billed.",
                        "score": 2
                    }
                ]
            },
            {
                "ask": "What share of last month’s logged hours was billable?",
                "answers": [
                    {
                        "text": "Timesheets aren’t tied to billing.",
                        "score": 0
                    },
                    {
                        "text": "I know the utilisation figure.",
                        "score": 2
                    },
                    {
                        "text": "A rough idea.",
                        "score": 1
                    }
                ]
            },
            {
                "ask": "Your biggest revenue-leakage risk: unbilled hours, rate mismatches, unsigned CRs. Who watches it?",
                "answers": [
                    {
                        "text": "A named owner, reviewed monthly.",
                        "score": 2
                    },
                    {
                        "text": "Nobody specifically.",
                        "score": 0
                    },
                    {
                        "text": "Finance, when there’s time.",
                        "score": 1
                    }
                ]
            },
            {
                "ask": "Your last big transformation spend: did anyone check the ROI its business case promised?",
                "answers": [
                    {
                        "text": "Informally.",
                        "score": 1
                    },
                    {
                        "text": "The money’s spent. That’s closed.",
                        "score": 0
                    },
                    {
                        "text": "Yes, against the business case.",
                        "score": 2
                    }
                ]
            }
        ]
    },
    {
        "id": "resource",
        "label": "Resourcing & hiring",
        "questions": [
            {
                "ask": "What did your bench cost you last month, in hours or money?",
                "answers": [
                    {
                        "text": "Roughly.",
                        "score": 1
                    },
                    {
                        "text": "We don’t measure the bench.",
                        "score": 0
                    },
                    {
                        "text": "I know it exactly.",
                        "score": 2
                    }
                ]
            },
            {
                "ask": "How many resource requests are waiting for an allocation decision?",
                "answers": [
                    {
                        "text": "I know each one and its due date.",
                        "score": 2
                    },
                    {
                        "text": "PMs grab people directly.",
                        "score": 0
                    },
                    {
                        "text": "A queue. I’d check email.",
                        "score": 1
                    }
                ]
            },
            {
                "ask": "A project starts in three weeks. Is its team confirmed by name?",
                "answers": [
                    {
                        "text": "We’ll hire or pull from somewhere.",
                        "score": 0
                    },
                    {
                        "text": "Most of it. The rest is TBD.",
                        "score": 1
                    },
                    {
                        "text": "Yes, every role.",
                        "score": 2
                    }
                ]
            },
            {
                "ask": "A PM asks for one more person mid-project. What happens?",
                "answers": [
                    {
                        "text": "I find someone, informally.",
                        "score": 1
                    },
                    {
                        "text": "Logged, impact checked, then approved.",
                        "score": 2
                    },
                    {
                        "text": "They take someone off another project.",
                        "score": 0
                    }
                ]
            },
            {
                "ask": "Who in your organisation is over 100% allocated this week?",
                "answers": [
                    {
                        "text": "No idea.",
                        "score": 0
                    },
                    {
                        "text": "I’d have to compile it.",
                        "score": 1
                    },
                    {
                        "text": "I can name them now.",
                        "score": 2
                    }
                ]
            },
            {
                "ask": "Your hardest-to-replace skill: who’s the backup if that person leaves?",
                "answers": [
                    {
                        "text": "Named and trained.",
                        "score": 2
                    },
                    {
                        "text": "Someone could learn it.",
                        "score": 1
                    },
                    {
                        "text": "There isn’t one.",
                        "score": 0
                    }
                ]
            },
            {
                "ask": "Your last senior hire: can you show what changed because of them?",
                "answers": [
                    {
                        "text": "We hired for headcount.",
                        "score": 0
                    },
                    {
                        "text": "Yes, against the role’s goals.",
                        "score": 2
                    },
                    {
                        "text": "It feels better.",
                        "score": 1
                    }
                ]
            }
        ]
    },
    {
        "id": "operations",
        "label": "Operations & timesheets",
        "questions": [
            {
                "ask": "What share of timesheets came in on time last week?",
                "answers": [
                    {
                        "text": "Most, I think.",
                        "score": 1
                    },
                    {
                        "text": "I know the exact figure.",
                        "score": 2
                    },
                    {
                        "text": "We chase them at month end.",
                        "score": 0
                    }
                ]
            },
            {
                "ask": "How many timesheet or leave approvals are waiting on managers right now?",
                "answers": [
                    {
                        "text": "We find out at payroll.",
                        "score": 0
                    },
                    {
                        "text": "Some. Reminders go out.",
                        "score": 1
                    },
                    {
                        "text": "I know the count and who holds them.",
                        "score": 2
                    }
                ]
            },
            {
                "ask": "Do teams log time against plan tasks, or against one project code?",
                "answers": [
                    {
                        "text": "Against plan tasks.",
                        "score": 2
                    },
                    {
                        "text": "One code for everything, or not at all.",
                        "score": 0
                    },
                    {
                        "text": "Against projects only.",
                        "score": 1
                    }
                ]
            },
            {
                "ask": "Work done outside agreed scope: how does it show up in timesheets?",
                "answers": [
                    {
                        "text": "Mixed into the project.",
                        "score": 1
                    },
                    {
                        "text": "It doesn’t.",
                        "score": 0
                    },
                    {
                        "text": "Its own code, linked to a CR.",
                        "score": 2
                    }
                ]
            },
            {
                "ask": "Can you see who’s idle and who’s overloaded today, across teams?",
                "answers": [
                    {
                        "text": "Per team, not across.",
                        "score": 1
                    },
                    {
                        "text": "Yes, in one view.",
                        "score": 2
                    },
                    {
                        "text": "No.",
                        "score": 0
                    }
                ]
            },
            {
                "ask": "Your biggest operational risk this quarter: does it have an owner and a trigger?",
                "answers": [
                    {
                        "text": "Neither.",
                        "score": 0
                    },
                    {
                        "text": "Both.",
                        "score": 2
                    },
                    {
                        "text": "An owner.",
                        "score": 1
                    }
                ]
            },
            {
                "ask": "The last process or tool you rolled out: did anyone measure the time it saved?",
                "answers": [
                    {
                        "text": "People say it’s better.",
                        "score": 1
                    },
                    {
                        "text": "We rolled it out and moved on.",
                        "score": 0
                    },
                    {
                        "text": "Yes, before and after.",
                        "score": 2
                    }
                ]
            }
        ]
    }
]
