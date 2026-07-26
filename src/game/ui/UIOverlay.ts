import { GameObjects, Scene } from 'phaser';
import { StageInfo, DifficultyConfig } from '../engine/StorageManager';
import { SoundManager } from '../engine/SoundManager';

export class UIOverlay {
    private scene: Scene;
    private container: GameObjects.Container;
    private timerText!: GameObjects.Text;
    private speedText!: GameObjects.Text;
    private stageText!: GameObjects.Text;
    private diffBadge!: GameObjects.Text;
    private heartsContainer!: GameObjects.Container;
    private speedBoostBanner!: GameObjects.Container;
    private speedBoostText!: GameObjects.Text;
    private speedBoostTween: Phaser.Tweens.Tween | null = null;
    private flashRect!: GameObjects.Rectangle;
    private pauseBtn!: GameObjects.Text;

    constructor(scene: Scene, onPause: () => void) {
        this.scene = scene;
        this.container = scene.add.container(0, 0);
        this.container.setDepth(100);
        this.createHUD(onPause);
    }

    private createHUD(onPause: () => void) {
        const width = this.scene.scale.width;
        const height = this.scene.scale.height;

        // Flash overlay for boom effect
        this.flashRect = this.scene.add.rectangle(width / 2, height / 2, width, height, 0xffffff, 0);
        this.container.add(this.flashRect);

        // Top Panel Bar Background
        const topBg = this.scene.add.graphics();
        topBg.fillStyle(0x050a18, 0.75);
        topBg.fillRect(10, 10, width - 20, 60);
        topBg.lineStyle(2, 0x00f3ff, 0.8);
        topBg.strokeRect(10, 10, width - 20, 60);
        this.container.add(topBg);

        // Stage Title
        this.stageText = this.scene.add.text(25, 20, 'STAGE 1: THE BOSS', {
            fontFamily: 'Courier, monospace',
            fontSize: '18px',
            color: '#00f3ff',
            fontStyle: 'bold'
        });
        this.container.add(this.stageText);

        // Difficulty Badge
        this.diffBadge = this.scene.add.text(25, 42, '[EASY]', {
            fontFamily: 'Courier, monospace',
            fontSize: '14px',
            color: '#ffea00'
        });
        this.container.add(this.diffBadge);

        // Timer Text (Center Top)
        this.timerText = this.scene.add.text(width / 2 - 40, 35, 'TIME: 01:00', {
            fontFamily: 'Courier, monospace',
            fontSize: '24px',
            color: '#ffffff',
            fontStyle: 'bold'
        }).setOrigin(0.5);
        this.container.add(this.timerText);

        // Pause Button
        this.pauseBtn = this.scene.add.text(width / 2 + 110, 35, '[ ⏸️ PAUSE ]', {
            fontFamily: 'Courier, monospace',
            fontSize: '16px',
            color: '#ffea00',
            fontStyle: 'bold'
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        this.pauseBtn.on('pointerover', () => this.pauseBtn.setColor('#ffffff'));
        this.pauseBtn.on('pointerout', () => this.pauseBtn.setColor('#ffea00'));
        this.pauseBtn.on('pointerdown', () => {
            SoundManager.getInstance().playButtonClick();
            onPause();
        });
        this.container.add(this.pauseBtn);

        // Speed Text (Right Top)
        this.speedText = this.scene.add.text(width - 25, 25, 'VELOCITY: 100 KM/H', {
            fontFamily: 'Courier, monospace',
            fontSize: '16px',
            color: '#00ff66',
            fontStyle: 'bold'
        }).setOrigin(1, 0);
        this.container.add(this.speedText);

        // Hearts / Lives Container (Right Top)
        this.heartsContainer = this.scene.add.container(width - 160, 48);
        this.container.add(this.heartsContainer);

        // Speed Boost Banner (Center Screen Floating Popup)
        this.speedBoostBanner = this.scene.add.container(width / 2, height * 0.35);
        this.speedBoostBanner.setAlpha(0);

        const bannerBg = this.scene.add.graphics();
        bannerBg.fillStyle(0xff0055, 0.85);
        bannerBg.fillRect(-220, -30, 440, 60);
        bannerBg.lineStyle(3, 0xffea00, 1.0);
        bannerBg.strokeRect(-220, -30, 440, 60);

        this.speedBoostText = this.scene.add.text(0, 0, '⚡ SPEED ACCELERATED! ⚡', {
            fontFamily: 'Courier, monospace',
            fontSize: '22px',
            color: '#ffffff',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        this.speedBoostBanner.add([bannerBg, this.speedBoostText]);
        this.container.add(this.speedBoostBanner);
    }

    public setupStage(stage: StageInfo, diff: DifficultyConfig) {
        this.stageText.setText(stage.title);
        this.stageText.setColor(stage.primaryHex);
        this.diffBadge.setText(`[${diff.label}]`);

        this.updateLives(diff.lives, diff.lives, stage);
    }

    public updateLives(lives: number, maxLives: number, stage: StageInfo) {
        this.heartsContainer.removeAll(true);
        for (let i = 0; i < maxLives; i++) {
            const isFilled = i < lives;
            const x = i * 28;
            const text = this.scene.add.text(x, 0, isFilled ? '▲' : '△', {
                fontFamily: 'Courier, monospace',
                fontSize: '20px',
                color: isFilled ? stage.secondaryHex : '#444466'
            });
            this.heartsContainer.add(text);
        }
    }

    public updateTimer(remainingSeconds: number) {
        const mins = Math.floor(Math.max(0, remainingSeconds) / 60);
        const secs = Math.floor(Math.max(0, remainingSeconds) % 60);
        const strMins = String(mins).padStart(2, '0');
        const strSecs = String(secs).padStart(2, '0');
        this.timerText.setText(`TIME: ${strMins}:${strSecs}`);
        
        if (remainingSeconds <= 10) {
            this.timerText.setColor('#ff0055');
        } else {
            this.timerText.setColor('#ffffff');
        }
    }

    public updateSpeed(speed: number) {
        const displayKm = Math.floor(speed * 8);
        this.speedText.setText(`VELOCITY: ${displayKm} KM/H`);
    }

    public triggerSpeedBoostBanner() {
        // Flash screen white briefly
        this.flashRect.setAlpha(0.7);
        this.scene.tweens.add({
            targets: this.flashRect,
            alpha: 0,
            duration: 350,
            ease: 'Cubic.out'
        });

        // Banner bounce animation
        this.speedBoostBanner.setAlpha(1);
        this.speedBoostBanner.setScale(0.5);

        if (this.speedBoostTween) {
            this.speedBoostTween.stop();
        }

        this.speedBoostTween = this.scene.tweens.add({
            targets: this.speedBoostBanner,
            scaleX: 1.1,
            scaleY: 1.1,
            duration: 250,
            yoyo: true,
            repeat: 1,
            onComplete: () => {
                this.scene.tweens.add({
                    targets: this.speedBoostBanner,
                    alpha: 0,
                    duration: 400,
                    delay: 800
                });
            }
        });
    }

    public resize(width: number, height: number) {
        if (this.flashRect && this.flashRect.active) {
            this.flashRect.setPosition(width / 2, height / 2);
            this.flashRect.width = width;
            this.flashRect.height = height;
            if (this.flashRect.geom) {
                (this.flashRect.geom as Phaser.Geom.Rectangle).setSize(width, height);
            }
        }
        if (this.timerText) this.timerText.setPosition(width / 2 - 40, 35);
        if (this.pauseBtn) this.pauseBtn.setPosition(width / 2 + 110, 35);
        if (this.speedText) this.speedText.setPosition(width - 25, 25);
        if (this.heartsContainer) this.heartsContainer.setPosition(width - 160, 48);
        if (this.speedBoostBanner) this.speedBoostBanner.setPosition(width / 2, height * 0.35);
    }
}
