import { GameObjects, Scene } from 'phaser';
import { DIFFICULTIES, DifficultyLevel, StorageManager } from '../engine/StorageManager';
import { SoundManager } from '../engine/SoundManager';

export class DifficultyModal {
    private scene: Scene;
    private container: GameObjects.Container;
    private onChangeCallback: () => void;

    constructor(scene: Scene, onChange: () => void) {
        this.scene = scene;
        this.onChangeCallback = onChange;
        this.container = scene.add.container(0, 0);
        this.container.setDepth(200);
        this.container.setVisible(false);
        this.buildUI();
    }

    public buildUI() {
        this.container.removeAll(true);
        const width = this.scene.scale.width;
        const height = this.scene.scale.height;

        const backdrop = this.scene.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.8);
        backdrop.setInteractive();
        this.container.add(backdrop);

        const frameW = Math.min(680, width - 40);
        const frameH = Math.min(480, height - 40);
        const modalX = (width - frameW) / 2;
        const modalY = (height - frameH) / 2;

        const panel = this.scene.add.graphics();
        panel.fillStyle(0x0a0718, 0.95);
        panel.fillRect(modalX, modalY, frameW, frameH);
        panel.lineStyle(3, 0xffea00, 1.0);
        panel.strokeRect(modalX, modalY, frameW, frameH);
        this.container.add(panel);

        const title = this.scene.add.text(width / 2, modalY + 28, 'SELECT DIFFICULTY TIER', {
            fontFamily: 'Courier, monospace',
            fontSize: `${Math.min(22, Math.floor(frameW * 0.04))}px`,
            color: '#ffea00',
            fontStyle: 'bold'
        }).setOrigin(0.5);
        this.container.add(title);

        const currentDiff = StorageManager.getData().difficulty;
        const diffKeys: DifficultyLevel[] = ['easy', 'medium', 'hard', 'hardcore'];
        const itemH = Math.max(55, Math.min(70, Math.floor((frameH - 100) / 4 - 6)));
        const startY = modalY + 60;

        diffKeys.forEach((key, idx) => {
            const cfg = DIFFICULTIES[key];
            const isSelected = (currentDiff === key);
            const itemY = startY + idx * (itemH + 6);

            const card = this.scene.add.graphics();
            card.fillStyle(isSelected ? 0x221a00 : 0x110d22, 0.9);
            card.fillRect(modalX + 20, itemY, frameW - 40, itemH);
            card.lineStyle(2, isSelected ? 0xffea00 : 0x443366, 1.0);
            card.strokeRect(modalX + 20, itemY, frameW - 40, itemH);
            this.container.add(card);

            const nameText = this.scene.add.text(modalX + 35, itemY + 8, `${isSelected ? '▶ ' : '  '}${cfg.name.toUpperCase()}`, {
                fontFamily: 'Courier, monospace',
                fontSize: `${Math.min(16, Math.floor(itemH * 0.28))}px`,
                color: isSelected ? '#ffea00' : '#ffffff',
                fontStyle: 'bold'
            });
            this.container.add(nameText);

            const descText = this.scene.add.text(modalX + 35, itemY + itemH - 22, cfg.description, {
                fontFamily: 'Courier, monospace',
                fontSize: `${Math.min(12, Math.floor(itemH * 0.22))}px`,
                color: isSelected ? '#ffffff' : '#aaaacc'
            });
            this.container.add(descText);

            // Select Handler
            const hitZone = this.scene.add.zone(modalX + 20 + (frameW - 40) / 2, itemY + itemH / 2, frameW - 40, itemH);
            hitZone.setInteractive({ useHandCursor: true });
            hitZone.on('pointerdown', () => {
                SoundManager.getInstance().playButtonClick();
                StorageManager.setDifficulty(key);
                this.buildUI();
                this.onChangeCallback();
            });
            this.container.add(hitZone);
        });

        const closeBtn = this.scene.add.text(width / 2, modalY + frameH - 22, '[ DONE ]', {
            fontFamily: 'Courier, monospace',
            fontSize: '16px',
            color: '#00ff66',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        closeBtn.setInteractive({ useHandCursor: true });
        closeBtn.on('pointerover', () => closeBtn.setColor('#ffffff'));
        closeBtn.on('pointerout', () => closeBtn.setColor('#00ff66'));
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
