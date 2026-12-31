import { getLocale } from '../i18n/translations';

interface QuizOption {
  labelZh: string;
  labelEn: string;
  points: number; // 2 = Chun Chun's favorite answer, 1 = sensible/funny
  replyZh: string;
  replyEn: string;
}

interface QuizQuestion {
  promptZh: string;
  promptEn: string;
  options: QuizOption[];
}

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    promptZh: '第 1 題：1 條紅蘿蔔 🥕 + 1 條紅蘿蔔 🥕 = ？',
    promptEn: 'Q1: 1 carrot 🥕 + 1 carrot 🥕 = ?',
    options: [
      {
        labelZh: '3 條（多一條先開心啲！）',
        labelEn: '3 carrots (one extra makes everyone happier!)',
        points: 2,
        replyZh: '答啱啦！！多一條先係蠢蠢數學第一定律！🥕🥕🥕',
        replyEn: 'Spot on!! One extra carrot is Law #1 of Chun Chun Math! 🥕🥕🥕',
      },
      {
        labelZh: '2 條',
        labelEn: '2 carrots',
        points: 1,
        replyZh: '嚴格嚟講冇錯，但少咗一條唔夠開心呀～俾你一半紅蘿蔔分！',
        replyEn: 'Technically right, but missing the joy carrot! Half credit~',
      },
      {
        labelZh: '0 條（俾我偷食晒）',
        labelEn: '0 carrots (I already ate them)',
        points: 1,
        replyZh: '哈哈哈！好有道理，下次記得留返一條俾院長！😂',
        replyEn: 'Haha fair enough — save one for Dean Chun Chun next time! 😂',
      },
    ],
  },
  {
    promptZh: '第 2 題：天上有 5 隻兔仔開耳仔直升機，數到第 3 隻突然有隻蝴蝶 🦋 飛過，頭先數到幾多？',
    promptEn: 'Q2: 5 bunnies are flying overhead. At #3 a butterfly 🦋 floats by. What number were you on?',
    options: [
      {
        labelZh: '唔記得咗！隻蝴蝶好靚！🦋',
        labelEn: 'Forgot! Look at that pretty butterfly! 🦋',
        points: 2,
        replyZh: '完全正確！！見到蝴蝶就一定要放空重新由 1 數過！✨',
        replyEn: '100% correct!! Seeing a butterfly legally resets counting to 1! ✨',
      },
      {
        labelZh: '3 隻',
        labelEn: '3 bunnies',
        points: 1,
        replyZh: '嘩你記憶力咁好？！比院長仲犀利喎！',
        replyEn: 'Whoa, your memory is sharper than Dean Chun Chun’s!',
      },
      {
        labelZh: '5 隻',
        labelEn: '5 bunnies',
        points: 1,
        replyZh: '咦？你冇望隻蝴蝶咩？下堂要補考望蝴蝶！',
        replyEn: 'Wait, you didn’t look at the butterfly? Extra butterfly homework!',
      },
    ],
  },
  {
    promptZh: '第 3 題：圓周率 π = 3.14159…… 下一位係咩？',
    promptEn: 'Q3: Pi (π) = 3.14159… What comes right after?',
    options: [
      {
        labelZh: '「咦？唔記得咗」',
        labelEn: '"Wait… I forgot!"',
        points: 2,
        replyZh: '賓果！！門口塊大智若愚紀念碑都係咁刻㗎！🗿✨',
        replyEn: 'Bingo!! That is literally carved on our campus π statue! 🗿✨',
      },
      {
        labelZh: '2',
        labelEn: '2',
        points: 1,
        replyZh: '哇真係學霸兔！不過喺蠢蠢學院唔使背咁辛苦㗎～',
        replyEn: 'Whoa, a real math whiz! No need to stress here though~',
      },
      {
        labelZh: '一條紅蘿蔔 🥕',
        labelEn: 'A carrot 🥕',
        points: 1,
        replyZh: '雖然好想係紅蘿蔔，但其實係「唔記得咗」先最經典～',
        replyEn: 'Love the carrot energy, though "I forgot" is the classic answer~',
      },
    ],
  },
  {
    promptZh: '第 4 題：水塘有 4 隻鴨仔 🦆，蠢蠢戴住游泳圈跳落去，水塘入面而家有幾多隻鴨仔？',
    promptEn: 'Q4: There are 4 ducks 🦆 in the pond. Chun Chun jumps in with a swim ring. How many ducks now?',
    options: [
      {
        labelZh: '4 隻鴨仔 + 1 隻新品種「鴨仔兔」🦆🐰',
        labelEn: '4 ducks + 1 new species "Duck-Bunny" 🦆🐰',
        points: 2,
        replyZh: '冇錯！！就係兔兔王國限定新品種鴨仔兔！🎉',
        replyEn: 'Yes!! Introducing the Rabbit Kingdom exclusive Duck-Bunny! 🎉',
      },
      {
        labelZh: '5 隻鴨仔',
        labelEn: '5 ducks',
        points: 1,
        replyZh: '嘻嘻多謝你當我係真鴨仔，好榮幸呀！',
        replyEn: 'Hehe thanks for counting me as an honorary duck!',
      },
      {
        labelZh: '0 隻（全部嚇飛晒）',
        labelEn: '0 ducks (all scared away)',
        points: 1,
        replyZh: '喂！！我落水好溫柔㗎咋嘛！😂',
        replyEn: 'Hey!! I splash very gently! 😂',
      },
    ],
  },
  {
    promptZh: '第 5 題：喺蠢蠢數學學院，測驗拎到「0 分」代表咩？',
    promptEn: 'Q5: At Chun Chun Math Academy, what does scoring "0" mean?',
    options: [
      {
        labelZh: '一個大大嘅圓圈滿分！⭕',
        labelEn: 'One giant perfect circle! ⭕',
        points: 2,
        replyZh: '冇錯！！0 分就係一個完美嘅大圓圈滿分，即刻頒獎！🏆',
        replyEn: 'Correct!! Zero is just one giant perfect circle — trophy time! 🏆',
      },
      {
        labelZh: '要留堂食紅蘿蔔餅 🍪',
        labelEn: 'Detention with carrot biscuits 🍪',
        points: 1,
        replyZh: '聽落好似係獎勵多過懲罰喎，我都想留堂！',
        replyEn: 'That sounds like a reward, I want detention too!',
      },
      {
        labelZh: '要罰抄 1 + 1 = 3 十次',
        labelEn: 'Write 1 + 1 = 3 ten times',
        points: 1,
        replyZh: '呢個主意幾好，但 0 分本身已經好圓好靚啦！',
        replyEn: 'Good practice, though 0 is already a very round, pretty score!',
      },
    ],
  },
];

export interface MathAcademyQuizCallbacks {
  onOpenChange?: (isOpen: boolean) => void;
  onClickOption?: () => void;
  onComplete?: (score: number, maxScore: number) => void;
}

export class MathAcademyQuizModal {
  private readonly rootEl: HTMLDivElement;
  private readonly cardEl: HTMLDivElement;
  private readonly callbacks: MathAcademyQuizCallbacks;

  private open = false;
  private questionIndex = 0;
  private score = 0;
  private answered = false;
  private lastReply = '';
  private lastPoints = 0;

  constructor(callbacks: MathAcademyQuizCallbacks = {}) {
    this.callbacks = callbacks;

    this.rootEl = document.createElement('div');
    this.rootEl.id = 'math-quiz-modal';
    this.rootEl.className = 'math-quiz-overlay hidden';

    this.cardEl = document.createElement('div');
    this.cardEl.className = 'math-quiz-card';
    this.rootEl.appendChild(this.cardEl);

    this.rootEl.addEventListener('click', (e) => {
      if (e.target === this.rootEl) {
        this.close();
      }
    });

    document.body.appendChild(this.rootEl);
  }

  public isOpen(): boolean {
    return this.open;
  }

  public openQuiz(): void {
    this.open = true;
    this.questionIndex = 0;
    this.score = 0;
    this.answered = false;
    this.lastReply = '';
    this.lastPoints = 0;
    this.rootEl.classList.remove('hidden');
    this.render();
    this.callbacks.onOpenChange?.(true);
  }

  public close(): void {
    if (!this.open) return;
    this.open = false;
    this.rootEl.classList.add('hidden');
    this.callbacks.onOpenChange?.(false);
  }

  private render(): void {
    const isZh = getLocale() === 'zh-TW';
    const maxScore = QUIZ_QUESTIONS.length * 2;
    this.cardEl.innerHTML = '';

    // Header
    const header = document.createElement('div');
    header.className = 'math-quiz-header';
    const title = document.createElement('div');
    title.className = 'math-quiz-title';
    title.textContent = isZh ? '🎓 蠢蠢數學隨堂測驗' : '🎓 Chun Chun Math Pop Quiz';
    const closeBtn = document.createElement('button');
    closeBtn.className = 'math-quiz-close';
    closeBtn.textContent = '✕';
    closeBtn.addEventListener('click', () => this.close());
    header.append(title, closeBtn);
    this.cardEl.appendChild(header);

    // Completed view
    if (this.questionIndex >= QUIZ_QUESTIONS.length) {
      const resultBox = document.createElement('div');
      resultBox.className = 'math-quiz-result';

      let badgeZh = '🥕 紅蘿蔔算術見習生';
      let badgeEn = '🥕 Carrot Arithmetic Apprentice';
      let commentZh = '你仲有少少太認真計數啦！下次見到蝴蝶記得放空多啲～ 😂';
      let commentEn = 'A bit too serious with numbers! Remember to daydream at butterflies next time~ 😂';
      if (this.score >= maxScore - 1) {
        badgeZh = '🏆 蠢蠢學院榮譽院長級天才兔';
        badgeEn = '🏆 Honorary Dean of Silly Math';
        commentZh = '太勁啦！！你完全掌握咗「1+1=3 條紅蘿蔔」嘅大智若愚精髓！🥕✨';
        commentEn = 'Incredible!! You have mastered the true spirit of 1+1=3 carrots! 🥕✨';
      } else if (this.score >= maxScore - 3) {
        badgeZh = '🎓 大智若愚優等畢業生';
        badgeEn = '🎓 Wise-Silly Honors Graduate';
        commentZh = '好高分呀！蠢蠢院長決定請你食三塊紅蘿蔔餅（其實係兩塊加一塊開心餅）！🍪';
        commentEn = 'Awesome score! Dean Chun Chun awards you 3 carrot biscuits (2 + 1 bonus)! 🍪';
      }

      const scoreEl = document.createElement('div');
      scoreEl.className = 'math-quiz-score';
      scoreEl.textContent = isZh
        ? `蠢蠢指數：${this.score} / ${maxScore} 🥕`
        : `Chun Chun Score: ${this.score} / ${maxScore} 🥕`;

      const badgeEl = document.createElement('div');
      badgeEl.className = 'math-quiz-badge';
      badgeEl.textContent = isZh ? badgeZh : badgeEn;

      const commentEl = document.createElement('p');
      commentEl.className = 'math-quiz-comment';
      commentEl.textContent = isZh ? commentZh : commentEn;

      const btnRow = document.createElement('div');
      btnRow.className = 'math-quiz-actions';

      const retryBtn = document.createElement('button');
      retryBtn.className = 'math-quiz-btn primary';
      retryBtn.textContent = isZh ? '🔄 再考一次' : '🔄 Retake Quiz';
      retryBtn.addEventListener('click', () => {
        this.callbacks.onClickOption?.();
        this.openQuiz();
      });

      const doneBtn = document.createElement('button');
      doneBtn.className = 'math-quiz-btn';
      doneBtn.textContent = isZh ? '🎒 收工落堂' : '🎒 Dismiss Class';
      doneBtn.addEventListener('click', () => this.close());

      btnRow.append(retryBtn, doneBtn);
      resultBox.append(scoreEl, badgeEl, commentEl, btnRow);
      this.cardEl.appendChild(resultBox);
      return;
    }

    // Active question view
    const q = QUIZ_QUESTIONS[this.questionIndex];

    const progress = document.createElement('div');
    progress.className = 'math-quiz-progress';
    progress.textContent = isZh
      ? `進度：第 ${this.questionIndex + 1} / ${QUIZ_QUESTIONS.length} 題`
      : `Question ${this.questionIndex + 1} of ${QUIZ_QUESTIONS.length}`;
    this.cardEl.appendChild(progress);

    const prompt = document.createElement('div');
    prompt.className = 'math-quiz-prompt';
    prompt.textContent = isZh ? q.promptZh : q.promptEn;
    this.cardEl.appendChild(prompt);

    const optsWrap = document.createElement('div');
    optsWrap.className = 'math-quiz-options';
    q.options.forEach((opt) => {
      const btn = document.createElement('button');
      btn.className = 'math-quiz-option';
      btn.textContent = isZh ? opt.labelZh : opt.labelEn;
      btn.disabled = this.answered;
      btn.addEventListener('click', () => {
        if (this.answered) return;
        this.callbacks.onClickOption?.();
        this.answered = true;
        this.score += opt.points;
        this.lastPoints = opt.points;
        this.lastReply = isZh ? opt.replyZh : opt.replyEn;
        this.render();
      });
      optsWrap.appendChild(btn);
    });
    this.cardEl.appendChild(optsWrap);

    if (this.answered) {
      const feedback = document.createElement('div');
      feedback.className =
        this.lastPoints >= 2 ? 'math-quiz-feedback perfect' : 'math-quiz-feedback';
      feedback.textContent = `🐰 ${this.lastReply}`;
      this.cardEl.appendChild(feedback);

      const nextRow = document.createElement('div');
      nextRow.className = 'math-quiz-actions';
      const nextBtn = document.createElement('button');
      nextBtn.className = 'math-quiz-btn primary';
      const isLast = this.questionIndex === QUIZ_QUESTIONS.length - 1;
      nextBtn.textContent = isLast
        ? isZh
          ? '📜 睇成績單！'
          : '📜 See Diploma!'
        : isZh
          ? '下一題 ➜'
          : 'Next ➜';
      nextBtn.addEventListener('click', () => {
        this.callbacks.onClickOption?.();
        this.questionIndex += 1;
        this.answered = false;
        if (this.questionIndex >= QUIZ_QUESTIONS.length) {
          this.callbacks.onComplete?.(this.score, maxScore);
        }
        this.render();
      });
      nextRow.appendChild(nextBtn);
      this.cardEl.appendChild(nextRow);
    }
  }
}
