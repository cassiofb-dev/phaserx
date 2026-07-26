import { GameObjects, Scene } from 'phaser';
import { SoundManager } from '../engine/SoundManager';

export class GuideModal {
    private scene: Scene;
    private container: GameObjects.Container;

    constructor(scene: Scene) {
        this.scene = scene;
        this.container = scene.add.container(0, 0);
        this.container.setDepth(200);
        this.container.setVisible(false);
        this.buildUI();
    }

    public buildUI() {
        this.container.removeAll(true);
        const width = this.scene.scale.width;
        const height = this.scene.scale.height;

        const backdrop = this.scene.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.85);
        backdrop.setInteractive();
        this.container.add(backdrop);

        const frameW = Math.min(740, width - 40);
        const frameH = Math.min(520, height - 40);
        const modalX = (width - frameW) / 2;
        const modalY = (height - frameH) / 2;

        const panel = this.scene.add.graphics();
        panel.fillStyle(0x040e1a, 0.95);
        panel.fillRect(modalX, modalY, frameW, frameH);
        panel.lineStyle(3, 0x00f3ff, 1.0);
        panel.strokeRect(modalX, modalY, frameW, frameH);
        this.container.add(panel);

        const title = this.scene.add.text(width / 2, modalY + 28, 'PHASERX FLIGHT GUIDE & MANUAL', {
            fontFamily: 'Courier, monospace',
            fontSize: `${Math.min(22, Math.floor(frameW * 0.038))}px`,
            color: '#00f3ff',
            fontStyle: 'bold'
        }).setOrigin(0.5);
        this.container.add(title);

        const content = [
            { icon: '🕹️', title: 'CONTROLS', text: 'Press [ A ] / [ D ] or [ ← ] / [ → ] arrow keys to shift lanes left & right.' },
            { icon: '🚀', title: 'MISSION OBJECTIVE', text: 'Dodge incoming 3D wireframe barriers and survive until the timer expires.' },
            { icon: '⚡', title: 'VELOCITY SPIKES', text: 'Every 15s or 30s, ship velocity increases! Listen for the BOOM sound effect!' },
            { icon: '🏁', title: 'PHASE PROGRESSION', text: 'Clear all 5 stages to master PhaserX. Each phase unlocks the next track.' },
            { icon: '💀', title: 'DIFFICULTY TIERS', text: 'Easy (1m), Medium (2m), Hard (2m fast spikes), Hardcore (1 Life, 3m extreme).' }
        ];

        const itemStep = Math.floor((frameH - 90) / 5);
        let curY = modalY + 65;

        content.forEach(item => {
            const rowText = this.scene.add.text(modalX + 30, curY, `${item.icon} ${item.title}`, {
                fontFamily: 'Courier, monospace',
                fontSize: '14px',
                color: '#ffea00',
                fontStyle: 'bold'
            });
            this.container.add(rowText);

            const detailText = this.scene.add.text(modalX + 50, curY + 18, item.text, {
                fontFamily: 'Courier, monospace',
                fontSize: '12px',
                color: '#ffffff',
                wordWrap: { width: frameW - 80 }
            });
            this.container.add(detailText);

            curY += itemStep;
        });

        const closeBtn = this.scene.add.text(width / 2, modalY + frameH - 22, '[ UNDERSTOOD ]', {
            fontFamily: 'Courier, monospace',
            fontSize: '16px',
            color: '#00f3ff',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        closeBtn.setInteractive({ useHandCursor: true });
        closeBtn.on('pointerover', () => closeBtn.setColor('#ffffff'));
        closeBtn.on('pointerout', () => closeBtn.setColor('#00f3ff'));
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
