import { GameObjects, Scene } from 'phaser';
import { STAGES, StorageManager, StageInfo, DifficultyLevel } from '../engine/StorageManager';
import { SoundManager } from '../engine/SoundManager';

export class StageSelectModal {
    private scene: Scene;
    private container: GameObjects.Container;
    private onSelectStageCallback: (stage: StageInfo) => void;

    constructor(scene: Scene, onSelectStage: (stage: StageInfo) => void) {
        this.scene = scene;
        this.onSelectStageCallback = onSelectStage;
        this.container = scene.add.container(0, 0);
        this.container.setDepth(200);
        this.container.setVisible(false);
        this.buildUI();
    }

    public buildUI() {
        this.container.removeAll(true);
        const width = this.scene.scale.width;
        const height = this.scene.scale.height;

        // Dark dim backdrop
        const backdrop = this.scene.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.8);
        backdrop.setInteractive();
        this.container.add(backdrop);

        // Modal Frame
        const frameW = Math.min(760, width - 40);
        const frameH = Math.min(540, height - 40);
        const modalX = (width - frameW) / 2;
        const modalY = (height - frameH) / 2;

        const panel = this.scene.add.graphics();
        panel.fillStyle(0x060b1e, 0.95);
        panel.fillRect(modalX, modalY, frameW, frameH);
        panel.lineStyle(3, 0x00f3ff, 1.0);
        panel.strokeRect(modalX, modalY, frameW, frameH);
        this.container.add(panel);

        // Header Title
        const title = this.scene.add.text(width / 2, modalY + 30, 'SELECT PHASE / STAGE', {
            fontFamily: 'Courier, monospace',
            fontSize: `${Math.min(24, Math.floor(frameW * 0.04))}px`,
            color: '#00f3ff',
            fontStyle: 'bold'
        }).setOrigin(0.5);
        this.container.add(title);

        const data = StorageManager.getData();

        // Render Stage Cards dynamically scaled to fit frame
        const cardW = frameW - 40;
        const cardH = Math.max(48, Math.min(64, Math.floor((frameH - 110) / 5 - 6)));
        const startY = modalY + 65;

        STAGES.forEach((stage, idx) => {
            const isUnlocked = StorageManager.isStageUnlocked(stage.id);
            const cardY = startY + idx * (cardH + 6);

            const cardGraphics = this.scene.add.graphics();
            cardGraphics.fillStyle(isUnlocked ? stage.bgColor : 0x111122, 0.9);
            cardGraphics.fillRect(modalX + 20, cardY, cardW, cardH);
            cardGraphics.lineStyle(2, isUnlocked ? stage.primaryColor : 0x444455, 0.8);
            cardGraphics.strokeRect(modalX + 20, cardY, cardW, cardH);
            this.container.add(cardGraphics);

            // Stage Title
            const stageText = this.scene.add.text(modalX + 35, cardY + 8, `${stage.title} - ${stage.subtitle}`, {
                fontFamily: 'Courier, monospace',
                fontSize: `${Math.min(15, Math.floor(cardH * 0.28))}px`,
                color: isUnlocked ? stage.primaryHex : '#666688',
                fontStyle: 'bold'
            });
            this.container.add(stageText);

            // Track info
            const trackText = this.scene.add.text(modalX + 35, cardY + cardH - 20, `Track: ${stage.trackName}`, {
                fontFamily: 'Courier, monospace',
                fontSize: `${Math.min(12, Math.floor(cardH * 0.22))}px`,
                color: isUnlocked ? stage.secondaryHex : '#444466'
            });
            this.container.add(trackText);

            // Status / Select Button
            if (isUnlocked) {
                const highScore = StorageManager.getHighScore(stage.id, data.difficulty as DifficultyLevel);
                const scoreText = this.scene.add.text(modalX + cardW - 130, cardY + 8, `BEST: ${highScore}s`, {
                    fontFamily: 'Courier, monospace',
                    fontSize: '13px',
                    color: '#ffea00'
                });
                this.container.add(scoreText);

                const playBtnText = this.scene.add.text(modalX + cardW - 55, cardY + cardH / 2, '[ LAUNCH ]', {
                    fontFamily: 'Courier, monospace',
                    fontSize: '15px',
                    color: '#00ff66',
                    fontStyle: 'bold'
                }).setOrigin(0.5);
                playBtnText.setInteractive({ useHandCursor: true });
                playBtnText.on('pointerover', () => playBtnText.setColor('#ffffff'));
                playBtnText.on('pointerout', () => playBtnText.setColor('#00ff66'));
                playBtnText.on('pointerdown', () => {
                    SoundManager.getInstance().playButtonClick();
                    StorageManager.setCurrentStage(stage.id);
                    this.hide();
                    this.onSelectStageCallback(stage);
                });
                this.container.add(playBtnText);
            } else {
                const lockText = this.scene.add.text(modalX + cardW - 90, cardY + cardH / 2, '🔒 LOCKED', {
                    fontFamily: 'Courier, monospace',
                    fontSize: '14px',
                    color: '#ff0055',
                    fontStyle: 'bold'
                }).setOrigin(0.5);
                this.container.add(lockText);
            }
        });

        // Close Button
        const closeBtn = this.scene.add.text(width / 2, modalY + frameH - 22, '[ CLOSE MENU ]', {
            fontFamily: 'Courier, monospace',
            fontSize: '16px',
            color: '#ff0055',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        closeBtn.setInteractive({ useHandCursor: true });
        closeBtn.on('pointerover', () => closeBtn.setColor('#ffffff'));
        closeBtn.on('pointerout', () => closeBtn.setColor('#ff0055'));
        closeBtn.on('pointerdown', () => {
            SoundManager.getInstance().playButtonClick();
            this.hide();
        });
        this.container.add(closeBtn);
    }

    public show() {
        this.buildUI();
        this.container.setVisible(true);
    }

    public hide() {
        this.container.setVisible(false);
    }
}
