import { Scene } from 'phaser';
import { StageInfo, STAGES, StorageManager } from '../engine/StorageManager';
import { SoundManager } from '../engine/SoundManager';

export class Victory extends Scene {
    private stage!: StageInfo;
    private nextStage: StageInfo | null = null;

    constructor() {
        super('Victory');
    }

    init(data: { stage?: StageInfo }) {
        this.stage = data?.stage || STAGES[0];
        const nextId = this.stage.id + 1;
        this.nextStage = STAGES.find(s => s.id === nextId) || null;
    }

    create() {
        const width = this.scale.width;
        const height = this.scale.height;

        this.add.rectangle(width / 2, height / 2, width, height, 0x02120a);

        // Vector Celebration Lines
        const g = this.add.graphics();
        for (let i = 0; i < 20; i++) {
            const x = Math.random() * width;
            g.lineStyle(2, 0x00ff66, Math.random() * 0.5);
            g.lineBetween(x, 0, x, height);
        }

        // Title
        this.add.text(width / 2, height * 0.25, 'PHASE CLEARED!', {
            fontFamily: 'Courier, monospace',
            fontSize: '56px',
            color: '#00ff66',
            fontStyle: 'bold',
            stroke: '#005522',
            strokeThickness: 6
        }).setOrigin(0.5);

        this.add.text(width / 2, height * 0.38, `${this.stage.title} COMPLETED`, {
            fontFamily: 'Courier, monospace',
            fontSize: '22px',
            color: '#ffffff',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        if (this.nextStage) {
            this.add.text(width / 2, height * 0.48, `🔓 UNLOCKED: ${this.nextStage.title}!`, {
                fontFamily: 'Courier, monospace',
                fontSize: '18px',
                color: '#ffea00',
                fontStyle: 'bold'
            }).setOrigin(0.5);

            const nextBtn = this.add.text(width / 2, height * 0.62, `[ ⏩ LAUNCH ${this.nextStage.title} ]`, {
                fontFamily: 'Courier, monospace',
                fontSize: '24px',
                color: '#00f3ff',
                fontStyle: 'bold'
            }).setOrigin(0.5).setInteractive({ useHandCursor: true });

            nextBtn.on('pointerover', () => nextBtn.setColor('#ffffff'));
            nextBtn.on('pointerout', () => nextBtn.setColor('#00f3ff'));
            nextBtn.on('pointerdown', () => {
                SoundManager.getInstance().playButtonClick();
                if (this.nextStage) {
                    StorageManager.setCurrentStage(this.nextStage.id);
                    this.scene.start('Game', { stage: this.nextStage });
                }
            });
        } else {
            this.add.text(width / 2, height * 0.48, '🏆 CONGRATULATIONS! YOU MASTERED ALL PHASES!', {
                fontFamily: 'Courier, monospace',
                fontSize: '18px',
                color: '#ffea00',
                fontStyle: 'bold'
            }).setOrigin(0.5);
        }

        // Replay Button
        const replayBtn = this.add.text(width / 2, height * 0.72, '[ 🔄 REPLAY PHASE ]', {
            fontFamily: 'Courier, monospace',
            fontSize: '20px',
            color: '#ffea00',
            fontStyle: 'bold'
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        replayBtn.on('pointerover', () => replayBtn.setColor('#ffffff'));
        replayBtn.on('pointerout', () => replayBtn.setColor('#ffea00'));
        replayBtn.on('pointerdown', () => {
            SoundManager.getInstance().playButtonClick();
            this.scene.start('Game', { stage: this.stage });
        });

        // Menu Button
        const menuBtn = this.add.text(width / 2, height * 0.82, '[ 🏠 RETURN TO MENU ]', {
            fontFamily: 'Courier, monospace',
            fontSize: '20px',
            color: '#ffffff',
            fontStyle: 'bold'
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        menuBtn.on('pointerover', () => menuBtn.setColor('#00ff66'));
        menuBtn.on('pointerout', () => menuBtn.setColor('#ffffff'));
        menuBtn.on('pointerdown', () => {
            SoundManager.getInstance().playButtonClick();
            this.scene.start('MainMenu');
        });
    }
}
