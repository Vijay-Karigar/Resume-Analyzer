// ===============================
// Elements
// ===============================

const btn = document.getElementById("generateBtn");
const role = document.getElementById("role");
const questionBox = document.getElementById("questionBox");

const themeBtn = document.getElementById("themeBtn");

const topicCount = document.getElementById("topicCount");
const questionCount = document.getElementById("questionCount");
const noteCount = document.getElementById("noteCount");

const noteInput = document.getElementById("noteInput");
const saveNoteBtn = document.getElementById("saveNoteBtn");
const notesContainer = document.getElementById("notesContainer");

const progressBar = document.getElementById("progressBar");
const progressText = document.getElementById("progressText");

// ===============================
// Questions Solved Counter
// ===============================

let solvedCount =
parseInt(localStorage.getItem("questionCount")) || 0;

questionCount.textContent = solvedCount;

// ===============================
// Question Generator
// ===============================

btn.addEventListener("click", () => {

    const selectedRole = role.value;

    const data = questions[selectedRole];

    questionBox.innerHTML = "";

    data.forEach(question => {

        const p = document.createElement("p");

        p.textContent = question;

        questionBox.appendChild(p);

    });

    solvedCount++;

    questionCount.textContent = solvedCount;

    localStorage.setItem(
        "questionCount",
        solvedCount
    );

});

// ===============================
// Dark Mode
// ===============================

themeBtn.addEventListener("click", () => {

    document.body.classList.toggle("dark");

});

// ===============================
// Progress Tracker
// ===============================

const topics = document.querySelectorAll(".topic");

function updateTopicCount() {

    let count = 0;

    topics.forEach(topic => {

        if(topic.checked){
            count++;
        }

    });

    topicCount.textContent = count;

    const percentage = (count / topics.length) * 100;

    progressBar.style.width = percentage + "%";

    progressText.textContent =
        count + "/" + topics.length + " Completed (" +
        percentage + "%)";
}

const savedTopics =
JSON.parse(localStorage.getItem("completedTopics")) || [];

topics.forEach(topic => {

    if (savedTopics.includes(topic.value)) {

        topic.checked = true;

    }

});

updateTopicCount();

topics.forEach(topic => {

    topic.addEventListener("change", () => {

        const completedTopics = [];

        topics.forEach(item => {

            if (item.checked) {

                completedTopics.push(item.value);

            }

        });

        localStorage.setItem(
            "completedTopics",
            JSON.stringify(completedTopics)
        );

        updateTopicCount();

    });

});

// ===============================
// Notes Section
// ===============================

function displayNotes() {

    const notes =
    JSON.parse(localStorage.getItem("notes")) || [];

    notesContainer.innerHTML = "";

    noteCount.textContent = notes.length;

    notes.forEach((note, index) => {

        const div = document.createElement("div");

        div.classList.add("note");

        div.innerHTML = `
            <p>${note}</p>
            <button class="delete-btn" onclick="deleteNote(${index})">
                Delete
            </button>
        `;

        notesContainer.appendChild(div);

    });

}

function deleteNote(index){

    const notes =
    JSON.parse(localStorage.getItem("notes")) || [];

    notes.splice(index, 1);

    localStorage.setItem(
        "notes",
        JSON.stringify(notes)
    );

    displayNotes();
}

saveNoteBtn.addEventListener("click", () => {

    const noteText = noteInput.value.trim();

    if (noteText === "") return;

    const notes =
    JSON.parse(localStorage.getItem("notes")) || [];

    notes.push(noteText);

    localStorage.setItem(
        "notes",
        JSON.stringify(notes)
    );

    noteInput.value = "";

    displayNotes();

});

displayNotes();

const ctx = document.getElementById("analyticsChart");

function loadChart() {

    new Chart(ctx, {
        type: "bar",
        data: {
            labels: ["Questions", "Topics", "Notes"],
            datasets: [{
                label: "Dashboard Stats",
                data: [
                    Number(questionCount.textContent),
                    Number(topicCount.textContent),
                    Number(noteCount.textContent)
                ],
                backgroundColor: [
                    "#2563eb",
                    "#10b981",
                    "#f59e0b"
                ]
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });

}

loadChart();

// ===============================
// Resume Analyzer
// ===============================

const resumeFile = document.getElementById("resumeFile");
const analyzeBtn = document.getElementById("analyzeBtn");

const score = document.getElementById("score");
const skillsFound = document.getElementById("skillsFound");
const missingSkills = document.getElementById("missingSkills");
const suggestions = document.getElementById("suggestions");

const resumeProgressBar =
document.getElementById("resumeProgressBar");

analyzeBtn.addEventListener("click", () => {

    const file = resumeFile.files[0];

    if (!file) {
        alert("Please upload a resume file.");
        return;
    }

    const reader = new FileReader();

    reader.onload = function(event) {

        const text = event.target.result.toLowerCase();

        const foundSkills = [];

        skillsDatabase.forEach(skill => {

            if (text.includes(skill)) {
                foundSkills.push(skill);
            }

        });

        const missing = skillsDatabase.filter(
            skill => !foundSkills.includes(skill)
        );

        const resumeScore =
            Math.round(
                (foundSkills.length / skillsDatabase.length) * 100
            );

        score.textContent = resumeScore;

        // Progress Bar
        resumeProgressBar.style.width =
            resumeScore + "%";

        // Score Colors
        if (resumeScore >= 80) {

            score.style.color = "green";

        } else if (resumeScore >= 50) {

            score.style.color = "orange";

        } else {

            score.style.color = "red";

        }

        skillsFound.textContent =
            foundSkills.length > 0
            ? foundSkills.join(", ")
            : "No skills found";

        missingSkills.textContent =
            missing.join(", ");

        if (resumeScore >= 80) {

            suggestions.textContent =
                "Excellent resume. Ready for applications.";

        } else if (resumeScore >= 50) {

            suggestions.textContent =
                "Good resume. Add more relevant skills.";

        } else {

            suggestions.textContent =
                "Resume needs improvement. Add more technical skills.";

        }

    };

    reader.readAsText(file);

});

// ===============================
// AI Resume Review (Gemini)
// ===============================

const aiResumeReview =
document.getElementById("aiResumeReview");

const aiResumeResult =
document.getElementById("aiResumeResult");

const targetRole =
document.getElementById("targetRole");

aiResumeReview.addEventListener("click", async () => {

    const file = resumeFile.files[0];

    if (!file) {
        alert("Upload Resume First");
        return;
    }

    const reader = new FileReader();

    reader.onload = async function(event) {

        const resumeText = event.target.result;

        const selectedRole = targetRole.value;

        aiResumeResult.innerHTML =
        "Analyzing Resume... Please wait.";

        const prompt = `

You are a professional ATS Resume Reviewer.

Analyze this resume for a ${selectedRole} role.

Provide:

1. ATS Score out of 100
2. Skills Found
3. Missing Skills
4. Strengths
5. Weaknesses
6. Recommended Projects
7. Interview Questions

Resume:

${resumeText}

`;

        try {

            const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer gsk_Your_API_Key",
    },
    body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
            {
                role: "user",
                content: prompt
            }
        ],
        temperature: 0.3
    })
});

const data = await response.json();

console.log(data);

if (!response.ok) {
    aiResumeResult.innerHTML =
        `API Error: ${data.error?.message || "Unknown Error"}`;
    return;
}

aiResumeResult.innerHTML =
    data.choices[0].message.content;
        }
        catch (error) {

            console.error(error);

            aiResumeResult.innerHTML =
            "Error Connecting To Gemini";

        }

    };

    reader.readAsText(file);

});