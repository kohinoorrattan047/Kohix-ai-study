
// =====================================
// KOHIX AI - Main JavaScript
// =====================================

// Add your Render backend URL after deployment.
const API_BASE_URL = "https://kohix-ai-study.onrender.com";


// =====================================
// COMMON AI FUNCTION
// =====================================

async function askAI(question) {
    if (!question || !question.trim()) {
        throw new Error("Please enter your question.");
    }

    if (API_BASE_URL === "BACKEND_URL_YAHAN_AAYEGA") {
        throw new Error(
            "AI is not connected yet. Please try again after backend deployment."
        );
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

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.error || "Something went wrong. Please try again."
        );
    }

    return data.answer;
}


// =====================================
// DISPLAY RESULT
// =====================================

function showResult(id, message) {
    const element = document.getElementById(id);

    if (element) {
        element.textContent = message;
    }
}


// =====================================
// AI TUTOR
// =====================================

async function askTutor() {
    const question = document.getElementById("question").value;

    showResult("tutorResult", "KOHIX AI is thinking...");

    try {
        const answer = await askAI(question);
        showResult("tutorResult", answer);
    } catch (error) {
        showResult("tutorResult", error.message);
    }
}


// =====================================
// STUDY NOTES GENERATOR
// =====================================

async function makeNotes() {
    const topic = document.getElementById("notesTopic").value;

    if (!topic.trim()) {
        showResult("notesResult", "Please enter a topic.");
        return;
    }

    showResult("notesResult", "Generating your notes...");

    try {
        const answer = await askAI(
            `Create clear and well-organized study notes on: ${topic}. Include headings, important points and examples. Write the entire response in English.`
        );

        showResult("notesResult", answer);
    } catch (error) {
        showResult("notesResult", error.message);
    }
}


// =====================================
// MCQ QUIZ
// =====================================

function checkMCQ() {
    const answer = document
        .getElementById("mcqAnswer")
        .value
        .trim()
        .toLowerCase();

    if (!answer) {
        showResult(
            "mcqResult",
            "Please select or enter your answer."
        );
        return;
    }

    if (answer === "b") {
        showResult("mcqResult", "Correct! Excellent work!");
    } else {
        showResult(
            "mcqResult",
            "Incorrect. The correct answer is Option B. Please try again!"
        );
    }
}


// =====================================
// CODING ASSISTANT
// =====================================

async function codingHelp() {
    const language = document.getElementById("language").value;
    const topic = document.getElementById("codingTopic").value;

    if (!topic.trim()) {
        showResult("codingResult", "Please enter a coding topic.");
        return;
    }

    showResult(
        "codingResult",
        "Preparing coding assistance..."
    );

    try {
        const answer = await askAI(
            `Teach me ${topic} in ${language}. Explain simply and give a working code example. Write the entire response in English.`
        );

        showResult("codingResult", answer);
    } catch (error) {
        showResult("codingResult", error.message);
    }
}
