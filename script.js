let allQuestions = [];
let filteredQuestions = [];
let currentAnswers = {};
let correctAnswers = 0;
let incorrectAnswers = 0;

// Load questions from JSON
async function loadQuestions() {
    try {
        const response = await fetch('questions.json');
        allQuestions = await response.json();
        updateStats();
        displayQuestions();
    } catch (error) {
        console.error('Error loading questions:', error);
        document.getElementById('questions-container').innerHTML = '<div class="empty-state"><h2>⚠️ Error loading questions</h2><p>Please ensure questions.json file exists.</p></div>';
    }
}

// Filter and display questions
function displayQuestions() {
    const examFilter = document.getElementById('exam-select').value;
    const difficultyFilter = document.getElementById('difficulty-select').value;
    const typeFilter = document.getElementById('type-select').value;

    filteredQuestions = allQuestions.filter(q => {
        const examMatch = examFilter === 'all' || q.exam.toLowerCase() === examFilter.toLowerCase();
        const difficultyMatch = difficultyFilter === 'all' || q.difficulty.toLowerCase() === difficultyFilter.toLowerCase();
        const typeMatch = typeFilter === 'all' || q.type.toLowerCase() === typeFilter.toLowerCase();
        return examMatch && difficultyMatch && typeMatch;
    });

    const container = document.getElementById('questions-container');
    container.innerHTML = '';

    if (filteredQuestions.length === 0) {
        container.innerHTML = '<div class="empty-state"><h2>😔 कोई प्रश्न नहीं मिला</h2><p>कृपया फिल्टर बदलकर फिर से कोशिश करें।</p></div>';
        document.getElementById('displayed-questions').textContent = '0';
        return;
    }

    filteredQuestions.forEach((question, index) => {
        const questionCard = createQuestionCard(question, index + 1);
        container.appendChild(questionCard);
    });

    document.getElementById('displayed-questions').textContent = filteredQuestions.length;
}

// Create question card
function createQuestionCard(question, number) {
    const card = document.createElement('div');
    card.className = `question-card ${question.difficulty.toLowerCase()}`;
    card.id = `question-${question.id}`;

    const optionsHtml = question.options.map((option, index) => `
        <div class="option">
            <input type="radio" id="option-${question.id}-${index}" name="question-${question.id}" value="${index}" 
                   onchange="handleAnswer(${question.id}, ${index})">
            <label for="option-${question.id}-${index}">${option}</label>
        </div>
    `).join('');

    card.innerHTML = `
        <div class="question-header">
            <div class="question-number">${number}</div>
            <div class="question-meta">
                <span class="badge badge-exam">${question.exam}</span>
                <span class="badge badge-type">${question.type}</span>
                <span class="badge badge-${question.difficulty.toLowerCase()}">${question.difficulty}</span>
            </div>
        </div>
        <div class="question-text">${question.question}</div>
        <div class="options-group">
            ${optionsHtml}
        </div>
        <div class="solution-section" id="solution-${question.id}">
            <div class="solution-title">✅ समाधान:</div>
            <div class="solution-text">${question.solution}</div>
        </div>
        <div class="button-group">
            <button class="btn btn-submit" onclick="submitAnswer(${question.id})" id="submit-${question.id}">उत्तर जमा करें</button>
            <button class="btn btn-solution" onclick="showSolution(${question.id})">समाधान दिखाएं</button>
            <button class="btn btn-skip" onclick="skipQuestion(${question.id})">छोड़ें</button>
        </div>
    `;

    return card;
}

// Handle answer selection
function handleAnswer(questionId, optionIndex) {
    currentAnswers[questionId] = optionIndex;
}

// Submit answer
function submitAnswer(questionId) {
    const question = allQuestions.find(q => q.id === questionId);
    const selectedOption = document.querySelector(`input[name="question-${questionId}"]:checked`);

    if (!selectedOption) {
        alert('कृपया एक विकल्प चुनें');
        return;
    }

    const selectedIndex = parseInt(selectedOption.value);
    const isCorrect = selectedIndex === question.correctAnswer;

    if (isCorrect) {
        correctAnswers++;
        showCorrectFeedback(questionId);
    } else {
        incorrectAnswers++;
        showIncorrectFeedback(questionId, question.correctAnswer);
    }

    updateStats();
    disableOptions(questionId);
    document.getElementById(`submit-${questionId}`).disabled = true;
}

// Show solution
function showSolution(questionId) {
    const solutionSection = document.getElementById(`solution-${questionId}`);
    solutionSection.classList.toggle('show');
}

// Show correct feedback
function showCorrectFeedback(questionId) {
    const options = document.querySelectorAll(`input[name="question-${questionId}"]`);
    options.forEach(option => {
        const label = option.nextElementSibling;
        if (option.checked) {
            option.parentElement.classList.add('correct');
        }
    });
}

// Show incorrect feedback
function showIncorrectFeedback(questionId, correctIndex) {
    const options = document.querySelectorAll(`input[name="question-${questionId}"]`);
    options.forEach((option, index) => {
        if (option.checked) {
            option.parentElement.classList.add('incorrect');
        }
        if (index === correctIndex) {
            option.parentElement.classList.add('correct');
        }
    });
}

// Disable options
function disableOptions(questionId) {
    const options = document.querySelectorAll(`input[name="question-${questionId}"]`);
    options.forEach(option => option.disabled = true);
}

// Skip question
function skipQuestion(questionId) {
    disableOptions(questionId);
    document.getElementById(`submit-${questionId}`).disabled = true;
    alert('प्रश्न छोड़ दिया गया');
}

// Update statistics
function updateStats() {
    document.getElementById('total-questions').textContent = allQuestions.length;
    document.getElementById('correct-answers').textContent = correctAnswers;
    document.getElementById('incorrect-answers').textContent = incorrectAnswers;
}

// Reset filters
function resetFilters() {
    document.getElementById('exam-select').value = 'all';
    document.getElementById('difficulty-select').value = 'all';
    document.getElementById('type-select').value = 'all';
    correctAnswers = 0;
    incorrectAnswers = 0;
    currentAnswers = {};
    updateStats();
    displayQuestions();
}

// Event listeners
document.getElementById('exam-select').addEventListener('change', displayQuestions);
document.getElementById('difficulty-select').addEventListener('change', displayQuestions);
document.getElementById('type-select').addEventListener('change', displayQuestions);

// Load questions on page load
window.addEventListener('load', loadQuestions);