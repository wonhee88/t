let currentDan = 0;
let currentMulti = 0;
let isRandom = false;
let score = 0;
let correctAnswerIndex = -1;

const screens = {
    menu: document.getElementById('menu-screen'),
    game: document.getElementById('game-screen')
};

const ui = {
    title: document.getElementById('current-dan-title'),
    score: document.getElementById('score'),
    question: document.getElementById('question-text'),
    buttons: [
        document.getElementById('ans-0'),
        document.getElementById('ans-1'),
        document.getElementById('ans-2'),
        document.getElementById('ans-3')
    ],
    feedback: document.getElementById('feedback-msg')
};

// 화면 전환
function showScreen(screenId) {
    // 모든 스크린 숨기기
    Object.values(screens).forEach(s => {
        if(s.classList.contains('active')) {
            s.classList.replace('active', 'hidden');
        } else if(!s.classList.contains('hidden')) {
            s.classList.add('hidden');
        }
    });
    // 특정 스크린 보이기
    document.getElementById(screenId).classList.replace('hidden', 'active');
    
    // 타이틀 애니메이션 트리거
    if(screenId === 'menu-screen') {
        const title = document.querySelector('.bounce-title');
        title.style.animation = 'none';
        void title.offsetWidth;
        title.style.animation = 'jellyBounce 2s infinite ease-in-out';
    }
}

// 게임 시작
function startGame(dan) {
    score = 0;
    ui.score.innerText = score;
    
    if (dan === 'random') {
        isRandom = true;
        ui.title.innerText = "💣 랜덤 믹스 대결!!";
    } else {
        isRandom = false;
        currentDan = parseInt(dan);
        ui.title.innerText = `도전! ${dan}단 😎`;
    }
    
    showScreen('game-screen');
    generateQuestion();
}

// 메인 메뉴로
function showMenu() {
    showScreen('menu-screen');
}

// 유틸리티 함수
function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// 문제 생성
function generateQuestion() {
    // 텍스트 등장 애니메이션 리셋
    ui.question.classList.remove('pop-in');
    void ui.question.offsetWidth; // trigger reflow
    ui.question.classList.add('pop-in');

    if (isRandom) {
        currentDan = getRandomInt(2, 9);
    }
    currentMulti = getRandomInt(1, 9);
    
    const correctAns = currentDan * currentMulti;
    ui.question.innerText = `${currentDan} x ${currentMulti} = ?`;

    // 엉뚱한 오답 생성 로직 (나름 헷갈리는 숫자들)
    const answers = new Set([correctAns]);
    while(answers.size < 4) {
        let wrongBase = isRandom ? getRandomInt(2, 9) : currentDan;
        let wrongMulti = getRandomInt(1, 9);
        let wrongAns = wrongBase * wrongMulti;
        
        // 무작위로 오차를 줘서 생성 (+-1~3)
        if(Math.random() > 0.4) wrongAns += getRandomInt(-3, 3);
        
        if(wrongAns > 0 && wrongAns !== correctAns) {
            answers.add(wrongAns);
        }
    }

    const answerArray = Array.from(answers);
    
    // 배열 랜덤하게 섞기
    for (let i = answerArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [answerArray[i], answerArray[j]] = [answerArray[j], answerArray[i]];
    }

    correctAnswerIndex = answerArray.indexOf(correctAns);

    // 버튼 세팅
    ui.buttons.forEach((btn, index) => {
        btn.innerText = answerArray[index];
        // 랜덤한 파스텔 배경색 부여 (style.css 에 정의된 ans-c1 ~ ans-c4)
        btn.className = `answer-btn ans-c${getRandomInt(1, 4)}`;
        btn.disabled = false;
    });
}

// 정답 확인
function checkAnswer(index) {
    const btn = ui.buttons[index];
    
    if (index === correctAnswerIndex) {
        // ★ 정답 ★
        score += 10;
        ui.score.innerText = score;
        
        // 화면 반짝임 애니메이션 추가
        document.body.classList.add('correct-flash');
        setTimeout(() => document.body.classList.remove('correct-flash'), 600);

        fireConfetti();
        showFeedback("정답!! 천재다!!🎉", "#ffea00", "#ff3d00");
        
        // 중복 클릭 방지
        ui.buttons.forEach(b => b.disabled = true);
        
        // 1.5초 후 새 문제
        setTimeout(() => {
            generateQuestion();
        }, 1500);
        
    } else {
        // ☆ 오답 ☆
        score = Math.max(0, score - 5);
        ui.score.innerText = score;
        
        btn.classList.add('shake'); // 좌우로 흔들리는 애니메이션
        showFeedback("앗! 다시생각해봐😅", "#ff5252", "#b71c1c");
        
        setTimeout(() => {
            btn.classList.remove('shake');
        }, 500);
    }
}

// 화면 한가운데 피드백 문구
function showFeedback(text, color, shadowColor) {
    ui.feedback.innerText = text;
    ui.feedback.style.color = color;
    ui.feedback.style.textShadow = `4px 4px 0 ${shadowColor}, -2px -2px 0 #000`;
    ui.feedback.classList.remove('hidden');
    ui.feedback.classList.add('pop-in');
    
    setTimeout(() => {
         ui.feedback.classList.add('hidden');
         ui.feedback.classList.remove('pop-in');
    }, 1200);
}

// Confetti 효과 (꽃가루 폭죽)
function fireConfetti() {
    var count = 200;
    var defaults = {
        origin: { y: 0.7 } // 화면 아래쪽 70% 지점에서 위로 뿜어짐
    };

    function fire(particleRatio, opts) {
        window.confetti(Object.assign({}, defaults, opts, {
            particleCount: Math.floor(count * particleRatio)
        }));
    }

    fire(0.25, { spread: 26, startVelocity: 55 });
    fire(0.2, { spread: 60 });
    fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8 });
    fire(0.1, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 });
    fire(0.1, { spread: 120, startVelocity: 45 });
}

// 최초에는 메뉴가 보이도록 초기화
showScreen('menu-screen');
