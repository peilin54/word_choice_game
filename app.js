let words = [];
let filtered = [];
let index = 0;
let currentChoices = [];
let answered = false;

// Load CSV
fetch("words.csv")
  .then(res => res.text())
  .then(data => {
    words = parseCSV(data);

    console.log(words.slice(0, 10));

    filtered = [...words];
    index = 0;
    showWord();
  });

// function parseCSV(text) {
//   return text
//     .trim()
//     .split("\n")
//     .map(line => line.trim())
//     .filter(line => line.length > 0)
//     .map(line => {
//       const parts = line.split("\t");

//       if (parts.length < 2) return null;

//       return {
//         word: parts[0].trim(),
//         meaning: parts[1].trim()
//       };
//     })
//     .filter(Boolean);
// }
function parseCSV(text) {
  const lines = text.trim().split("\n").map(l => l.trim()).filter(Boolean);
  // Skip header row
  return lines.slice(1).map(line => {
    const parts = line.split("\t");
    if (parts.length < 2) return null;
    return {
      word:    parts[0].trim().toLowerCase(),
      type:    (parts[1] || "").trim(),
      meaning: (parts[2] || "").trim(),
      example: (parts[3] || "").trim()
    };
  }).filter(Boolean);
}

function showWord() {
  if (filtered.length === 0) {
    document.getElementById("word").textContent = "No results";
    document.getElementById("type").textContent = "";
    document.getElementById("choices").innerHTML = "";
    document.getElementById("feedback").textContent = "";
    document.getElementById("example").textContent = "";
    return;
  }

  const item = filtered[index];
  document.getElementById("word").textContent = item.word;
  document.getElementById("type").textContent = item.type ? `(${item.type})` : "";
  document.getElementById("example").textContent = "";  // hidden until answered

  answered = false;
  renderChoices(item);
}

// --- Levenshtein distance (for similar-spelling distractors) ---
function levenshtein(a, b) {
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, (_, i) => [i]);
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}

function getDistractors(correctItem, count = 2) {
  return words
    .filter(w => w.word !== correctItem.word && w.meaning && w.meaning !== correctItem.meaning)
    .map(w => ({ ...w, dist: levenshtein(w.word, correctItem.word) }))
    .sort((a, b) => a.dist - b.dist)
    .slice(0, count);
}

function renderChoices(item) {
  const distractors = getDistractors(item);
  const choices = [
    { meaning: item.meaning, isCorrect: true },
    { meaning: distractors[0]?.meaning || "—", isCorrect: false },
    { meaning: distractors[1]?.meaning || "—", isCorrect: false },
  ];
  // shuffle
  choices.sort(() => Math.random() - 0.5);
  currentChoices = choices;

  const feedbackEl = document.getElementById("feedback");
  feedbackEl.textContent = "";
  feedbackEl.className = "feedback";

  document.getElementById("choices").innerHTML = choices
    .map((c, i) => `<button class="choice-btn" onclick="checkAnswer(${i})">${c.meaning}</button>`)
    .join("");
}

function checkAnswer(i) {
  if (answered) return;
  answered = true;

  const chosen = currentChoices[i];
  const buttons = document.querySelectorAll(".choice-btn");

  buttons.forEach((btn, idx) => {
    btn.disabled = true;
    if (currentChoices[idx].isCorrect) btn.classList.add("correct");
    else if (idx === i) btn.classList.add("incorrect");
  });

  const feedbackEl = document.getElementById("feedback");
  if (chosen.isCorrect) {
    feedbackEl.textContent = "✅ Correct!";
    feedbackEl.className = "feedback correct-msg";
  } else {
    const right = currentChoices.find(c => c.isCorrect).meaning;
    feedbackEl.innerHTML = `❌ Wrong — correct answer: <em>${right}</em>`;
    feedbackEl.className = "feedback wrong-msg";
  }

  // reveal example sentence after answering
  const item = filtered[index];
  if (item.example) {
    document.getElementById("example").textContent = `"${item.example}"`;
  }
}

// Navigation
function nextWord() {
  if (index < filtered.length - 1) {
    index++;
    showWord();
  }
}

function prevWord() {
  if (index > 0) {
    index--;
    showWord();
  }
}

function randomWord() {
  index = Math.floor(Math.random() * filtered.length);
  showWord();
}

// // Search
// document.getElementById("search").addEventListener("input", (e) => {
//   const q = e.target.value.toLowerCase();

//   filtered = words.filter(w =>
//     w.word.toLowerCase().includes(q)
//   );

//   index = 0;
//   showWord();
// // });
// document.getElementById("search").addEventListener("input", (e) => {
//   const q = e.target.value.toLowerCase().trim();

//   if (!words || words.length === 0) return;

//   filtered = words.filter(w =>
//     (w.word ?? "").toLowerCase().includes(q)
//   );

//   index = 0;
//   showWord();
// });
document.getElementById("search").addEventListener("input", (e) => {
  const q = e.target.value.toLowerCase().trim();

  filtered = words.filter(w =>
    w.word.includes(q)
  );

  const resultsEl = document.getElementById("results");

  if (!q) {
    resultsEl.innerHTML = "";
    return;
  }

  const matches = words.filter(w =>
    (w.word ?? "").toLowerCase().includes(q)
  );

  renderResults(matches);
});

function renderResults(list) {
  const resultsEl = document.getElementById("results");

  resultsEl.innerHTML = list.slice(0, 20).map((item, i) => `
    <div class="result-item" onclick="selectWord(${words.indexOf(item)})">
      <div class="result-word">${item.word}</div>
      <div class="result-meaning">${item.meaning}</div>
    </div>
  `).join("");
}

function selectWord(globalIndex) {
  index = globalIndex;
  filtered = words;
  document.getElementById("results").innerHTML = "";
  document.getElementById("search").value = "";
  showWord();
}

// Swipe support
let startX = 0;
let endX = 0;

const card = document.getElementById("card");

card.addEventListener("touchstart", (e) => {
  startX = e.touches[0].clientX;
});

card.addEventListener("touchend", (e) => {
  endX = e.changedTouches[0].clientX;
  handleSwipe();
});

function handleSwipe() {
  const diff = endX - startX;

  if (Math.abs(diff) < 50) return; // ignore small moves

  if (diff < 0) {
    nextWord(); // swipe left
  } else {
    prevWord(); // swipe right
  }
}
