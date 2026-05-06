class EnemyShooter extends Phaser.Scene {
    constructor() {
        super("enemyShooter");
        this.my = { sprite: {} };

        this.playerSpeed = 250;
        this.emitSpeed = 350;

        this.aKey = null;
        this.dKey = null;
        this.rKey = null;
        this.spaceKey = null;
        this.emittedActive = false;
        this.enemies = [];
        this.enemyBullets = [];
        this.enemyShootTimer = 0;
        this.score = 0;
        this.health = 3;
        this.gameOver = false;
        this.wave = 1;
        this.waveTriggered = false;
    }





    init_game() {
            this.enemies = [];
            this.score = 0;
            this.health = 3;
            this.wave = 1;
            this.gameOver = false;
            this.emittedActive = false;
            this.waveTriggered = false;
            this.enemyBullets = [];
            this.enemyShootTimer = 0;
    }




    preload() {
        console.log("preload running");
        this.load.setPath("./assets/");

        this.load.image("cloud", "cloud.png");
        this.load.image("heart", "heart.png");
        this.load.image("plane", "plane.png");
        this.load.image("star", "star.png");
        this.load.image("rain", "rain.png");
        this.load.audio("shootSound", "shoot.ogg");
        this.load.audio("hitSound", "hit.ogg");
        this.load.audio("gameOverSound", "gameover.ogg");
        this.load.audio("bgMusic", "background.ogg");
    }




    create() {
        this.init_game();
        console.log("create running");
        let my = this.my;

        my.sprite.player = this.add.sprite(400, 540, "plane");
        my.sprite.emitted = this.add.sprite(400, 540, "heart");
        my.sprite.emitted.setScale(0.6);

        my.sprite.emitted.visible = false;

        this.aKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
        this.dKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
        this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
        this.rKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R);

        for (let i = 0; i < 5; i++) {
        let x = 100 + i * 120;

        let enemy = this.add.sprite(x, 100, "cloud");
        enemy.setScale(0.45);

        this.enemies.push(enemy);
        }

        this.scoreText = this.add.text(10, 10, "Score: 0", {
        fontSize: "24px",
        fill: "#ffffff"
        });

        this.healthText = this.add.text(650, 10, "Health: 3", {
        fontSize: "24px",
        fill: "#ffffff"
        });

        this.waveText = this.add.text(350, 10, "Wave: 1", {
        fontSize: "24px",
        fill: "#ffffff"
        });

        this.add.text(250, 570, "A/D to move | SPACE to shoot | R to restart", {
        fontSize: "16px",
        fill: "#ffffff"
        });

        this.cameras.main.setBackgroundColor("#87CEEB");

        this.shootSound = this.sound.add("shootSound");
        this.hitSound = this.sound.add("hitSound");
        this.gameOverSound = this.sound.add("gameOverSound");

        this.bgMusic = this.sound.add("bgMusic", {
            loop: true,
            volume: 0.3
        });

        this.bgMusic.play();
    }




    update(time, delta) {
        let my = this.my;

        let deltaSeconds = delta / 1000;
        if (this.gameOver) {
            if (Phaser.Input.Keyboard.JustDown(this.rKey)) {
                this.scene.restart();
            }
            return;
        }

        if (this.aKey.isDown) {
            my.sprite.player.x -= this.playerSpeed * deltaSeconds;
        }

        if (this.dKey.isDown) {
            my.sprite.player.x += this.playerSpeed * deltaSeconds;
        }

        my.sprite.player.x = Phaser.Math.Clamp(my.sprite.player.x, 0, 800);

        if (Phaser.Input.Keyboard.JustDown(this.spaceKey) && !this.emittedActive) {
            my.sprite.emitted.x = my.sprite.player.x;
            my.sprite.emitted.y = my.sprite.player.y - 40;
            my.sprite.emitted.visible = true;
            this.emittedActive = true;
            this.shootSound.play({ volume: 0.5 });
        }

        if (this.emittedActive) {
            my.sprite.emitted.y -= this.emitSpeed * deltaSeconds;

            if (my.sprite.emitted.y < 0) {
                my.sprite.emitted.visible = false;
                this.emittedActive = false;
            }
        }

        for (let enemy of this.enemies) {
       enemy.y += (50 + this.wave * 15) * deltaSeconds;

        if (enemy.y > 450) {
            enemy.y = Phaser.Math.Between(-200, -50);
            }
        }

        for (let enemy of this.enemies) {
                let dist = Phaser.Math.Distance.Between(
                    my.sprite.player.x,
                    my.sprite.player.y,
                    enemy.x,
                    enemy.y
                );

                if (dist < 40) {
                enemy.y = 0;
                enemy.x = Phaser.Math.Between(50, 750);
                this.health -= 1;
                this.hitSound.play({ volume: 0.7 });
            }
        }

        for (let enemy of this.enemies) {
            if (this.emittedActive){
                let dist = Phaser.Math.Distance.Between(
                    my.sprite.emitted.x,
                    my.sprite.emitted.y,
                    enemy.x,
                    enemy.y
                );

                if (dist < 30) {
                    enemy.y = 0;
                    enemy.x = Phaser.Math.Between(50, 750);
                    this.score += 100;

                if (this.score > 0 && this.score % 500 === 0 && !this.waveTriggered) {
                    this.wave += 1;
                    this.waveTriggered = true;

                    for (let enemy of this.enemies) {
                        enemy.y = Phaser.Math.Between(-100, 0);
                    }
                }                           
                    this.my.sprite.emitted.visible = false;
                    this.emittedActive = false;
                }
            }
        }

        this.enemyShootTimer += deltaSeconds;

        if (this.enemyShootTimer > 1.5) {
            this.enemyShootTimer = 0;

            let randomEnemy = Phaser.Utils.Array.GetRandom(this.enemies);

            let drop = this.add.sprite(randomEnemy.x, randomEnemy.y + 30, "rain");
            drop.setScale(0.1);
            let dx = my.sprite.player.x - drop.x;
            let dy = my.sprite.player.y - drop.y;
            let length = Math.sqrt(dx * dx + dy * dy);
            drop.speedX = (dx / length) * 200;
            drop.speedY = (dy / length) * 200;
            this.enemyBullets.push(drop);
        }

        for (let drop of this.enemyBullets) {
            drop.x += drop.speedX * deltaSeconds;
            drop.y += drop.speedY * deltaSeconds;
        }

        this.enemyBullets = this.enemyBullets.filter((drop) => {
            if (drop.y > 620) {
                drop.destroy();
                return false;
            }
            return true;
        });

        for (let drop of this.enemyBullets) {
            let dist = Phaser.Math.Distance.Between(
                my.sprite.player.x,
                my.sprite.player.y,
                drop.x,
                drop.y
            );

            if (dist < 35) {
                drop.destroy();
                this.enemyBullets = this.enemyBullets.filter((d) => d !== drop);

                this.health -= 1;
                this.hitSound.play({ volume: 0.7 });
            }
        }

        if (this.health <= 0 && !this.gameOver) {
            this.gameOver = true;

            this.bgMusic.stop();
            this.gameOverSound.play({ volume: 0.8 });

            this.add.text(300, 300, "GAME OVER", {
                fontSize: "40px",
                fill: "#ff0000"
            });

            this.add.text(245, 330, "Press R to Restart", {
            fontSize: "24px",
            fill: "#ffffff"
        });
        }

        this.scoreText.setText("Score: " + this.score);
        this.waveText.setText("Wave: " + this.wave);
        this.healthText.setText("Health: " + this.health);

        if (this.score % 500 !== 0) {
        this.waveTriggered = false;
        }

    }
    
}
