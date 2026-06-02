/**
 * 2048 - Tek Sayfa: Menü + Oyun + Titreşim
 */
var vibrator = require("@system.vibrator");
var storage = require("@system.storage");

var COLOR_MAP = {
    0: "#2a2a4a", 2: "#3498db", 4: "#2ecc71", 8: "#e67e22",
    16: "#e74c3c", 32: "#9b59b6", 64: "#e94560", 128: "#f39c12",
    256: "#1abc9c", 512: "#d35400", 1024: "#c0392b", 2048: "#f1c40f"
};

export default {
    data: {
        showMenu: true,
        board: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        colors: [
            "#2a2a4a", "#2a2a4a", "#2a2a4a", "#2a2a4a",
            "#2a2a4a", "#2a2a4a", "#2a2a4a", "#2a2a4a",
            "#2a2a4a", "#2a2a4a", "#2a2a4a", "#2a2a4a",
            "#2a2a4a", "#2a2a4a", "#2a2a4a", "#2a2a4a"
        ],
        score: 0,
        bestScore: 0,
        gameOver: false,
        wonMessage: false,
        wonShown: false,
        gameInProgress: false,
        processing: false,
        vibrationOn: true,
        vibrationLabel: "Vibration: ON"
    },

    onInit() {
        var self = this;
        storage.get({
            key: "bestScore",
            success: function (data) {
                var v = parseInt(data);
                if (!isNaN(v) && v > 0) {
                    self.bestScore = v;
                }
            },
            fail: function () {
                /* kayıt yoksa sorun değil */
            }
        });
    },

    /* ===== MENÜ ===== */
    toggleVibration() {
        this.vibrationOn = !this.vibrationOn;
        this.vibrationLabel = this.vibrationOn ? "Vibration: ON" : "Vibration: OFF";
        if (this.vibrationOn) {
            this.doVibrate("short");
        }
    },

    startGame() {
        this.initGame();
        this.showMenu = false;
    },

    /* Oyun devam ederken menüye dön (oyun sıfırlanmaz) */
    goToMenu() {
        this.showMenu = true;
    },

    /* Menüden oyuna devam et (mevcut oyun varsa devam, yoksa yeni başlat) */
    continueOrStart() {
        /* showMenu = false yapınca mevcut board aynen kalır */
        this.showMenu = false;
    },

    /* ===== OYUN ===== */
    initGame() {
        console.log("[2048] initGame start");
        this.board = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
        this.score = 0;
        this.gameOver = false;
        this.wonMessage = false;
        this.wonShown = false;
        this.gameInProgress = true;
        this.addRandomTile();
        this.addRandomTile();
        this.updateColors();
        console.log("[2048] initGame done");
    },

    restartGame() {
        console.log("[2048] restartGame called");
        this.initGame();
        console.log("[2048] restartGame done");
    },

    updateScore(gained) {
        this.score += gained;
        if (this.score > this.bestScore) {
            this.bestScore = this.score;
            var val = this.bestScore;
            storage.set({
                key: "bestScore",
                value: String(val),
                fail: function () { }
            });
        }
    },

    updateColors() {
        var c = [];
        for (var i = 0; i < 16; i++) {
            c.push(COLOR_MAP[this.board[i]] || "#2a2a4a");
        }
        this.colors = c;
    },

    addRandomTile() {
        var empty = [];
        for (var i = 0; i < 16; i++) {
            if (this.board[i] === 0) empty.push(i);
        }
        if (empty.length > 0) {
            var idx = empty[Math.floor(Math.random() * empty.length)];
            this.board[idx] = Math.random() < 0.9 ? 2 : 4;
        }
    },

    /* Menü ekranında sağa kaydırınca uygulamayı kapat */
    handleMenuSwipe(e) {
        if (e.direction === "right") {
            var app = require("@system.app");
            app.terminate();
        }
    },

    handleSwipe(e) {
        if (this.gameOver || this.processing) return;
        this.processing = true;
        var moved = false;
        if (e.direction === "left") moved = this.moveLeft();
        else if (e.direction === "right") moved = this.moveRight();
        else if (e.direction === "up") moved = this.moveUp();
        else if (e.direction === "down") moved = this.moveDown();
        if (moved) {
            this.doVibrate("short");
            this.addRandomTile();
            this.updateColors();
            this.checkGameState();
        }
        this.processing = false;
    },

    /* Oyun ekranındayken geri tuşuna basılırsa menüye dön */
    onBackPress() {
        if (!this.showMenu) {
            /* Oyun ekranındayken menüye git, oyunu sıfırlama */
            this.showMenu = true;
            return true;
        }
        /* Menüdeyken uygulamanın normal kapanmasına izin ver */
        return false;
    },

    doVibrate(mode) {
        if (!this.vibrationOn) return;
        try {
            vibrator.vibrate({ mode: mode });
        } catch (e) {
            console.log("[2048] vibrate not supported");
        }
    },

    toGrid() {
        var g = [];
        for (var r = 0; r < 4; r++) {
            var row = [];
            for (var c = 0; c < 4; c++) row.push(this.board[r * 4 + c]);
            g.push(row);
        }
        return g;
    },

    fromGrid(g) {
        var b = [];
        for (var r = 0; r < 4; r++)
            for (var c = 0; c < 4; c++) b.push(g[r][c]);
        this.board = b;
    },

    slideRow(row) {
        var sc = 0;
        var f = [];
        for (var i = 0; i < row.length; i++) if (row[i] !== 0) f.push(row[i]);
        var m = [];
        var skip = false;
        for (var i = 0; i < f.length; i++) {
            if (skip) { skip = false; continue; }
            if (i + 1 < f.length && f[i] === f[i + 1]) {
                var v = f[i] * 2; m.push(v); sc += v; skip = true;
            } else {
                m.push(f[i]);
            }
        }
        while (m.length < 4) m.push(0);
        return { row: m, score: sc };
    },

    moveLeft() {
        var g = this.toGrid(), moved = false, ts = 0;
        for (var r = 0; r < 4; r++) {
            var res = this.slideRow(g[r]);
            for (var c = 0; c < 4; c++) if (g[r][c] !== res.row[c]) moved = true;
            g[r] = res.row; ts += res.score;
        }
        if (moved) { this.fromGrid(g); this.updateScore(ts); }
        return moved;
    },

    moveRight() {
        var g = this.toGrid(), moved = false, ts = 0;
        for (var r = 0; r < 4; r++) {
            var rev = g[r].slice().reverse();
            var res = this.slideRow(rev);
            var fr = res.row.reverse();
            for (var c = 0; c < 4; c++) if (g[r][c] !== fr[c]) moved = true;
            g[r] = fr; ts += res.score;
        }
        if (moved) { this.fromGrid(g); this.updateScore(ts); }
        return moved;
    },

    moveUp() {
        var g = this.toGrid(), t = this.transpose(g), moved = false, ts = 0;
        for (var r = 0; r < 4; r++) {
            var res = this.slideRow(t[r]);
            for (var c = 0; c < 4; c++) if (t[r][c] !== res.row[c]) moved = true;
            t[r] = res.row; ts += res.score;
        }
        if (moved) { this.fromGrid(this.transpose(t)); this.updateScore(ts); }
        return moved;
    },

    moveDown() {
        var g = this.toGrid(), t = this.transpose(g), moved = false, ts = 0;
        for (var r = 0; r < 4; r++) {
            var rev = t[r].slice().reverse();
            var res = this.slideRow(rev);
            var fr = res.row.reverse();
            for (var c = 0; c < 4; c++) if (t[r][c] !== fr[c]) moved = true;
            t[r] = fr; ts += res.score;
        }
        if (moved) { this.fromGrid(this.transpose(t)); this.updateScore(ts); }
        return moved;
    },

    transpose(g) {
        var r = [];
        for (var i = 0; i < 4; i++) {
            var row = [];
            for (var j = 0; j < 4; j++) row.push(g[j][i]);
            r.push(row);
        }
        return r;
    },

    checkGameState() {
        /* 2048'e ilk kez ulaşıldığında tebrik mesajı göster, oyunu durdurma */
        if (!this.wonShown) {
            for (var i = 0; i < 16; i++) {
                if (this.board[i] === 2048) {
                    this.wonShown = true;
                    this.wonMessage = true;
                    var self = this;
                    setTimeout(function () {
                        self.wonMessage = false;
                    }, 2500);
                    break;
                }
            }
        }
        /* Oyun bitti mi? Boş hücre veya birleşebilecek hücre yoksa GAME OVER */
        for (var i = 0; i < 16; i++) {
            if (this.board[i] === 0) return;
        }
        var g = this.toGrid();
        for (var r = 0; r < 4; r++) {
            for (var c = 0; c < 4; c++) {
                if (c + 1 < 4 && g[r][c + 1] === g[r][c]) return;
                if (r + 1 < 4 && g[r + 1][c] === g[r][c]) return;
            }
        }
        console.log("[2048] GAME OVER!");
        this.gameOver = true;
        this.doVibrate("long");
    }
};
