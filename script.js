
const $ = id => document.getElementById(id);

const gameNames = {
  memory: "記憶翻牌",
  number: "數字排序",
  color: "顏色辨識"
};

let currentGame = "";
let score = 0;
let seconds = 0;
let timer = null;
let pending = null;
let startedAt = 0;
let active = false;
let firstCard = null;
let locked = false;
let matched = 0;
let nextNumber = 1;
let colorRound = 0;

function showPage(page) {
  ["home", "game", "result", "records"].forEach(id => {
    $(id).hidden = id !== page;
  });
  window.scrollTo(0, 0);
}

function stopGame() {
  active = false;
  clearInterval(timer);
  clearTimeout(pending);
}

function goHome() {
  stopGame();
  showPage("home");
}

function shuffle(items) {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

function updateScore() {
  $("score").textContent = score;
}

function updateTime() {
  seconds = Math.floor((Date.now() - startedAt) / 1000);
  $("timer").textContent = seconds;
}

function feedback(message) {
  $("feedback").textContent = message;
}

function startGame(type) {
  if (!gameNames[type]) return;

  stopGame();

  currentGame = type;
  score = 0;
  seconds = 0;
  active = true;

  $("game-title").textContent = gameNames[type];
  $("game-board").innerHTML = "";
  $("timer").textContent = "0";

  updateScore();
  feedback("");
  showPage("game");

  startedAt = Date.now();
  timer = setInterval(updateTime, 1000);

  if (type === "memory") memoryGame();
  if (type === "number") numberGame();
  if (type === "color") colorGame();
}

function restartGame() {
  startGame(currentGame);
}

/* 🍓 記憶翻牌 */

function memoryGame() {
  $("game-instruction").textContent =
    "翻開兩張卡片，找出相同的水果。";

  firstCard = null;
  locked = false;
  matched = 0;

  const fruits = ["🍓", "🍎", "🍇", "🍌", "🍊", "🍉"];
  const cards = shuffle([...fruits, ...fruits]);

  cards.forEach(fruit => {
    const button = document.createElement("button");

    button.textContent = "❔";
    button.dataset.fruit = fruit;
    button.setAttribute("aria-label", "未翻開的卡片");

    button.onclick = () => flipCard(button);

    $("game-board").appendChild(button);
  });
}

function flipCard(card) {
  if (!active || locked || card === firstCard || card.disabled) {
    return;
  }

  card.textContent = card.dataset.fruit;
  card.setAttribute("aria-label", card.dataset.fruit);
  card.classList.add("flipped");

  if (!firstCard) {
    firstCard = card;
    return;
  }

  const previous = firstCard;
  firstCard = null;

  if (previous.dataset.fruit === card.dataset.fruit) {
    previous.classList.add("matched");
    card.classList.add("matched");

    previous.disabled = true;
    card.disabled = true;

    matched++;
    score += 10;

    updateScore();
    feedback("答對了！真厲害！👏");

    if (matched === 6) {
      locked = true;
      pending = setTimeout(finishGame, 700);
    }

  } else {
    locked = true;
    feedback("再試試看，加油！");

    pending = setTimeout(() => {
      previous.textContent = "❔";
      card.textContent = "❔";

      previous.setAttribute("aria-label", "未翻開的卡片");
      card.setAttribute("aria-label", "未翻開的卡片");

      previous.classList.remove("flipped");
      card.classList.remove("flipped");

      locked = false;
    }, 1000);
  }
}

/* 🔢 數字排序 */

function numberGame() {
  nextNumber = 1;

  $("game-instruction").textContent =
    "請從 1 開始，按照順序點到 9。";

  const numbers = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);

  numbers.forEach(number => {
    const button = document.createElement("button");

    button.textContent = number;

    button.onclick = () => {
      if (!active || button.disabled) return;

      if (number === nextNumber) {
        button.disabled = true;
        button.classList.add("matched");

        score += 10;
        nextNumber++;

        updateScore();

        if (nextNumber > 9) {
          feedback("全部答對了！🎉");
          pending = setTimeout(finishGame, 500);
        } else {
          feedback("很棒！接下來找 " + nextNumber);
        }

      } else {
        feedback("別著急，請找數字 " + nextNumber);
      }
    };

    $("game-board").appendChild(button);
  });
}

/* 🎨 顏色辨識 */

const colors = [
  { name: "紅色", value: "#E53935" },
  { name: "藍色", value: "#1976D2" },
  { name: "黃色", value: "#FDD835" },
  { name: "綠色", value: "#388E3C" },
  { name: "紫色", value: "#8E24AA" },
  { name: "橘色", value: "#F57C00" }
];

function colorGame() {
  colorRound = 0;
  nextColor();
}

function nextColor() {
  if (!active) return;

  if (colorRound >= 5) {
    finishGame();
    return;
  }

  $("game-board").innerHTML = "";

  const choices = shuffle(colors).slice(0, 3);
  const answer = choices[Math.floor(Math.random() * choices.length)];

  $("game-instruction").textContent =
    "第 " + (colorRound + 1) + " 題：請找出" + answer.name;

  choices.forEach(color => {
    const button = document.createElement("button");

    button.style.backgroundColor = color.value;
    button.style.minHeight = "130px";
    button.style.border = "3px solid #ffffff";
    button.setAttribute("aria-label", color.name);

    button.onclick = () => {
      if (!active || button.disabled) return;

      if (color.name === answer.name) {
        score += 10;
        colorRound++;

        updateScore();
        feedback("答對了！太棒了！🌟");

        $("game-board").querySelectorAll("button")
          .forEach(item => item.disabled = true);

        pending = setTimeout(nextColor, 700);

      } else {
        feedback("再找找看，一定可以的！");
      }
    };

    $("game-board").appendChild(button);
  });
}

/* 🏆 遊戲結果 */

function finishGame() {
  if (!active) return;

  updateTime();
  stopGame();

  $("final-score").textContent = "得分：" + score + " 分";
  $("final-time").textContent = "完成時間：" + seconds + " 秒";

  const records = getRecords();

  records.unshift({
    game: gameNames[currentGame],
    score: score,
    time: seconds,
    date: new Date().toLocaleString("zh-TW")
  });

  try {
    localStorage.setItem(
      "silverMindRecords",
      JSON.stringify(records.slice(0, 100))
    );
  } catch (error) {
    $("final-time").textContent += "（紀錄未能儲存）";
  }

  showPage("result");
}

/* 📋 遊戲紀錄 */

function getRecords() {
  try {
    const data = JSON.parse(
      localStorage.getItem("silverMindRecords") || "[]"
    );

    return Array.isArray(data) ? data : [];
  } catch (error) {
    return [];
  }
}

function showRecords() {
  stopGame();

  const records = getRecords();
  const list = $("record-list");

  list.innerHTML = "";

  if (records.length === 0) {
    list.textContent = "目前還沒有遊戲紀錄，快來玩遊戲吧！";
  }

  records.forEach(record => {
    const item = document.createElement("div");
    item.className = "record-item";

    const title = document.createElement("strong");
    title.textContent = record.game;

    const detail = document.createElement("p");
    detail.textContent =
      "得分：" + record.score + " 分｜時間：" + record.time + " 秒";

    const date = document.createElement("small");
    date.textContent = record.date;

    item.append(title, detail, date);
    list.appendChild(item);
  });

  showPage("records");
}

function clearRecords() {
  if (confirm("確定要清除所有遊戲紀錄嗎？")) {
    try {
      localStorage.removeItem("silverMindRecords");
      showRecords();
    } catch (error) {
      alert("目前無法清除紀錄。");
    }
  }
}
