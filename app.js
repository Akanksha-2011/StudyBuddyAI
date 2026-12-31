const titles = {
  dashboard: "Good morning, Akanksha",
  notes: "Add class notes",
  practice: "Practice quiz",
  flashcards: "Flashcards",
  progress: "Your progress"
};

function showView(viewName) {
  document.querySelectorAll(".view").forEach(view => view.classList.remove("active"));
  document.querySelectorAll(".nav-item").forEach(item => item.classList.toggle("active", item.dataset.view === viewName));
  document.getElementById(`${viewName}-view`).classList.add("active");
  document.getElementById("page-title").textContent = titles[viewName];
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-view]").forEach(button => {
  button.addEventListener("click", () => showView(button.dataset.view));
});

document.getElementById("quick-add").addEventListener("click", () => showView("notes"));

document.querySelectorAll(".task").forEach(task => {
  task.addEventListener("click", () => {
    task.classList.toggle("done");
  });
});

function toast(message) {
  const element = document.getElementById("toast");
  element.textContent = message;
  element.classList.add("show");
  window.setTimeout(() => element.classList.remove("show"), 2400);
}

const dropzone = document.getElementById("dropzone");
const fileInput = document.getElementById("file-input");

["dragenter", "dragover"].forEach(eventName => {
  dropzone.addEventListener(eventName, event => {
    event.preventEvent?.();
    dropzone.classList.add("dragging");
  });
});
["dragleave", "drop"].forEach(eventName => {
  dropzone.addEventListener(eventName, () => dropzone.classList.remove("dragging"));
});

dropzone.addEventListener("dragover", event => event.preventDefault());
dropzone.addEventListener("drop", event => {
  event.preventDefault();
  const file = event.dataTransfer.files[0];
  if (file) loadFile(file);
});

fileInput.addEventListener("change", () => {
  if (fileInput.files[0]) loadFile(fileInput.files[0]);
});

async function loadFile(file) {
  dropzone.querySelector("strong").textContent = file.name;
  if (file.type === "text/plain" || file.name.endsWith(".md")) {
    document.getElementById("notes-input").value = await file.text();
  }
  toast(`${file.name} added`);
}

document.getElementById("generate-plan").addEventListener("click", () => {
  const notes = document.getElementById("notes-input").value.trim();
  if (!notes) {
    toast("Add or paste notes first");
    return;
  }
  const topics = document.getElementById("topic-results");
  topics.innerHTML = `
    <button class="generated-topic"><span>1</span><strong>Core concepts</strong><small>From your notes</small></button>
    <button class="generated-topic"><span>2</span><strong>Definitions and formulas</strong><small>High priority</small></button>
    <button class="generated-topic"><span>3</span><strong>Practice calculations</strong><small>Recommended</small></button>
  `;
  toast("Study plan generated");
});

const quiz = [
  { subject:"Epidemiology", question:"A study reports 20 new cases in a population of 500 over one year. What is the incidence proportion?", options:["0.4%","4%","40%","25%"], answer:"4%" },
  { subject:"Chemistry", question:"How many moles are in 88 grams of carbon dioxide? (CO₂ molar mass ≈ 44 g/mol)", options:["1 mole","2 moles","4 moles","8 moles"], answer:"2 moles" },
  { subject:"SAT Calculations", question:"If 3 notebooks cost $18, how much do 5 notebooks cost?", options:["$24","$30","$32","$36"], answer:"$30" },
  { subject:"Epidemiology", question:"A 2×2 table shows risk of disease is 20% in exposed people and 10% in unexposed people. What is the relative risk?", options:["0.5","1","2","3"], answer:"2" },
  { subject:"Chemistry", question:"How many atoms are represented by 2 molecules of H₂O?", options:["2","4","6","8"], answer:"6" }
];

let quizIndex = 0;
let selectedAnswer = null;
let answered = 0;
let correct = 0;

function renderQuiz() {
  const item = quiz[quizIndex];
  document.getElementById("quiz-subject").textContent = item.subject;
  document.getElementById("quiz-count").textContent = `Question ${quizIndex + 1} of ${quiz.length}`;
  document.getElementById("quiz-progress").style.width = `${((quizIndex + 1) / quiz.length) * 100}%`;
  document.getElementById("quiz-question").textContent = item.question;
  document.getElementById("answer-options").innerHTML = item.options.map(option =>
    `<button class="answer-option" data-answer="${option}">${option}</button>`
  ).join("");
  document.getElementById("check-answer").disabled = true;
  document.getElementById("check-answer").textContent = "Check answer";
  selectedAnswer = null;
  document.querySelectorAll(".answer-option").forEach(button => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".answer-option").forEach(option => option.classList.remove("selected"));
      button.classList.add("selected");
      selectedAnswer = button.dataset.answer;
      document.getElementById("check-answer").disabled = false;
    });
  });
}

document.getElementById("check-answer").addEventListener("click", event => {
  const button = event.currentTarget;
  if (button.textContent === "Next question") {
    quizIndex = (quizIndex + 1) % quiz.length;
    renderQuiz();
    return;
  }
  const item = quiz[quizIndex];
  const isCorrect = selectedAnswer === item.answer;
  answered++;
  if (isCorrect) correct++;
  document.querySelectorAll(".answer-option").forEach(option => {
    option.disabled = true;
    if (option.dataset.answer === item.answer) option.classList.add("correct");
    if (option.dataset.answer === selectedAnswer && !isCorrect) option.classList.add("wrong");
  });
  document.getElementById("session-score").textContent = correct;
  document.getElementById("answered-count").textContent = answered;
  document.getElementById("live-accuracy").textContent = `${Math.round((correct / answered) * 100)}%`;
  document.getElementById("questions-stat").textContent = 48 + answered;
  button.textContent = "Next question";
  toast(isCorrect ? "Correct!" : `Answer: ${item.answer}`);
});
renderQuiz();

const cards = [
  ["Relative risk","The ratio of risk in an exposed group to risk in an unexposed group."],
  ["Incidence","The number of new cases occurring in a population over a specified period."],
  ["Prevalence","The proportion of a population that has a disease at a specific time."],
  ["Molarity","Moles of solute per liter of solution."],
  ["Stoichiometry","Calculating quantities of reactants and products in chemical reactions."],
  ["Proportion","An equation stating that two ratios are equal."]
];
let cardIndex = 0;

function renderCard() {
  document.getElementById("flashcard").classList.remove("flipped");
  document.getElementById("card-term").textContent = cards[cardIndex][0];
  document.getElementById("card-definition").textContent = cards[cardIndex][1];
  document.getElementById("card-count").textContent = `${cardIndex + 1} / ${cards.length}`;
}

document.getElementById("flashcard").addEventListener("click", () => document.getElementById("flashcard").classList.toggle("flipped"));
document.getElementById("flashcard").addEventListener("keydown", event => {
  if (event.key === "Enter" || event.key === " ") document.getElementById("flashcard").classList.toggle("flipped");
});
document.getElementById("previous-card").addEventListener("click", () => { cardIndex = (cardIndex - 1 + cards.length) % cards.length; renderCard(); });
document.getElementById("next-card").addEventListener("click", () => { cardIndex = (cardIndex + 1) % cards.length; renderCard(); });
