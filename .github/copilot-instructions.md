# Copilot Instructions

## Architecture

Single-page vanilla JS flashcard app — no framework, no build step, no package manager. Open `index.html` directly in a browser (or serve with any static file server).

- `index.html` — the only page; all UI elements are referenced by ID from `app.js`
- `app.js` — all logic: CSV loading, parsing, navigation, search, and swipe handling
- `style.css` — plain CSS, no preprocessor
- `words.csv` — tab-separated, four columns: `word`, `type`, `meaning`, `example`; first row is a header; words stored lowercase

## Data Flow

1. On load, `fetch("words.csv")` retrieves the word list
2. `parseCSV()` skips the header row, splits on `\n` then `\t`, normalizes words to lowercase, returns `{word, type, meaning, example}` objects
3. Two arrays: `words` (full list, never mutated) and `filtered` (search-narrowed subset)
4. `index` tracks the current card position within `filtered`
5. Selecting a word via search dropdown resets `filtered` back to `words` and clears the search input

## Key Conventions

- Words are stored and compared **lowercase** — `parseCSV` lowercases on ingest; search compares against pre-lowercased values (no `.toLowerCase()` needed at search time)
- Search dropdown shows up to 20 matches; clicking a result calls `selectWord(globalIndex)` using the index into `words`, not `filtered`
- Swipe left = next word, swipe right = prev word; minimum 50px threshold to ignore accidental swipes
- Buttons use inline `onclick` attributes pointing to global functions (`prevWord`, `randomWord`, `nextWord`)
- Outdated parser and early search implementations are preserved as commented-out code above the active versions — do not delete them without confirmation

## Python Environment

For any `pip install` commands, use the conda environment at:
```
/Users/peilinliao/Documents/pythonenv/openaillm
```
Run installs as: `/Users/peilinliao/Documents/pythonenv/openaillm/bin/pip install <package>`
