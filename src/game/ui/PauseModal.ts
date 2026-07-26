import { GameObjects, Scene } from 'phaser';
import { SoundManager } from '../engine/SoundManager';
import { StageInfo } from '../engine/StorageManager';

export class PauseModal {
    private scene: Scene;
    private container: GameObjects.Container;
    private isPaused: boolean = false;

    private onResumeCallback: () => void;
    private onMainMenuCallback: () => void;

    constructor(
        scene: Scene,
        callbacks: {
            onResume: () => void;
            onMainMenu: () => void;
        }
    ) {
        this.scene = scene;
        this.onResumeCallback = callbacks.onResume;
        this.onMainMenuCallback = callbacks.onMainMenu;

        this.container = scene.add.container(0, 0);
        this.container.setDepth(300);
        this.container.setVisible(false);
    }

    public buildUI(stage: StageInfo) {
        this.container.removeAll(true);
        const width = this.scene.scale.width;
        const height = this.scene.scale.height;

        // Dark dim backdrop
        const backdrop = this.scene.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.85);
        backdrop.setInteractive();
        this.container.add(backdrop);

        // Frame
        const frameW = Math.min(480, width - 40);
        const frameH = Math.min(280, height - 40);
        const modalX = (width - frameW) / 2;
        const modalY = (height - frameH) / 2;

        const panel = this.scene.add.graphics();
        panel.fillStyle(0x060b1e, 0.95);
        panel.fillRect(modalX, modalY, frameW, frameH);
        panel.lineStyle(3, stage.primaryColor, 1.0);
        panel.strokeRect(modalX, modalY, frameW, frameH);
        this.container.add(panel);

        // Header Title
        const title = this.scene.add.text(width / 2, modalY + 35, 'GAME PAUSED', {
            fontFamily: 'Courier, monospace',
            fontSize: `${Math.min(24, Math.floor(frameW * 0.05))}px`,
            color: stage.primaryHex,
            fontStyle: 'bold'
        }).setOrigin(0.5);
        this.container.add(title);

        const sub = this.scene.add.text(width / 2, modalY + 65, stage.title, {
            fontFamily: 'Courier, monospace',
            fontSize: '14px',
            color: stage.secondaryHex
        }).setOrigin(0.5);
        this.container.add(sub);

        // Simple Options List (Resume & Main Menu)
        const resumeBtn = this.scene.add.text(width / 2, modalY + 130, '[ ▶ RESUME MISSION ]', {
            fontFamily: 'Courier, monospace',
            fontSize: `${Math.min(20, Math.floor(frameW * 0.042))}px`,
            color: '#00ff66',
            fontStyle: 'bold'
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        resumeBtn.on('pointerover', () => {
            resumeBtn.setScale(1.08);
            resumeBtn.setColor('#ffffff');
        });
        resumeBtn.on('pointerout', () => {
            resumeBtn.setScale(1.0);
            resumeBtn.setColor('#00ff66');
        });
        resumeBtn.on('pointerdown', () => {
            SoundManager.getInstance().playButtonClick();
            this.hide();
            this.onResumeCallback();
        });
        this.container.add(resumeBtn);

        const menuBtn = this.scene.add.text(width / 2, modalY + 195, '[ 🏠 MAIN MENU ]', {
            fontFamily: 'Courier, monospace',
            fontSize: `${Math.min(20, Math.floor(frameW * 0.042))}px`,
            color: '#ff0055',
            fontStyle: 'bold'
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        menuBtn.on('pointerover', () => {
            menuBtn.setScale(1.08);
            menuBtn.setColor('#ffffff');
        });
        menuBtn.on('pointerout', () => {
            menuBtn.setScale(1.0);
            menuBtn.setColor('#ff0055');
        });
        menuBtn.on('pointerdown', () => {
            SoundManager.getInstance().playButtonClick();
            this.hide();
            this.onMainMenuCallback();
        });
        this.container.add(menuBtn);
    }

    public show(stage: StageInfo) {
        this.isPaused = true;
        this.buildUI(stage);
        this.container.setVisible(true);
    }

    public hide() {
        this.isPaused = false;
        this.container.setVisible(false);
    }

    public getIsPaused(): boolean {
        return this.isPaused;
    }
}
