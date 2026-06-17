// CANVAS SETUP
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
canvas.setAttribute("tabindex", "0");
canvas.focus();
 
// GAME STATE
var currentScene = "title";
var housePoints = 0;
var gameError = null; 

// AUDIO
var bgMusic = new Audio("assets/bgmusic.mp3");
bgMusic.loop = true;
bgMusic.volume = 0.4;
var bgMusicStarted = false;

// "Press" sound plays
var pressSound = new Audio("assets/press.mp3");

// "Spell" sound plays
var spellSound = new Audio("assets/spell.mp3");


function playSound(audioEl) {
  audioEl.currentTime = 0;
  audioEl.play().catch(function() {
  });
}
 
// LOAD IMAGES 
var platformNPCImg = new Image();
platformNPCImg.src = "assets/Actor4-1.png";
 
var sarvinFrames = [];
for (var i = 0; i < 12; i++) {
  var img = new Image();
  img.src = "assets/Sarvin0-" + i + ".png";
  sarvinFrames.push(img);
}
 
var sarvinFaceImg = new Image();
sarvinFaceImg.src = "assets/Sarvin0 (2).png";
 
var platformSignImg = new Image();
platformSignImg.src = "assets/Platform934.png";
 
// BACKGROUND IMAGES
var bg0Img = new Image();
bg0Img.src = "assets/bg0.jpeg";  // Platform 9 3/4 station
 
var bg1Img = new Image();
bg1Img.src = "assets/bg1.png";   // Platform 9 3/4
 
var bg2Img = new Image();
bg2Img.src = "assets/bg2.png";   // Train interior

var bg4Img = new Image();
bg4Img.src = "assets/bg4.png";   // Hogwarts at night

// CUSTOM FONT
var gameFont = new FontFace("HarryP", "url(assets/HARRYP.TTF)");
var gameFontReady = false;
gameFont.load().then(function(loadedFont) {
  document.fonts.add(loadedFont);
  gameFontReady = true;
}).catch(function(err) {
  // If the font fails to load for any reason, fall back to serif
  console.error("Font failed to load, falling back to serif:", err);
  gameFontReady = true;
});
 
// PLAYER
var player = {
  x: 200,
  y: 420,
  speed: 4,
  currentFrame: 1,
  direction: "down",
  frameTimer: 0,
  frameInterval: 10
};
 
// DEBUG 
var DEBUG_SHOW_TRIGGERS = false;
 
// INVISIBLE TRIGGER ZONE
var magicWallTrigger = {
  x: 284,
  y: 45,
  width: 130,
  height: 340
};
 
function isOverlapping(px, py, pw, ph, rect) {
  return (
    px < rect.x + rect.width &&
    px + pw > rect.x &&
    py < rect.y + rect.height &&
    py + ph > rect.y
  );
}

// Draw a rounded rectangle path
function roundedRectPath(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawPromptBubble(centerX, topY, title, subtext, tailDown) {
  var boxWidth = 300;
  var boxHeight = 56;
  var boxX = centerX - boxWidth / 2;
  var boxY = topY;
  var radius = 14;
  var tailSize = 12;

  ctx.save();

  // Soft drop shadow for depth
  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;

  // Parchment-toned gradient fill
  var grad = ctx.createLinearGradient(boxX, boxY, boxX, boxY + boxHeight);
  grad.addColorStop(0, "#f6ecd2");
  grad.addColorStop(1, "#e8d8ab");
  ctx.fillStyle = grad;

  roundedRectPath(boxX, boxY, boxWidth, boxHeight, radius);
  ctx.fill();

  // Turn off shadow before drawing the border/tail/text so they stay crisp
  ctx.shadowColor = "transparent";

  // Gold border
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = "#8a6d2f";
  roundedRectPath(boxX, boxY, boxWidth, boxHeight, radius);
  ctx.stroke();

  // Small triangular tail pointing toward the subject of the prompt
  ctx.beginPath();
  if (tailDown) {
    ctx.moveTo(centerX - tailSize, boxY + boxHeight);
    ctx.lineTo(centerX + tailSize, boxY + boxHeight);
    ctx.lineTo(centerX, boxY + boxHeight + tailSize);
  } else {
    ctx.moveTo(centerX - tailSize, boxY);
    ctx.lineTo(centerX + tailSize, boxY);
    ctx.lineTo(centerX, boxY - tailSize);
  }
  ctx.closePath();
  ctx.fillStyle = "#e8d8ab";
  ctx.fill();
  ctx.strokeStyle = "#8a6d2f";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Title text: deep maroon
  ctx.fillStyle = "#5a1414";
  ctx.font = "bold 16px " + FONT_FAMILY + ", Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(title, centerX, boxY + 24);

  // Subtext: smaller, slightly muted
  ctx.fillStyle = "#6b5a33";
  ctx.font = "13px " + FONT_FAMILY + ", Georgia, serif";
  ctx.fillText(subtext, centerX, boxY + 44);

  ctx.restore();
}
 
// FONT
var FONT_FAMILY = "HarryP, serif";
 
// DIRECTION FRAMES
var directionFrames = {
  "down":  [0, 1, 2],
  "left":  [3, 4, 5],
  "right": [6, 7, 8],
  "up":    [9, 10, 11]
};
 
// KEYS
var keys = {};
document.addEventListener("keydown", function(e) {
  keys[e.key] = true;
  e.preventDefault();
  canvas.focus(); // re-assert focus on every keypress, in case it was lost

  if (!bgMusicStarted) {
    bgMusicStarted = true;
    bgMusic.play().catch(function(err) {
      console.error("Background music could not start:", err);
    });
  }

  // "Press" sound: plays on SPACE in every scene EXCEPT the frog game
  if (e.key === " " && currentScene !== "frogGame") {
    playSound(pressSound);
  }

  try {
    // Title screen: press Enter to start
    if (currentScene === "title" && e.key === "Enter") {
      currentScene = "platform";
      player.x = 200;
      player.y = 420;
    }

    // Magical platform: press Space near train to board
    if (currentScene === "magical_platform" && e.key === " ") {
      var distToTrain = Math.abs(player.x - 400) + Math.abs(player.y - 450);
      if (distToTrain < 200) {
        currentScene = "train";
        trainTalkingToNPC = false;
        trainDialogueIndex = 0;
      }
    }

    // Train scene: press Space to advance dialogue
    if (currentScene === "train" && e.key === " ") {
      if (!trainTalkingToNPC) {
        trainTalkingToNPC = true;
      } else {
        trainDialogueIndex++;
        if (trainDialogueIndex >= trainDialogue.length) {
          trainTalkingToNPC = false;
          trainDialogueIndex = 0;
          currentScene = "frogGame";
          startFrogGame();
        }
      }
    }

    // Frog game: Space to shoot
    if (currentScene === "frogGame" && e.key === " ") {
      frogGameShoot();
    }

    // Frog game over: Enter to continue to the appropriate ending
    if (currentScene === "frogGame" && e.key === "Enter" && frogGame && frogGame.gameOver) {
      if (frogGame.result === "win") {
        currentScene = "hogwartsWelcome";
      } else {
        // Lose: send the player back to the magical platform
        currentScene = "magical_platform";
        player.x = 150;
        player.y = 460;
      }
    }
  } catch (err) {
    // Any crash inside key handling shows up here
    gameError = "Key handler error (key='" + e.key + "', scene='" + currentScene + "'): " + err.message;
    console.error(err);
  }
});
 
document.addEventListener("keyup", function(e) {
  keys[e.key] = false;
});
 
// TITLE SCREEN
function drawTitleScreen() {
  ctx.fillStyle = "#0a0015";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
 
  ctx.fillStyle = "#FFD700";
  ctx.font = "bold 60px " + FONT_FAMILY;
  ctx.textAlign = "center";
  ctx.fillText("Wands &", canvas.width / 2, 190);
  ctx.fillText("Challenges", canvas.width / 2, 260);
 
  ctx.fillStyle = "#cc0000";
  ctx.font = "24px " + FONT_FAMILY;
  ctx.fillText("A Hogwarts Story", canvas.width / 2, 310);
 
  // Portrait
  var faceSize = 120;
  ctx.drawImage(sarvinFaceImg, canvas.width / 2 - faceSize / 2, 340, faceSize, faceSize);
 
  ctx.fillStyle = "#ffffff";
  ctx.font = "20px " + FONT_FAMILY;
  ctx.fillText("Press ENTER to begin", canvas.width / 2, 510);
}
 
// PLATFORM SCENE (bg0)
function drawPlatformScene() {
  // Draw bg0 as full background
  ctx.drawImage(bg0Img, 0, 0, canvas.width, canvas.height);
 

  if (DEBUG_SHOW_TRIGGERS) {
    ctx.strokeStyle = "red";
    ctx.lineWidth = 3;
    ctx.strokeRect(magicWallTrigger.x, magicWallTrigger.y, magicWallTrigger.width, magicWallTrigger.height);
    ctx.fillStyle = "rgba(255,0,0,0.15)";
    ctx.fillRect(magicWallTrigger.x, magicWallTrigger.y, magicWallTrigger.width, magicWallTrigger.height);
  }
 
  // Prompt hint when player overlaps the trigger zone
  if (isOverlapping(player.x, player.y, 72, 72, magicWallTrigger)) {
    drawPromptBubble(canvas.width / 2, 40, "Walk through Platform 9¾!", "A magical wall lies ahead...", true);
  }
 
  // Draw Sarvin
  var frames = directionFrames[player.direction];
  ctx.drawImage(sarvinFrames[frames[player.currentFrame]], player.x, player.y, 72, 72);
 
  // HUD
  ctx.fillStyle = "#FFD700";
  ctx.font = "bold 18px " + FONT_FAMILY;
  ctx.textAlign = "left";
  ctx.fillText("House Points: " + housePoints, 10, 25);
}
 
// MAGICAL PLATFORM SCENE (bg1)
function drawMagicalPlatformScene() {
  // Draw bg1 as full background
  ctx.drawImage(bg1Img, 0, 0, canvas.width, canvas.height);

  ctx.drawImage(platformNPCImg, 380, 380, 48, 64);

  // Show board prompt when near train
  var distToTrain = Math.abs(player.x - 400) + Math.abs(player.y - 450);
  if (distToTrain < 200) {
    drawPromptBubble(canvas.width / 2, 300, "The train leaves soon!", "Press SPACE to board", true);
  }

  // Draw Sarvin on top of background
  var frames = directionFrames[player.direction];
  ctx.drawImage(sarvinFrames[frames[player.currentFrame]], player.x, player.y, 72, 72);

  // HUD
  ctx.fillStyle = "#FFD700";
  ctx.font = "bold 18px " + FONT_FAMILY;
  ctx.textAlign = "left";
  ctx.fillText("House Points: " + housePoints, 10, 25);
}
 
// ENDING SCENE
function drawHogwartsWelcomeScene() {
 
  ctx.drawImage(bg4Img, 0, 0, canvas.width, canvas.height);
 
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  ctx.fillRect(0, canvas.height / 2 - 110, canvas.width, 260);
 
  ctx.fillStyle = "#FFD700";
  ctx.font = "bold 48px " + FONT_FAMILY;
  ctx.textAlign = "center";
  ctx.fillText("Welcome to Hogwarts!", canvas.width / 2, canvas.height / 2 - 60);
 
  ctx.fillStyle = "#ffffff";
  ctx.font = "20px " + FONT_FAMILY;
  ctx.fillText("Sarvin has proven herself worthy.", canvas.width / 2, canvas.height / 2);
  ctx.fillText("Her journey as a witch begins now.", canvas.width / 2, canvas.height / 2 + 32);
 
  ctx.fillStyle = "#FFD700";
  ctx.font = "bold 18px " + FONT_FAMILY;
  ctx.fillText("Final House Points: " + housePoints, canvas.width / 2, canvas.height / 2 + 90);
 
  ctx.fillStyle = "#eeeeee";
  ctx.font = "16px " + FONT_FAMILY;
  ctx.fillText("THE END", canvas.width / 2, canvas.height - 60);
}
 
// UPDATE PLAYER
function updatePlayer() {
  var moving = false;
 
  if (keys["ArrowLeft"]) {
    player.x -= player.speed;
    player.direction = "left";
    moving = true;
  }
  if (keys["ArrowRight"]) {
    player.x += player.speed;
    player.direction = "right";
    moving = true;
  }
  if (keys["ArrowUp"]) {
    player.y -= player.speed;
    player.direction = "up";
    moving = true;
  }
  if (keys["ArrowDown"]) {
    player.y += player.speed;
    player.direction = "down";
    moving = true;
  }
 
  if (moving) {
    player.frameTimer++;
    if (player.frameTimer >= player.frameInterval) {
      player.frameTimer = 0;
      player.currentFrame = (player.currentFrame + 1) % 3;
    }
  } else {
    player.currentFrame = 1;
  }
 
  // Scene-specific boundaries
 
  if (currentScene === "platform") {
    // Keep on the station floor of bg0 - walkable area is wide,
    if (player.x < 20) player.x = 20;
    if (player.x > canvas.width - 80) player.x = canvas.width - 80;
    if (player.y < 310) player.y = 310;
    if (player.y > canvas.height - 100) player.y = canvas.height - 100;
 
    // Transition
    if (isOverlapping(player.x, player.y, 72, 72, magicWallTrigger)) {
      currentScene = "magical_platform";
      player.x = 150;
      player.y = 460;
    }
  }
 
  else if (currentScene === "magical_platform") {
    // Walk along the platform strip in bg1
    if (player.x < 20) player.x = 20;
    if (player.x > canvas.width - 90) player.x = canvas.width - 90;
    if (player.y < 390) player.y = 390;
    if (player.y > canvas.height - 80) player.y = canvas.height - 80;
  }
}
 
// MAIN GAME LOOP
function gameLoop() {
  try {
    if (currentScene === "title") {
      drawTitleScreen();
    }
    else if (currentScene === "platform") {
      updatePlayer();
      drawPlatformScene();
    }
    else if (currentScene === "magical_platform") {
      updatePlayer();
      drawMagicalPlatformScene();
    }
    else if (currentScene === "train") {
      drawTrainScene();
    }
    else if (currentScene === "frogGame") {
      drawFrogGame();
    }
    else if (currentScene === "hogwartsWelcome") {
      drawHogwartsWelcomeScene();
    }
  } catch (err) {
    gameError = "Error in scene '" + currentScene + "': " + err.message;
    console.error(err);
  }

  // If something went wrong, show the actual error message on screen
  if (gameError) {
    ctx.fillStyle = "rgba(0,0,0,0.9)";
    ctx.fillRect(0, 0, canvas.width, 80);
    ctx.fillStyle = "#ff5555";
    ctx.font = "bold 16px monospace";
    ctx.textAlign = "left";
    ctx.fillText("GAME ERROR:", 10, 30);
    ctx.font = "13px monospace";
    ctx.fillText(gameError, 10, 55);
  }

  requestAnimationFrame(gameLoop);
}
 
// START
function tryStartGame() {
  if (gameFontReady) {
    gameLoop();
  } else {
    requestAnimationFrame(tryStartGame);
  }
}
sarvinFaceImg.onload = function() {
  tryStartGame();
};

