
// KOHIX AI - Main JavaScript

// IMPORTANT:
// Backend deploy hone ke baad yahan Render URL daalenge.
const API_BASE_URL = "BACKEND_URL_YAHAN_AAYEGA";

async function askAI(question) {
    if (!question || !question.trim()) {
        throw new Error("Pehle apna question likho.");
    }

    if (API_BASE_URL === "BACKEND_URL_YAHAN_AAYEGA") {
        throw new Error("AI backend abhi connect nahi hua hai. Deployment ke baad AI chalega.");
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
        throw new Error(data.error || "Kuch problem aa gayi. Dobara try karo.");
    }

    return data.answer;
}

function showResult(id, message) {
    const element = document.getElementById(id);
    if (element) {
        element.textContent = message;
    }
}

async function askTutor() {
    const question = document.getElementById("question").value;
    showResult("tutorResult", "KOHIX AI soch raha hai...");

    try {
        const answer = await askAI(question);
        showResult("tutorResult", answer);
    } catch (error) {
        showResult("tutorResult", error.message);
    }
}

async function makeNotes() {
    const topic = document.getElementById("notesTopic").value;

    if (!topic.trim()) {
        showResult("notesResult", "Pehle topic likho.");
        return;
    }

    showResult("notesResult", "Notes ban rahe hain...");

    try {
        const answer = await askAI(
            `Create clear and well-organized study notes on: ${topic}. Include headings, important points and examples.`
        );
        showResult("notesResult", answer);
    } catch (error) {
        showResult("notesResult", error.message);
    }
}

function checkMCQ() {
    const answer = document.getElementById("mcqAnswer").value.trim().toLowerCase();

    if (!answer) {
        showResult("mcqResult", "Pehle apna answer select ya enter karo.");
        return;
    }

    if (answer === "b") {
        showResult("mcqResult", "Correct! Bahut badhiya!");
    } else {
        showResult("mcqResult", "Incorrect. Sahi answer Option B hai. Dobara try karo!");
    }
}

async function codingHelp() {
    const language = document.getElementById("language").value;
    const topic = document.getElementById("codingTopic").value;

    if (!topic.trim()) {
        showResult("codingResult", "Pehle coding topic likho.");
        return;
    }

    showResult("codingResult", "Coding help taiyar ho rahi hai...");

    try {
        const answer = await askAI(
            `Teach me ${topic} in ${language}. Explain simply and give a working code example.`
        );
        showResult("codingResult", answer);
    } catch (error) {
        showResult("codingResult", error.message);
    }
}
