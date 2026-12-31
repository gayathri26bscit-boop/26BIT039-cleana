(() => {
  'use strict';

  const SESSION_KEY = 'cleana_session_v1';
  const authLink = document.getElementById('rec-auth-link');
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    const session = raw ? JSON.parse(raw) : null;
    if (session && session.username && authLink) authLink.textContent = session.username;
  } catch {
    // Ignore
  }

  // Waste lookup database
  const ITEM_DB = [
    { keys: ['banana', 'peel', 'fruit', 'vegetable', 'apple', 'orange'], name: 'Fruit & Vegetable Peels', bin: 'Green Bin · Organic', tip: 'Compost directly! Organic scraps turn into rich soil fertilizer for neighborhood gardens.' },
    { keys: ['coffee', 'tea', 'grounds', 'leaf', 'leaves', 'twig', 'food', 'eggshell'], name: 'Coffee Grounds & Garden Waste', bin: 'Green Bin · Organic', tip: 'Great for composting. Keep plastic tea bags out—only loose leaves and biodegradable bags go in Green.' },
    { keys: ['pet', 'water bottle', 'plastic bottle', 'milk jug', 'hdpe', 'detergent'], name: 'Clean Plastic Bottles', bin: 'White Bin · Dry Recyclables', tip: 'Empty liquids, give a quick rinse, crush to save space, and keep caps loosely screwed back on.' },
    { keys: ['cardboard', 'carton', 'box', 'newspaper', 'paper', 'magazine', 'notebook'], name: 'Clean Paper & Cardboard', bin: 'White Bin · Dry Recyclables', tip: 'Flatten boxes and keep dry. Wet or food-stained paper cannot be recycled with clean fibers.' },
    { keys: ['pizza'], name: 'Greasy Pizza Box', bin: 'Dark Bin · General Waste', tip: 'Tear off any clean top lid for White Recycling; send the oil-soaked bottom half to General or Compost.' },
    { keys: ['soda can', 'can', 'aluminum', 'tin', 'foil', 'steel'], name: 'Metal Cans & Foil', bin: 'Teal Bin · Glass & Metal', tip: 'Rinse food tins and soda cans so they do not attract pests. Aluminum recycles infinitely.' },
    { keys: ['glass', 'jar', 'wine bottle', 'mirror'], name: 'Glass Bottles & Jars', bin: 'Teal Bin · Glass & Metal', tip: 'Rinse jars and keep unbroken. Broken ceramics or mirrors belong wrapped safely in Dark/General waste.' },
    { keys: ['battery', 'aa', 'bulb', 'led', 'charger', 'wire', 'e-waste', 'phone'], name: 'Batteries & E-Waste', bin: 'Dark Bin · Hazardous / E-Waste', tip: 'Never toss into regular bins or compost—drop off at an authorized municipal e-waste collection point.' },
    { keys: ['wrapper', 'chips', 'diaper', 'sanitary', 'tissue', 'napkin'], name: 'Soiled Wrappers & Tissues', bin: 'Dark Bin · General Waste', tip: 'Multi-layer foil wrappers and used tissues cannot be recycled. Keep them separate from dry recyclables.' },
  ];

  const lookupInput = document.getElementById('lookup-input');
  const lookupBtn = document.getElementById('lookup-btn');
  const lrBin = document.getElementById('lr-bin');
  const lrItem = document.getElementById('lr-item');
  const lrTip = document.getElementById('lr-tip');

  function checkItem(rawQuery) {
    const q = String(rawQuery || '').trim().toLowerCase();
    if (!q) {
      lrBin.textContent = 'Pick an item';
      lrItem.textContent = 'Check any item above';
      lrTip.textContent = 'Enter an everyday item to find out which Cleana segregation bin it belongs in.';
      return;
    }

    const match = ITEM_DB.find((entry) => entry.keys.some((k) => q.includes(k) || k.includes(q)));
    if (match) {
      lrBin.textContent = match.bin;
      lrItem.textContent = match.name;
      lrTip.textContent = match.tip;
    } else {
      lrBin.textContent = 'When in doubt → Dark Bin';
      lrItem.textContent = `"${rawQuery.trim()}"`;
      lrTip.textContent = 'Check for a recycling symbol. If it is clean plastic, paper, glass, or metal, recycle it; otherwise keep it out of clean streams to prevent contamination.';
    }
  }

  lookupBtn.addEventListener('click', () => checkItem(lookupInput.value));
  lookupInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      checkItem(lookupInput.value);
    }
  });
  document.querySelectorAll('.lk-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      lookupInput.value = chip.dataset.item;
      checkItem(chip.dataset.item);
    });
  });

  // Mini Sorting Quiz
  const QUIZ = [
    {
      q: '1. Where should a clean, empty PET water bottle go?',
      opts: ['Green Bin (Organic)', 'White Bin (Dry Recyclables)', 'Dark Bin (General)'],
      answer: 1,
      explain: 'Clean PET bottles go in Dry Recyclables—rinse and flatten first.',
    },
    {
      q: '2. Which bin accepts used AA batteries?',
      opts: ['White Bin (Dry Recyclables)', 'Teal Bin (Glass & Metal)', 'Dark Bin (Hazardous / E-Waste)'],
      answer: 2,
      explain: 'Batteries contain hazardous metals and must never enter normal recycling.',
    },
    {
      q: '3. Where do coffee grounds and fruit peels belong?',
      opts: ['Green Bin (Organic)', 'White Bin (Dry Recyclables)', 'Dark Bin (General)'],
      answer: 0,
      explain: 'Organic scraps compost safely in the Green Bin.',
    },
  ];

  const quizBody = document.getElementById('quiz-body');
  const quizBadge = document.getElementById('quiz-score-badge');
  const quizRestart = document.getElementById('quiz-restart-btn');
  let answered = {};

  function renderQuiz() {
    const score = Object.values(answered).filter((a) => a.correct).length;
    quizBadge.textContent = `Score: ${score} / ${QUIZ.length}`;
    quizRestart.hidden = Object.keys(answered).length === 0;

    quizBody.innerHTML = QUIZ.map((item, idx) => {
      const state = answered[idx];
      const optsHTML = item.opts
        .map((opt, oIdx) => {
          let cls = 'quiz-opt';
          if (state) {
            if (oIdx === item.answer) cls += ' correct';
            else if (oIdx === state.picked) cls += ' wrong';
          }
          return `<button type="button" class="${cls}" data-q="${idx}" data-o="${oIdx}" ${state ? 'disabled' : ''}>${opt}</button>`;
        })
        .join('');
      const fb = state ? `<p class="quiz-feedback">${state.correct ? '✓ Correct! ' : 'Not quite — '}${item.explain}</p>` : '';
      return `<div class="quiz-q"><h3>${item.q}</h3><div class="quiz-opts">${optsHTML}</div>${fb}</div>`;
    }).join('');
  }

  quizBody.addEventListener('click', (e) => {
    const btn = e.target.closest('.quiz-opt');
    if (!btn) return;
    const qIdx = Number(btn.dataset.q);
    const oIdx = Number(btn.dataset.o);
    if (answered[qIdx]) return;
    answered[qIdx] = { picked: oIdx, correct: oIdx === QUIZ[qIdx].answer };
    renderQuiz();
  });

  quizRestart.addEventListener('click', () => {
    answered = {};
    renderQuiz();
  });

  renderQuiz();
})();
