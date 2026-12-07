"use strict";

const questions = [
  {
    question: "Which CSS feature helps create layouts that adapt to different screen sizes?",
    answers: ["CSS variables", "Media queries", "Pseudo-elements", "Keyframes"],
    correctIndex: 1,
    explanation: "Media queries let styles respond to conditions such as viewport width.",
  },
  {
    question: "Which JavaScript method requests data from a web API?",
    answers: ["document.querySelector()", "JSON.stringify()", "fetch()", "Array.from()"],
    correctIndex: 2,
    explanation: "fetch() makes a network request and returns a Promise.",
  },
  {
    question: "What does the CSS property `box-sizing: border-box` do?",
    answers: [
      "Includes padding and border in an element's declared size",
      "Adds a border around every element",
      "Centers an element in its parent",
      "Changes the element into a grid",
    ],
    correctIndex: 0,
    explanation: "With border-box, the declared width includes content, padding, and border.",
  },
  {
    question: "Which attribute makes a button's purpose clear to assistive technology?",
    answers: ["data-style", "aria-label", "tab-index", "role-name"],
    correctIndex: 1,
    explanation: "An accessible name, such as aria-label, describes a control to assistive technology.",
  },
  {
    question: "What should you check before reading JSON from a fetch response?",
    answers: [
      "Whether the response is okay",
      "Whether the page has a footer",
      "Whether JavaScript is in strict mode",
      "Whether the request used a CSS class",
    ],
    correctIndex: 0,
    explanation: "Check response.ok so HTTP errors are handled before parsing the response body.",
  },
];

const questionCount = document.querySelector("#question-count");
const scoreCount = document.querySelector("#score-count");
const progressTrack = document.querySelector(".progress-track");
const progressFill = document.querySelector("#progress-fill");
const questionText = document.querySelector("#question-text");
const answerOptions = document.querySelector("#answer-options");
const answerFeedback = document.querySelector("#answer-feedback");
const nextButton = document.querySelector("#next-button");
const quizContent = document.querySelector("#quiz-content");
const quizResult = document.querySelector("#quiz-result");
const resultTitle = document.querySelector("#result-title");
const resultCopy = document.querySelector("#result-copy");
const restartButton = document.querySelector("#restart-button");

let currentQuestionIndex = 0;
let score = 0;
let selectedAnswerIndex = null;
let answerSubmitted = false;

function renderQuestion() {
  const question = questions[currentQuestionIndex];
  questionCount.textContent = `QUESTION ${currentQuestionIndex + 1} OF ${questions.length}`;
  scoreCount.textContent = `SCORE ${score}`;
  progressTrack.setAttribute("aria-valuemax", String(questions.length));
  progressTrack.setAttribute("aria-valuenow", String(currentQuestionIndex + 1));
  progressFill.style.width = `${((currentQuestionIndex + 1) / questions.length) * 100}%`;
  questionText.textContent = question.question;
  answerFeedback.textContent = "";
  answerFeedback.className = "answer-feedback";
  answerOptions.replaceChildren();
  selectedAnswerIndex = null;
  answerSubmitted = false;
  nextButton.disabled = true;
  nextButton.innerHTML = 'Check answer <span aria-hidden="true">→</span>';

  question.answers.forEach((answer, index) => {
    const option = document.createElement("button");
    const letter = document.createElement("span");
    option.type = "button";
    option.className = "answer-option";
    letter.className = "answer-letter";
    letter.setAttribute("aria-hidden", "true");
    letter.textContent = String.fromCharCode(65 + index);
    option.append(letter, document.createTextNode(answer));
    option.addEventListener("click", () => selectAnswer(index));
    answerOptions.append(option);
  });
}

function selectAnswer(index) {
  if (answerSubmitted) return;
  selectedAnswerIndex = index;
  answerOptions.querySelectorAll(".answer-option").forEach((option, optionIndex) => {
    option.setAttribute("aria-pressed", String(optionIndex === index));
    option.style.borderColor = optionIndex === index ? "#a99eff" : "";
    option.style.background = optionIndex === index ? "#faf9ff" : "";
  });
  nextButton.disabled = false;
}

function submitAnswer() {
  if (selectedAnswerIndex === null || answerSubmitted) return;
  answerSubmitted = true;
  const question = questions[currentQuestionIndex];
  const options = answerOptions.querySelectorAll(".answer-option");
  const correct = selectedAnswerIndex === question.correctIndex;

  if (correct) score += 1;
  options.forEach((option, index) => {
    option.disabled = true;
    option.removeAttribute("aria-pressed");
    option.style.borderColor = "";
    option.style.background = "";
    if (index === question.correctIndex) option.classList.add("is-correct");
    else if (index === selectedAnswerIndex) option.classList.add("is-incorrect");
  });

  answerFeedback.textContent = `${correct ? "Correct!" : "Not quite."} ${question.explanation}`;
  answerFeedback.classList.add(correct ? "is-correct" : "is-incorrect");
  scoreCount.textContent = `SCORE ${score}`;
  nextButton.disabled = false;
  nextButton.innerHTML =
    currentQuestionIndex === questions.length - 1
      ? 'See results <span aria-hidden="true">→</span>'
      : 'Next question <span aria-hidden="true">→</span>';
}

function showResults() {
  const percentage = Math.round((score / questions.length) * 100);
  resultTitle.textContent =
    percentage === 100 ? "Perfect score!" : percentage >= 60 ? "Nice work!" : "Keep practicing!";
  resultCopy.textContent = `You got ${score} out of ${questions.length} correct (${percentage}%).`;
  quizContent.hidden = true;
  quizResult.hidden = false;
  questionCount.textContent = "QUIZ COMPLETE";
  scoreCount.textContent = `FINAL SCORE ${score}`;
  progressTrack.setAttribute("aria-valuenow", String(questions.length));
  progressFill.style.width = "100%";
  restartButton.focus();
}

nextButton.addEventListener("click", () => {
  if (!answerSubmitted) {
    submitAnswer();
    return;
  }
  if (currentQuestionIndex === questions.length - 1) {
    showResults();
    return;
  }
  currentQuestionIndex += 1;
  renderQuestion();
  questionText.focus?.();
});

restartButton.addEventListener("click", () => {
  currentQuestionIndex = 0;
  score = 0;
  quizContent.hidden = false;
  quizResult.hidden = true;
  renderQuestion();
  questionText.scrollIntoView({ behavior: "smooth", block: "nearest" });
});

const jokeButton = document.querySelector("#joke-button");
const jokeSetup = document.querySelector("#joke-setup");
const jokePunchline = document.querySelector("#joke-punchline");
const jokeError = document.querySelector("#joke-error");

async function loadJoke() {
  jokeButton.disabled = true;
  jokeButton.innerHTML = 'Loading joke <span aria-hidden="true">…</span>';
  jokeError.hidden = true;
  jokeSetup.textContent = "Finding a fresh joke...";
  jokePunchline.textContent = "";

  try {
    const response = await fetch("https://official-joke-api.appspot.com/random_joke");
    if (!response.ok) {
      throw new Error(`Joke service returned HTTP ${response.status}`);
    }

    const joke = await response.json();
    if (
      typeof joke.setup !== "string" ||
      typeof joke.punchline !== "string" ||
      !joke.setup.trim() ||
      !joke.punchline.trim()
    ) {
      throw new Error("The joke service returned an unexpected response.");
    }
    jokeSetup.textContent = joke.setup;
    jokePunchline.textContent = joke.punchline;
  } catch (error) {
    console.error("Could not load a joke:", error);
    jokeSetup.textContent = "The joke service is taking a quick break.";
    jokeError.textContent = "Please check your connection and try again.";
    jokeError.hidden = false;
  } finally {
    jokeButton.disabled = false;
    jokeButton.innerHTML = 'Get another joke <span aria-hidden="true">↗</span>';
  }
}

jokeButton.addEventListener("click", loadJoke);

renderQuestion();
loadJoke();
