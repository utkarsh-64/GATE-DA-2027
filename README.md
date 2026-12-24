# GATE DA 2027 — Data Science & Artificial Intelligence

Complete notes for the GATE 2027 DA paper (Organising Institute: IIT Madras). They cover every section of the official syllabus with concept notes, formula tables, worked examples, PYQ-pattern practice questions and full solutions.

## Practice site

`index.html` is a practice site in the same style as the GATE Aptitude site:

- **Today:** a day-by-day plan over all 37 DA topics. It counts down to your exam date and rebalances if you miss a day
- **Notes:** the full notes for all seven sections, read directly on the site with contents, worked examples and practice questions
- **Topics:** short notes and a common trap for each topic, a link to its part of the full notes, and 10-question practice sets
- **Questions:** 240 templates in GATE's three formats: MCQ, MSQ (one or more correct) and NAT (type a number). Most generate fresh numbers every time
- **Mock:** a full DA subject mock (55 questions, 85 marks, 150 minutes) and a 10-question test for each section. MCQs carry GATE negative marking; MSQ and NAT do not
- **Mistakes:** wrong answers come back after 1, 3 and 7 days, with new numbers where possible
- **Progress:** accuracy by topic and section, plus copy/paste backup to move between devices

Progress is stored in your browser. There is no server, account or tracking.

**Publish with GitHub Pages:** Settings → Pages → Source: *Deploy from a branch* → Branch: `main`, folder `/ (root)` → Save.

**Develop:** open `index.html` in a browser. After editing a notes file (`0*.md`), run `node tools/build-notes.js` (needs pandoc) to refresh `js/articles.js`, which the site reads. After changing questions, run `node test/test.js` (needs Node and Python 3). It builds every template on hundreds of seeds, runs the Python questions through Python and the SQL questions through SQLite, and re-solves many numeric answers independently from the question text.

## Contents

| # | Section | File |
|---|---|---|
| 0 | Exam pattern, study plan, strategy | [00_README_Exam_Strategy.md](00_README_Exam_Strategy.md) |
| 1 | Probability & Statistics | [01_Probability_Statistics.md](01_Probability_Statistics.md) |
| 2 | Linear Algebra | [02_Linear_Algebra.md](02_Linear_Algebra.md) |
| 3 | Calculus & Optimization | [03_Calculus_Optimization.md](03_Calculus_Optimization.md) |
| 4 | Programming (Python), Data Structures & Algorithms | [04_Programming_DSA.md](04_Programming_DSA.md) |
| 5 | Database Management & Warehousing | [05_DBMS_Warehousing.md](05_DBMS_Warehousing.md) |
| 6 | Machine Learning | [06_Machine_Learning.md](06_Machine_Learning.md) |
| 7 | Artificial Intelligence | [07_Artificial_Intelligence.md](07_Artificial_Intelligence.md) |

**Progress tracker:**
- [GATE_DA_2027_Tracker.html](GATE_DA_2027_Tracker.html): a checklist of every syllabus topic (Notes / Examples / Practice / Revised plus a confidence level), with progress bars, an exam countdown, a study streak, a weak-topics list, a log for the PYQ papers and mock tests, and export/import. Download the file and open it in your browser. Your progress is saved in that browser.

**Combined versions:**
- [GATE_DA_2027_Complete_Notes.pdf](GATE_DA_2027_Complete_Notes.pdf): 75 pages, good for printing
- [GATE_DA_2027_Complete_Notes.html](GATE_DA_2027_Complete_Notes.html): a single page with a clickable table of contents

## About the practice questions

The practice questions are written in the style of the GATE DA papers from 2024 to 2026 (MCQ / MSQ / NAT). They are **not** taken word for word from those papers. For the real papers, download the official DA question papers and answer keys from the GATE website.
