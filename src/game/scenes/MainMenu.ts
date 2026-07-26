import { Scene, GameObjects } from 'phaser';
import { Camera3D } from '../engine/Vector3D';
import { Renderer3D } from '../engine/Renderer3D';
import { Grid3D } from '../objects/Grid3D';
import { ParticleSystem3D } from '../objects/ParticleSystem3D';
import { STAGES, StorageManager, DIFFICULTIES, DifficultyLevel } from '../engine/StorageManager';
import { SoundManager } from '../engine/SoundManager';
import { StageSelectModal } from '../ui/StageSelectModal';
import { DifficultyModal } from '../ui/DifficultyModal';
import { GuideModal } from '../ui/GuideModal';
import { SoundModal } from '../ui/SoundModal';

export class MainMenu extends Scene {
    private renderer3D!: Renderer3D;
    private grid3D!: Grid3D;
    private particles3D!: ParticleSystem3D;
    private camera3D: Camera3D = { x: 0, y: 3.5, z: 0, fov: 420, horizonY: 0.4 };

    private stageSelectModal!: StageSelectModal;
    private difficultyModal!: DifficultyModal;
    private guideModal!: GuideModal;
    private soundModal!: SoundModal;

    private titleText!: GameObjects.Text;
    private subText!: GameObjects.Text;
    private menuBox!: GameObjects.Container;
    private diffBtnText!: GameObjects.Text;
    private stageBtnText!: GameObjects.Text;

    constructor() {
        super('MainMenu');
    }

    create() {
        const width = this.scale.width;
        const height = this.scale.height;

        this.renderer3D = new Renderer3D(this);
        this.grid3D = new Grid3D();
        this.particles3D = new ParticleSystem3D();

        const data = StorageManager.getData();
        const stage = STAGES.find(s => s.id === data.currentStageId) || STAGES[0];

        // Start BGM preview
        SoundManager.getInstance().playBGM(stage.trackKey);

        // Title Header
        this.titleText = this.add.text(width / 2, height * 0.12, 'PHASERX', {
            fontFamily: 'Courier, monospace',
            fontSize: `${Math.min(56, Math.floor(width * 0.08))}px`,
            color: '#00f3ff',
            fontStyle: 'bold',
            stroke: '#ff007f',
            strokeThickness: 5
        }).setOrigin(0.5);

        // Subtitle
        this.subText = this.add.text(width / 2, height * 0.22, 'HIGH-SPEED 8-BIT VECTOR 3D DODGER', {
            fontFamily: 'Courier, monospace',
            fontSize: `${Math.min(16, Math.floor(width * 0.03))}px`,
            color: '#ffffff',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        // Menu Container
        this.menuBox = this.add.container(width / 2, height * 0.58);

        const playBtn = this.createMenuButton(0, -90, '[ ▶ START MISSION ]', '#00ff66', () => {
            SoundManager.getInstance().playButtonClick();
            const currentData = StorageManager.getData();
            const selectedStage = STAGES.find(s => s.id === currentData.currentStageId) || STAGES[0];
            this.scene.start('Game', { stage: selectedStage });
        });

        this.stageBtnText = this.createMenuButton(0, -45, `[ 🌐 STAGE: ${stage.title} ]`, '#00f3ff', () => {
            this.stageSelectModal.show();
        });

        const currentDiff = DIFFICULTIES[data.difficulty as DifficultyLevel];
        this.diffBtnText = this.createMenuButton(0, 0, `[ ⚙️ DIFFICULTY: ${currentDiff.label} ]`, '#ffea00', () => {
            this.difficultyModal.show();
        });

        const soundBtn = this.createMenuButton(0, 45, '[ 🎵 SOUNDTRACK & EFFECTS ]', '#ff007f', () => {
            this.soundModal.show();
        });

        const guideBtn = this.createMenuButton(0, 90, '[ 📖 FLIGHT GUIDE ]', '#ffffff', () => {
            this.guideModal.show();
        });

        // Add ALL 5 buttons to menuBox container
        this.menuBox.add([playBtn, this.stageBtnText, this.diffBtnText, soundBtn, guideBtn]);

        // Modals
        this.stageSelectModal = new StageSelectModal(this, (selectedStage) => {
            this.updateMenuLabels();
            SoundManager.getInstance().playBGM(selectedStage.trackKey);
        });

        this.difficultyModal = new DifficultyModal(this, () => {
            this.updateMenuLabels();
        });

        this.guideModal = new GuideModal(this);
        this.soundModal = new SoundModal(this);

        // Scale resize listener
        this.scale.on('resize', this.handleResize, this);
    }

    private createMenuButton(x: number, y: number, textStr: string, colorHex: string, callback: () => void): GameObjects.Text {
        const fontSize = Math.min(18, Math.floor(this.scale.width * 0.035));
        const btn = this.add.text(x, y, textStr, {
            fontFamily: 'Courier, monospace',
            fontSize: `${Math.max(14, fontSize)}px`,
            color: colorHex,
            fontStyle: 'bold'
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        btn.on('pointerover', () => {
            btn.setScale(1.08);
            btn.setColor('#ffffff');
        });

        btn.on('pointerout', () => {
            btn.setScale(1.0);
            btn.setColor(colorHex);
        });

        btn.on('pointerdown', callback);

        return btn;
    }

    private updateMenuLabels() {
        const data = StorageManager.getData();
        const stage = STAGES.find(s => s.id === data.currentStageId) || STAGES[0];
        const diff = DIFFICULTIES[data.difficulty as DifficultyLevel];

        if (this.stageBtnText) {
            this.stageBtnText.setText(`[ 🌐 STAGE: ${stage.title} ]`);
        }
        if (this.diffBtnText) {
            this.diffBtnText.setText(`[ ⚙️ DIFFICULTY: ${diff.label} ]`);
        }
    }

    private handleResize(gameSize: { width: number; height: number }) {
        const width = gameSize.width;
        const height = gameSize.height;

        if (this.titleText) {
            this.titleText.setPosition(width / 2, height * 0.12);
            this.titleText.setFontSize(Math.min(56, Math.floor(width * 0.08)));
        }
        if (this.subText) {
            this.subText.setPosition(width / 2, height * 0.22);
        }
        if (this.menuBox) {
            this.menuBox.setPosition(width / 2, height * 0.58);
        }
    }

    update(_time: number, delta: number) {
        const deltaSec = delta / 1000;
        const width = this.scale.width;
        const height = this.scale.height;

        const data = StorageManager.getData();
        const stage = STAGES.find(s => s.id === data.currentStageId) || STAGES[0];

        // 3D scene animation in menu background
        this.grid3D.update(12.0, deltaSec);
        this.particles3D.update(12.0, deltaSec);

        this.renderer3D.clear();
        this.grid3D.render(this.renderer3D, this.camera3D, width, height, stage);
        this.particles3D.render(this.renderer3D, this.camera3D, width, height, stage);
    }
}
