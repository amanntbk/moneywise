"use strict";

const rupees = (amount) => new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", maximumFractionDigits: 0
}).format(Number.isFinite(amount) ? amount : 0);

const menuButton = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");
if (menuButton && mainNav) {
  menuButton.addEventListener("click", () => {
    const expanded = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!expanded));
    menuButton.setAttribute("aria-label", expanded ? "Open navigation" : "Close navigation");
    mainNav.classList.toggle("open", !expanded);
  });
}

const monthlySaving = document.querySelector("#monthly-saving");
const savingMonths = document.querySelector("#saving-months");
const savingTotal = document.querySelector("#saving-total");
function updateSavings() {
  if (!monthlySaving || !savingMonths || !savingTotal) return;
  const amount = Math.min(1_000_000, Math.max(0, Number(monthlySaving.value) || 0));
  const months = Number(savingMonths.value);
  document.querySelector("#months-value").textContent = months;
  savingTotal.textContent = rupees(amount * months);
}
monthlySaving?.addEventListener("input", updateSavings);
savingMonths?.addEventListener("input", updateSavings);
document.querySelector("#saving-reset")?.addEventListener("click", () => {
  monthlySaving.value = "1000";
  savingMonths.value = "12";
  updateSavings();
});
updateSavings();

const investStart = document.querySelector("#invest-start");
const investRate = document.querySelector("#invest-rate");
const investYears = document.querySelector("#invest-years");
function updateInvestment() {
  if (!investStart || !investRate || !investYears) return;
  const principal = Math.min(10_000_000, Math.max(0, Number(investStart.value) || 0));
  const rate = Number(investRate.value);
  const years = Number(investYears.value);
  const future = principal * Math.pow(1 + rate / 100, years);
  document.querySelector("#rate-value").textContent = `${rate}%`;
  document.querySelector("#years-value").textContent = years;
  document.querySelector("#invest-total").textContent = rupees(future);
  document.querySelector("#invest-growth").textContent = `About ${rupees(future - principal)} growth in this example.`;
}
[investStart, investRate, investYears].forEach((input) => input?.addEventListener("input", updateInvestment));
updateInvestment();

const glossarySearch = document.querySelector("#glossary-search");
if (glossarySearch) {
  glossarySearch.addEventListener("input", () => {
    const query = glossarySearch.value.trim().toLocaleLowerCase();
    let matches = 0;
    document.querySelectorAll("#glossary-list article").forEach((entry) => {
      const visible = `${entry.dataset.term} ${entry.textContent}`.toLocaleLowerCase().includes(query);
      entry.hidden = !visible;
      if (visible) matches += 1;
    });
    document.querySelector("#glossary-empty").hidden = matches > 0;
  });
}

const safetyButton = document.querySelector("#safety-check");
safetyButton?.addEventListener("click", () => {
  const feedback = document.querySelector("#safety-feedback");
  feedback.textContent = "Checklist complete — taking a moment to verify is a smart habit.";
  safetyButton.innerHTML = "Safety check complete <span>✓</span>";
  safetyButton.disabled = true;
});

const questions = [
  { category: "SAVING", question: "What is a useful first step when setting a savings goal?", choices: ["Wait until you have a large amount to start.", "Pick a goal and an amount that feels manageable.", "Borrow money so you can save faster."], answer: 1, correct: "Exactly. A specific, realistic goal makes a steady saving habit easier to build.", incorrect: "A useful start is a clear goal and a manageable amount you can save regularly." },
  { category: "SAVING", question: "What is an emergency fund for?", choices: ["Unexpected costs, like a repair or medical bill.", "Everyday entertainment spending.", "A guaranteed high return."], answer: 0, correct: "That’s right. An emergency fund is set aside for unexpected expenses.", incorrect: "It is money set aside to help cover unexpected expenses." },
  { category: "INVESTING", question: "Which statement about investments is true?", choices: ["Their value can never go down.", "Returns are always guaranteed over a year.", "Their value can rise or fall, so returns are not guaranteed."], answer: 2, correct: "Right. Investments involve risk, and returns are not guaranteed.", incorrect: "Investments can rise or fall in value, so returns are never guaranteed." },
  { category: "BANKING", question: "What does interest describe?", choices: ["Only a fee for using a debit card.", "Money paid for saving or charged for borrowing.", "A type of one-time password."], answer: 1, correct: "You’ve got it. Interest can be earned on savings or charged on borrowing.", incorrect: "Interest is paid on savings or charged when money is borrowed." },
  { category: "SAFETY", question: "A caller asks for your one-time password to stop a bank fraud alert. What should you do?", choices: ["Share it if the caller knows your name.", "Read it only if they say they are from the bank.", "Keep it private and contact your bank using its official channel."], answer: 2, correct: "Exactly. Keep one-time passwords private and use the bank’s official channel.", incorrect: "Never share an OTP. Contact your bank directly using an official app or number." }
];
const quizRoot = document.querySelector("#quiz-app");
if (quizRoot) {
  let currentQuestion = 0;
  let score = 0;
  let answered = false;
  const nextButton = document.querySelector("#quiz-next");
  function renderQuestion() {
    const item = questions[currentQuestion];
    answered = false;
    document.querySelector("#question-count").textContent = `QUESTION ${currentQuestion + 1} OF ${questions.length}`;
    document.querySelector("#score-live").textContent = `✳  ${score} CORRECT SO FAR`;
    document.querySelector("#progress-fill").style.width = `${(currentQuestion / questions.length) * 100}%`;
    const questionArea = document.querySelector("#quiz-question");
    questionArea.querySelector(".question-category").textContent = item.category;
    questionArea.querySelector("h2").textContent = item.question;
    const options = questionArea.querySelector(".quiz-options");
    options.replaceChildren(...item.choices.map((choice, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "quiz-option";
      button.dataset.answer = String(index === item.answer);
      const letter = document.createElement("span");
      letter.className = "option-letter";
      letter.textContent = String.fromCharCode(65 + index);
      button.append(letter, document.createTextNode(choice));
      button.addEventListener("click", () => chooseAnswer(button));
      return button;
    }));
    const feedback = document.querySelector("#answer-feedback");
    feedback.textContent = "";
    feedback.classList.remove("wrong");
    nextButton.disabled = true;
    nextButton.innerHTML = currentQuestion === questions.length - 1 ? "See my results <span>→</span>" : "Next question <span>→</span>";
  }
  function chooseAnswer(selected) {
    if (answered) return;
    answered = true;
    const correct = selected.dataset.answer === "true";
    if (correct) score += 1;
    document.querySelectorAll(".quiz-option").forEach((option) => {
      option.disabled = true;
      if (option.dataset.answer === "true") option.classList.add("selected-correct");
    });
    if (!correct) selected.classList.add("selected-wrong");
    const feedback = document.querySelector("#answer-feedback");
    feedback.textContent = correct ? questions[currentQuestion].correct : questions[currentQuestion].incorrect;
    feedback.classList.toggle("wrong", !correct);
    nextButton.disabled = false;
    document.querySelector("#score-live").textContent = `✳  ${score} CORRECT SO FAR`;
  }
  function showResults() {
    document.querySelector("#progress-fill").style.width = "100%";
    document.querySelector("#question-count").textContent = "CHECK-IN COMPLETE";
    const result = document.querySelector("#quiz-result");
    const message = score === questions.length ? "A brilliant round. Keep that curiosity going." : score >= 3 ? "A solid start. Pick one new idea to explore next." : "Every new idea is progress. Choose one topic and start there.";
    result.innerHTML = `<div class="result-star">✳</div><h2>Your next step starts here.</h2><div class="result-score">${score}<span style="font-size:17px;color:#8c9585"> / ${questions.length}</span></div><p>${message}</p><a class="button button-dark" href="${score < 3 ? "savings.html" : score < 5 ? "banking.html" : "investing.html"}">${score < 3 ? "Explore saving" : score < 5 ? "Explore banking" : "Explore investing"} <span>↗</span></a><br><button class="small-reset" id="quiz-restart" type="button">Try again ↺</button>`;
    result.hidden = false;
    document.querySelector("#quiz-question").hidden = true;
    result.querySelector("#quiz-restart").addEventListener("click", () => {
      currentQuestion = 0;
      score = 0;
      result.hidden = true;
      document.querySelector("#quiz-question").hidden = false;
      renderQuestion();
    });
  }
  nextButton.addEventListener("click", () => {
    if (!answered) return;
    currentQuestion += 1;
    if (currentQuestion === questions.length) showResults();
    else renderQuestion();
  });
  document.querySelectorAll(".quiz-option").forEach((button) => button.addEventListener("click", () => chooseAnswer(button)));
  renderQuestion();
}
