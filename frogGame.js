// LOAD FROG GAME ASSETS
var frogImg = new Image();
frogImg.src = "assets/frog.png";
 
var frogGoldImg = new Image();
frogGoldImg.src = "assets/froggold.png";
 
var wandImg = new Image();
wandImg.src = "assets/wand.png";
 
var bg3Img = new Image();
bg3Img.src = "assets/bg3.png";  // grassy field background
 
// FROG GAME STATE
var frogGame = {
  timer: 60,
  playerScore: 0,
  witchScore: 0,
  frogs: [],
  gameOver: false,
  result: "",
  timerInterval: null,
  playerX: 200,
  witchX: 580,
  playerSpell: null,
  witchSpell: null,
  witchShootTimer: 0
};
 
var GRASS_TOP    = 65;   // frogs stay below the HUD
var GRASS_BOTTOM = 400;  // frogs stay above the dirt
var PLAYER_Y     = 430;  // feet of player
 
// CREATE FROG
function createFrog(golden) {
  var w = golden ? 52 : 40;
  var h = golden ? 52 : 40;
  var baseY = Math.random() * (GRASS_BOTTOM - GRASS_TOP - h) + GRASS_TOP;
  return {
    x:         Math.random() * (canvas.width - 100) + 50,
    baseY:     baseY,          // the "ground" Y this frog bounces from
    jumpOffset: 0,             // how many px above baseY (negative = in the air)
    jumpVY:    0,              // vertical velocity for jump
    jumpTimer: Math.floor(Math.random() * 80), // stagger initial jumps
    speedX:    (Math.random() * 1.8 + 0.6) * (Math.random() < 0.5 ? 1 : -1),
    width:     w,
    height:    h,
    golden:    golden,
    points:    golden ? 3 : 1
  };
}
 
// JUMP PHYSICS
function updateFrogJump(frog) {
  frog.jumpTimer--;
  if (frog.jumpTimer <= 0) {
    // Start a new jump
    frog.jumpVY    = -(Math.random() * 5 + 3);
    frog.jumpTimer = Math.floor(Math.random() * 80 + 40);
  }
  // Apply gravity
  frog.jumpVY   += 0.45;
  frog.jumpOffset += frog.jumpVY;
  // Land
  if (frog.jumpOffset >= 0) {
    frog.jumpOffset = 0;
    frog.jumpVY    = 0;
  }
}
 
// START FROG GAME
function startFrogGame() {
  frogGame.timer          = 60;
  frogGame.playerScore    = 0;
  frogGame.witchScore     = 0;
  frogGame.frogs          = [];
  frogGame.gameOver       = false;
  frogGame.result         = "";
  frogGame.playerX        = 200;
  frogGame.witchX         = 580;
  frogGame.playerSpell    = null;
  frogGame.witchSpell     = null;
  frogGame.witchShootTimer = 0;
 
  for (var i = 0; i < 4; i++) {
    frogGame.frogs.push(createFrog(false));
  }
  frogGame.frogs.push(createFrog(true));
 
  if (frogGame.timerInterval) clearInterval(frogGame.timerInterval);
  frogGame.timerInterval = setInterval(function() {
    if (!frogGame.gameOver) {
      frogGame.timer--;
      if (frogGame.timer <= 0) {
        frogGame.gameOver = true;
        clearInterval(frogGame.timerInterval);
        if (frogGame.playerScore > frogGame.witchScore) {
          frogGame.result = "win";
          housePoints += 10;
        } else {
          frogGame.result = "lose";
        }
      }
    }
  }, 1000);
}
 
// DRAW FROG GAME
function drawFrogGame() {
  if (!frogGame.gameOver) {
    updateFrogGame();
  }
 
  // BACKGROUND
  ctx.drawImage(bg3Img, 0, 0, canvas.width, canvas.height);
 
  // DRAW FROGS
  frogGame.frogs.forEach(function(frog) {
    var drawY = frog.baseY + frog.jumpOffset;
    var img   = frog.golden ? frogGoldImg : frogImg;
    ctx.drawImage(img, frog.x, drawY, frog.width, frog.height);
 
    // Points badge for golden frog
    if (frog.golden) {
      ctx.fillStyle = "rgba(0,0,0,0.7)";
      ctx.beginPath();
      ctx.arc(frog.x + frog.width / 2, drawY - 10, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FFD700";
      ctx.font = "bold 10px " + FONT_FAMILY;
      ctx.textAlign = "center";
      ctx.fillText("3pt", frog.x + frog.width / 2, drawY - 6);
    }
  });
 
  // PLAYER SPELL
  if (frogGame.playerSpell) {
    ctx.fillStyle = "#ff2200";
    ctx.shadowColor = "#ff6600";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(frogGame.playerSpell.x, frogGame.playerSpell.y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
 
  // WITCH SPELL
  if (frogGame.witchSpell) {
    ctx.fillStyle = "#9b59b6";
    ctx.shadowColor = "#8e44ad";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(frogGame.witchSpell.x, frogGame.witchSpell.y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
 
  // DRAW SARVIN
  var sarvinFrameSet = directionFrames["down"];
  ctx.drawImage(
    sarvinFrames[sarvinFrameSet[1]],
    frogGame.playerX - 28, PLAYER_Y - 64, 56, 72
  );
 
  // DRAW TROLLEY WITCH
  ctx.drawImage(
    trolleyWitchImg,
    frogGame.witchX - 28, PLAYER_Y - 64, 56, 72
  );
 
  // HUD BAR
  ctx.fillStyle = "rgba(0,0,0,0.60)";
  ctx.fillRect(0, 0, canvas.width, 58);
 
  ctx.fillStyle = "#FFD700";
  ctx.font = "bold 17px " + FONT_FAMILY;
  ctx.textAlign = "center";
  ctx.fillText("Catch the Frog Chocolates!", canvas.width / 2, 20);
 
  ctx.fillStyle = "#ff8888";
  ctx.font = "bold 15px " + FONT_FAMILY;
  ctx.textAlign = "left";
  ctx.fillText("You: " + frogGame.playerScore, 18, 46);
 
  ctx.fillStyle = "#cc88ff";
  ctx.textAlign = "right";
  ctx.fillText("Witch: " + frogGame.witchScore, canvas.width - 18, 46);
 
  ctx.fillStyle = frogGame.timer <= 10 ? "#ff4444" : "#ffffff";
  ctx.font = "bold 17px " + FONT_FAMILY;
  ctx.textAlign = "center";
  ctx.fillText("Time: " + frogGame.timer, canvas.width / 2, 46);
 
  // Controls hint
  ctx.fillStyle = "rgba(255,255,255,0.65)";
  ctx.font = "12px " + FONT_FAMILY;
  ctx.fillText("← → to move   |   SPACE to shoot", canvas.width / 2, canvas.height - 6);
 
  // GAME OVER
  if (frogGame.gameOver) {
    ctx.fillStyle = "rgba(0,0,0,0.82)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
 
    if (frogGame.result === "win") {
      ctx.fillStyle = "#FFD700";
      ctx.font = "bold 52px " + FONT_FAMILY;
      ctx.textAlign = "center";
      ctx.fillText("You Win!", canvas.width / 2, 220);
      ctx.fillStyle = "#ffffff";
      ctx.font = "20px " + FONT_FAMILY;
      ctx.fillText("\"Good job, you are one of the most", canvas.width / 2, 290);
      ctx.fillText("gifted students I've ever seen!\"", canvas.width / 2, 318);
      ctx.fillStyle = "#FFD700";
      ctx.font = "bold 20px " + FONT_FAMILY;
      ctx.fillText("+10 House Points!", canvas.width / 2, 370);
    } else {
      ctx.fillStyle = "#cc0000";
      ctx.font = "bold 52px " + FONT_FAMILY;
      ctx.textAlign = "center";
      ctx.fillText("Almost There!", canvas.width / 2, 220);
      ctx.fillStyle = "#ffffff";
      ctx.font = "20px " + FONT_FAMILY;
      ctx.fillText("\"Nice try, you just need some", canvas.width / 2, 290);
      ctx.fillText("practice to master it!\"", canvas.width / 2, 318);
    }
 
    ctx.fillStyle = "#ffffff";
    ctx.font = "18px " + FONT_FAMILY;
    ctx.textAlign = "center";
    ctx.fillText("You: " + frogGame.playerScore + "  |  Witch: " + frogGame.witchScore, canvas.width / 2, 420);
    ctx.fillStyle = "#FFD700";
    if (frogGame.result === "win") {
      ctx.fillText("Press ENTER to continue to Hogwarts", canvas.width / 2, 470);
    } else {
      ctx.fillText("Press ENTER to go back and try again", canvas.width / 2, 470);
    }
  }
}
 
// UPDATE FROG GAME
function updateFrogGame() {
  // Move frogs
  frogGame.frogs.forEach(function(frog) {
    // Horizontal drift
    frog.x += frog.speedX;
    if (frog.x < 30 || frog.x > canvas.width - frog.width - 30) {
      frog.speedX *= -1;
    }
    // Jump animation
    updateFrogJump(frog);
    // Keep baseY within grass area
    if (frog.baseY < GRASS_TOP) frog.baseY = GRASS_TOP;
    if (frog.baseY > GRASS_BOTTOM - frog.height) frog.baseY = GRASS_BOTTOM - frog.height;
  });
 
  // Move player left/right within screen
  if (keys["ArrowLeft"]  && frogGame.playerX > 60) frogGame.playerX -= 4;
  if (keys["ArrowRight"] && frogGame.playerX < canvas.width - 60) frogGame.playerX += 4;
 
  // Move player spell upward
  if (frogGame.playerSpell) {
    frogGame.playerSpell.y -= 9;
    if (frogGame.playerSpell.y < GRASS_TOP) {
      frogGame.playerSpell = null;
    } else {
      for (var i = frogGame.frogs.length - 1; i >= 0; i--) {
        var frog  = frogGame.frogs[i];
        var drawY = frog.baseY + frog.jumpOffset;
        var dx    = frogGame.playerSpell.x - (frog.x + frog.width / 2);
        var dy    = frogGame.playerSpell.y - (drawY + frog.height / 2);
        if (Math.sqrt(dx * dx + dy * dy) < frog.width / 2 + 10) {
          frogGame.playerScore += frog.points;
          frogGame.frogs.splice(i, 1);
          frogGame.frogs.push(createFrog(Math.random() < 0.2));
          frogGame.playerSpell = null;
          break;
        }
      }
    }
  }
 
  // Witch NPC, shoots every ~90 frames
  frogGame.witchShootTimer++;
  if (frogGame.witchShootTimer > 90 && !frogGame.witchSpell) {
    frogGame.witchShootTimer = 0;
    if (frogGame.frogs.length > 0) {
      var target = frogGame.frogs[Math.floor(Math.random() * frogGame.frogs.length)];
      frogGame.witchX = target.x + target.width / 2;
      frogGame.witchSpell = {
        x: frogGame.witchX,
        y: PLAYER_Y - 64
      };
    }
  }
 
  // Move witch spell upward
  if (frogGame.witchSpell) {
    frogGame.witchSpell.y -= 7;
    if (frogGame.witchSpell.y < GRASS_TOP) {
      frogGame.witchSpell = null;
    } else {
      for (var j = frogGame.frogs.length - 1; j >= 0; j--) {
        var wfrog  = frogGame.frogs[j];
        var wDrawY = wfrog.baseY + wfrog.jumpOffset;
        var wdx    = frogGame.witchSpell.x - (wfrog.x + wfrog.width / 2);
        var wdy    = frogGame.witchSpell.y - (wDrawY + wfrog.height / 2);
        if (Math.sqrt(wdx * wdx + wdy * wdy) < wfrog.width / 2 + 10) {
          frogGame.witchScore += wfrog.points;
          frogGame.frogs.splice(j, 1);
          frogGame.frogs.push(createFrog(Math.random() < 0.2));
          frogGame.witchSpell = null;
          break;
        }
      }
    }
  }
}
 
// SHOOT SPELL
function frogGameShoot() {
  if (!frogGame.gameOver && !frogGame.playerSpell) {
    frogGame.playerSpell = {
      x: frogGame.playerX,
      y: PLAYER_Y - 64
    };
    // Spell-cast sound effect
    playSound(spellSound);
  }
}