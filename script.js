// 1. نظام الترجمة المزدوج للواجهات والرسائل التنبيهية
const localization = {
    ar: {
        welcome: "مرحباً بك! اختر لغة التطبيق للبدء:",
        choose_target: "ما هي اللغة التي تريد تعلمها؟",
        select_level_title: "اختر مستواك التعليمي",
        lvl_beginner: "مبتدئ",
        lvl_intermediate: "متوسط",
        lvl_advanced: "محترف",
        select_sublevel: "اختر أحد المستويات الـ 15 الفرعية:",
        listen_word: "استمع للكلمة",
        next_btn: "التالي",
        check_btn: "تحقق من الإجابة",
        congrats: "تهانينا! لقد أتممت المستوى 🎉",
        correct_msg: "إجابة رائعة وصحيحة! ⭐",
        wrong_msg: "إجابة خاطئة! الإجابة الصحيحة هي: "
    },
    en: {
        welcome: "Welcome! Choose the app language to start:",
        choose_target: "Which language do you want to learn?",
        select_level_title: "Select your proficiency level",
        lvl_beginner: "Beginner",
        lvl_intermediate: "Intermediate",
        lvl_advanced: "Advanced",
        select_sublevel: "Choose one of the 15 Sub-levels:",
        listen_word: "Listen to the word",
        next_btn: "Next",
        check_btn: "Check Answer",
        congrats: "Congratulations! Level Completed 🎉",
        correct_msg: "Awesome! Correct Answer! ⭐",
        wrong_msg: "Wrong Answer! Correct is: "
    }
};

// 2. قاعدة بيانات الأسئلة - تم عزل كل لغة وكل مستوى عن الآخر تماماً
// يمكنك ملء باقي المستويات من 1 إلى 15 لكل مصفوفة بنفس الهيكل.
const languagesDatabase = {
    en: {
        beginner: {
            1: [
                { type: "choice", word: "Hello", options: ["مرحبا", "شكرا", "ولد", "تفاح"], correct: "مرحبا" },
                { type: "choice", word: "Cat", options: ["كلب", "قطة", "فأر", "أسد"], correct: "قطة" }
            ],
            2: [
                { type: "choice", word: "Water", options: ["ماء", "شاي", "عصير", "حليب"], correct: "ماء" }
            ]
        },
        intermediate: {
            1: [
                { type: "input", word: "Beautiful", correct: "جميل" },
                { type: "input", word: "Welcome", correct: "مرحبا" }
            ]
        },
        advanced: {
            1: [
                { type: "input", word: "Hypothesis", correct: "فرضية" }
            ]
        }
    },
    de: {
        beginner: {
            1: [{ type: "choice", word: "Hallo", options: ["مرحبا", "وداعا", "نعم", "لا"], correct: "مرحبا" }]
        },
        intermediate: { 1: [] },
        advanced: { 1: [] }
    },
    fr: {
        beginner: {
            1: [{ type: "choice", word: "Bonjour", options: ["مرحبا", "شكرا", "كتاب", "ماء"], correct: "مرحبا" }]
        },
        intermediate: { 1: [] },
        advanced: { 1: [] }
    },
    es: {
        beginner: {
            1: [{ type: "choice", word: "Hola", options: ["مرحبا", "مع السلامة", "شكرا", "نعم"], correct: "مرحبا" }]
        },
        intermediate: { 1: [] },
        advanced: { 1: [] }
    }
};

// المتغيرات التشغيلية للتطبيق
let appLanguage = 'ar';
let targetLanguageCode = 'en'; 
let currentMainLevel = 'beginner';
let currentSubLevelId = 1;
let currentQuestionIndex = 0;
let score = 0;
let currentQuestionsList = [];

function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
}

function setAppLanguage(lang) {
    appLanguage = lang;
    document.documentElement.lang = lang;
    document.documentElement.dir = (lang === 'ar') ? 'rtl' : 'ltr';

    document.querySelectorAll('[data-key]').forEach(elem => {
        let key = elem.getAttribute('data-key');
        if (localization[appLanguage][key]) {
            if(elem.tagName === 'INPUT') elem.placeholder = localization[appLanguage][key];
            else elem.innerText = localization[appLanguage][key];
        }
    });
    showScreen('screen-target-lang');
}

function setTargetLanguage(langCode) {
    targetLanguageCode = langCode;
    renderSublevelsGrid();
    showScreen('screen-level-select');
}

function renderSublevelsGrid() {
    const container = document.getElementById('sublevels-container');
    container.innerHTML = '';
    for (let i = 1; i <= 15; i++) {
        const node = document.createElement('div');
        node.className = 'sublevel-node';
        node.innerText = i;
        node.onclick = () => startQuizLevel(i);
        container.appendChild(node);
    }
}

function switchMainLevel(levelName) {
    currentMainLevel = levelName;
    document.querySelectorAll('.btn-tab').forEach(b => b.classList.remove('active'));
    document.getElementById(`tab-${levelName}`).classList.add('active');
    renderSublevelsGrid();
}

function startQuizLevel(subLevelId) {
    currentSubLevelId = subLevelId;
    currentQuestionIndex = 0;
    score = 0;
    
    try {
        currentQuestionsList = languagesDatabase[targetLanguageCode][currentMainLevel][subLevelId];
    } catch(e) {
        currentQuestionsList = [];
    }

    // نظام حماية مرن لتوليد أسئلة افتراضية إذا لم يتم تعبئة المستوى بعد
    if (!currentQuestionsList || currentQuestionsList.length === 0) {
        let isAdvanced = (currentMainLevel !== 'beginner');
        currentQuestionsList = [
            { 
                type: isAdvanced ? "input" : "choice", 
                word: `Word (Lvl ${subLevelId})`, 
                options: ["اختيار 1", "اختيار 2", "اختيار 3", "اختيار 4"], 
                correct: isAdvanced ? "اختبار" : "اختيار 1" 
            }
        ];
    }
    
    showScreen('screen-quiz');
    loadQuestion();
}

function loadQuestion() {
    const feedbackPanel = document.getElementById('feedback-panel');
    feedbackPanel.className = 'feedback-panel';
    feedbackPanel.innerText = '';
    document.getElementById('btn-next').style.display = 'none';
    
    // تصفير حقل النص المكتوب
    document.getElementById('user-translation-input').value = '';
    document.getElementById('user-translation-input').disabled = false;

    let qData = currentQuestionsList[currentQuestionIndex];
    
    document.getElementById('quiz-status').innerText = `${currentQuestionIndex + 1}/${currentQuestionsList.length}`;
    let progressPercent = (currentQuestionIndex / currentQuestionsList.length) * 100;
    document.getElementById('progress-bar').style.width = `${progressPercent}%`;

    document.getElementById('question-text').innerText = qData.word;

    const optionsContainer = document.getElementById('quiz-options');
    const inputContainer = document.getElementById('quiz-input-container');

    // الفصل البرمجي الذكي بين نظام الاختيار ونظام الكتابة
    if (qData.type === "choice") {
        optionsContainer.style.display = 'flex';
        inputContainer.style.display = 'none';
        optionsContainer.innerHTML = '';

        qData.options.forEach(opt => {
            const btn = document.createElement('button');
            btn.className = 'btn btn-outline';
            btn.innerText = opt;
            btn.onclick = () => checkChoiceAnswer(btn, opt, qData.correct);
            optionsContainer.appendChild(btn);
        });
    } else if (qData.type === "input") {
        optionsContainer.style.display = 'none';
        inputContainer.style.display = 'block';
        document.getElementById('btn-check-input').style.display = 'block';
    }

    triggerAudioWord();
}

function triggerAudioWord() {
    let currentWord = currentQuestionsList[currentQuestionIndex].word;
    let cleanWord = currentWord.replace(/\s\(\d+\)/g, ''); 
    let utterance = new SpeechSynthesisUtterance(cleanWord);
    
    if (targetLanguageCode === 'en') utterance.lang = 'en-US';
    else if (targetLanguageCode === 'de') utterance.lang = 'de-DE';
    else if (targetLanguageCode === 'fr') utterance.lang = 'fr-FR';
    else if (targetLanguageCode === 'es') utterance.lang = 'es-ES';

    window.speechSynthesis.cancel(); 
    window.speechSynthesis.speak(utterance);
}

// معالجة إجابة الاختيار من متعدد
function checkChoiceAnswer(selectedButton, chosenOption, correctOption) {
    document.querySelectorAll('#quiz-options .btn').forEach(b => b.disabled = true);
    handleAnswerResult(chosenOption === correctOption, selectedButton, correctOption);
}

// معالجة إجابة الكتابة النصية
function checkWrittenAnswer() {
    const inputField = document.getElementById('user-translation-input');
    const userAnswer = inputField.value.trim();
    const correctOption = currentQuestionsList[currentQuestionIndex].correct;
    
    inputField.disabled = true;
    document.getElementById('btn-check-input').style.display = 'none';

    handleAnswerResult(userAnswer.toLowerCase() === correctOption.toLowerCase(), null, correctOption);
}

// توحيد معالجة النتائج وإطلاق التأثيرات الحركية
function handleAnswerResult(isCorrect, elementToColor, correctOption) {
    const feedbackPanel = document.getElementById('feedback-panel');
    const container = document.querySelector('.app-container');

    if (isCorrect) {
        score++;
        if(elementToColor) {
            elementToColor.style.backgroundColor = '#58cc02';
            elementToColor.style.color = 'white';
        }
        feedbackPanel.classList.add('correct');
        feedbackPanel.innerText = localization[appLanguage].correct_msg;

        container.classList.add('effect-bounce');
        setTimeout(() => container.classList.remove('effect-bounce'), 500);
    } else {
        if(elementToColor) {
            elementToColor.style.backgroundColor = '#ea2b2b';
            elementToColor.style.color = 'white';
        }
        feedbackPanel.classList.add('wrong');
        feedbackPanel.innerText = localization[appLanguage].wrong_msg + ` "${correctOption}"`;

        container.classList.add('effect-shake');
        setTimeout(() => container.classList.remove('effect-shake'), 400);
    }

    document.getElementById('btn-next').style.display = 'block';
    feedbackPanel.appendChild(document.getElementById('btn-next'));
}

function nextQuestion() {
    currentQuestionIndex++;
    if (currentQuestionIndex < currentQuestionsList.length) {
        loadQuestion();
    } else {
        finishQuizLevel();
    }
}

function finishQuizLevel() {
    document.getElementById('progress-bar').style.width = `100%`;
    let resultMsgAr = `لقد أجبت بشكل صحيح على ${score} من أصل ${currentQuestionsList.length} سؤال.`;
    let resultMsgEn = `You answered ${score} out of ${currentQuestionsList.length} questions correctly.`;
    
    document.getElementById('result-score').innerText = (appLanguage === 'ar') ? resultMsgAr : resultMsgEn;
    showScreen('screen-result');
}

function exitToLevels() {
    showScreen('screen-level-select');
}