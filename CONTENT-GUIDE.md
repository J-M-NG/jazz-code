# Jazz Code Content Guide

An editorial checklist for writing and reviewing chapters in Jazz Code. Follow this guide to keep every chapter clear, accurate, and grounded in how SparkNote breaks in practice.

## Audience and voice

- **Audience:** Write for non-coders building with AI tools. Assume no prior technical jargon.
- **Voice:** Use the second person ("you"), a calm tone, and plain English. Use British English spelling throughout.
- **Hard bans:** Never use em dashes, emojis, or invented statistics.
- **Sentences and paragraphs (soft guideline):** Aim for around 20 words per sentence. Keep paragraphs to 3 sentences or fewer, with one idea per paragraph.

## Terms and claims

- **Define on first use:** Explain every technical term the first time it appears in a chapter, in plain words.
- **Shared glossary:** Add any term reused across two or more chapters to `src/data/glossary.ts`.
- **Link factual claims:** Link claims about how specific tools, platforms, or standards behave to their official documentation.

## Chapter checklist

Treat this sequence as an editorial guide rather than a rigid schema:

- **Hook:** Show how SparkNote breaks when an AI tool takes a shortcut.
- **Mental model:** Explain the underlying rule in plain terms, using a concrete analogy where it helps.
- **Diagram:** Walk through the request or data flow visually.
- **Symptom (where helpful):** Describe the exact error message or behaviour the reader will see.
- **Fix & trade-off:** Show how to fix the issue and what you give up by choosing that fix.
- **Prompt rule:** Give a short, copyable instruction the reader can paste into their AI tool.
- **Check(s):** Test understanding with realistic misconception checks.
- **Recap:** Close with a single takeaway under "If you remember one thing".
- **Sources:** List official documentation links backing the chapter's claims.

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
