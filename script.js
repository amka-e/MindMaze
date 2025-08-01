const form = document.getElementById("quizForm");
const result = document.getElementById("result");
const scoreCircle = document.getElementById("scoreCircle");
const advice = document.getElementById("advice");
const tipsDiv = document.getElementById("tips");
const progress = document.getElementById("progress");
const downloadBtn = document.getElementById("downloadBtn");
const restartBtn = document.getElementById("restartBtn");
const themeToggle = document.getElementById("themeToggle");
const musicBtn = document.getElementById("musicBtn");
const backgroundMusic = document.getElementById("backgroundMusic");
const affirmation = document.getElementById("affirmation");
const historyList = document.getElementById("historyList");

const questions = document.querySelectorAll(".question");
const nextBtn = document.getElementById("nextBtn");
let currentQuestion = 0;

// Show a question based on index and update progress bar
function updateProgress() {
  const percent = (currentQuestion / questions.length) * 100;
  progress.style.width = percent + "%";
}

function showQuestion(index) {
  questions.forEach((q, i) => {
    q.classList.toggle("active", i === index);
  });
  updateProgress();

  if (index === questions.length - 1) {
    nextBtn.textContent = "Submit";
  } else {
    nextBtn.textContent = "Next";
  }
}

// Event listener for Next/Submit button
nextBtn.addEventListener("click", () => {
  const currentQ = questions[currentQuestion];
  const selected = currentQ.querySelector("input[type=radio]:checked");

  if (!selected) {
    alert("Please select an answer before proceeding.");
    return;
  }

  if (currentQuestion < questions.length - 1) {
    currentQuestion++;
    showQuestion(currentQuestion);
  } else {
    submitQuiz();
  }
});

// The function to handle submission, scoring, showing results
function submitQuiz() {
  const answers = document.querySelectorAll("input[type=radio]:checked");
  let score = 0;
  answers.forEach((a) => (score += parseInt(a.value)));

  const percent = (score / 50) * 100;
  scoreCircle.style.background = `conic-gradient(#76c7c0 ${percent}%, #ddd ${percent}%)`;
  scoreCircle.textContent = `${Math.round(percent)}%`;

  let msg = "";
  if (percent >= 80) msg = "🌟 Great job! Keep it up!";
  else if (percent >= 50)
    msg = "💡 You're doing okay, but there's room to improve.";
  else msg = "⚠️ Consider making some changes for your well-being.";
  advice.textContent = msg;

  // Show random affirmation
  const affirmations = [
    "You are doing better than you think 🌟",
    "Each step forward is a win 💪",
    "Take a deep breath, you're growing 🌱",
    "Progress, not perfection 🧘‍♀️",
    "You're not alone. You’ve got this 💖",
  ];
  affirmation.textContent =
    affirmations[Math.floor(Math.random() * affirmations.length)];

  // Show personalized tips
  const tips = generateTips(answers);
  tipsDiv.innerHTML =
    "<h3>💡 Tips for You:</h3><ul>" +
    tips.map((t) => `<li>${t}</li>`).join("") +
    "</ul>";

  // Save and display history
  let history = JSON.parse(localStorage.getItem("mindmazeHistory") || "[]");
  history.push({ date: new Date().toLocaleString(), score: Math.round(percent) });
  localStorage.setItem("mindmazeHistory", JSON.stringify(history));

  historyList.innerHTML = "";
  history.slice(-5).forEach((entry) => {
    const li = document.createElement("li");
    li.textContent = `${entry.date} - ${entry.score}%`;
    historyList.appendChild(li);
  });

  // Show result, hide form
  form.style.display = "none";
  result.style.display = "block";

  // Fill progress bar fully
  progress.style.width = "100%";

  // Save latest score
  localStorage.setItem("mindmazeScore", percent);
}

// Tips generator function (no change here)
function generateTips(answers) {
  const tips = [];

  answers.forEach((input) => {
    switch (input.name) {
      case "q1":
        if (input.value < 10)
          tips.push(
            'Try to get at least 7-8 hours of sleep. See <a href="https://www.sleepfoundation.org/" target="_blank">Sleep Foundation</a>.'
          );
        break;
      case "q2":
        if (input.value < 10)
          tips.push(
            'Limit screen time before bed. Try <a href="https://fluxapp.org/" target="_blank">f.lux</a>.'
          );
        break;
      case "q3":
        if (input.value < 10)
          tips.push(
            'Add more fruits & veggies. Visit <a href="https://www.choosemyplate.gov/" target="_blank">ChooseMyPlate</a>.'
          );
        break;
      case "q4":
        if (input.value < 10)
          tips.push(
            'Socialize more for mental wellness. Try clubs or community events.'
          );
        break;
      case "q5":
        if (input.value < 10)
          tips.push(
            'Practice mindfulness. Try <a href="https://www.headspace.com/" target="_blank">Headspace</a> or <a href="https://www.calm.com/" target="_blank">Calm</a>.'
          );
        break;
    }
  });

  if (tips.length === 0) tips.push("You're doing great! Keep it up! 🎉");

  return tips;
}

// Restart quiz event
restartBtn.addEventListener("click", () => {
  result.style.display = "none";
  form.style.display = "block";
  form.reset();
  progress.style.width = "0%";
  scoreCircle.style.background = `conic-gradient(#76c7c0 0%, #ddd 0%)`;
  scoreCircle.textContent = "0%";
  advice.textContent = "";
  tipsDiv.innerHTML = "";
  affirmation.textContent = "";
  currentQuestion = 0;
  showQuestion(currentQuestion);
});

// Theme toggle
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");
  themeToggle.textContent = document.body.classList.contains("dark-mode")
    ? "☀️ Toggle Light Mode"
    : "🌗 Toggle Dark Mode";
});

// Music control
musicBtn.addEventListener("click", () => {
  if (backgroundMusic.paused) {
    backgroundMusic.play();
    musicBtn.textContent = "⏸️ Pause Music";
  } else {
    backgroundMusic.pause();
    musicBtn.textContent = "▶️ Play Music";
  }
});

// Download results as PDF
downloadBtn.addEventListener("click", () => {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  doc.setFontSize(22);
  doc.text("🧠 MindMaze Wellness Quiz Results", 10, 20);

  doc.setFontSize(18);
  doc.text(`Your Wellness Score: ${scoreCircle.textContent}`, 10, 40);

  doc.setFontSize(14);
  doc.text("Advice:", 10, 55);
  doc.text(advice.textContent, 10, 65);

  doc.text("Tips:", 10, 80);
  const splitTips = doc.splitTextToSize(tipsDiv.textContent, 180);
  doc.text(splitTips, 10, 90);

  doc.save("MindMaze_Results.pdf");
});

// Initialize first question and progress bar
showQuestion(currentQuestion);
updateProgress();
