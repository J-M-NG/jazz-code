# Jazz Code Content Guide

An editorial checklist for writing and reviewing chapters in Jazz Code. Follow this guide to keep every chapter clear, accurate, and grounded in how SparkNote breaks in practice.

## Audience and voice

- **Persona:** Write in a plain, matter-of-fact voice, like a clear handbook (think GOV.UK guidance or good technical documentation). Respect the reader's intelligence: never talk down, never show off with jargon, and avoid dramatic or theatrical framing.
- **Voice:** Use the second person ("you"), plain English, and British English spelling throughout. Use `£` consistently for currency in SparkNote examples.
- **Hard bans (anti-slop):** Never use em dashes, emojis, exclamation marks in prose, ALL-CAPS emphasis (`NEVER`, `AND`), raw `**markdown**` bold inside plain text fields, dramatic adjectives or personification ("stark", "the bug waits", "catches fire", "staring at a crashed terminal"), clickbait ("#1 mistake", "battle-tested"), or invented statistics ("90% of bugs").
- **Plain English first, label second:** Explain the real-world behaviour before naming the technical term. Weave explanations naturally into sentences instead of stacking `(bracketed definitions)` after every noun. If a technical term is not needed for the chapter's point, cut it.
- **Natural chapter flow:** Vary how chapters open (a SparkNote moment, a concrete question, a plain observation) rather than repeating the same template opener. Prefer clarity and completeness over brevity: write 350 to 500 words when needed so a non-coder genuinely understands how and why something works, broken into short, scannable paragraphs.

## Terms and claims

- **Explain naturally on first use:** Introduce unfamiliar terms through plain context rather than inline dictionary brackets. Rely on the built-in glossary tooltips for quick look-ups.
- **Shared glossary:** Add any term reused across two or more chapters to `src/data/glossary.ts`.
- **Link factual claims:** Link claims about how specific tools, platforms, or standards behave to their official documentation.

## Chapter checklist

Treat this sequence as an editorial guide rather than a rigid schema:

- **Opening:** Ground the chapter in a real SparkNote moment or question.
- **How it works:** Walk through what actually happens under the hood, step by step, in plain English.
- **Symptom (where helpful):** Show the exact error message, DevTools view, or failure behaviour the reader will recognise.
- **Why AI tools miss it:** Name the specific shortcut AI tools take and the practical rule of thumb to carry forward.
- **Go deeper (optional):** Put one level more technical detail inside a collapsible disclosure so curious readers can expand it without slowing down beginners.
- **Diagram or trade-off table:** Show the flow or decision visually.
- **Prompt rule:** Give a short, copyable instruction the reader can paste into their AI tool.
- **Check(s):** Test understanding with realistic misconception checks.
- **Checkpoints:** Keep checkpoint intros crisp (2 short paragraphs) so readers get straight into the scenarios.

## Checks

- **One correct answer:** Keep exactly one unambiguously right option.
- **Balanced option length:** Keep distractors comparable in length to the correct answer (`ratio <= 1.3`, enforced by `answerLength.test.ts`) and equally specific.
- **Real misconceptions:** Make each distractor a mistake a builder actually makes, not an obviously silly filler option.
- **Explain the trap:** In the explanation, state why the common misconception feels tempting before showing why it fails.

## Diagrams

- **Node limit:** Use at most 6 nodes per diagram.
- **Label length:** Keep node labels to 18 characters or fewer, and sublabels to 22 characters or fewer.
- **Complete edges:** Give every edge both a `label` and a `detail` explaining what crosses that boundary.

## Worked example: Chapter 1 opening

**Before (jargon-heavy, long sentence, passive framing):**

> When scaffolding a full-stack application, AI coding assistants frequently over-provision backend APIs and relational persistence layers prior to validating client-side workflows, introducing unnecessary deployment complexity.

**After (Chapter 1, `src/data/units/unit1.ts`):**

> Ask an AI to build a notes app and it will happily generate twenty files, a server, and a database before you have typed a single note. Most prototypes do not need all that. Every web app comes down to three parts: the frontend (what runs in the browser), the backend (private code on a server), and the database (where records live permanently). If the app is just for you on one laptop, start with the frontend alone.

Why the rewrite works:

- It opens with a concrete SparkNote-style scenario in plain, second-person language.
- It defines **frontend**, **backend**, and **database** on first use in brackets.
- It uses short, plain sentences and follows with an everyday restaurant analogy.
