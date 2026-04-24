// 游戏元素常量
const EMPTY = 0;
const WALL = 1;
const FLOOR = 2;
const TARGET = 3;
const BOX = 4;
const PLAYER = 5;
const BOX_ON_TARGET = 6;
const PLAYER_ON_TARGET = 7;

// 方向定义
type Direction = 'up' | 'down' | 'left' | 'right';

interface Position {
    x: number;
    y: number;
}

interface GameState {
    map: number[][];
    playerPos: Position;
    moves: number;
    pushes: number;
}

interface Level {
    name: string;
    map: number[][];
}

// 预设关卡（至少5个）
const levels: Level[] = [
    {
        name: "入门",
        map: [
            [1, 1, 1, 1, 1, 1, 1],
            [1, 2, 2, 2, 2, 2, 1],
            [1, 2, 5, 4, 2, 3, 1],
            [1, 2, 2, 2, 2, 2, 1],
            [1, 1, 1, 1, 1, 1, 1]
        ]
    },
    {
        name: "简单",
        map: [
            [1, 1, 1, 1, 1, 1, 1, 1],
            [1, 2, 2, 2, 2, 2, 2, 1],
            [1, 2, 5, 4, 2, 4, 3, 1],
            [1, 2, 2, 2, 2, 2, 3, 1],
            [1, 1, 1, 1, 1, 1, 1, 1]
        ]
    },
    {
        name: "中等",
        map: [
            [1, 1, 1, 1, 1, 1, 1, 1],
            [1, 3, 2, 2, 2, 2, 3, 1],
            [1, 2, 4, 5, 2, 4, 2, 1],
            [1, 2, 2, 2, 4, 2, 2, 1],
            [1, 3, 2, 2, 2, 2, 3, 1],
            [1, 1, 1, 1, 1, 1, 1, 1]
        ]
    },
    {
        name: "困难",
        map: [
            [0, 1, 1, 1, 1, 1, 1, 0],
            [1, 1, 2, 2, 2, 2, 1, 1],
            [1, 3, 4, 2, 5, 4, 2, 1],
            [1, 2, 2, 2, 4, 2, 3, 1],
            [1, 2, 2, 3, 2, 2, 2, 1],
            [1, 1, 2, 2, 2, 2, 1, 1],
            [0, 1, 1, 1, 1, 1, 1, 0]
        ]
    },
    {
        name: "专家",
        map: [
            [1, 1, 1, 1, 1, 1, 1, 1, 1],
            [1, 3, 2, 2, 1, 2, 2, 3, 1],
            [1, 2, 4, 2, 2, 2, 4, 2, 1],
            [1, 2, 2, 4, 5, 4, 2, 2, 1],
            [1, 2, 4, 2, 2, 2, 4, 2, 1],
            [1, 3, 2, 2, 1, 2, 2, 3, 1],
            [1, 1, 1, 1, 1, 1, 1, 1, 1]
        ]
    }
];

// 主题配置
interface ThemeConfig {
    bg: string;
    wall: string;
    floor: string;
    target: string;
    box: string;
    boxOnTarget: string;
    player: string;
    playerOnTarget: string;
    border: string;
}

const themes: Record<string, ThemeConfig> = {
    classic: {
        bg: '#f5f5f5',
        wall: '#808080',
        floor: '#e0e0e0',
        target: '#ffcc00',
        box: '#cc6600',
        boxOnTarget: '#00cc00',
        player: '#0066cc',
        playerOnTarget: '#0066cc',
        border: '#666666'
    },
    dark: {
        bg: '#1a1a2e',
        wall: '#0f3460',
        floor: '#16213e',
        target: '#e94560',
        box: '#f39c12',
        boxOnTarget: '#2ecc71',
        player: '#3498db',
        playerOnTarget: '#3498db',
        border: '#e94560'
    },
    pixel: {
        bg: '#9bbc0f',
        wall: '#0f380f',
        floor: '#306230',
        target: '#8bac0f',
        box: '#9bbc0f',
        boxOnTarget: '#0f380f',
        player: '#9bbc0f',
        playerOnTarget: '#9bbc0f',
        border: '#0f380f'
    }
};

class SokobanGame {
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;
    private currentLevel: number;
    private highestLevel: number;
    private moves: number;
    private pushes: number;
    private playerPos: Position;
    private map: number[][];
    private originalMap: number[][];
    private history: GameState[];
    private currentTheme: string;
    private tileSize: number;
    private themeConfig: ThemeConfig;

    constructor() {
        this.canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
        this.ctx = this.canvas.getContext('2d')!;
        this.currentLevel = 0;
        this.highestLevel = this.loadHighestLevel();
        this.moves = 0;
        this.pushes = 0;
        this.playerPos = { x: 0, y: 0 };
        this.map = [];
        this.originalMap = [];
        this.history = [];
        this.currentTheme = 'classic';
        this.tileSize = 48;
        this.themeConfig = themes.classic;

        this.init();
    }

    private init(): void {
        this.loadLevel(this.currentLevel);
        this.bindEvents();
        this.updateUI();
        this.render();
    }

    private loadLevel(levelIndex: number): void {
        if (levelIndex < 0 || levelIndex >= levels.length) return;

        this.currentLevel = levelIndex;
        this.moves = 0;
        this.pushes = 0;
        this.history = [];

        const level = levels[levelIndex];
        this.originalMap = level.map.map(row => [...row]);
        this.map = level.map.map(row => [...row]);

        for (let y = 0; y < this.map.length; y++) {
            for (let x = 0; x < this.map[y].length; x++) {
                if (this.map[y][x] === PLAYER || this.map[y][x] === PLAYER_ON_TARGET) {
                    this.playerPos = { x, y };
                    break;
                }
            }
        }

        this.resizeCanvas();
        this.updateUI();
        this.render();
    }

    private resizeCanvas(): void {
        const rows = this.map.length;
        const cols = Math.max(...this.map.map(row => row.length));
        
        this.canvas.width = cols * this.tileSize;
        this.canvas.height = rows * this.tileSize;
    }

    private bindEvents(): void {
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));

        document.getElementById('undo')?.addEventListener('click', () => this.undo());
        document.getElementById('reset')?.addEventListener('click', () => this.resetLevel());
        document.getElementById('prevLevel')?.addEventListener('click', () => this.prevLevel());
        document.getElementById('nextLevel')?.addEventListener('click', () => this.nextLevel());
        document.getElementById('theme')?.addEventListener('change', (e) => this.changeTheme((e.target as HTMLSelectElement).value));
        document.getElementById('nextLevelBtn')?.addEventListener('click', () => this.handleNextLevel());
        document.getElementById('restartBtn')?.addEventListener('click', () => this.handleRestart());
    }

    private handleKeyPress(e: KeyboardEvent): void {
        let direction: Direction | null = null;

        switch (e.key) {
            case 'ArrowUp':
            case 'w':
            case 'W':
                direction = 'up';
                break;
            case 'ArrowDown':
            case 's':
            case 'S':
                direction = 'down';
                break;
            case 'ArrowLeft':
            case 'a':
            case 'A':
                direction = 'left';
                break;
            case 'ArrowRight':
            case 'd':
            case 'D':
                direction = 'right';
                break;
            case 'z':
            case 'Z':
                this.undo();
                return;
            case 'r':
            case 'R':
                this.resetLevel();
                return;
        }

        if (direction) {
            e.preventDefault();
            this.movePlayer(direction);
        }
    }

    private movePlayer(direction: Direction): void {
        const { x, y } = this.playerPos;
        let dx = 0, dy = 0;

        switch (direction) {
            case 'up': dy = -1; break;
            case 'down': dy = 1; break;
            case 'left': dx = -1; break;
            case 'right': dx = 1; break;
        }

        const newX = x + dx;
        const newY = y + dy;

        if (!this.isValidPosition(newX, newY)) return;

        const targetCell = this.map[newY][newX];

        if (targetCell === WALL) return;

        if (targetCell === BOX || targetCell === BOX_ON_TARGET) {
            const boxNewX = newX + dx;
            const boxNewY = newY + dy;

            if (!this.isValidPosition(boxNewX, boxNewY)) return;

            const boxTargetCell = this.map[boxNewY][boxNewX];
            if (boxTargetCell === WALL || boxTargetCell === BOX || boxTargetCell === BOX_ON_TARGET) return;

            this.saveHistory();

            if (boxTargetCell === TARGET) {
                this.map[boxNewY][boxNewX] = BOX_ON_TARGET;
            } else {
                this.map[boxNewY][boxNewX] = BOX;
            }

            if (targetCell === BOX_ON_TARGET) {
                this.map[newY][newX] = TARGET;
            } else {
                this.map[newY][newX] = FLOOR;
            }

            this.pushes++;
        } else {
            this.saveHistory();
        }

        if (this.map[y][x] === PLAYER_ON_TARGET) {
            this.map[y][x] = TARGET;
        } else {
            this.map[y][x] = FLOOR;
        }

        if (this.map[newY][newX] === TARGET) {
            this.map[newY][newX] = PLAYER_ON_TARGET;
        } else {
            this.map[newY][newX] = PLAYER;
        }

        this.playerPos = { x: newX, y: newY };
        this.moves++;

        this.updateUI();
        this.render();

        if (this.checkWin()) {
            setTimeout(() => this.handleWin(), 200);
        }
    }

    private isValidPosition(x: number, y: number): boolean {
        return y >= 0 && y < this.map.length && x >= 0 && x < this.map[y].length;
    }

    private checkWin(): boolean {
        for (let y = 0; y < this.map.length; y++) {
            for (let x = 0; x < this.map[y].length; x++) {
                if (this.map[y][x] === TARGET || this.map[y][x] === BOX || this.map[y][x] === PLAYER_ON_TARGET) {
                    return false;
                }
            }
        }
        return true;
    }

    private handleWin(): void {
        const nextLevel = this.currentLevel + 1;
        if (nextLevel > this.highestLevel) {
            this.highestLevel = nextLevel;
            this.saveHighestLevel();
        }

        if (nextLevel >= levels.length) {
            this.showGameComplete();
        } else {
            this.showLevelComplete();
        }
    }

    private showLevelComplete(): void {
        const modal = document.getElementById('levelComplete');
        const completedLevel = document.getElementById('completedLevel');
        const finalMoves = document.getElementById('finalMoves');
        const finalPushes = document.getElementById('finalPushes');

        if (completedLevel) completedLevel.textContent = (this.currentLevel + 1).toString();
        if (finalMoves) finalMoves.textContent = this.moves.toString();
        if (finalPushes) finalPushes.textContent = this.pushes.toString();

        modal?.classList.add('show');
    }

    private showGameComplete(): void {
        document.getElementById('gameComplete')?.classList.add('show');
    }

    private handleNextLevel(): void {
        document.getElementById('levelComplete')?.classList.remove('show');
        this.nextLevel();
    }

    private handleRestart(): void {
        document.getElementById('gameComplete')?.classList.remove('show');
        this.currentLevel = 0;
        this.loadLevel(0);
    }

    private saveHistory(): void {
        const state: GameState = {
            map: this.map.map(row => [...row]),
            playerPos: { ...this.playerPos },
            moves: this.moves,
            pushes: this.pushes
        };
        this.history.push(state);
    }

    private undo(): void {
        if (this.history.length === 0) return;

        const state = this.history.pop()!;
        this.map = state.map;
        this.playerPos = state.playerPos;
        this.moves = state.moves;
        this.pushes = state.pushes;

        this.updateUI();
        this.render();
    }

    private resetLevel(): void {
        this.loadLevel(this.currentLevel);
    }

    private prevLevel(): void {
        if (this.currentLevel > 0) {
            this.loadLevel(this.currentLevel - 1);
        }
    }

    private nextLevel(): void {
        if (this.currentLevel < levels.length - 1) {
            this.loadLevel(this.currentLevel + 1);
        }
    }

    private changeTheme(theme: string): void {
        this.currentTheme = theme;
        this.themeConfig = themes[theme];
        
        document.body.className = `theme-${theme}`;
        
        this.render();
    }

    private updateUI(): void {
        const levelEl = document.getElementById('level');
        const movesEl = document.getElementById('moves');
        const pushesEl = document.getElementById('pushes');
        const highestEl = document.getElementById('highest');

        if (levelEl) levelEl.textContent = (this.currentLevel + 1).toString();
        if (movesEl) movesEl.textContent = this.moves.toString();
        if (pushesEl) pushesEl.textContent = this.pushes.toString();
        if (highestEl) highestEl.textContent = Math.min(this.highestLevel, levels.length).toString();
    }

    private render(): void {
        const { ctx, canvas, tileSize, themeConfig, map } = this;
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = themeConfig.bg;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        for (let y = 0; y < map.length; y++) {
            for (let x = 0; x < map[y].length; x++) {
                const cell = map[y][x];
                const px = x * tileSize;
                const py = y * tileSize;

                this.drawTile(px, py, cell);
            }
        }
    }

    private drawTile(x: number, y: number, cell: number): void {
        const { ctx, tileSize, themeConfig } = this;
        const padding = 2;
        const innerSize = tileSize - padding * 2;

        ctx.save();

        switch (cell) {
            case EMPTY:
                ctx.fillStyle = themeConfig.bg;
                ctx.fillRect(x, y, tileSize, tileSize);
                break;

            case WALL:
                ctx.fillStyle = themeConfig.wall;
                ctx.fillRect(x, y, tileSize, tileSize);
                ctx.strokeStyle = themeConfig.border;
                ctx.lineWidth = 2;
                ctx.strokeRect(x + 2, y + 2, tileSize - 4, tileSize - 4);
                if (this.currentTheme === 'pixel') {
                    ctx.fillStyle = themeConfig.border;
                    ctx.fillRect(x + 6, y + 6, innerSize - 8, innerSize - 8);
                }
                break;

            case FLOOR:
                ctx.fillStyle = themeConfig.floor;
                ctx.fillRect(x, y, tileSize, tileSize);
                break;

            case TARGET:
                ctx.fillStyle = themeConfig.floor;
                ctx.fillRect(x, y, tileSize, tileSize);
                ctx.fillStyle = themeConfig.target;
                this.drawTarget(x + tileSize / 2, y + tileSize / 2, innerSize / 2 - 4);
                break;

            case BOX:
                ctx.fillStyle = themeConfig.floor;
                ctx.fillRect(x, y, tileSize, tileSize);
                this.drawBox(x + padding, y + padding, innerSize, themeConfig.box);
                break;

            case BOX_ON_TARGET:
                ctx.fillStyle = themeConfig.floor;
                ctx.fillRect(x, y, tileSize, tileSize);
                ctx.fillStyle = themeConfig.target;
                this.drawTarget(x + tileSize / 2, y + tileSize / 2, innerSize / 2 - 4);
                this.drawBox(x + padding, y + padding, innerSize, themeConfig.boxOnTarget);
                break;

            case PLAYER:
                ctx.fillStyle = themeConfig.floor;
                ctx.fillRect(x, y, tileSize, tileSize);
                this.drawPlayer(x + tileSize / 2, y + tileSize / 2, innerSize / 2 - 2, themeConfig.player);
                break;

            case PLAYER_ON_TARGET:
                ctx.fillStyle = themeConfig.floor;
                ctx.fillRect(x, y, tileSize, tileSize);
                ctx.fillStyle = themeConfig.target;
                this.drawTarget(x + tileSize / 2, y + tileSize / 2, innerSize / 2 - 4);
                this.drawPlayer(x + tileSize / 2, y + tileSize / 2, innerSize / 2 - 2, themeConfig.playerOnTarget);
                break;
        }

        ctx.restore();
    }

    private drawTarget(cx: number, cy: number, radius: number): void {
        const { ctx } = this;
        
        if (this.currentTheme === 'pixel') {
            const size = radius * 2;
            ctx.fillRect(cx - size / 2, cy - size / 2, size, size);
        } else {
            ctx.beginPath();
            ctx.arc(cx, cy, radius, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = this.themeConfig.floor;
            ctx.beginPath();
            ctx.arc(cx, cy, radius * 0.6, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = this.themeConfig.target;
            ctx.beginPath();
            ctx.arc(cx, cy, radius * 0.3, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    private drawBox(x: number, y: number, size: number, color: string): void {
        const { ctx } = this;
        
        ctx.fillStyle = color;
        ctx.fillRect(x, y, size, size);
        
        ctx.strokeStyle = this.themeConfig.border;
        ctx.lineWidth = 3;
        ctx.strokeRect(x, y, size, size);
        
        if (this.currentTheme === 'pixel') {
            ctx.fillStyle = this.themeConfig.border;
            ctx.fillRect(x + 8, y + 8, size - 16, size - 16);
        } else {
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(x + 8, y + 8);
            ctx.lineTo(x + size - 8, y + size - 8);
            ctx.moveTo(x + size - 8, y + 8);
            ctx.lineTo(x + 8, y + size - 8);
            ctx.stroke();
        }
    }

    private drawPlayer(cx: number, cy: number, radius: number, color: string): void {
        const { ctx } = this;
        
        if (this.currentTheme === 'pixel') {
            const size = radius * 2;
            ctx.fillStyle = color;
            ctx.fillRect(cx - radius, cy - radius, size, size);
            ctx.fillStyle = this.themeConfig.border;
            ctx.fillRect(cx - radius + 4, cy - radius + 4, size - 8, size - 8);
        } else {
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(cx, cy, radius, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.strokeStyle = this.themeConfig.border;
            ctx.lineWidth = 2;
            ctx.stroke();
            
            const eyeRadius = radius * 0.2;
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(cx - radius * 0.3, cy - radius * 0.1, eyeRadius, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(cx + radius * 0.3, cy - radius * 0.1, eyeRadius, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = '#000000';
            ctx.beginPath();
            ctx.arc(cx - radius * 0.3, cy - radius * 0.1, eyeRadius * 0.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(cx + radius * 0.3, cy - radius * 0.1, eyeRadius * 0.5, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    private loadHighestLevel(): number {
        const saved = localStorage.getItem('sokoban_highest');
        return saved ? parseInt(saved, 10) : 1;
    }

    private saveHighestLevel(): void {
        localStorage.setItem('sokoban_highest', this.highestLevel.toString());
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new SokobanGame();
});
