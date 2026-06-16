/* ==============================================
   ONLINE QUIZ SYSTEM - JAVASCRIPT
   ============================================== 
   This file contains all the logic for the quiz:
   - Store questions as objects
   - Display one question at a time
   - Track user answers
   - Calculate scores
   - Show results
   - Allow review and restart
   ============================================== */

/**
 * QUIZ QUESTIONS DATABASE
 * Array of question objects
 * Each question has: question text, options, and correct answer
 */
const quizQuestions = [
    {
        id: 1,
        question: "What does HTML stand for?",
        options: [
            "Hyper Text Markup Language",
            "Home Tool Markup Language",
            "Hyper Transfer Machine Language",
            "High Text Machine Language"
        ],
        answer: "Hyper Text Markup Language"
    },
    {
        id: 2,
        question: "Which CSS property is used to change the text color?",
        options: [
            "font-color",
            "text-color",
            "color",
            "font-style"
        ],
        answer: "color"
    },
    {
        id: 3,
        question: "What does the var keyword do in JavaScript?",
        options: [
            "Declares a variable",
            "Creates a loop",
            "Defines a function",
            "Creates a comment"
        ],
        answer: "Declares a variable"
    },
    {
        id: 4,
        question: "Which HTML tag is used for the largest heading?",
        options: [
            "<heading>",
            "<head>",
            "<h1>",
            "<header>"
        ],
        answer: "<h1>"
    },
    {
        id: 5,
        question: "What is the correct syntax for a JavaScript function?",
        options: [
            "function myFunction {}",
            "function myFunction() {}",
            "def myFunction() {}",
            "func myFunction {}"
        ],
        answer: "function myFunction() {}"
    },
    {
        id: 6,
        question: "How do you select an element with id 'demo' in CSS?",
        options: [
            ".demo",
            "#demo",
            "*demo",
            "@demo"
        ],
        answer: "#demo"
    },
    {
        id: 7,
        question: "Which JavaScript method returns the length of a string?",
        options: [
            "len()",
            "length",
            "size()",
            "count()"
        ],
        answer: "length"
    },
    {
        id: 8,
        question: "What is the correct way to link a CSS file to HTML?",
        options: [
            "<link rel='stylesheet' href='style.css'>",
            "<css src='style.css'>",
            "<link href='style.css'>",
            "<style src='style.css'>"
        ],
        answer: "<link rel='stylesheet' href='style.css'>"
    },
    {
        id: 9,
        question: "How do you check if a value is NOT equal in JavaScript?",
        options: [
            "!=",
            "<>",
            "!==",
            "Both != and !=="
        ],
        answer: "Both != and !=="
    },
    {
        id: 10,
        question: "Which of these is NOT a JavaScript data type?",
        options: [
            "String",
            "Number",
            "Boolean",
            "Character"
        ],
        answer: "Character"
    }
];

/**
 * QUIZ STATE MANAGEMENT
 * Variables to track quiz progress and user answers
 */
let currentQuestionIndex = 0;        // Index of current question being displayed
let userAnswers = [];                // Array storing user's answers
let score = 0;                       // Current score
let quizStarted = false;             // Whether quiz has started
let pointsPerQuestion = 10;          // Points awarded for correct answer

// ==============================================
// DOM ELEMENTS CACHE
// ==============================================
// Cache frequently accessed DOM elements for performance

const elements = {
    // Screens
    welcomeScreen: document.getElementById('welcomeScreen'),
    quizScreen: document.getElementById('quizScreen'),
    resultsScreen: document.getElementById('resultsScreen'),
    reviewScreen: document.getElementById('reviewScreen'),
    
    // Welcome screen
    startBtn: document.getElementById('startBtn'),
    totalQuestionsInfo: document.getElementById('totalQuestionsInfo'),
    maxScoreInfo: document.getElementById('maxScoreInfo'),
    
    // Quiz screen
    questionText: document.getElementById('questionText'),
    optionsContainer: document.getElementById('optionsContainer'),
    currentQuestion: document.getElementById('currentQuestion'),
    totalQuestions: document.getElementById('totalQuestions'),
    currentScore: document.getElementById('currentScore'),
    maxScore: document.getElementById('maxScore'),
    progressFill: document.getElementById('progressFill'),
    prevBtn: document.getElementById('prevBtn'),
    nextBtn: document.getElementById('nextBtn'),
    
    // Results screen
    finalScore: document.getElementById('finalScore'),
    finalMaxScore: document.getElementById('finalMaxScore'),
    percentageScore: document.getElementById('percentageScore'),
    performanceMessage: document.getElementById('performanceMessage'),
    correctCount: document.getElementById('correctCount'),
    incorrectCount: document.getElementById('incorrectCount'),
    accuracyRate: document.getElementById('accuracyRate'),
    restartBtn: document.getElementById('restartBtn'),
    reviewBtn: document.getElementById('reviewBtn'),
    
    // Review screen
    reviewContent: document.getElementById('reviewContent'),
    backToResultsBtn: document.getElementById('backToResultsBtn'),
    retakeBtn: document.getElementById('retakeBtn')
};

// ==============================================
// EVENT LISTENERS
// ==============================================

/**
 * START QUIZ BUTTON
 * Initializes quiz and shows first question
 */
elements.startBtn.addEventListener('click', startQuiz);

/**
 * PREVIOUS BUTTON
 * Goes to previous question
 */
elements.prevBtn.addEventListener('click', () => {
    if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        displayQuestion();
        updateNavigationButtons();
    }
});

/**
 * NEXT BUTTON
 * Goes to next question or completes quiz
 */
elements.nextBtn.addEventListener('click', () => {
    if (currentQuestionIndex < quizQuestions.length - 1) {
        currentQuestionIndex++;
        displayQuestion();
        updateNavigationButtons();
    } else {
        completeQuiz();
    }
});

/**
 * RESTART BUTTON
 * Resets quiz and goes back to welcome screen
 */
elements.restartBtn.addEventListener('click', restartQuiz);

/**
 * REVIEW BUTTON
 * Shows review of all answers
 */
elements.reviewBtn.addEventListener('click', showReview);

/**
 * BACK TO RESULTS BUTTON
 * Returns from review to results
 */
elements.backToResultsBtn.addEventListener('click', () => {
    switchScreen('resultsScreen');
});

/**
 * RETAKE QUIZ BUTTON
 * Restarts quiz from review screen
 */
elements.retakeBtn.addEventListener('click', restartQuiz);

// ==============================================
// CORE FUNCTIONS
// ==============================================

/**
 * START QUIZ FUNCTION
 * Initializes quiz variables and displays first question
 */
function startQuiz() {
    // Reset quiz state
    currentQuestionIndex = 0;
    userAnswers = new Array(quizQuestions.length).fill(null);
    score = 0;
    quizStarted = true;
    
    // Switch to quiz screen
    switchScreen('quizScreen');
    
    // Display first question
    displayQuestion();
    updateNavigationButtons();
    
    console.log('✅ Quiz started!');
}

/**
 * DISPLAY QUESTION FUNCTION
 * Shows current question and its options
 */
function displayQuestion() {
    // Get current question object
    const question = quizQuestions[currentQuestionIndex];
    
    // Update question text
    elements.questionText.textContent = question.question;
    
    // Update progress indicators
    elements.currentQuestion.textContent = currentQuestionIndex + 1;
    elements.totalQuestions.textContent = quizQuestions.length;
    
    // Update progress bar width
    const progress = ((currentQuestionIndex + 1) / quizQuestions.length) * 100;
    elements.progressFill.style.width = progress + '%';
    
    // Update score display
    elements.currentScore.textContent = score;
    elements.maxScore.textContent = quizQuestions.length * pointsPerQuestion;
    
    // Clear previous options
    elements.optionsContainer.innerHTML = '';
    
    /**
     * CREATE OPTION BUTTONS
     * For each option, create a button
     */
    question.options.forEach((option, index) => {
        // Create button element
        const button = document.createElement('button');
        button.className = 'option-btn';
        button.textContent = option;
        
        // Add click event listener to button
        button.addEventListener('click', () => {
            selectAnswer(option, button);
        });
        
        // If this answer was previously selected, mark it as selected
        if (userAnswers[currentQuestionIndex] === option) {
            button.classList.add('selected');
        }
        
        // Add button to container
        elements.optionsContainer.appendChild(button);
    });
}

/**
 * SELECT ANSWER FUNCTION
 * Records user's answer when they click an option
 * @param {string} answer - The selected answer
 * @param {HTMLElement} button - The clicked button element
 */
function selectAnswer(answer, button) {
    // Remove 'selected' class from all options
    const allButtons = document.querySelectorAll('.option-btn');
    allButtons.forEach(btn => btn.classList.remove('selected'));
    
    // Add 'selected' class to clicked button
    button.classList.add('selected');
    
    // Store user's answer
    userAnswers[currentQuestionIndex] = answer;
    
    // Check if answer is correct
    const question = quizQuestions[currentQuestionIndex];
    if (answer === question.answer) {
        // Award points if correct
        if (userAnswers[currentQuestionIndex] === null) {
            score += pointsPerQuestion;
        }
    }
    
    // Update score display
    elements.currentScore.textContent = score;
}

/**
 * COMPLETE QUIZ FUNCTION
 * Calculates final results and displays results screen
 */
function completeQuiz() {
    console.log('✅ Quiz completed!');
    console.log('Final Score:', score);
    
    // Calculate statistics
    calculateResults();
    
    // Switch to results screen
    switchScreen('resultsScreen');
   }

/**
 * CALCULATE RESULTS FUNCTION
 * Computes score, percentage, and other statistics
 */
  function calculateResults() {
    // Count correct and incorrect answers

     let correctCount = 0;
     let incorrectCount = 0;
    
    // Compare each user answer with correct answer

    userAnswers.forEach((answer, index) => {
        if (answer === quizQuestions[index].answer) {
            correctCount++;
        } else if (answer !== null) {
            incorrectCount++;
        }
      });
    
    // Calculate percentage

       const maxPossibleScore = quizQuestions.length * pointsPerQuestion;
       const percentage = Math.round((score / maxPossibleScore) * 100);
    
    // Update results display

       elements.finalScore.textContent = score;
       elements.finalMaxScore.textContent = maxPossibleScore;
       elements.percentageScore.textContent = percentage;
       elements.correctCount.textContent = correctCount;
       elements.incorrectCount.textContent = incorrectCount;
       elements.accuracyRate.textContent = percentage + '%';
    
    // Generate performance message based on score
    let message = '';
    if (percentage >= 90) {
        message = '🌟 Excellent! You are a web development expert!';
    } else if (percentage >= 80) {
        message = '😊 Great job! You know your fundamentals well!';
    } else if (percentage >= 70) {
        message = '👍 Good effort! Keep learning and practicing!';
    } else if (percentage >= 60) {
        message = '📚 You can do better! Review the concepts!';
    } else {
        message = '💪 Don\'t give up! Practice makes perfect!';
    }
    
    elements.performanceMessage.textContent = message;
   }

/**
 * SHOW REVIEW FUNCTION
 * Displays detailed review of all answers
 */
function showReview() {
    // Clear previous review content
    elements.reviewContent.innerHTML = '';
    
    /**
     * CREATE REVIEW ITEMS
     * For each question, show user answer and correct answer
     */
    quizQuestions.forEach((question, index) => {
        // Determine if user got it right
        const isCorrect = userAnswers[index] === question.answer;
        const userAnswered = userAnswers[index] !== null;
        
        // Create review item container
        const reviewItem = document.createElement('div');
        reviewItem.className = `review-item ${isCorrect ? 'correct' : 'incorrect'}`;
        
        // Build HTML for review item
        reviewItem.innerHTML = `
            <!-- Question number and text -->
            <div class="review-question">
                Question ${index + 1}: ${question.question}
            </div>
            
            <!-- User's answer -->
            <div class="review-options">
                ${userAnswered ? 
                    `<div class="review-option user-answer">
                        Your Answer: ${userAnswers[index]}
                    </div>` 
                    : 
                    `<div class="review-option">
                        You did not answer this question
                    </div>`
                }
                
                <!-- Correct answer (if wrong) -->
                ${!isCorrect ? 
                    `<div class="review-option correct-answer">
                        Correct Answer: ${question.answer}
                    </div>` 
                    : 
                    ''
                }
            </div>
            
            <!-- Result status -->
            <div class="review-result ${isCorrect ? 'correct' : 'incorrect'}">
                ${isCorrect ? '✅ Correct' : '❌ Incorrect'}
            </div>
        `;
        
        // Add review item to container
        elements.reviewContent.appendChild(reviewItem);
    });
    
    // Switch to review screen
    switchScreen('reviewScreen');
}

/**
 * RESTART QUIZ FUNCTION
 * Resets all quiz data and goes back to welcome screen
 */

  function restartQuiz() {
   
    currentQuestionIndex = 0;         // Reset quiz state
    userAnswers = [];
    score = 0;
    quizStarted = false;
    
    elements.optionsContainer.innerHTML = '';      // Clear input fields
    
    switchScreen('welcomeScreen');                // Switch back to welcome screen
    
    console.log('🔄 Quiz restarted!');
 }

      /**
         * UPDATE NAVIGATION BUTTONS FUNCTION
         * Enables/disables prev and next buttons based on current position
       */
    function updateNavigationButtons() {
    
      elements.prevBtn.disabled = currentQuestionIndex === 0;    // Disable previous button on first question
    

    // Change next button text on last question
    if (currentQuestionIndex === quizQuestions.length - 1) {
        elements.nextBtn.textContent = 'Complete Quiz ✓';
    } else {
        elements.nextBtn.textContent = 'Next →';
    }
  }

   /**
    * SWITCH SCREEN FUNCTION
     * Hides all screens and shows specified screen
    * @param {string} screenId - ID of screen to show
     */
       function switchScreen(screenId) {
       // Hide all screens
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
    

    // Show specified screen

    const screen = document.getElementById(screenId);
    if (screen) {
        screen.classList.add('active');
    }
  }

// ==============================================
// INITIALIZATION
// ==============================================

 /**
  * Initialize quiz on page load
  * Set up welcome screen with quiz information
  */
   function initializeQuiz() {
    // Display total number of questions
    elements.totalQuestionsInfo.textContent = quizQuestions.length;
    
    // Calculate and display max possible score
    const maxScore = quizQuestions.length * pointsPerQuestion;
    elements.maxScoreInfo.textContent = maxScore + ' pts';
    
    // Show welcome screen initially
    switchScreen('welcomeScreen');
    
    console.log('✅ Quiz System initialized!');
    console.log(`Total Questions: ${quizQuestions.length}`);
    console.log(`Max Score: ${maxScore}`);
  }

  // Initialize quiz when page loads
    initializeQuiz();
