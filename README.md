# jakeevansnews.com

Neosho city government in plain English. Run personally by Jake Evans; not an official City of Neosho site.

## How it works
Everything visitors see about meetings, projects, votes and money is built from the files in `data/`. Edit those, never the built pages.

| File | Holds |
|---|---|
| `data/meetings.json` | One record per meeting: headline, summary, what's next, source, status |
| `data/votes.json` | One record per council decision |
| `data/projects.json` | One record per project, with its history and map location |
| `data/topics.cjs` | The topic pages: what is going on, what is next and the main steps |
| `data/budget.json` | Budget, spending so far, cash, sales tax, five-year plan, audit |
| `data/year-2026.json` | The 2026 year in review stories and what to watch |
| `data/site.json` | Last-updated date, next meeting, missing meetings, corrections |
| `data/guides.cjs` | The newer Government 101 guides, with links to the rules behind them |
| `records/` | Public PDFs the site links to |

## Update
1. Edit the files in `data/` (and add any PDF to `records/`).
2. `node tools/build.cjs` adds the visit counter (GoatCounter), checks the data and builds every page. Run it after any change in `css/` or `js/` too, so phones load the new design files. It stops if something doesn't add up.
3. `python3 tools/cards.py` makes share pictures for new pages.
   (`python3 tools/hero.py` draws the big NEOSHO lettering at the top of the home page. `tools/icon.py` draws the phone icon. `tools/share_home.py assets/images/share/neosho.jpg` draws the picture shown when the site is shared. `tools/photos.py` prepares the photos in the scrolling strip. `tools/art.py` redraws the pictures in the older articles.)
4. `python3 tools/check.py` opens every page on a computer and a phone and reports problems.
5. `python3 tools/preview.py /tmp/preview` makes a private copy to review.
6. Merge to `main` to publish.

## Facebook posts
Two per meeting: one before, one after, each with a link to the site. Copy a file in `tools/posts/`, change the words, then run `python3 tools/posts.py tools/posts/DATE.json OUTPUT_FOLDER`.

## Data rules
- **Meeting status:** `unofficial` (recording and agenda), then `packet` (minutes in the next agenda packet), then `official` (posted by the city).
- **Vote `kind`:** `out` = city spending, `in` = money coming in, `""` = not counted. A contract vote that repeats an approved bid is `""`, so no dollar is counted twice.
- **Project `step`:** 1 discussion, 2 planning, 3 contract, 4 building, 5 done, 0 none. `match` is the word pattern that finds the project's votes. `approx: true` means the pin shows a general area.
- Never show how an individual member voted, except where a recap needs it to explain a split vote.
- Only public, open-session information. Nothing from closed sessions.

Street map: U.S. Census Bureau (public domain). Fonts: Public Sans and Newsreader (Open Font License).

Timeline fields in `data/projects.json`: `work` is the date the contract was approved or work began, `end` is the planned finish, `done` is when it finished.
`python3 tools/money_posts.py FOLDER` makes the Facebook pictures of the dollar and the sales tax.

`js/welcome.js` shows a short note at the start of every visit (after 30 minutes away). Its words match the footer, so change both together.
