// LOAD TRAIN ASSETS
var trolleyWitchImg = new Image();
trolleyWitchImg.src = "assets/NPC11-1.png";
  
// TRAIN SCENE STATE
var trainDialogue = [
  "Welcome aboard the Hogwarts Express!",
  "I'm the trolley witch. Care for anything?",
  "How about a game? Catch more frogs than me!",
  "Press SPACE to start the frog game!"
];
var trainDialogueIndex = 0;
var trainTalkingToNPC = false;
 
// TRAIN SCENE
function drawTrainScene() {

  ctx.drawImage(bg2Img, 0, 0, canvas.width, canvas.height);
 
  if (!trainTalkingToNPC) {
    // Speech bubble for the witch figure
    var bx = canvas.width / 2 - 140;
    var by = 55;
    ctx.fillStyle = "rgba(255,255,255,0.95)";
    ctx.fillRect(bx, by, 280, 48);
    ctx.strokeStyle = "#8B4513";
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, by, 280, 48);
    
    // Small triangle pointer downward
    ctx.fillStyle = "rgba(255,255,255,0.95)";
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2 - 10, by + 48);
    ctx.lineTo(canvas.width / 2 + 10, by + 48);
    ctx.lineTo(canvas.width / 2, by + 64);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#8B4513";
    ctx.lineWidth = 1;
    ctx.stroke();
 
    ctx.fillStyle = "#3b1a08";
    ctx.font = "bold 14px serif";
    ctx.textAlign = "center";
    ctx.fillText("The Trolley Witch approaches!", canvas.width / 2, by + 22);
    ctx.fillStyle = "#8B0000";
    ctx.font = "13px serif";
    ctx.fillText("Press SPACE to talk", canvas.width / 2, by + 42);
 
  } else {
    // Dialogue box at the bottom of the screen
    ctx.fillStyle = "rgba(0,0,0,0.88)";
    ctx.fillRect(40, canvas.height - 185, canvas.width - 80, 105);
    ctx.strokeStyle = "#FFD700";
    ctx.lineWidth = 2;
    ctx.strokeRect(40, canvas.height - 185, canvas.width - 80, 105);
 
    // Speaker name
    ctx.fillStyle = "#FFD700";
    ctx.font = "bold 14px serif";
    ctx.textAlign = "left";
    ctx.fillText("Trolley Witch", 60, canvas.height - 162);
 
    // Divider line
    ctx.strokeStyle = "#FFD700";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(60, canvas.height - 152);
    ctx.lineTo(canvas.width - 60, canvas.height - 152);
    ctx.stroke();
 
    // Dialogue text
    ctx.fillStyle = "#ffffff";
    ctx.font = "18px serif";
    ctx.textAlign = "center";
    ctx.fillText(trainDialogue[trainDialogueIndex], canvas.width / 2, canvas.height - 120);
 
    // Continue prompt
    ctx.fillStyle = "#FFD700";
    ctx.font = "13px serif";
    ctx.fillText("▶  Press SPACE to continue", canvas.width / 2, canvas.height - 95);
  }
 
  // HUD
  ctx.fillStyle = "#FFD700";
  ctx.font = "bold 18px serif";
  ctx.textAlign = "left";
  ctx.fillText("House Points: " + housePoints, 10, 25);
}