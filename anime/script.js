let quizData = {};
let selectedTheme = "";
let selectedDifficulty = "";
let ausgewaehlteFragen = [];
const FRAGEN_ANZAHL = 5; // Wie viele Zufallsfragen pro Quiz

// JSON laden
fetch('fragen.json')
  .then(response => response.json())
  .then(data => {
    quizData = data;
    showThemeButtons();
    // Konsole für Test
    console.log("Fragen geladen:", quizData);
});

function showThemeButtons(){
    const quizSelect = document.getElementById("quiz-select");
    quizSelect.style.display = "block";
    let output = "<p>Wähle dein Thema:</p>";
    Object.keys(quizData).forEach(theme => {
        output += `<button onclick="selectDifficulty('${theme}')">${theme.charAt(0).toUpperCase() + theme.slice(1)}</button> `;    });
    quizSelect.innerHTML = output;
}

// Auswahl-Logik
function selectDifficulty(theme) {
  selectedTheme = theme;
  document.getElementById("quiz-select").style.display = "none";
  const diffDiv = document.getElementById("difficulty-select");
  diffDiv.style.display = "block";
  let output = "<p>Wähle den Schwierigkeitsgrad:</p>";
  Object.keys(quizData[theme]).forEach(difficulty => {
    output += `<button onclick="startQuiz('${theme}', '${difficulty}')">${difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}</button> `;
  });
  diffDiv.innerHTML = output;
}

function startQuiz(theme, difficulty) {
  selectedDifficulty = difficulty;
  document.getElementById("difficulty-select").style.display = "none";
  const quizContainer = document.getElementById("quiz-container");
  quizContainer.innerHTML = "";

  // Hole Fragen-Array aus JSON
  const fragenArray = quizData[theme][difficulty];

  // Zufällige Auswahl treffen
  ausgewaehlteFragen = getRandomQuestions(fragenArray, FRAGEN_ANZAHL);

  let output = "";
  ausgewaehlteFragen.forEach((q, i) => {
    output += `<div class="frage"><p><strong>${i + 1}. ${q.question}</strong></p>`;
    q.answers.forEach((ans, j) => {
      output += `<label><input type="radio" name="frage${i}" value="${j}"> ${ans}</label><br>`;
    });
    output += "</div><br>";
  });
  output += `<button onclick="checkQuiz()">Auswerten</button>`;
  quizContainer.innerHTML = output;
  showAffiliateBox(theme);
}

// Zufallsfragen-Funktion
function getRandomQuestions(array, n) {
  const arr = array.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.slice(0, n);
}

function checkQuiz() {
    const quizContainer = document.getElementById("quiz-container");
    let score = 0;
    const userAnswers = [];
  
    // Antworten sammeln
    for (let i = 0; i < ausgewaehlteFragen.length; i++) {
      const radios = document.getElementsByName("frage" + i);
      for (let radio of radios) {
        if (radio.checked) userAnswers[i] = parseInt(radio.value);
      }
    }
  
    // Feedback erzeugen
    let feedback = "<h4>Auswertung:</h4>";
    ausgewaehlteFragen.forEach((q, i) => {
      const userAnswer = userAnswers[i];
      const isCorrect = userAnswer === q.correct;
      if (isCorrect) score++;
  
      feedback += `<div class="quiz-auswertung" style="margin-bottom:12px;">
        <p><strong>${i + 1}. ${q.question}</strong></p>
        <p>Deine Antwort: <span style="color:${isCorrect ? 'green' : 'red'}">${typeof userAnswer === 'number' ? q.answers[userAnswer] : "<em>keine Antwort</em>"}</span></p>
        <p>Richtig: <span style="color:green">${q.answers[q.correct]}</span></p>
      </div>`;
    });
  
    feedback += `<p><strong>Du hast ${score} von ${ausgewaehlteFragen.length} richtig!</strong></p>`;
  
    // Eingabefeld für den Namen und Highscore speichern
    feedback += `
    <div style="margin:16px 0;">
      <label for="hsname"><strong>Trage deinen Namen für die Bestenliste ein:</strong></label>
      <input id="hsname" maxlength="20" style="margin-left:8px;" placeholder="Dein Name">
      <button onclick="saveAndShowHighscore(${score})">Speichern & Bestenliste</button>
    </div>
    <div id="highscore-list"></div>
    <br><button onclick="restartQuiz()">Nochmal spielen</button>
    `;
    quizContainer.innerHTML = feedback;
}
  

// Highscore
function saveHighscoreWithName(score, theme, difficulty, name){
    const key = `highscores_${theme}_${difficulty}`; // <-- Backticks!
    let highscores = JSON.parse(localStorage.getItem(key)) || [];
    const date = new Date().toLocaleDateString("de-DE");
    highscores.push({ name, score, date }); // <-- NEUEN Eintrag hinzufügen!
    // Sortiere absteigend, behalte nur Top 5
    highscores = highscores.sort((a, b) => b.score - a.score).slice(0, 5); // <-- Richtige Sortier- und Slice-Syntax!
    localStorage.setItem(key, JSON.stringify(highscores));
}


function getHighscoreList(theme, difficulty){
    const key = `highscores_${theme}_${difficulty}`; // <-- Backticks!
    return JSON.parse(localStorage.getItem(key)) || [];
}


function restartQuiz() {
  document.getElementById("quiz-select").style.display = "block";
  document.getElementById("difficulty-select").style.display = "none";
  document.getElementById("quiz-container").innerHTML = "";
  showThemeButtons();
}

function saveAndShowHighscore(score) {
    const nameInput = document.getElementById("hsname");
    let name = nameInput.value.trim();
    if (!name) name = "Gast";
  
    saveHighscoreWithName(score, selectedTheme, selectedDifficulty, name);
    showHighscoreList();
}
  
function showHighscoreList() {
    const highscoreDiv = document.getElementById("highscore-list");
    const highscores = getHighscoreList(selectedTheme, selectedDifficulty);
    if (highscores.length === 0) {
      highscoreDiv.innerHTML = "<p>Noch keine Highscores!</p>";
      return;
    }
    let list = "<h4>Top 5 Bestenliste</h4><ol>";
    highscores.forEach(entry => {
      list += `<li>${entry.name} – <strong>${entry.score}</strong> Punkte <span style="color:gray; font-size:0.95em">(${entry.date})</span></li>`;
    });
    list += "</ol>";
    highscoreDiv.innerHTML = list;
}

function showAffiliateBox(theme) {
    const box = document.getElementById("affiliate-box");
    // Simple Beispiele (später echte Partnerlinks!)
    let links = {
      naruto: [
        {
          title: "Naruto Manga Band 1",
          img: "https://images-na.ssl-images-amazon.com/images/I/81Z1FfWxkYL.jpg",
          url: "https://www.amazon.de/dp/3551777311?tag=DEINPARTNERCODE"
        },
        {
          title: "Naruto Funko Pop!",
          img: "https://m.media-amazon.com/images/I/61SNBeJ8VAL._AC_SL1200_.jpg",
          url: "https://www.amazon.de/dp/B07VFFM88K?tag=DEINPARTNERCODE"
        }
      ],
      onepiece: [
        {
          title: "One Piece Manga Band 1",
          img: "https://images-na.ssl-images-amazon.com/images/I/81EL9jVDEAL.jpg",
          url: "https://www.amazon.de/dp/3551739105?tag=DEINPARTNERCODE"
        },
        {
          title: "One Piece Ruffy Figur",
          img: "https://m.media-amazon.com/images/I/71Fz2ypI4wL._AC_SL1500_.jpg",
          url: "https://www.amazon.de/dp/B07NRCM1M6?tag=DEINPARTNERCODE"
        }
      ],
      bleach: [
        {
          title: "Bleach Manga Band 1",
          img: "https://images-na.ssl-images-amazon.com/images/I/81p3ECyd8gL.jpg",
          url: "https://www.amazon.de/dp/3551781716?tag=DEINPARTNERCODE"
        }
      ]
      // … beliebig erweiterbar!
    };
  
    let content = "<h4 style='margin-top:24px'>Empfohlen für dich:</h4><div style='display:flex; gap:16px; flex-wrap:wrap'>";
    if (links[theme]) {
      links[theme].forEach(item => {
        content += `
          <a href="${item.url}" target="_blank" rel="noopener sponsored" style="text-align:center; width:140px; display:block; text-decoration:none;">
            <img src="${item.img}" alt="${item.title}" style="max-width:100px; border-radius:0.5em; box-shadow:0 2px 8px rgba(0,0,0,0.11)">
            <div style="margin-top:6px; font-size:0.97em;">${item.title}</div>
          </a>
        `;
      });
    } else {
      content += "<p>Demnächst Empfehlungen!</p>";
    }
    content += "</div><p style='font-size:0.9em; color:#a5a;'>Hinweis: Die Links sind Affiliate-Links. Beim Kauf unterstützt du dieses Projekt ❤️</p>";
    box.innerHTML = content;
}
  