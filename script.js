$(function () {
  const ROWS = 6;
  const COLS = 5;
  const WORDS = [
    "КОЛАЧ", "БРАВА", "ВРАТА", "РАНАЦ", "ПАПИР", "ТУНЕЛ", "БАРУТ", "ЧАУРА", "ЧИГРА", "ПАРЧЕ"
  ];

  let secret = WORDS[Math.floor(Math.random() * WORDS.length)];

  let currRow = 0;
  let currCol = 0;

  let gameOver = false;

  let $tiles = $("#board .tile");

  $("#keyboard").on("click", ".key", function () {
    let key = $(this).text().trim();
    if (key === "Enter")
      return submitGuess();
    if (key === "⌫") return popLetter();
    pushLetter(key);
  });


  $(document).on("keydown", function (e) {
    if ($('.modal.show').length) return;
    if (e.key === "Enter") return submitGuess();
    if (e.key === "Backspace") return popLetter();
    const k = convert(e.key);
    if (k != "") {
      pushLetter(k);
    }
  });

  $("#newGameBtn").on("click", function () {
    newGame();
    if (document.activeElement) document.activeElement.blur();
  });

  function newGame() {
    currRow = 0;
    currCol = 0;
    gameOver = false;
    $tiles = $("#board .tile");

    $("#board .tile").text("").removeClass("correct almost wrong");
    $("#keyboard .key").removeClass("correct almost wrong");
    $("#keyboard .key").first().focus();

    secret = WORDS[Math.floor(Math.random() * WORDS.length)];
  }

  const DICT = {
      "Q": "Љ",
      "W": "Њ",
      "E": "Е",
      "R": "Р",
      "T": "Т",
      "Z": "З",
      "U": "У",
      "I": "И",
      "O": "О",
      "P": "П",
      "Š": "Ш",
      "[": "Ш",
      "{": "Ш",
      "Đ": "Ђ",
      "]": "Ђ",
      "}": "Ђ",
      "Ž": "Ж",
      "\\": "Ж",
      "|": "Ж",
      "A": "А",
      "S": "С",
      "D": "Д",
      "F": "Ф",
      "G": "Г",
      "H": "Х",
      "J": "Ј",
      "K": "К",
      "L": "Л",
      "Č": "Ч",
      ";": "Ч",
      ":": "Ч",
      "Ć": "Ћ",
      "'": "Ћ",
      "\"": "Ћ",
      "X": "Џ",
      "C": "Ц",
      "V": "В",
      "B": "Б",
      "N": "Н",
      "M": "М"
    };  

  function convert(c) {
    const up = c.toUpperCase();
    if (/^[ЉЊЕРТЗУИОПШЂЖАСДФГХЈКЛЧЋЏЦВБНМ]$/.test(up)) return up;
    return DICT[up] || "";
  }

  function pushLetter(letter) {
    if (gameOver || currRow >= ROWS || currCol >= COLS) return;
    const ind = currRow * COLS + currCol;
    const $tile = $tiles.eq(ind);
    $tile.text(letter);
    currCol++;
    if (document.activeElement) document.activeElement.blur();
  }


  function popLetter() {
    if (gameOver || currCol === 0) return;
    currCol--;
    const ind = currRow * COLS + currCol;
    const $tile = $tiles.eq(ind);
    $tile.text("");
    if (document.activeElement) document.activeElement.blur();
  }


  function submitGuess() {
    if (gameOver || currCol < COLS) return;

    let guess = "";
    for (let c = 0; c < COLS; c++) {
      guess += $tiles.eq(currRow * COLS + c).text();
    }
    if (!WORDS.includes(guess)) return;

    const secretArr = secret.split("");
    const guessArr  = guess.split("");

    const used = Array(COLS).fill(false);

    for (let c = 0; c < COLS; c++) {
      const ind = currRow * COLS + c;
      if (guessArr[c] === secretArr[c]) {
        $tiles.eq(ind).addClass("correct");
        markKey(guessArr[c], "correct");
        used[c] = true;
        guessArr[c] = null;
      }
    }

    for (let c = 0; c < COLS; c++) {
      if (guessArr[c] == null) 
        continue;

      const ind = currRow * COLS + c;

      let found = false;
      for (let i = 0; i < COLS; i++) {
        if (!used[i] && secretArr[i] === guessArr[c]) {
          $tiles.eq(ind).addClass("almost");
          markKey(guessArr[c], "almost");
          used[i] = true;
          guessArr[c] = null;
          found = true;
          break;
        }
      }

      if (!found) {
        $tiles.eq(ind).addClass("wrong");
        markKey(guessArr[c], "wrong");
      }
    }

    if (guess === secret) { 
      stats[currRow]++;
      statsContext = 'win';
      openStats();
      gameOver = true;
      return; 
    }

    currRow++; currCol = 0;

    if (currRow >= ROWS){
      stats[6]++;
      statsContext = 'lose';
      openStats();
      gameOver = true;
      return;
    }  
  }


  function markKey(letter, state) {
    $("#keyboard .key").each(function () {
      if ($(this).text().trim() !== letter) return;

      if(state == "correct") 
        $(this).removeClass("correct almost wrong").addClass(state);
      else if(state == "almost"){
        if (!$(this).hasClass("correct"))
          $(this).removeClass("correct almost wrong").addClass("almost");
      }
      else{
        if (!$(this).hasClass("correct") && !$(this).hasClass("almost"))
          $(this).removeClass("correct almost wrong").addClass("wrong");
      }
    });
  }


  const stats = [0,0,0,0,0,0,0];
  let statsContext = null;

  function renderStats() {
    const max = Math.max(1, ...stats);
    for (let i = 1; i <= 7; i++){
      const v = stats[i-1];
      const pct = Math.round((v / max) * 100);
      $("#bar" + i).css("width", pct + "%");
      $("#try" + i).text(v);
    }
  }

  function openStats() {
    const $title = $("#statsModalLabel");
    if (statsContext === 'win')  $title.text("Победили сте!");
    else if (statsContext === 'lose') $title.text("Изгубили сте. Тајна реч је била: " + secret);
    else $title.text("");

    renderStats();
    const modal = bootstrap.Modal.getOrCreateInstance(document.getElementById('statsModal'));
    modal.show();
  }

  document.getElementById('statsModal').addEventListener('show.bs.modal', function () {
    if (statsContext == null) { $("#statsModalLabel").text(""); renderStats(); }
  });

  document.getElementById('statsModal').addEventListener('hidden.bs.modal', function () {
    statsContext = null;
  });

  document.getElementById('statsModal').addEventListener('hidden.bs.modal', function () {
    if (document.activeElement) document.activeElement.blur();
  });

  document.getElementById('helpModal').addEventListener('hidden.bs.modal', function () {
    if (document.activeElement) document.activeElement.blur();
  });

  document.querySelectorAll('[data-bs-toggle="modal"]').forEach(btn => {
    btn.addEventListener('click', () => btn.blur());
  });

});