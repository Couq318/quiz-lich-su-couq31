// =========================
// CẤU HÌNH FIREBASE
// =========================
const firebaseConfig = {
  apiKey: "AIzaSyABVsBuVhHP25p8P9fdZd6phqgSwnvNZTM",
  authDomain: "lich-352d9.firebaseapp.com",
  databaseURL: "https://lich-352d9-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "lich-352d9",
  storageBucket: "lich-352d9.firebasestorage.app",
  messagingSenderId: "172123054878",
  appId: "1:172123054878:web:a2bb298f4215ba85155f0f",
  measurementId: "G-YSP2XC5J7D"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.database();

// =========================
// CÁC BIẾN CHÍNH
// =========================
let allQuestions = [];
let quiz = [];
let current = 0;
let score = 0;
let answers = [];
let startTime = Date.now();
let timerInterval = null;

// =========================
// LOAD DANH SÁCH CÂU HỎI
// =========================
async function loadQuestions() {
    const res = await fetch("questions.json");
    const data = await res.json();

    // 🔥 BIẾN OBJECT → ARRAY
    allQuestions = Object.values(data);

    startQuiz();
}
function formatTime(seconds) {
    let m = Math.floor(seconds / 60);
    let s = seconds % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}
function startTimer() {
    timerInterval = setInterval(() => {
        let elapsed = Math.floor((Date.now() - startTime) / 1000);
        document.getElementById("timer").innerText =
            "Thời gian: " + formatTime(elapsed);
    }, 1000);
}


// =========================
// RANDOM 20 CÂU
// =========================
function startQuiz() {
    let used = new Set();
    while (quiz.length < 20) {
        let r = Math.floor(Math.random() * allQuestions.length);
        if (!used.has(r)) {
            used.add(r);
            quiz.push(allQuestions[r]);
        }
    }

    startTime = Date.now(); // reset thời gian
    startTimer();           // ⏱️ bắt đầu chạy
    showQuestion();
}


// =========================
// HIỂN THỊ CÂU HỎI
// =========================
function showQuestion() {
    console.log(quiz[current]);
    let q = quiz[current];

    document.getElementById("qNumber").innerText = `Câu ${current + 1} / 20`;
    document.getElementById("questionText").innerText = q.question;

    document.querySelector("#choiceA .text").innerText = q.options.A;
    document.querySelector("#choiceB .text").innerText = q.options.B;
    document.querySelector("#choiceC .text").innerText = q.options.C;
    document.querySelector("#choiceD .text").innerText = q.options.D;

    document.querySelectorAll(".choice").forEach(c => {
        c.classList.remove("selected");
    });

    document.getElementById("progressBar").style.width =
        ((current + 1) / 20 * 100) + "%";
}



// =========================
// CÂU TIẾP
// =========================
function nextQuestion() {
    if (answers[current] == null) {
        alert("Bạn phải chọn một đáp án!");
        return;
    }

    current++;

    if (current < 20) showQuestion();
    else finishQuiz();
}

// =========================
// TÍNH ĐIỂM + LƯU FIREBASE
// =========================
function finishQuiz() {
    clearInterval(timerInterval);
    let correct = 0;

    for (let i = 0; i < 20; i++) {
        if (answers[i] === quiz[i].answer) correct++;

    }

    score = correct;

    let timeTaken = Math.floor((Date.now() - startTime) / 1000);

    // LẤY ĐÚNG USER ID TỪ LOGIN.HTML
    const userId = localStorage.getItem("quiz_userId");
    const playerName = localStorage.getItem("quiz_userName") || "Không tên";

    if (!userId) {
        alert("Không tìm thấy userId! Bạn phải đăng nhập lại.");
        window.location.href = "login.html";
        return;
    }

    // LƯU VÀO /users/<userId> (ĐÚNG CẤU TRÚC)
    db.ref("users/" + userId).update({
        name: playerName,
        score: score,
        time: timeTaken,
        createdAt: Date.now()
    }).then(() => {
        window.location.href = "leaderboard.html";
    });

}

// =========================
// GẮN CLICK
// =========================
document.getElementById("choiceA").onclick = () => selectAnswer("A");
document.getElementById("choiceB").onclick = () => selectAnswer("B");
document.getElementById("choiceC").onclick = () => selectAnswer("C");
document.getElementById("choiceD").onclick = () => selectAnswer("D");

document.getElementById("nextBtn").onclick = nextQuestion;
document.getElementById("submitBtn").onclick = finishQuiz;
function selectAnswer(ans) {
    answers[current] = ans;

    document.querySelectorAll(".choice").forEach(c => {
        c.classList.remove("selected");
    });

    document.getElementById("choice" + ans).classList.add("selected");
}


// =========================
// KHỞI ĐỘNG
// =========================
loadQuestions();
