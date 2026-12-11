// =============================================
// KOHIX AI - PREMIUM MAIN JAVASCRIPT
// =============================================

const API_BASE_URL = "https://kohix-ai-study.onrender.com";

// =============================================
// LOAD SAFE MARKDOWN LIBRARIES
// =============================================

let markdownReady = null;

function loadMarkdownLibraries() {
    if (markdownReady) return markdownReady;

    markdownReady = new Promise((resolve, reject) => {
        if (window.marked && window.DOMPurify) {
            resolve();
            return;
        }

        const markedScript = document.createElement("script");

        markedScript.src =
            "https://cdn.jsdelivr.net/npm/marked/marked.min.js";

        markedScript.onload = () => {
            const purifierScript = document.createElement("script");

            purifierScript.src =
                "https://cdn.jsdelivr.net/npm/dompurify@3.2.6/dist/purify.min.js";

            purifierScript.onload = resolve;

            purifierScript.onerror = () => {
                markdownReady = null;
                reject(new Error("Unable to load answer formatter."));
            };

            document.head.appendChild(purifierScript);
        };

        markedScript.onerror = () => {
            markdownReady = null;
            reject(new Error("Unable to load answer formatter."));
        };

        document.head.appendChild(markedScript);
    });

    return markdownReady;
}

// =============================================
// COMMON AI FUNCTION
// =============================================

async function askAI(question) {
    if (!question || !question.trim()) {
        throw new Error("Please enter your question.");
    }

    if (!API_BASE_URL.startsWith("https://")) {
        throw new Error("AI backend is not configured.");
    }

    const response = await fetch(`${API_BASE_URL}/api/chat`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            question: question.trim()
        })
    });

    let data;

    try {
        data = await response.json();
    } catch {
        throw new Error("The server returned an invalid response.");
    }

    if (!response.ok) {
        throw new Error(
            data.error || "Something went wrong. Please try again."
        );
    }

    if (!data.answer || typeof data.answer !== "string") {
        throw new Error("No answer was received from KOHIX AI.");
    }

    return data.answer;
}

// =============================================
// PREMIUM LOADING DESIGN
// =============================================

function showLoading(id, message) {
    const element = document.getElementById(id);

    if (!element) return;

    element.classList.add("loading-result");

    element.innerHTML = `
        <div style="
            display:flex;
            align-items:center;
            gap:12px;
            padding:8px 0;
            color:#54d6ff;
        ">
            <span style="
                width:18px;
                height:18px;
                border:2px solid #263c5b;
                border-top-color:#54d6ff;
                border-radius:50%;
                animation:kohixSpin 0.8s linear infinite;
                flex-shrink:0;
            "></span>

            <span>${escapeHTML(message)}</span>
        </div>
    `;

    if (!document.getElementById("kohix-loading-style")) {
        const style = document.createElement("style");

        style.id = "kohix-loading-style";

        style.textContent = `
            @keyframes kohixSpin {
                to { transform: rotate(360deg); }
            }
        `;

        document.head.appendChild(style);
    }
}

// =============================================
// HTML ESCAPE
// =============================================

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];
    });
}

// =============================================
// PREMIUM ANSWER DISPLAY
// =============================================

async function showResult(id, message, label = "KOHIX AI") {
    const element = document.getElementById(id);

    if (!element) return;

    element.classList.remove("loading-result");

    try {
        await loadMarkdownLibraries();

        const parsed = window.marked.parse(message, {
            gfm: true,
            breaks: true
        });

        const safeHTML = window.DOMPurify.sanitize(parsed);
    const isNotes = id === "notesResult";

if (isNotes) {
    element.classList.add("handwritten-notes");
} else {
    element.classList.remove("handwritten-notes");
}
        const answerIcon = isNotes
    ? '<img src="kohix-notes-icon.png" class="notes-brand-icon" alt="KOHIX">'
    : '✦';
        
        element.innerHTML = `
            <div class="ai-answer">

                <div class="answer-header">
                    <div class="answer-label">
                        ${answerIcon} ${escapeHTML(label)}
                    </div>

                    <div style="
                        color:#a8b6cc;
                        font-size:12px;
                    ">
                        Your intelligent learning assistant
                    </div>
                </div>

                <div class="answer-content">
                    ${safeHTML}
                </div>

                <div style="
                    border-top:1px solid rgba(148,177,220,0.16);
                    margin-top:22px;
                    padding-top:13px;
                    display:flex;
                    align-items:center;
                    justify-content:space-between;
                    flex-wrap:wrap;
                    gap:10px;
                ">
                    <span style="
                        font-size:11px;
                        color:#899bb5;
                    ">
                        Powered by KOHIX AI
                    </span>

                    <button
                        type="button"
                        class="copy-answer-btn"
                        onclick="copyAnswer(this)"
                    >
                        📋 Copy Answer
                    </button>
                </div>

            </div>
        `;

        addCodeCopyButtons(element);

    } catch (error) {
        console.error("Answer formatting error:", error);
        element.textContent = message;
    }
}

// =============================================
// COPY COMPLETE ANSWER
// =============================================

async function copyAnswer(button) {
    const answerBox = button.closest(".ai-answer");

    if (!answerBox) return;

    const content = answerBox.querySelector(".answer-content");

    if (!content) return;

    try {
        await navigator.clipboard.writeText(content.innerText);
        button.textContent = "✓ Copied!";
    } catch {
        button.textContent = "Copy unavailable";
    }

    setTimeout(() => {
        button.textContent = "📋 Copy Answer";
    }, 2000);
}

// =============================================
// COPY CODE BUTTONS
// =============================================

function addCodeCopyButtons(element) {
    const codeBlocks = element.querySelectorAll("pre");

    codeBlocks.forEach(block => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "copy-code-btn";
        button.textContent = "📋 Copy Code";

        button.addEventListener("click", async () => {
            const code = block.querySelector("code");

            if (!code) return;

            try {
                await navigator.clipboard.writeText(code.innerText);
                button.textContent = "✓ Copied!";
            } catch {
                button.textContent = "Copy unavailable";
            }

            setTimeout(() => {
                button.textContent = "📋 Copy Code";
            }, 2000);
        });

        block.parentNode.insertBefore(button, block);
    });
}

// =============================================
// AI TUTOR
// =============================================

async function askTutor() {
    const questionElement = document.getElementById("question");

    if (!questionElement) return;

    const question = questionElement.value.trim();

    if (!question) {
        await showResult(
            "tutorResult",
            "Please enter a question before asking KOHIX AI.",
            "AI TUTOR"
        );
        return;
    }

    showLoading("tutorResult", "KOHIX AI is thinking...");

    try {
        const answer = await askAI(
            `You are KOHIX AI, a premium educational assistant.

Answer the student's question in clear, well-organized English.

Instructions:
- Keep normal answers between 60 and 120 words.
- Start with a short, meaningful heading.
- Explain directly without unnecessary introduction.
- Use bold text for important words.
- Use bullet points only when needed.
- Give only one simple example when useful.
- Avoid too many headings and repeated information.
- End with one short takeaway only when useful.
- For difficult questions, provide more detail only when necessary.
- Always prioritize clarity, accuracy and concise explanations.

Student question: ${question}`
        );

        await showResult("tutorResult", answer, "AI TUTOR");

    } catch (error) {
        await showResult("tutorResult", error.message, "AI TUTOR");
    }
}


// =============================================
// STUDY NOTES GENERATOR
// =============================================

async function makeNotes() {
    const topicElement = document.getElementById("notesTopic");

    if (!topicElement) return;

    const topic = topicElement.value.trim();

    if (!topic) {
        await showResult(
            "notesResult",
            "Please enter a topic to generate notes.",
            "AI NOTES"
        );
        return;
    }

    showLoading("notesResult", "Creating your premium study notes...");

    try {
        const answer = await askAI(
            `Create short, clear and high-quality study notes about: ${topic}.

Write everything in English.

STRICT LENGTH LIMIT: 150-200 words maximum.

Use this structure:

# Topic Name

## Introduction
Explain in 2-3 short sentences.

## Important Points
Give only 5-7 essential bullet points.
Keep each point short and meaningful.

## Example
Give only one simple example if useful.

## Quick Revision
Give 3 short revision points.

IMPORTANT RULES:
- Do not write long paragraphs.
- Do not repeat information.
- Avoid unnecessary details.
- Use simple student-friendly English.
- Highlight important terms.
- Focus only on exam-relevant information.
- Keep the notes clean and easy to revise.
- Never exceed 200 words.`
        );

        await showResult("notesResult", answer, "AI STUDY NOTES");

    } catch (error) {
        await showResult("notesResult", error.message, "AI NOTES");
    }
}


// =============================================
// KOHIX AI - PREMIUM AI PRACTICE QUIZ
// =============================================

let currentQuizQuestions = [];
let currentQuizIndex = 0;
let currentQuizScore = 0;
let quizAnswered = false;
let quizTimerInterval = null;
let quizTimeLeft = 30;
let quizAnswers = [];

const QUIZ_TIME_LIMIT = 30;

// =============================================
// STOP TIMER
// =============================================

function stopQuizTimer() {
    if (quizTimerInterval) {
        clearInterval(quizTimerInterval);
        quizTimerInterval = null;
    }
}

// =============================================
// START COUNTDOWN TIMER
// =============================================

function startQuizTimer() {
    stopQuizTimer();

    quizTimeLeft = QUIZ_TIME_LIMIT;
    updateQuizTimer();

    quizTimerInterval = setInterval(() => {
        quizTimeLeft--;
        updateQuizTimer();

        if (quizTimeLeft <= 0) {
            stopQuizTimer();
            handleQuizTimeout();
        }
    }, 1000);
}

// =============================================
// UPDATE TIMER DISPLAY
// =============================================

function updateQuizTimer() {
    const timer = document.getElementById("quizTimer");

    if (!timer) return;

    timer.textContent = `${quizTimeLeft}s`;

    timer.classList.toggle(
        "timer-warning",
        quizTimeLeft <= 10
    );
}

// =============================================
// GENERATE AI QUIZ
// =============================================

async function generateQuiz() {
    const subject = document.getElementById("quizSubject")?.value;
    const difficulty = document.getElementById("quizDifficulty")?.value;
    const count = Number(document.getElementById("quizCount")?.value);

    const button = document.getElementById("generateQuizBtn");
    const result = document.getElementById("quizSetupResult");
    const game = document.getElementById("quizGame");

    if (!subject || !difficulty || !count || !button || !result || !game) {
        return;
    }

    stopQuizTimer();

    button.disabled = true;
    button.textContent = "Generating Quiz...";

    result.textContent = "KOHIX AI is preparing your questions...";

    game.style.display = "none";

    const performance = document.getElementById("quizPerformance");
    const review = document.getElementById("quizReview");

    if (performance) performance.style.display = "none";
    if (review) review.style.display = "none";

    try {
        const response = await fetch(`${API_BASE_URL}/api/quiz`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                subject,
                difficulty,
                count
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Unable to generate quiz.");
        }

        if (
            !Array.isArray(data.questions) ||
            data.questions.length !== count
        ) {
            throw new Error("The AI returned an invalid quiz.");
        }

        currentQuizQuestions = data.questions;
        currentQuizIndex = 0;
        currentQuizScore = 0;
        quizAnswers = [];
        quizAnswered = false;

        result.textContent = "";
        game.style.display = "block";

        showQuizQuestion();

    } catch (error) {
        result.textContent = error.message;

    } finally {
        button.disabled = false;
        button.textContent = "Generate AI Quiz";
    }
}

// =============================================
// DISPLAY CURRENT QUESTION
// =============================================

function showQuizQuestion() {
    const question = currentQuizQuestions[currentQuizIndex];

    if (!question) return;

    quizAnswered = false;

    document.getElementById("quizProgress").textContent =
        `QUESTION ${currentQuizIndex + 1} / ${currentQuizQuestions.length}`;

    document.getElementById("quizScore").textContent =
        `SCORE ${currentQuizScore}`;

    document.getElementById("quizQuestion").textContent =
        question.question;

    const optionsBox = document.getElementById("quizOptions");

    optionsBox.innerHTML = "";

    document.getElementById("quizFeedback").textContent = "";

    const nextButton = document.getElementById("nextQuizBtn");

    nextButton.disabled = true;
    nextButton.style.display = "inline-block";
    nextButton.textContent = "Next Question";

    document.getElementById("restartQuizBtn").style.display = "none";

    question.options.forEach((option, index) => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "btn quiz-option";

        button.textContent =
            `${String.fromCharCode(65 + index)}. ${option}`;

        button.addEventListener("click", () => {
            checkQuizAnswer(index);
        });

        optionsBox.appendChild(button);
    });

    startQuizTimer();
}

// =============================================
// UPDATE QUIZ OPTIONS
// =============================================

function updateQuizOptions(selectedIndex) {
    const question = currentQuizQuestions[currentQuizIndex];

    const buttons = document.querySelectorAll(".quiz-option");

    buttons.forEach((button, index) => {
        button.disabled = true;

        if (index === question.correctIndex) {
            button.classList.add("quiz-correct");
        } else if (index === selectedIndex) {
            button.classList.add("quiz-wrong");
        }
    });
}

// =============================================
// CHECK SELECTED ANSWER
// =============================================

function checkQuizAnswer(selectedIndex) {
    if (quizAnswered) return;

    const question = currentQuizQuestions[currentQuizIndex];

    if (!question) return;

    quizAnswered = true;

    stopQuizTimer();

    const correct = selectedIndex === question.correctIndex;

    if (correct) {
        currentQuizScore++;
    }

    quizAnswers[currentQuizIndex] = {
        selectedIndex,
        correct,
        timedOut: false
    };

    updateQuizOptions(selectedIndex);

    document.getElementById("quizFeedback").textContent =
        (correct
            ? "✓ Correct! "
            : "✕ Incorrect. Correct answer: " +
              question.options[question.correctIndex] + ". ") +
        question.explanation;

    document.getElementById("quizScore").textContent =
        `SCORE ${currentQuizScore}`;

    document.getElementById("nextQuizBtn").disabled = false;
}

// =============================================
// HANDLE TIME UP
// =============================================

function handleQuizTimeout() {
    if (quizAnswered) return;

    const question = currentQuizQuestions[currentQuizIndex];

    if (!question) return;

    quizAnswered = true;

    quizAnswers[currentQuizIndex] = {
        selectedIndex: null,
        correct: false,
        timedOut: true
    };

    updateQuizOptions(-1);

    document.getElementById("quizFeedback").textContent =
        "⏰ Time is up! Correct answer: " +
        question.options[question.correctIndex] +
        ". " + question.explanation;

    document.getElementById("nextQuizBtn").disabled = false;
}

// =============================================
// NEXT QUESTION
// =============================================

function nextQuizQuestion() {
    if (!quizAnswered) return;

    if (currentQuizIndex < currentQuizQuestions.length - 1) {
        currentQuizIndex++;
        showQuizQuestion();
    } else {
        showQuizResult();
    }
}

// =============================================
// FINAL PERFORMANCE REPORT
// =============================================

function showQuizResult() {
    stopQuizTimer();

    const total = currentQuizQuestions.length;

    if (!total) return;

    const wrong = total - currentQuizScore;

    const percentage = Math.round(
        (currentQuizScore / total) * 100
    );

    document.getElementById("quizProgress").textContent =
        "QUIZ COMPLETED";

    document.getElementById("quizScore").textContent =
        `SCORE ${currentQuizScore}`;

    document.getElementById("quizTimer").textContent =
        "FINISHED";

    document.getElementById("quizQuestion").textContent =
        "Your Performance Report";

    document.getElementById("quizOptions").innerHTML = "";

    document.getElementById("quizFeedback").textContent = "";

    document.getElementById("nextQuizBtn").style.display = "none";

    document.getElementById("restartQuizBtn").style.display =
        "inline-block";

    const performance = document.getElementById("quizPerformance");

    if (!performance) return;

    performance.style.display = "block";

    performance.innerHTML = `
        <div class="quiz-report">

            <div class="quiz-report-heading">
                YOUR QUIZ PERFORMANCE
            </div>

            <div class="quiz-percentage">
                ${percentage}%
            </div>

            <div class="quiz-report-caption">
                Overall Accuracy
            </div>

            <div class="quiz-stats">

                <div class="quiz-stat">
                
    <div class="quiz-stat">
        <strong>${currentQuizScore}</strong>
        <span>Correct Answers</span>
    </div>

    <div class="quiz-stat">
        <strong>${wrong}</strong>
        <span>Incorrect Answers</span>
    </div>

    <div class="quiz-stat">
        <strong>${total}</strong>
        <span>Total Questions</span>
    </div>

    </div>

    <div class="quiz-message">
        ${
            percentage >= 80
                ? "Excellent work! Keep it up."
                : percentage >= 50
                    ? "Good effort! Keep practising."
                    : "Keep learning. You can improve!"
        }
    </div>

    </div>
    `;

    showQuizReview();
}

// =============================================
// ANSWER REVIEW
// =============================================

function showQuizReview() {
    const review = document.getElementById("quizReview");

    if (!review) return;

    review.style.display = "block";

    let html = `
        <div class="quiz-review-heading">
            ANSWER REVIEW
        </div>
    `;

    currentQuizQuestions.forEach((question, index) => {
        const answer = quizAnswers[index] || {};
        const selected = answer.selectedIndex;
        const correctIndex = question.correctIndex;

        html += `
            <div class="quiz-review-item">
                <div class="review-question">
                    ${index + 1}. ${escapeHTML(question.question)}
                </div>

                <div class="${answer.correct ? "review-correct" : "review-wrong"}">
                    Your answer:
                    ${selected === null || selected === undefined
                        ? "Not answered"
                        : escapeHTML(question.options[selected])}
                </div>

                <div class="review-correct">
                    Correct answer:
                    ${escapeHTML(question.options[correctIndex])}
                </div>

                <div class="review-explanation">
                    ${escapeHTML(question.explanation || "")}
                </div>
            </div>
        `;
    });

    review.innerHTML = html;
}

// =============================================
// GENERATE ANOTHER QUIZ
// =============================================

function restartQuiz() {
    stopQuizTimer();

    const performance = document.getElementById("quizPerformance");
    const review = document.getElementById("quizReview");

    if (performance) performance.style.display = "none";
    if (review) review.style.display = "none";

    generateQuiz();
}



// =============================================
// AI CODING ASSISTANT
// =============================================

async function codingHelp() {
    const language = document.getElementById("language")?.value;
    const topicElement = document.getElementById("codingTopic");

    if (!topicElement || !language) return;

    const topic = topicElement.value.trim();

    if (!topic) {
        await showResult(
            "codingResult",
            "Please enter a programming topic.",
            "CODING ASSISTANT"
        );
        return;
    }

    showLoading("codingResult", "KOHIX AI is preparing coding help...");

    try {
        const answer = await askAI(
            `You are KOHIX AI, an expert programming tutor.

Programming language: ${language}
Topic or question: ${topic}

Write your complete answer in clear English.

STRICT RESPONSE LENGTH:
- Keep answers short or medium-length.
- Simple questions: 3-5 sentences.
- Normal topics: around 100-150 words.
- Complex topics: maximum 200 words.

GUIDELINES:
- Explain concepts in simple beginner-friendly language.
- Use only the most important points.
- Include a short working code example when relevant.
- Explain only the important code lines briefly.
- For direct coding questions, focus on the required solution.
- Avoid unnecessary introductions and repeated explanations.
- Do not add multiple examples unless requested.
- Never exceed 200 words unless the user explicitly asks for more detail.

Make every answer clear, useful and easy to understand.`
        );

        await showResult("codingResult", answer, "AI CODING ASSISTANT");

    } catch (error) {
        await showResult("codingResult", error.message, "CODING ASSISTANT");
    }
}


// =============================================
// KOHIX AI - END
// =============================================

