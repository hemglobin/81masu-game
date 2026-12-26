// const { Direction } = require("@minecraft/server");

// const { Block } = require("@minecraft/server");

const roomMessage = document.getElementById("roomMessage");
const createRoom = document.getElementById("createRoom");

const roomInput = document.getElementById("roomInput");
const joinRoom = document.getElementById("joinRoom");
const joinMessage = document.getElementById("joinMessage");

const protocol = location.protocol === "https:" ? "wss:" : "ws:";
const socket = new WebSocket(`${protocol}//${location.host}`);

const playerCount = document.getElementById("playerCount");

const gameStart = document.getElementById("gameStart");

const game = document.getElementById("game");
const matching = document.getElementById("matching");

const skill0 = document.getElementById("skill0");
const skill1 = document.getElementById("skill1");
const skill2 = document.getElementById("skill2");

const skillNow = document.getElementById("skillNow");

let skillNumber = 0;

const playerNumber = document.getElementById("playerNumber");

let player = 0;



let start = false;

socket.addEventListener("open", () => {
    console.log("サーバーに接続しました！");
});

socket.addEventListener("message", (event) => {

    console.log("サーバーから受信:", event.data);

    const data = JSON.parse(event.data);

    if (data.type === "roomCreated") {

        roomMessage.textContent = "部屋番号：" + data.roomId;

    }

    if (data.type === "joinResult") {

        joinMessage.textContent = data.message;

    }

    if (data.type === "playerCount") {

        playerCount.textContent = "参加人数：" + data.count + "人";

    }

    if (data.type === "playerNumber") {

        playerNumber.textContent = "あなた：プレイヤー" + data.number;

        if (data.number === 1) {
            gameStart.style.display = "block";
        }

        player = data.number;

        console.log(player);
    }

    if (data.type === "start") {

        console.log("aaa");
        start = true;

        const redX = data.redX
        const redY = data.redY;
        const blueX = data.blueX;
        const blueY = data.blueY;

        const redPoint = data.redPoint;
        const bluePoint = data.bluePoint;


        run(redX, redY, blueX, blueY);

        console.log(redX);
        console.log(redY);
        console.log(blueX);
        console.log(blueY);

        redPointNow.textContent = "ポイント：" + redPoint + "p";
        bluePointNow.textContent = "ポイント：" + bluePoint + "p";

        updataButton();
    }






    // ゲームシステム

    if (data.type === "redChoose") {

        const clickCount = data.clickCount;

        const command = data.command;

        const point = data.point;

        console.log(clickCount, command, point);

        redPointNow.textContent = "ポイント：" + point + "p"

        if (clickCount === 1) {

            redCommands.style.display = "block"

            if (command === 0) {

                redFirst = "１回目：上 "

            } else if (command === 1) {

                redFirst = "１回目：下 "

            } else if (command === 2) {

                redFirst = "１回目：左 "

            } else if (command === 3) {

                redFirst = "１回目：右 "

            }
        }

        if (clickCount === 2) {

            redCommands.style.display = "block"

            if (command === 0) {

                redSecond = "ーー２回目：上 "

            } else if (command === 1) {

                redSecond = "ーー２回目：下 "

            } else if (command === 2) {

                redSecond = "ーー２回目：左 "

            } else if (command === 3) {

                redSecond = "ーー２回目：右 "

            }
        }

        if (clickCount === 3) {

            redCommands.style.display = "block"

            if (command === 0) {

                redThird = "ーー３回目：上 "

            } else if (command === 1) {

                redThird = "ーー３回目：下 "

            } else if (command === 2) {

                redThird = "ーー３回目：左 "

            } else if (command === 3) {

                redThird = "ーー３回目：右 "

            }
        }

        if (clickCount === 4) {

            if (command === 0) {

                red4th = "ーー４回目：上"

            } else if (command === 1) {

                red4th = "ーー４回目：下"

            } else if (command === 2) {

                red4th = "ーー４回目：左"

            } else if (command === 3) {

                red4th = "ーー４回目：右"

            }
        }

        if (clickCount === 5) {

            if (command === 0) {

                red5th = "ーー５回目：上"

            } else if (command === 1) {

                red5th = "ーー５回目：下"

            } else if (command === 2) {

                red5th = "ーー５回目：左"

            } else if (command === 3) {

                red5th = "ーー５回目：右"

            }
        }

        if (clickCount === 6) {

            if (command === 0) {

                red6th = "ーー６回目：上"

            } else if (command === 1) {

                red6th = "ーー６回目：下"

            } else if (command === 2) {

                red6th = "ーー６回目：左"

            } else if (command === 3) {

                red6th = "ーー６回目：右"

            }
        }

        redCommands.textContent = redFirst + redSecond + redThird + red4th + red5th + red6th;
    }

    if (data.type === "blueChoose") {

        const clickCount = data.clickCount;

        const command = data.command;

        const point = data.point;

        console.log(clickCount, command, point);

        bluePointNow.textContent = "ポイント：" + point + "p"

        if (clickCount === 1) {

            blueCommands.style.display = "block"

            if (command === 0) {

                blueFirst = "１回目：上"

            } else if (command === 1) {

                blueFirst = "１回目：下"

            } else if (command === 2) {

                blueFirst = "１回目：左"

            } else if (command === 3) {

                blueFirst = "１回目：右"

            }
        }

        if (clickCount === 2) {

            if (command === 0) {

                blueSecond = "ーー２回目：上"

            } else if (command === 1) {

                blueSecond = "ーー２回目：下"

            } else if (command === 2) {

                blueSecond = "ーー２回目：左"

            } else if (command === 3) {

                blueSecond = "ーー２回目：右"

            }
        }

        if (clickCount === 3) {

            if (command === 0) {

                blueThird = "ーー３回目：上"

            } else if (command === 1) {

                blueThird = "ーー３回目：下"

            } else if (command === 2) {

                blueThird = "ーー３回目：左"

            } else if (command === 3) {

                blueThird = "ーー３回目：右"

            }
        }

        if (clickCount === 4) {

            blueCommands.style.display = "block"

            if (command === 0) {

                blue4th = "ーー４回目：上"

            } else if (command === 1) {

                blue4th = "ーー４回目：下"

            } else if (command === 2) {

                blue4th = "ーー４回目：左"

            } else if (command === 3) {

                blue4th = "ーー４回目：右"

            }
        }

        if (clickCount === 5) {

            blueCommands.style.display = "block"

            if (command === 0) {

                blue5th = "ーー５回目：上"

            } else if (command === 1) {

                blue5th = "ーー５回目：下"

            } else if (command === 2) {

                blue5th = "ーー５回目：左"

            } else if (command === 3) {

                blue5th = "ーー５回目：右"

            }
        }

        if (clickCount === 6) {

            blueCommands.style.display = "block"

            if (command === 0) {

                blue6th = "ーー６回目：上"

            } else if (command === 1) {

                blue6th = "ーー６回目：下"

            } else if (command === 2) {

                blue6th = "ーー６回目：左"

            } else if (command === 3) {

                blue6th = "ーー６回目：右"

            }
        }

        blueCommands.textContent = blueFirst + blueSecond + blueThird + blue4th + blue5th + blue6th;

    }

    if (data.type === "redChooseSkill") {

        const point = data.point;

        redPointNow.textContent = "ポイント：" + point + "p";
    }

    if (data.type === "blueChooseSkill") {

        const point = data.point;

        bluePointNow.textContent = "ポイント：" + point + "p";
    }

    if (data.type === "commandStart") {

        const redPoint = data.redPoint;
        const bluePoint = data.bluePoint;

        console.log("command start!");

        console.log(redPoint);
        console.log(bluePoint);

        redPointNow.textContent = "ポイント：" + redPoint + "p";
        bluePointNow.textContent = "ポイント：" + bluePoint + "p";

        updataButton(false);
    }

    if (data.type === "commandFinish") {

        console.log("move start!");

        redFirst = "";
        redSecond = "";
        redThird = "";
        red4th = "";
        red5th = "";
        red6th = "";

        blueFirst = "";
        blueSecond = "";
        blueThird = "";
        blue4th = "";
        blue5th = "";
        blue6th = "";

        redCommands.textContent = "";

        blueCommands.textContent = "";

        red.style.display = "none";

        blue.style.display = "none";
    }











    if (data.type === "redOneUp") {

        console.log("上に1マス");

        const redY = data.redY;
        const currentY = data.currentY;

        const moveY = y[redY] - y[currentY];

        red_tp.style.setProperty("--red_suraimu_next_Y", moveY + "px");

        red_tp.style.animation = "none";

        requestAnimationFrame(() => {

            red_tp.style.animation = "redMoveUpDown 0.3s linear";

            setTimeout(() => {

                red_tp.style.setProperty("--red_suraimu-top", y[redY] + "px");

                red_tp.style.animation = "none";

            }, 200);
        });

    }

    if (data.type === "redOneDown") {

        console.log("下に1マス");

        const redY = data.redY;
        const currentY = data.currentY;

        const moveY = y[redY] - y[currentY];

        red_tp.style.setProperty("--red_suraimu_next_Y", moveY + "px");

        red_tp.style.animation = "none";

        requestAnimationFrame(() => {

            red_tp.style.animation = "redMoveUpDown 0.3s linear";

            setTimeout(() => {

                red_tp.style.setProperty("--red_suraimu-top", y[redY] + "px");

                red_tp.style.animation = "none";

            }, 200);
        });

    }

    if (data.type === "redOneLeft") {

        console.log("左に1マス");

        const redX = data.redX;
        const currentX = data.currentX;

        const moveX = x[redX] - x[currentX];

        red_tp.style.setProperty("--red_suraimu_next_X", moveX + "px");

        red_tp.style.animation = "none";

        requestAnimationFrame(() => {

            red_tp.style.animation = "redMoveLeftRight 0.3s linear";

            setTimeout(() => {

                red_tp.style.setProperty("--red_suraimu-left", x[redX] + "px");

                red_tp.style.animation = "none";

            }, 200);
        });

    }

    if (data.type === "redOneRight") {

        console.log("右に1マス");

        const redX = data.redX;
        const currentX = data.currentX;

        const moveX = x[redX] - x[currentX];

        red_tp.style.setProperty("--red_suraimu_next_X", moveX + "px");

        red_tp.style.animation = "none";

        requestAnimationFrame(() => {

            red_tp.style.animation = "redMoveLeftRight 0.3s linear";

            setTimeout(() => {

                red_tp.style.setProperty("--red_suraimu-left", x[redX] + "px");

                red_tp.style.animation = "none";

            }, 200);
        });

    }



    if (data.type === "blueOneUp") {

        console.log("上に1マス");

        const blueY = data.blueY;
        const currentY = data.currentY;

        const moveY = y[blueY] - y[currentY];

        blue_tp.style.setProperty("--blue_suraimu_next_Y", moveY + "px");

        blue_tp.style.animation = "none";

        requestAnimationFrame(() => {

            blue_tp.style.animation = "blueMoveUpDown 0.3s linear";

            setTimeout(() => {

                blue_tp.style.setProperty("--blue_suraimu-top", y[blueY] + "px");

                blue_tp.style.animation = "none";

            }, 200);
        });

    }

    if (data.type === "blueOneDown") {

        console.log("下に1マス");

        const blueY = data.blueY;
        const currentY = data.currentY;

        const moveY = y[blueY] - y[currentY];

        blue_tp.style.setProperty("--blue_suraimu_next_Y", moveY + "px");

        blue_tp.style.animation = "none";

        requestAnimationFrame(() => {

            blue_tp.style.animation = "blueMoveUpDown 0.3s linear";

            setTimeout(() => {

                blue_tp.style.setProperty("--blue_suraimu-top", y[blueY] + "px");

                blue_tp.style.animation = "none";

            }, 200);
        });

    }

    if (data.type === "blueOneLeft") {

        console.log("左に1マス");

        const blueX = data.blueX;
        const currentX = data.currentX;

        const moveX = x[blueX] - x[currentX];

        blue_tp.style.setProperty("--blue_suraimu_next_X", moveX + "px");

        blue_tp.style.animation = "none";

        requestAnimationFrame(() => {

            blue_tp.style.animation = "blueMoveLeftRight 0.3s linear";

            setTimeout(() => {

                blue_tp.style.setProperty("--blue_suraimu-left", x[blueX] + "px");

                blue_tp.style.animation = "none";

            }, 200);
        });

    }

    if (data.type === "blueOneRight") {

        console.log("右に1マス");

        const blueX = data.blueX;
        const currentX = data.currentX;

        const moveX = x[blueX] - x[currentX];

        blue_tp.style.setProperty("--blue_suraimu_next_X", moveX + "px");

        blue_tp.style.animation = "none";

        requestAnimationFrame(() => {

            blue_tp.style.animation = "blueMoveLeftRight 0.3s linear";

            setTimeout(() => {

                blue_tp.style.setProperty("--blue_suraimu-left", x[blueX] + "px");

                blue_tp.style.animation = "none";

            }, 200);
        });

    }

    // スキルシステム

    if (data.type === "skillChoose_0") {

        console.log("入れ替わり!");

        const redX = data.redX;

        const redY = data.redY;

        const blueX = data.blueX;

        const blueY = data.blueY;

        red_tp.style.setProperty("--red_suraimu-top", y[redY] + "px");
        red_tp.style.setProperty("--red_suraimu-left", x[redX] + "px");

        blue_tp.style.setProperty("--blue_suraimu-top", y[blueY] + "px");
        blue_tp.style.setProperty("--blue_suraimu-left", x[blueX] + "px");
    }

    if (data.type === "skillActive_0") {

        const skillActive = document.getElementById("skillActive");

        skillActive.style.display = "block";

        skillActive.style.animation = "move1 0.3s ease-out"

        sound3.play();

        setTimeout(() => {

            skillActive.style.display = "none";

        }, 2000);
    }

    if (data.type === "redWin") {

        const redWinNumber = data.redWinNumber;
        const blueWinNumber = data.blueWinNumber;

        redWins.textContent = redWinNumber + " - " + blueWinNumber;

        blueWins.textContent = blueWinNumber + " - " + redWinNumber;

        redFinish.style.display = "block";
        redResult.textContent = "YOU WIN!";
        blueFinish.style.display = "block";
        blueResult.textContent = "YOU LOSE...";



        updataButton(true);

        setTimeout(() => {

            socket.send(JSON.stringify({
                type: "oneMore"
            }));

        }, 5000);

    }

    if (data.type === "blueWin") {

        const blueWinNumber = data.blueWinNumber;
        const redWinNumber = data.redWinNumber;

        redWins.textContent = redWinNumber + " - " + blueWinNumber;

        blueWins.textContent = blueWinNumber + " - " + redWinNumber;

        blueFinish.style.display = "block";
        blueResult.textContent = "YOU WIN!";
        redFinish.style.display = "block";
        redResult.textContent = "YOU LOSE...";

        updataButton(true);

        setTimeout(() => {

            socket.send(JSON.stringify({
                type: "oneMore"
            }));

        }, 5000);

    }

    if (data.type === "redVictory") {

        const redWinNumber = data.redWinNumber;
        const blueWinNumber = data.blueWinNumber;

        redWins.textContent = redWinNumber + " - " + blueWinNumber;

        blueWins.textContent = blueWinNumber + " - " + redWinNumber;

        blueFinish.style.display = "block";
        blueResult.textContent = "YOU VICTORY!";
        redFinish.style.display = "block";
        redResult.textContent = "YOU DEFEAT...";

        oneMore.style.display = "block";

        updataButton(true);

        console.log("unko");

    }

    if (data.type === "blueVictory") {

        const blueWinNumber = data.blueWinNumber;
        const redWinNumber = data.redWinNumber;

        redWins.textContent = redWinNumber + " - " + blueWinNumber;

        blueWins.textContent = blueWinNumber + " - " + redWinNumber;

        blueFinish.style.display = "block";
        blueResult.textContent = "YOU VICTORY!";
        redFinish.style.display = "block";
        redResult.textContent = "YOU DEFEAT...";

        oneMore.style.display = "block";

        updataButton(true);

        console.log("unko");

    }

    if (data.type === "oneMoreStart") {

        start = true;

        const redX = data.redX
        const redY = data.redY;
        const blueX = data.blueX;
        const blueY = data.blueY;
        const redWinNumber = data.redWinNumber;
        const blueWinNumber = data.blueWinNumber;

        run(redX, redY, blueX, blueY);

        console.log(redX);
        console.log(redY);
        console.log(blueX);
        console.log(blueY);

        redFirst = "";
        redSecond = "";
        redThird = "";
        red4th = "";
        red5th = "";
        red6th = "";

        blueFirst = "";
        blueSecond = "";
        blueThird = "";
        blue4th = "";
        blue5th = "";
        blue6th = "";

        redCommands.textContent = "";
        blueCommands.textContent = "";

        redPointNow.textContent = "ポイント：" + 3 + "p";
        bluePointNow.textContent = "ポイント：" + 3 + "p";

        redWins.textContent = redWinNumber;
        blueWins.textContent = blueWinNumber;

        blueFinish.style.display = "none";
        redFinish.style.display = "none";

        oneMore.style.display = "none";

        updataButton(false);
    }

    // if (data.type === "log") {

    //     log.textContent = data.log;

    // }







});

createRoom.addEventListener("click", () => {

    console.log("部屋を作るボタンが押されました！");

    socket.send(JSON.stringify({
        type: "createRoom"
    }));

});

joinRoom.addEventListener("click", () => {

    const roomId = roomInput.value;

    console.log("参加ボタンを押しました！");
    console.log("部屋番号:", roomId);
    console.log("WebSocket状態:", socket.readyState);

    socket.send(JSON.stringify({
        type: "joinRoom",
        roomId: roomId
    }));

    console.log("サーバーに送信しました！")
});

gameStart.addEventListener("click", () => {

    console.log("game start!")

    socket.send(JSON.stringify({
        type: "gameStart"
    }));


});

skill0.addEventListener("click", () => {

    skillNumber = 0;

    console.log(skillNumber);

    skillNow.textContent = "今のスキル---入れ替え";
});

skill1.addEventListener("click", () => {

    skillNumber = 1;

    console.log(skillNumber);

    skillNow.textContent = "今のスキル---カウンター";
});

skill2.addEventListener("click", () => {

    skillNumber = 2;

    console.log(skillNumber);

    skillNow.textContent = "今のスキル---リバース";
});







function run(redX, redY, blueX, blueY) {
    if (start === true) {

        console.log("bbb")

        matching.style.display = "none";

        game.style.display = "block";

        console.log("game:", game);
        console.log("field:", document.querySelector(".board"));





        red_tp.style.setProperty("--red_suraimu-top", y[redY] + "px");
        red_tp.style.setProperty("--red_suraimu-left", x[redX] + "px");

        blue_tp.style.setProperty("--blue_suraimu-top", y[blueY] + "px");
        blue_tp.style.setProperty("--blue_suraimu-left", x[blueX] + "px");
    }

}

function updataButton(judgeWin) {

    console.log(player);

    if (judgeWin === true) {

        if (player === 1) {

            red.style.display = "block";
            blue.style.display = "none";

            redCommands.style.display = "none";
            redOperation.style.display = "none";

        } else if (player === 2) {

            red.style.display = "none";
            blue.style.display = "block";

            blueCommands.style.display = "none";
            blueOperation.style.display = "none";

        }

    } else {

        if (player === 1) {

            red.style.display = "block";
            blue.style.display = "none";

            redCommands.style.display = "block";
            redOperation.style.display = "block";

        } else if (player === 2) {

            red.style.display = "none";
            blue.style.display = "block";

            blueCommands.style.display = "block";
            blueOperation.style.display = "block";

        }

    }

}

function nextGame() {

    socket.send(JSON.stringify({
        type: "nextGame"
    }));

}

const redUp = document.getElementById("redUp");
const redDown = document.getElementById("redDown");
const redLeft = document.getElementById("redLeft");
const redRight = document.getElementById("redRight");

const blueUp = document.getElementById("blueUp");
const blueDown = document.getElementById("blueDown");
const blueLeft = document.getElementById("blueLeft");
const blueRight = document.getElementById("blueRight");

const redChooseSkill = document.getElementById("redChooseSkill");
const blueChooseSkill = document.getElementById("blueChooseSkill");

const redReady = document.getElementById("redReady");
const blueReady = document.getElementById("blueReady");


const red_tp = document.getElementById("red_suraimu");
const blue_tp = document.getElementById("blue_suraimu");

let redFirst = "";
let redSecond = "";
let redThird = "";
let red4th = "";
let red5th = "";
let red6th = "";

const redCommands = document.getElementById("redCommands");

let blueFirst = "";
let blueSecond = "";
let blueThird = "";
let blue4th = "";
let blue5th = "";
let blue6th = "";

const blueCommands = document.getElementById("blueCommands");

const red = document.getElementById("red");
const blue = document.getElementById("blue");

const redOperation = document.getElementById("redOperation");
const blueOperation = document.getElementById("blueOperation");

const redResult = document.getElementById("redResult");
const blueResult = document.getElementById("blueResult");

const redWins = document.getElementById("redWins");
const blueWins = document.getElementById("blueWins");

const oneMore = document.getElementById("oneMore");

const redFinish = document.getElementById("redFinish");
const blueFinish = document.getElementById("blueFinish");

const redPointNow = document.getElementById("redPointNow");
const bluePointNow = document.getElementById("bluePointNow");



const sound1 = new Audio("sound1.mp3");
const sound2 = new Audio("sound2.mp3");
const sound3 = new Audio("sound3.mp3");



const x = [8, 75, 143, 212, 281, 349, 417, 485, 553];
const y = [0, 53, 106, 160, 218, 272, 327, 382, 436, 500];








redUp.addEventListener("click", () => {

    console.log("サーバーに赤上を送信！")

    socket.send(JSON.stringify({
        type: "redCommand",
        command: 0
    }));

    sound1.pause();
    sound1.currentTime = 0;
    sound1.play();
});

redDown.addEventListener("click", () => {

    console.log("サーバーに赤下を送信！")

    socket.send(JSON.stringify({
        type: "redCommand",
        command: 1
    }));

    sound1.pause();
    sound1.currentTime = 0;
    sound1.play();
});

redLeft.addEventListener("click", () => {

    console.log("サーバーに赤左を送信！")

    socket.send(JSON.stringify({
        type: "redCommand",
        command: 2
    }));

    sound1.pause();
    sound1.currentTime = 0;
    sound1.play();
});

redRight.addEventListener("click", () => {

    console.log("サーバーに赤右を送信！")

    socket.send(JSON.stringify({
        type: "redCommand",
        command: 3
    }));

    sound1.pause();
    sound1.currentTime = 0;
    sound1.play();
});



blueUp.addEventListener("click", () => {

    console.log("サーバーに青上を送信！")

    socket.send(JSON.stringify({
        type: "blueCommand",
        command: 0
    }));

    sound1.pause();
    sound1.currentTime = 0;
    sound1.play();
});

blueDown.addEventListener("click", () => {

    console.log("サーバーに青下を送信！")

    socket.send(JSON.stringify({
        type: "blueCommand",
        command: 1
    }));

    sound1.pause();
    sound1.currentTime = 0;
    sound1.play();
});

blueLeft.addEventListener("click", () => {

    console.log("サーバーに青左を送信！")

    socket.send(JSON.stringify({
        type: "blueCommand",
        command: 2
    }));

    sound1.pause();
    sound1.currentTime = 0;
    sound1.play();
});

blueRight.addEventListener("click", () => {

    console.log("サーバーに青右を送信！")

    socket.send(JSON.stringify({
        type: "blueCommand",
        command: 3
    }));

    sound1.pause();
    sound1.currentTime = 0;
    sound1.play();
});

redChooseSkill.addEventListener("click", () => {

    console.log("サーバーに赤スキルを送信！");

    if (skillNumber === 0) {

        socket.send(JSON.stringify({
            type: "redChooseSkill",
            skill: 0
        }));
    } else if (skillNumber === 1) {

        socket.send(JSON.stringify({
            type: "redChooseSkill",
            skill: 1
        }));
    } else if (skillNumber === 2) {

        socket.send(JSON.stringify({
            type: "redChooseSkill",
            skill: 2
        }));
    }

    sound1.pause();
    sound1.currentTime = 0;
    sound1.play();
});

blueChooseSkill.addEventListener("click", () => {

    console.log("サーバーに青スキルを送信！");

    if (skillNumber === 0) {

        socket.send(JSON.stringify({
            type: "blueChooseSkill",
            skill: 0
        }));
    } else if (skillNumber === 1) {

        socket.send(JSON.stringify({
            type: "blueChooseSkill",
            skill: 1
        }));
    } else if (skillNumber === 2) {

        socket.send(JSON.stringify({
            type: "blueChooseSkill",
            skill: 2
        }));
    }

    sound1.pause();
    sound1.currentTime = 0;
    sound1.play();
});

redReady.addEventListener("click", () => {

    console.log("サーバーに赤決定を送信！")

    socket.send(JSON.stringify({
        type: "redReady",

    }));

    sound2.pause();
    sound2.currentTime = 0;
    sound2.play();
});

blueReady.addEventListener("click", () => {

    console.log("サーバーに青決定を送信！")

    socket.send(JSON.stringify({
        type: "blueReady",

    }));

    sound2.pause();
    sound2.currentTime = 0;
    sound2.play();


});

oneMore.addEventListener("click", () => {

    console.log("サーバーに赤続行を送信！");

    socket.send(JSON.stringify({
        type: "oneMore"
    }));
})





