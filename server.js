const http = require("http");
const fs = require("fs");
const WebSocket = require("ws");
const { type } = require("os");
const { send } = require("process");
const console = require("console");
const path = require("path");

const httpServer = http.createServer((req, res) => {

    let filePath = req.url === "/" ? "/index.html" : req.url;

    // ?○○ のようなクエリを取り除く
    filePath = filePath.split("?")[0];

    const fullPath = path.join(__dirname, decodeURIComponent(filePath));

    fs.readFile(fullPath, (err, data) => {

        if (err) {
            res.writeHead(404);
            res.end("Not Found");
            return;
        }

        const ext = path.extname(fullPath).toLowerCase();

        const contentTypes = {
            ".html": "text/html; charset=utf-8",
            ".js": "text/javascript; charset=utf-8",
            ".css": "text/css; charset=utf-8",
            ".png": "image/png",
            ".jpg": "image/jpeg",
            ".jpeg": "image/jpeg",
            ".mp3": "audio/mpeg"
        };

        res.writeHead(200, {
            "Content-Type": contentTypes[ext] || "application/octet-stream"
        });

        res.end(data);
    });

});

const PORT = process.env.PORT || 8080;

httpServer.listen(PORT, "0.0.0.0", () => {
    console.log("Webサーバーを起動しました！");
});



const server = new WebSocket.Server({
    server: httpServer
});

console.log("WebSocketサーバーを起動しました！");

const rooms = {};



server.on("connection", (socket) => {

    console.log("プレイヤーが接続しました！");

    socket.on("close", () => {
        console.log("プレイヤーの接続が切れました！");
    });

    socket.on("error", (error) => {
        console.log("WebSocketエラー：", error);
    });

    socket.on("message", (message) => {

        console.log("受信:", message.toString());

        const data = JSON.parse(message);

        if (data.type === "createRoom") {

            const roomId = Math.floor(1000 + Math.random() * 9000);

            rooms[roomId] = {
                player: [socket],
                redPosition: {
                    x: 4,
                    y: 7
                },
                bluePosition: {
                    x: 4,
                    y: 1
                },

                redCommands: {
                    move: [],
                    skill: undefined
                },
                blueCommands: {
                    move: [],
                    skill: undefined
                },

                redReady: false,
                blueReady: false,

                count: 1,

                redSkillCount: 0,
                blueSkillCount: 0,

                redClickCount: 0,
                blueClickCount: 0,

                redFinish: false,
                blueFinish: false,

                redPoint: 3,
                bluePoint: 3,

                redCounter: false,
                blueCounter: false,

                redReverse: false,
                blueReverse: false,

                redWinNumber: 0,
                blueWinNumber: 0,

                redWinTrue: false,
                blueWinTrue: false,
            };

            // このプレイヤーがいる部屋を記録
            socket.roomId = roomId

            console.log("部屋を作成しました：" + roomId);

            // 部屋番号を送る
            socket.send(JSON.stringify({
                type: "roomCreated",
                roomId: roomId
            }));

            console.log(rooms[roomId].player.length);

            // 参加人数を送る
            socket.send(JSON.stringify({
                type: "playerCount",
                count: rooms[roomId].player.length
            }));

            // 1人目なのでプレイヤー1
            socket.send(JSON.stringify({
                type: "playerNumber",
                number: 1
            }));

            socket.playerNumber = rooms[roomId].player.length;
        }

        if (data.type === "joinRoom") {

            const roomId = data.roomId;

            console.log("参加しようとしています：", roomId);
            console.log("現在の部屋：", rooms);

            if (rooms[roomId]) {

                // このプレイヤーがいる部屋を記録
                socket.roomId = roomId;

                rooms[roomId].player.push(socket);

                socket.playerNumber = rooms[roomId].player.length;

                console.log("参加成功！");
                console.log("現在の人数：", rooms[roomId].player.length);

                const playerNumber = rooms[roomId].player.length;

                console.log(
                    "プレイヤーが部屋 " +
                    roomId +
                    " に参加しました！"
                );

                console.log(
                    "プレイヤー番号：" +
                    playerNumber
                );

                socket.send(JSON.stringify({
                    type: "playerNumber",
                    number: playerNumber
                }));



                // 現在の人数
                const playerCount = rooms[roomId].player.length;

                // 部屋にいる全員に人数を送る
                rooms[roomId].player.forEach((player) => {

                    player.send(JSON.stringify({
                        type: "playerCount",
                        count: playerCount
                    }));

                });




            } else {

                console.log("部屋が見つかりません：", roomId);

                socket.send(JSON.stringify({
                    type: "joinResult",
                    message: "その部屋はありません。"
                }));

            }
        }

        if (data.type === "gameStart") {

            const roomId = socket.roomId;



            console.log("ゲーム開始！");
            console.log("部屋番号：" + roomId);



            rooms[roomId].player.forEach((player) => {

                console.log("startを送信！");

                player.send(JSON.stringify({
                    type: "start",
                    redX: rooms[roomId].redPosition.x,
                    redY: rooms[roomId].redPosition.y,
                    blueX: rooms[roomId].bluePosition.x,
                    blueY: rooms[roomId].bluePosition.y,
                    playerNumber: socket.playerNumber,
                    redPoint: rooms[roomId].redPoint,
                    bluePoint: rooms[roomId].bluePoint
                }));

            });



        }




        // ゲームシステム↓↓↓↓↓

        if (data.type === "redCommand") {

            const roomId = socket.roomId;

            const command = data.command;

            if (rooms[roomId].redPoint > 0 && rooms[roomId].redCommands.skill === undefined) {

                rooms[roomId].redPoint--;

                rooms[roomId].redClickCount++;

                const clickCount = rooms[roomId].redClickCount;

                const point = rooms[roomId].redPoint;

                redCommand(command, roomId, clickCount, point);

                console.log("aaa");

            }
        }

        if (data.type === "blueCommand") {

            const roomId = socket.roomId;

            const command = data.command;

            if (rooms[roomId].bluePoint > 0 && rooms[roomId].blueCommands.skill === undefined) {

                rooms[roomId].bluePoint--;

                rooms[roomId].blueClickCount++;

                const clickCount = rooms[roomId].blueClickCount;

                const point = rooms[roomId].bluePoint;

                blueCommand(command, roomId, clickCount, point);

                console.log("aaa");
            }


        }

        if (data.type === "redChooseSkill") {

            const roomId = socket.roomId;

            const skill = data.skill;

            console.log(skill);

            if (rooms[roomId].redSkillCount === 0 && rooms[roomId].count !== 1 && rooms[roomId].redPoint >= 2) {

                rooms[roomId].redPoint = rooms[roomId].redPoint - 2;

                rooms[roomId].redCommands.skill = skill;

                const point = rooms[roomId].redPoint;

                socket.send(JSON.stringify({
                    type: "redChooseSkill",
                    point: point
                }));

                console.log("赤スキル：" + rooms[roomId].redCommands.skill);
            } else {

                console.log("スキルが選択できなかった！");
            }

        }

        if (data.type === "blueChooseSkill") {

            const roomId = socket.roomId;

            const skill = data.skill;

            console.log(skill);

            if (rooms[roomId].blueSkillCount === 0 && rooms[roomId].count !== 1 && rooms[roomId].bluePoint >= 2) {

                rooms[roomId].bluePoint = rooms[roomId].bluePoint - 2;

                rooms[roomId].blueCommands.skill = skill;

                const point = rooms[roomId].bluePoint;

                socket.send(JSON.stringify({
                    type: "blueChooseSkill",
                    point: point
                }));

                console.log("青スキル" + rooms[roomId].blueCommands.skill);
            } else {

                console.log("スキルが選択できなかった！");
            }


        }

        if (data.type === "redReady") {

            const roomId = socket.roomId;

            console.log("赤の準備完了！")

            rooms[roomId].redReady = true;

            if (rooms[roomId].redReady === true && rooms[roomId].blueReady === true) {

                rooms[roomId].player.forEach((player) => {

                    console.log("コマンドを消します！");

                    player.send(JSON.stringify({
                        type: "commandFinish"
                    }));
                });

                confirmation(roomId);
            }

        }

        if (data.type === "blueReady") {

            const roomId = socket.roomId;

            console.log("青の準備完了！")

            rooms[roomId].blueReady = true;

            if (rooms[roomId].redReady === true && rooms[roomId].blueReady === true) {

                rooms[roomId].player.forEach((player) => {

                    console.log("コマンドを消します！");

                    player.send(JSON.stringify({
                        type: "commandFinish"
                    }));
                });

                confirmation(roomId);
            }

        }

        if (data.type === "oneMore") {

            const roomId = socket.roomId;

            if (rooms[roomId].redWinNumber === 2 || rooms[roomId].blueWinNumber === 2) {

                rooms[roomId].redWinNumber = 0;
                rooms[roomId].blueWinNumber = 0;

            }

            rooms[roomId].redPosition.x = 4;
            rooms[roomId].redPosition.y = 7;
            rooms[roomId].bluePosition.x = 4;
            rooms[roomId].bluePosition.y = 1;
            rooms[roomId].redCommands.move = [];
            rooms[roomId].redCommands.skill = undefined;
            rooms[roomId].blueCommands.move = [];
            rooms[roomId].blueCommands.skill = undefined;
            rooms[roomId].redReady = false;
            rooms[roomId].blueReady = false;
            rooms[roomId].count = 1;
            rooms[roomId].redSkillCount = 0;
            rooms[roomId].blueSkillCount = 0;
            rooms[roomId].redClickCount = 0;
            rooms[roomId].blueClickCount = 0;
            rooms[roomId].redFinish = false;
            rooms[roomId].blueFinish = false;
            rooms[roomId].redPoint = 3;
            rooms[roomId].bluePoint = 3;
            rooms[roomId].redCounter = false;
            rooms[roomId].blueCounter = false;
            rooms[roomId].redReverse = false;
            rooms[roomId].blueReverse = false;
            rooms[roomId].redWinTrue = false;
            rooms[roomId].blueWinTrue = false;


            console.log("ゲーム開始！");
            console.log("部屋番号：" + roomId);

            rooms[roomId].player.forEach((player) => {

                console.log("このplayerの番号：" + player.playerNumber);

                console.log("startを送信！");

                player.send(JSON.stringify({
                    type: "oneMoreStart",
                    redX: rooms[roomId].redPosition.x,
                    redY: rooms[roomId].redPosition.y,
                    blueX: rooms[roomId].bluePosition.x,
                    blueY: rooms[roomId].bluePosition.y,
                    redWinNumber: rooms[roomId].redWinNumber,
                    blueWinNumber: rooms[roomId].blueWinNumber,
                    playerNumber: player.playerNumber
                }));

            });

        }












    });



    function redCommand(command, roomId, clickCount, point) {

        rooms[roomId].redCommands.move.push(command);

        socket.send(JSON.stringify({
            type: "redChoose",
            clickCount: clickCount,
            command: command,
            point: point
        }));

        console.log(command);

        console.log("赤：" + rooms[roomId].redCommands.move);
    }



    function blueCommand(command, roomId, clickCount, point) {

        rooms[roomId].blueCommands.move.push(command);

        socket.send(JSON.stringify({
            type: "blueChoose",
            clickCount: clickCount,
            command: command,
            point: point
        }));

        console.log(command);

        console.log("青：" + rooms[roomId].blueCommands.move);
    }



    function confirmation(roomId) {

        setTimeout(() => {

            const redSkill = rooms[roomId].redCommands.skill;
            const blueSkill = rooms[roomId].blueCommands.skill;

            console.log("redSkill =", redSkill);
            console.log("blueSkill =", blueSkill);

            if (redSkill === undefined &&
                blueSkill === undefined) {

                redMove(roomId);
                blueMove(roomId);

            } else if (redSkill !== undefined &&
                blueSkill === undefined) {

                console.log("赤スキル発動！");

                redSkillFunction(redSkill, roomId);

                setTimeout(() => {

                    if (rooms[roomId].redReverse === true) {

                        if (rooms[roomId].blueCommands.move[0] === 0) {

                            rooms[roomId].blueCommands.move[0]++;

                        } else if (rooms[roomId].blueCommands.move[0] === 1) {

                            rooms[roomId].blueCommands.move[0]--;

                        } else if (rooms[roomId].blueCommands.move[0] === 2) {

                            rooms[roomId].blueCommands.move[0]++;

                        } else if (rooms[roomId].blueCommands.move[0] === 3) {

                            rooms[roomId].blueCommands.move[0]--;

                        }

                        if (rooms[roomId].blueCommands.move[1] === 0) {

                            rooms[roomId].blueCommands.move[1]++;

                        } else if (rooms[roomId].blueCommands.move[1] === 1) {

                            rooms[roomId].blueCommands.move[1]--;

                        } else if (rooms[roomId].blueCommands.move[1] === 2) {

                            rooms[roomId].blueCommands.move[1]++;

                        } else if (rooms[roomId].blueCommands.move[1] === 3) {

                            rooms[roomId].blueCommands.move[1]--;

                        }

                        if (rooms[roomId].blueCommands.move[2] === 0) {

                            rooms[roomId].blueCommands.move[2]++;

                        } else if (rooms[roomId].blueCommands.move[2] === 1) {

                            rooms[roomId].blueCommands.move[2]--;

                        } else if (rooms[roomId].blueCommands.move[2] === 2) {

                            rooms[roomId].blueCommands.move[2]++;

                        } else if (rooms[roomId].blueCommands.move[2] === 3) {

                            rooms[roomId].blueCommands.move[2]--;

                        }
                    }

                    blueMove(roomId);

                }, 3000);



            } else if (redSkill === undefined &&
                blueSkill !== undefined) {

                console.log("青スキル発動！");

                blueSkillFunction(blueSkill, roomId);

                setTimeout(() => {

                    if (rooms[roomId].blueReverse === true) {

                        if (rooms[roomId].redCommands.move[0] === 0) {

                            rooms[roomId].redCommands.move[0]++;

                        } else if (rooms[roomId].redCommands.move[0] === 1) {

                            rooms[roomId].redCommands.move[0]--;

                        } else if (rooms[roomId].redCommands.move[0] === 2) {

                            rooms[roomId].redCommands.move[0]++;

                        } else if (rooms[roomId].redCommands.move[0] === 3) {

                            rooms[roomId].redCommands.move[0]--;

                        }

                        if (rooms[roomId].redCommands.move[1] === 0) {

                            rooms[roomId].redCommands.move[1]++;

                        } else if (rooms[roomId].redCommands.move[1] === 1) {

                            rooms[roomId].redCommands.move[1]--;

                        } else if (rooms[roomId].redCommands.move[1] === 2) {

                            rooms[roomId].redCommands.move[1]++;

                        } else if (rooms[roomId].redCommands.move[1] === 3) {

                            rooms[roomId].redCommands.move[1]--;

                        }

                        if (rooms[roomId].redCommands.move[2] === 0) {

                            rooms[roomId].redCommands.move[2]++;

                        } else if (rooms[roomId].redCommands.move[2] === 1) {

                            rooms[roomId].redCommands.move[2]--;

                        } else if (rooms[roomId].redCommands.move[2] === 2) {

                            rooms[roomId].redCommands.move[2]++;

                        } else if (rooms[roomId].redCommands.move[2] === 3) {

                            rooms[roomId].redCommands.move[2]--;

                        }

                    }

                    redMove(roomId);

                }, 3000);

            } else if (redSkill !== undefined &&
                blueSkill !== undefined) {

                console.log("赤スキル発動！");

                redSkillFunction(redSkill, roomId);

                setTimeout(() => {

                    console.log("青スキル発動！");

                    blueSkillFunction(blueSkill, roomId);

                }, 4000);

            }

            rooms[roomId].count++;

            rooms[roomId].redPoint = rooms[roomId].redPoint + 3;

            rooms[roomId].bluePoint = rooms[roomId].bluePoint + 3;

            if (rooms[roomId].redPoint > 6) {

                rooms[roomId].redPoint = 6;

            }

            if (rooms[roomId].bluePoint > 6) {

                rooms[roomId].bluePoint = 6;

            }



        }, 700)


    }

    function commandStart(roomId) {

        setTimeout(() => {

            console.log("redFinish =" + rooms[roomId].redFinish);
            console.log("blueFinish =" + rooms[roomId].blueFinish);

            if (rooms[roomId].redFinish === true && rooms[roomId].blueFinish === true) {

                console.log("通過！");

                console.log("redPoint =", rooms[roomId].redPoint);
                console.log("bluePoint =", rooms[roomId].bluePoint);

                const redPoint = rooms[roomId].redPoint;
                const bluePoint = rooms[roomId].bluePoint;

                rooms[roomId].player.forEach((player) => {

                    console.log("コマンドを表示します！");

                    player.send(JSON.stringify({
                        type: "commandStart",
                        redPoint: redPoint,
                        bluePoint: bluePoint
                    }));
                });

                rooms[roomId].redClickCount = 0;
                rooms[roomId].blueClickCount = 0;

                rooms[roomId].redFinish = false;
                rooms[roomId].blueFinish = false;

                rooms[roomId].redCounter = false;
                rooms[roomId].blueCounter = false;

                rooms[roomId].blueReverse = false;
                rooms[roomId].redReverse = false;

            }
        }, 300)








    }

    function redMove(roomId) {

        const commands = rooms[roomId].redCommands;
        const redPos = rooms[roomId].redPosition;
        const bluePos = rooms[roomId].bluePosition;

        console.log(rooms[roomId].redDice + "回！");

        setTimeout(() => {

            if (commands.move.length === 0) {

                rooms[roomId].redCommands.move = [];

                rooms[roomId].redReady = false;
                rooms[roomId].blueReady = false;

                rooms[roomId].redFinish = true;

                commandStart(roomId);

                console.log("ooooo")
            }

            if (commands.move[0] === 0) {

                console.log("1回目：赤上に移動！");

                redOneUp(roomId);

            } else if (commands.move[0] === 1) {

                console.log("１回目：赤下に移動！");

                redOneDown(roomId);

            } else if (commands.move[0] === 2) {

                console.log("１回目：赤左に移動！");

                redOneLeft(roomId);

            } else if (commands.move[0] === 3) {

                console.log("１回目：赤右に移動！");

                redOneRight(roomId);

            }

            if (commands.move.length === 1) {

                rooms[roomId].redCommands.move = [];

                rooms[roomId].redReady = false;
                rooms[roomId].blueReady = false;

                rooms[roomId].redFinish = true;

                commandStart(roomId);
            }

        }, 1000);

        setTimeout(() => {

            if (redPos.x === bluePos.x && redPos.y === bluePos.y) {

                redWin(roomId);

                commands.move = [];

                console.log("赤", commands);

            }

            if (commands.move[1] === 0) {

                console.log("２回目：赤上に移動！");

                redOneUp(roomId);

            } else if (commands.move[1] === 1) {

                console.log("２回目：赤下に移動！");

                redOneDown(roomId);

            } else if (commands.move[1] === 2) {

                console.log("２回目：赤左に移動！");

                redOneLeft(roomId);

            } else if (commands.move[1] === 3) {

                console.log("２回目：赤右に移動！");

                redOneRight(roomId);

            }

            if (commands.move.length === 2) {

                rooms[roomId].redCommands.move = [];

                rooms[roomId].redReady = false;
                rooms[roomId].blueReady = false;

                rooms[roomId].redFinish = true;

                commandStart(roomId);
            }

        }, 2000);

        setTimeout(() => {

            if (redPos.x === bluePos.x && redPos.y === bluePos.y) {

                redWin(roomId);

                commands.move = [];

                console.log("赤", commands);

            }

            if (commands.move[2] === 0) {

                console.log("３回目：赤上に移動！");

                redOneUp(roomId);

            } else if (commands.move[2] === 1) {

                console.log("３回目：赤下に移動！");

                redOneDown(roomId);

            } else if (commands.move[2] === 2) {

                console.log("３回目：赤左に移動！");

                redOneLeft(roomId);

            } else if (commands.move[2] === 3) {

                console.log("３回目：赤右に移動！");

                redOneRight(roomId);

            }

            if (commands.move.length === 3) {

                rooms[roomId].redCommands.move = [];

                rooms[roomId].redReady = false;
                rooms[roomId].blueReady = false;

                rooms[roomId].redFinish = true;

                commandStart(roomId);
            }

        }, 3000);

        setTimeout(() => {

            if (redPos.x === bluePos.x && redPos.y === bluePos.y) {

                redWin(roomId);

                commands.move = [];

                console.log("赤", commands);

            }

            if (commands.move[3] === 0) {

                console.log("４回目：赤上に移動！");

                redOneUp(roomId);

            } else if (commands.move[3] === 1) {

                console.log("４回目：赤下に移動！");

                redOneDown(roomId);

            } else if (commands.move[3] === 2) {

                console.log("４回目：赤左に移動！");

                redOneLeft(roomId);

            } else if (commands.move[3] === 3) {

                console.log("４回目：赤右に移動！");

                redOneRight(roomId);

            }

            if (commands.move.length === 4) {

                rooms[roomId].redCommands.move = [];

                rooms[roomId].redReady = false;
                rooms[roomId].blueReady = false;

                rooms[roomId].redFinish = true;

                commandStart(roomId);
            }

        }, 4000);

        setTimeout(() => {

            if (redPos.x === bluePos.x && redPos.y === bluePos.y) {

                redWin(roomId);

                commands.move = [];

                console.log("赤", commands);

            }

            if (commands.move[4] === 0) {

                console.log("５回目：赤上に移動！");

                redOneUp(roomId);

            } else if (commands.move[4] === 1) {

                console.log("５回目：赤下に移動！");

                redOneDown(roomId);

            } else if (commands.move[4] === 2) {

                console.log("５回目：赤左に移動！");

                redOneLeft(roomId);

            } else if (commands.move[4] === 3) {

                console.log("５回目：赤右に移動！");

                redOneRight(roomId);

            }

            if (commands.move.length === 5) {

                rooms[roomId].redCommands.move = [];

                rooms[roomId].redReady = false;
                rooms[roomId].blueReady = false;

                rooms[roomId].redFinish = true;

                commandStart(roomId);
            }

        }, 5000);

        setTimeout(() => {

            if (redPos.x === bluePos.x && redPos.y === bluePos.y) {

                redWin(roomId);

                commands.move = [];

                console.log("赤", commands);

            }

            if (commands.move[5] === 0) {

                console.log("６回目：赤上に移動！");

                redOneUp(roomId);

            } else if (commands.move[5] === 1) {

                console.log("６回目：赤下に移動！");

                redOneDown(roomId);

            } else if (commands.move[5] === 2) {

                console.log("６回目：赤左に移動！");

                redOneLeft(roomId);

            } else if (commands.move[5] === 3) {

                console.log("６回目：赤右に移動！");

                redOneRight(roomId);

            }

            if (commands.move.length === 6) {

                rooms[roomId].redCommands.move = [];

                rooms[roomId].redReady = false;
                rooms[roomId].blueReady = false;

                rooms[roomId].redFinish = true;

                commandStart(roomId);
            }

        }, 6000);





    }

    function blueMove(roomId) {

        const commands = rooms[roomId].blueCommands;
        const redPosition = rooms[roomId].redPosition;
        const bluePosition = rooms[roomId].bluePosition;

        setTimeout(() => {

            if (commands.move.length === 0) {

                rooms[roomId].blueCommands.move = [];

                rooms[roomId].redReady = false;
                rooms[roomId].blueReady = false;

                rooms[roomId].blueFinish = true;

                commandStart(roomId);

                console.log("ooooo")
            }

            if (commands.move[0] === 0) {

                console.log("1回目：青上に移動！");

                blueOneUp(roomId);

            } else if (commands.move[0] === 1) {

                console.log("１回目：青下に移動！");

                blueOneDown(roomId);

            } else if (commands.move[0] === 2) {

                console.log("１回目：青左に移動！");

                blueOneLeft(roomId);

            } else if (commands.move[0] === 3) {

                console.log("１回目：青右に移動！");

                blueOneRight(roomId);

            }

            if (redPosition.x === bluePosition.x && redPosition.y === bluePosition.y) {

                redWin(roomId);

                commands.move = [];

                console.log("青", commands);
            }

            if (commands.move.length === 1) {

                rooms[roomId].blueCommands.move = [];

                rooms[roomId].redReady = false;
                rooms[roomId].blueReady = false;

                rooms[roomId].blueFinish = true;

                commandStart(roomId);
            }

        }, 1000);

        setTimeout(() => {

            if (commands.move[1] === 0) {

                console.log("２回目：青上に移動！");

                blueOneUp(roomId);

            } else if (commands.move[1] === 1) {

                console.log("２回目：青下に移動！");

                blueOneDown(roomId);

            } else if (commands.move[1] === 2) {

                console.log("２回目：青左に移動！");

                blueOneLeft(roomId);

            } else if (commands.move[1] === 3) {

                console.log("２回目：青右に移動！");

                blueOneRight(roomId);

            }

            if (redPosition.x === bluePosition.x && redPosition.y === bluePosition.y) {

                redWin(roomId);

                commands.move = [];

                console.log("青", commands);
            }

            if (commands.move.length === 2) {

                rooms[roomId].blueCommands.move = [];

                rooms[roomId].redReady = false;
                rooms[roomId].blueReady = false;

                rooms[roomId].blueFinish = true;

                commandStart(roomId);
            }

        }, 2000);

        setTimeout(() => {

            if (commands.move[2] === 0) {

                console.log("３回目：青上に移動！");

                blueOneUp(roomId);

            } else if (commands.move[2] === 1) {

                console.log("３回目：青下に移動！");

                blueOneDown(roomId);

            } else if (commands.move[2] === 2) {

                console.log("３回目：青左に移動！");

                blueOneLeft(roomId);

            } else if (commands.move[2] === 3) {

                console.log("３回目：青右に移動！");

                blueOneRight(roomId);

            }

            if (redPosition.x === bluePosition.x && redPosition.y === bluePosition.y) {

                redWin(roomId);

                commands.move = [];

                console.log(commands);
            }

            if (commands.move.length === 3) {

                rooms[roomId].blueCommands.move = [];

                rooms[roomId].redReady = false;
                rooms[roomId].blueReady = false;

                rooms[roomId].blueFinish = true;

                commandStart(roomId)
            }

        }, 3000);

        setTimeout(() => {

            if (commands.move[3] === 0) {

                console.log("４回目：青上に移動！");

                blueOneUp(roomId);

            } else if (commands.move[3] === 1) {

                console.log("４回目：青下に移動！");

                blueOneDown(roomId);

            } else if (commands.move[3] === 2) {

                console.log("４回目：青左に移動！");

                blueOneLeft(roomId);

            } else if (commands.move[3] === 3) {

                console.log("４回目：青右に移動！");

                blueOneRight(roomId);

            }

            if (redPosition.x === bluePosition.x && redPosition.y === bluePosition.y) {

                redWin(roomId);

                commands.move = [];

                console.log("青", commands);
            }

            if (commands.move.length === 4) {

                rooms[roomId].blueCommands.move = [];

                rooms[roomId].redReady = false;
                rooms[roomId].blueReady = false;

                rooms[roomId].blueFinish = true;

                commandStart(roomId)
            }

        }, 4000);

        setTimeout(() => {

            if (commands.move[4] === 0) {

                console.log("５回目：青上に移動！");

                blueOneUp(roomId);

            } else if (commands.move[4] === 1) {

                console.log("５回目：青下に移動！");

                blueOneDown(roomId);

            } else if (commands.move[4] === 2) {

                console.log("５回目：青左に移動！");

                blueOneLeft(roomId);

            } else if (commands.move[4] === 3) {

                console.log("５回目：青右に移動！");

                blueOneRight(roomId);

            }

            if (redPosition.x === bluePosition.x && redPosition.y === bluePosition.y) {

                redWin(roomId);

                commands.move = [];

                console.log("青", commands);
            }

            if (commands.move.length === 5) {

                rooms[roomId].blueCommands.move = [];

                rooms[roomId].redReady = false;
                rooms[roomId].blueReady = false;

                rooms[roomId].blueFinish = true;

                commandStart(roomId);
            }

        }, 5000);

        setTimeout(() => {

            if (commands.move[5] === 0) {

                console.log("６回目：青上に移動！");

                blueOneUp(roomId);

            } else if (commands.move[5] === 1) {

                console.log("６回目：青下に移動！");

                blueOneDown(roomId);

            } else if (commands.move[5] === 2) {

                console.log("６回目：青左に移動！");

                blueOneLeft(roomId);

            } else if (commands.move[5] === 3) {

                console.log("６回目：青右に移動！");

                blueOneRight(roomId);

            }

            if (redPosition.x === bluePosition.x && redPosition.y === bluePosition.y) {

                redWin(roomId);
            }

            if (commands.move.length === 6) {

                rooms[roomId].blueCommands.move = [];

                rooms[roomId].redReady = false;
                rooms[roomId].blueReady = false;

                rooms[roomId].blueFinish = true;

                commandStart(roomId);
            }

        }, 6000);




    }








    function redOneUp(roomId) {

        const redPosition = rooms[roomId].redPosition;

        const currentY = redPosition.y;

        if (redPosition.y !== 0) {

            redPosition.y--;

            rooms[roomId].player.forEach((player) => {

                console.log("情報を送信：" + redPosition.y);
                console.log("情報を送信：" + currentY);

                player.send(JSON.stringify({
                    type: "redOneUp",
                    redY: redPosition.y,
                    currentY: currentY
                }));
            });
        }

    }


    function redOneDown(roomId) {

        const redPosition = rooms[roomId].redPosition;

        const currentY = redPosition.y;

        if (redPosition.y !== 8) {

            redPosition.y++;

            rooms[roomId].player.forEach((player) => {

                console.log("情報を送信：" + redPosition.y);
                console.log("情報を送信：" + currentY);

                player.send(JSON.stringify({
                    type: "redOneDown",
                    redY: redPosition.y,
                    currentY: currentY
                }));
            });
        }

    }

    function redOneLeft(roomId) {

        const redPosition = rooms[roomId].redPosition;

        const currentX = redPosition.x;

        if (redPosition.x !== 0) {

            redPosition.x--;

            rooms[roomId].player.forEach((player) => {

                console.log("情報を送信：" + redPosition.x);
                console.log("情報を送信：" + currentX);

                player.send(JSON.stringify({
                    type: "redOneLeft",
                    redX: redPosition.x,
                    currentX: currentX
                }));
            });
        }

    }

    function redOneRight(roomId) {

        const redPosition = rooms[roomId].redPosition;

        const currentX = redPosition.x;

        if (redPosition.x !== 8) {

            redPosition.x++;

            rooms[roomId].player.forEach((player) => {

                console.log("情報を送信：" + redPosition.x);
                console.log("情報を送信：" + currentX);

                player.send(JSON.stringify({
                    type: "redOneRight",
                    redX: redPosition.x,
                    currentX: currentX
                }));
            });
        }

    }


    function blueOneUp(roomId) {

        const bluePosition = rooms[roomId].bluePosition;

        const currentY = bluePosition.y;

        if (bluePosition.y !== 0) {

            bluePosition.y--;

            rooms[roomId].player.forEach((player) => {

                console.log("情報を送信：" + bluePosition.y);
                console.log("情報を送信：" + currentY);

                player.send(JSON.stringify({
                    type: "blueOneUp",
                    blueY: bluePosition.y,
                    currentY: currentY
                }));
            });
        }

    }

    function blueOneDown(roomId) {

        const bluePosition = rooms[roomId].bluePosition;

        const currentY = bluePosition.y;

        if (bluePosition.y === 8 && bluePosition.x <= 2) {

        } else if (bluePosition.y === 8 && bluePosition.x >= 6) {

        } else {

            bluePosition.y++;

            rooms[roomId].player.forEach((player) => {

                console.log("情報を送信：" + bluePosition.y);
                console.log("情報を送信：" + currentY);

                player.send(JSON.stringify({
                    type: "blueOneDown",
                    blueY: bluePosition.y,
                    currentY: currentY
                }));
            });

            if (bluePosition.y === 9 && bluePosition.x >= 3 && bluePosition.x <= 5) {

                blueWin(roomId);
            }

        }










    }

    function blueOneLeft(roomId) {

        const bluePosition = rooms[roomId].bluePosition;

        const currentX = bluePosition.x;

        if (bluePosition.x !== 0) {

            bluePosition.x--;

            rooms[roomId].player.forEach((player) => {

                console.log("情報を送信：" + bluePosition.x);
                console.log("情報を送信：" + currentX);

                player.send(JSON.stringify({
                    type: "blueOneLeft",
                    blueX: bluePosition.x,
                    currentX: currentX
                }));
            });
        }

    }

    function blueOneRight(roomId) {

        const bluePosition = rooms[roomId].bluePosition;

        const currentX = bluePosition.x;

        if (bluePosition.x !== 8) {

            bluePosition.x++;

            rooms[roomId].player.forEach((player) => {

                console.log("情報を送信：" + bluePosition.x);
                console.log("情報を送信：" + currentX);

                player.send(JSON.stringify({
                    type: "blueOneRight",
                    blueX: bluePosition.x,
                    currentX: currentX
                }));
            });
        }

    }

    function redWin(roomId) {

        if (rooms[roomId].redWinTrue === false) {

            rooms[roomId].redWinTrue = true;

            console.log("赤が青を捕まえました！");

            if (rooms[roomId].redCounter !== true && rooms[roomId].blueCounter !== true) {

                console.log("redWin");

                rooms[roomId].redWinNumber++;

                const redWinNumber = rooms[roomId].redWinNumber;
                const blueWinNumber = rooms[roomId].blueWinNumber;

                console.log("redWinNumber =", redWinNumber, "blueWinNumber =", blueWinNumber);

                if (redWinNumber === 2) {

                    rooms[roomId].player.forEach((player) => {

                        player.send(JSON.stringify({
                            type: "redVictory",
                            redWinNumber: redWinNumber,
                            blueWinNumber: blueWinNumber
                        }));

                    });

                } else {

                    rooms[roomId].player.forEach((player) => {

                        player.send(JSON.stringify({
                            type: "redWin",
                            redWinNumber: redWinNumber,
                            blueWinNumber: blueWinNumber
                        }));

                    });

                }

            } else {

                console.log("blueWin");

                rooms[roomId].blueWinNumber++;

                const blueWinNumber = rooms[roomId].blueWinNumber;
                const redWinNumber = rooms[roomId].redWinNumber;

                console.log("redWinNumber =", redWinNumber, "blueWinNumber =", blueWinNumber);

                if (blueWinNumber === 2) {

                    rooms[roomId].player.forEach((player) => {

                        player.send(JSON.stringify({
                            type: "blueVictory",
                            blueWinNumber: blueWinNumber,
                            redWinNumber: redWinNumber
                        }));

                    });

                } else {

                    rooms[roomId].player.forEach((player) => {

                        player.send(JSON.stringify({
                            type: "blueWin",
                            blueWinNumber: blueWinNumber,
                            redWinNumber: redWinNumber
                        }));

                    });

                }

            }

        }

    }

    function blueWin(roomId) {

        if (rooms[roomId].blueWinTrue === false) {

            rooms[roomId].blueWinTrue = true;

            console.log("青が逃げ切りました！");

            if (rooms[roomId].redCounter !== true && rooms[roomId].blueCounter !== true) {

                console.log("blueWin");

                rooms[roomId].blueWinNumber++;

                const blueWinNumber = rooms[roomId].blueWinNumber;
                const redWinNumber = rooms[roomId].redWinNumber;

                console.log("redWinNumber =", redWinNumber, "blueWinNumber =", blueWinNumber);

                if (blueWinNumber === 2) {

                    rooms[roomId].player.forEach((player) => {

                        player.send(JSON.stringify({
                            type: "blueVictory",
                            blueWinNumber: blueWinNumber,
                            redWinNumber: redWinNumber
                        }));

                    });

                } else {

                    rooms[roomId].player.forEach((player) => {

                        player.send(JSON.stringify({
                            type: "blueWin",
                            blueWinNumber: blueWinNumber,
                            redWinNumber: redWinNumber
                        }));

                    });

                }

            } else {

                console.log("redWin");

                rooms[roomId].redWinNumber++;

                const redWinNumber = rooms[roomId].redWinNumber;
                const blueWinNumber = rooms[roomId].blueWinNumber;

                console.log("redWinNumber =", redWinNumber, "blueWinNumber =", blueWinNumber);

                if (redWinNumber === 2) {

                    rooms[roomId].player.forEach((player) => {

                        player.send(JSON.stringify({
                            type: "redVictory",
                            redWinNumber: redWinNumber,
                            blueWinNumber: blueWinNumber
                        }));

                    });

                } else {

                    rooms[roomId].player.forEach((player) => {

                        player.send(JSON.stringify({
                            type: "redWin",
                            redWinNumber: redWinNumber,
                            blueWinNumber: blueWinNumber
                        }));

                    });

                }

            }

        }


    }

    function redSkillFunction(skill, roomId) {

        const redPosition = rooms[roomId].redPosition;
        const bluePosition = rooms[roomId].bluePosition;

        rooms[roomId].player.forEach((player) => {

            player.send(JSON.stringify({
                type: "skillActive_0",
            }));
        });

        setTimeout(() => {

            console.log("スキル：" + skill);

            if (skill === 0) {

                console.log("入れ替え発動！");

                const temp = {
                    x: redPosition.x,
                    y: redPosition.y
                };

                redPosition.x = bluePosition.x;
                redPosition.y = bluePosition.y;

                bluePosition.x = temp.x;
                bluePosition.y = temp.y;

                rooms[roomId].player.forEach((player) => {

                    player.send(JSON.stringify({
                        type: "skillChoose_0",
                        redX: redPosition.x,
                        redY: redPosition.y,
                        blueX: bluePosition.x,
                        blueY: bluePosition.y
                    }));
                });

                rooms[roomId].redSkillCount = 1;

            } else if (skill === 1) {

                console.log("カウンター発動！");

                rooms[roomId].redCounter = true;

                console.log(rooms[roomId].redCounter);

                rooms[roomId].redSkillCount = 1;

            } else if (skill === 2) {

                console.log("リバース発動！");

                rooms[roomId].redReverse = true;

                console.log(rooms[roomId].redReverse);

                rooms[roomId].redSkillCount = 1;
            }

        }, 2500)






        rooms[roomId].redFinish = true;

        rooms[roomId].redCommands.skill = undefined;

    }

    function blueSkillFunction(skill, roomId) {

        const redPosition = rooms[roomId].redPosition;
        const bluePosition = rooms[roomId].bluePosition;

        rooms[roomId].player.forEach((player) => {

            player.send(JSON.stringify({
                type: "skillActive_0",
            }));
        });

        setTimeout(() => {

            console.log("スキル：" + skill);

            if (skill === 0) {

                console.log("入れ替え発動！");

                const temp = {
                    x: redPosition.x,
                    y: redPosition.y
                };

                redPosition.x = bluePosition.x;
                redPosition.y = bluePosition.y;

                bluePosition.x = temp.x;
                bluePosition.y = temp.y;



                rooms[roomId].player.forEach((player) => {

                    player.send(JSON.stringify({
                        type: "skillChoose_0",
                        redX: redPosition.x,
                        redY: redPosition.y,
                        blueX: bluePosition.x,
                        blueY: bluePosition.y
                    }));
                });

                rooms[roomId].blueSkillCount = 1;


            } else if (skill === 1) {

                console.log("カウンター発動！");

                rooms[roomId].blueCounter = true;

                console.log(rooms[roomId].blueCounter);

                rooms[roomId].blueSkillCount = 1;

            } else if (skill === 2) {

                console.log("リバース発動！");

                rooms[roomId].blueReverse = true;

                console.log(rooms[roomId].blueReverse);

                rooms[roomId].blueSkillCount = 1;
            }

            rooms[roomId].blueFinish = true;

            rooms[roomId].blueCommands.skill = undefined;

        }, 2500);


    }






});







