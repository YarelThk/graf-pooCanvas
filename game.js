// Canvas setup
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Clase Ball (Pelota)
class Ball {
    constructor(x, y, radius, speedX, speedY, color) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.speedX = speedX;
        this.speedY = speedY;
        this.color = color;
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.closePath();
    }

    move() {
        this.x += this.speedX;
        this.y += this.speedY;

        // Colisión arriba y abajo
        if (this.y - this.radius <= 0 || this.y + this.radius >= canvas.height) {
            this.speedY = -this.speedY;
        }
    }

    reset() {
        this.x = canvas.width / 2;
        this.y = canvas.height / 2;
        this.speedX = -this.speedX;
    }
}

// Clase Paddle (Paleta)
class Paddle {
    constructor(x, y, width, height, color, isPlayerControlled = false) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.color = color;
        this.isPlayerControlled = isPlayerControlled;
    }

    draw() {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }

    move(direction) {
        if (direction === 'up' && this.y > 0) {
            this.y -= this.speed;
        } 
        else if (direction === 'down' && this.y + this.height < canvas.height) {
            this.y += this.speed;
        }
    }

    autoMove(ball) {
        if (ball.y < this.y + this.height / 2) {
            this.y -= this.speed;
        } 
        else if (ball.y > this.y + this.height / 2) {
            this.y += this.speed;
        }
    }
}

// Clase Game
class Game {
    constructor() {

        // 5 pelotas con diferente tamaño, velocidad y color
        this.balls = [
            new Ball(400,200,8,4,3,"white"),
            new Ball(300,100,12,-3,4,"red"),
            new Ball(200,300,10,5,-3,"yellow"),
            new Ball(500,150,6,-4,2,"cyan"),
            new Ball(350,250,14,3,-4,"orange")
        ];

        // Paleta jugador (doble altura)
        this.paddle1 = new Paddle(0, canvas.height/2 - 100, 12, 200, "green", true);
        this.paddle1.speed = 1;

        // Paleta CPU
        this.paddle2 = new Paddle(canvas.width-12, canvas.height/2 - 50, 12, 100, "red");
        this.paddle2.speed = 6;

        this.keys = {};
    }

    draw() {
        ctx.clearRect(0,0,canvas.width,canvas.height);

        // dibujar pelotas
        this.balls.forEach(ball => ball.draw());

        this.paddle1.draw();
        this.paddle2.draw();
    }

    update() {

        // mover todas las pelotas
        this.balls.forEach(ball => {

            ball.move();

            // movimiento jugador
            if (this.keys['ArrowUp']) {
                this.paddle1.move('up');
            }
            if (this.keys['ArrowDown']) {
                this.paddle1.move('down');
            }

            // IA sigue la primera pelota
            this.paddle2.autoMove(this.balls[0]);

            // colisión con jugador
            if (ball.x - ball.radius <= this.paddle1.x + this.paddle1.width &&
                ball.y >= this.paddle1.y &&
                ball.y <= this.paddle1.y + this.paddle1.height) {

                ball.speedX = -ball.speedX;
            }

            // colisión con CPU
            if (ball.x + ball.radius >= this.paddle2.x &&
                ball.y >= this.paddle2.y &&
                ball.y <= this.paddle2.y + this.paddle2.height) {

                ball.speedX = -ball.speedX;
            }

            // reinicio si sale
            if (ball.x - ball.radius <= 0 || ball.x + ball.radius >= canvas.width) {
                ball.reset();
            }

        });
    }

    handleInput() {
        window.addEventListener('keydown',(event)=>{
            this.keys[event.key] = true;
        });

        window.addEventListener('keyup',(event)=>{
            this.keys[event.key] = false;
        });
    }

    run() {
        this.handleInput();

        const gameLoop = () => {
            this.update();
            this.draw();
            requestAnimationFrame(gameLoop);
        };

        gameLoop();
    }
}

// ejecutar juego
const game = new Game();
game.run();