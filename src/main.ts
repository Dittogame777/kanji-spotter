import Phaser from "phaser";
import levelsData from "./levels.json";
import "./style.css";
import { Challenges } from "./challenges";

type LevelData = {
  level: number;
  normal: string;
  odd: string;
  rows: number;
  cols: number;
  timeLimit: number;
  hearts: number;
};

type ThemeData = {
  name: string;
  pairs: Array<Pick<LevelData, "normal" | "odd">>;
};

const baseLevels = levelsData as LevelData[];
const themes: ThemeData[] = [
  {
    name: "小学校レベル",
    pairs: [
      { normal: "土", odd: "士" },
      { normal: "日", odd: "目" },
      { normal: "未", odd: "末" },
      { normal: "犬", odd: "大" },
      { normal: "人", odd: "入" },
      { normal: "力", odd: "刀" },
      { normal: "問", odd: "間" },
      { normal: "氷", odd: "永" },
      { normal: "治", odd: "冶" },
      { normal: "緑", odd: "縁" }
    ]
  },
  {
    name: "常用漢字",
    pairs: [
      { normal: "待", odd: "侍" },
      { normal: "晴", odd: "情" },
      { normal: "議", odd: "儀" },
      { normal: "識", odd: "織" },
      { normal: "検", odd: "険" },
      { normal: "構", odd: "購" },
      { normal: "維", odd: "誰" },
      { normal: "責", odd: "積" },
      { normal: "移", odd: "秒" },
      { normal: "微", odd: "徴" }
    ]
  },
  {
    name: "食べ物",
    pairs: [
      { normal: "米", odd: "来" },
      { normal: "肉", odd: "内" },
      { normal: "茶", odd: "荼" },
      { normal: "酒", odd: "洒" },
      { normal: "飯", odd: "飲" },
      { normal: "魚", odd: "魯" },
      { normal: "卵", odd: "印" },
      { normal: "菜", odd: "葉" },
      { normal: "餅", odd: "餞" },
      { normal: "麺", odd: "麹" }
    ]
  },
  {
    name: "自然",
    pairs: [
      { normal: "山", odd: "出" },
      { normal: "川", odd: "州" },
      { normal: "森", odd: "林" },
      { normal: "雨", odd: "雪" },
      { normal: "海", odd: "梅" },
      { normal: "風", odd: "鳳" },
      { normal: "岩", odd: "岸" },
      { normal: "草", odd: "革" },
      { normal: "雲", odd: "曇" },
      { normal: "滝", odd: "瀧" }
    ]
  },
  {
    name: "感情",
    pairs: [
      { normal: "心", odd: "必" },
      { normal: "喜", odd: "嘉" },
      { normal: "悲", odd: "罪" },
      { normal: "怒", odd: "怨" },
      { normal: "愛", odd: "憂" },
      { normal: "楽", odd: "薬" },
      { normal: "怖", odd: "恰" },
      { normal: "憎", odd: "増" },
      { normal: "恋", odd: "変" },
      { normal: "驚", odd: "警" }
    ]
  },
  {
    name: "動物",
    pairs: [
      { normal: "犬", odd: "太" },
      { normal: "牛", odd: "午" },
      { normal: "羊", odd: "半" },
      { normal: "馬", odd: "鳥" },
      { normal: "魚", odd: "魯" },
      { normal: "猫", odd: "描" },
      { normal: "猿", odd: "遠" },
      { normal: "鹿", odd: "麓" },
      { normal: "鶴", odd: "鷹" },
      { normal: "亀", odd: "竜" }
    ]
  },
  {
    name: "地名",
    pairs: [
      { normal: "京", odd: "享" },
      { normal: "阪", odd: "坂" },
      { normal: "崎", odd: "埼" },
      { normal: "岡", odd: "同" },
      { normal: "島", odd: "鳥" },
      { normal: "浜", odd: "横" },
      { normal: "浦", odd: "蒲" },
      { normal: "津", odd: "律" },
      { normal: "城", odd: "域" },
      { normal: "都", odd: "郡" }
    ]
  }
];

const defaultTheme = themes[0];
const createThemeLevels = (theme: ThemeData) =>
  baseLevels.slice(0, 10).map((level, index) => ({
    ...level,
    ...theme.pairs[index]
  }));
const secretLevel = baseLevels.find((level) => level.level === 11);
const assetPath = (path: string) => `${import.meta.env.BASE_URL}assets/${path}`;
type ScreenMode = "menu" | "themeSelect" | "achievements" | "replay" | "playing" | "cutscene";
const welcomeAchievementKey = "achievement.welcome";
const clearLevel10AchievementKey = "achievement.clearLevel10";
const firstGameOverAchievementKey = "achievement.firstGameOver";
const tenGameOversAchievementKey = "achievement.tenGameOvers";
const gameOverCountKey = "stats.gameOverCount";
const clearedLevelsKey = "progress.clearedLevels";
const guchaguchaAchievementKey = "achievement.guchagucha";
const jamamonoAchievementKey = "achievement.jamamonoWaDokei";
const level11AchievementKey = "achievement.level11TooHard";
const level11AchievementResetKey = "migration.level11TooHardResetForGameOver";
const level11ClearAchievementKey = "achievement.level11ImpossibleClear";
const secretIntroText = "あくぇろいうｐごいめりえうｒむ934jりｒ３いおｒｐだ５４「７ｐ６「７」４よ";
const level1HordeCount = 20;

const colors = {
  paper: 0x000000,
  ink: "#17130d",
  uiText: "#ffffff",
  muted: "#d8d8d8",
  line: 0xd0d0d0,
  cell: 0xffffff,
  hover: 0xf1d26a,
  wrong: 0xe35d5b,
  correct: 0x5aa96c,
  panel: 0x000000
};

class GameScene extends Phaser.Scene {
  private challenges!: Challenges;
  private themesFromChallenge = false;
  private screenMode: ScreenMode = "menu";
  private levelIndex = 0;
  private selectedTheme = defaultTheme;
  private levels = createThemeLevels(defaultTheme);
  private currentLevel!: LevelData;
  private targetIndex = 0;
  private mistakesLeft = 0;
  private timeLeft = 0;
  private statusText!: Phaser.GameObjects.Text;
  private objectiveText!: Phaser.GameObjects.Text;
  private heartsText!: Phaser.GameObjects.Text;
  private timerText!: Phaser.GameObjects.Text;
  private messageText!: Phaser.GameObjects.Text;
  private overlayText?: Phaser.GameObjects.Text;
  private jamamonoImage?: Phaser.GameObjects.Image;
  private jamamonoVelocity = new Phaser.Math.Vector2(0, 0);
  private jamamonoAngularVelocity = 0;
  private level1HordeObjects: Phaser.GameObjects.GameObject[] = [];
  private repellerLevelIndex?: number;
  private repellerImage?: Phaser.GameObjects.Image;
  private repellerUsed = false;
  private level11HelperImage?: Phaser.GameObjects.Image;
  private level11HelperAvailable = false;
  private level11HelperUsed = false;
  private welcomeAchievementUnlocked = false;
  private clearLevel10AchievementUnlocked = false;
  private firstGameOverAchievementUnlocked = false;
  private tenGameOversAchievementUnlocked = false;
  private gameOverCount = 0;
  private guchaguchaAchievementUnlocked = false;
  private jamamonoAchievementUnlocked = false;
  private level11AchievementUnlocked = false;
  private level11ClearAchievementUnlocked = false;
  private level1ClearedForSecret = false;
  private titleClickCount = 0;
  private secretButtonVisible = false;
  private secretLevelActive = false;
  private secretHelperKeyCount = 0;
  private secretHelperArmed = false;
  private replayLevelActive = false;
  private clearedLevels = new Set<number>();
  private menuObjects: Phaser.GameObjects.GameObject[] = [];
  private achievementObjects: Phaser.GameObjects.GameObject[] = [];
  private achievementScrollObjects: Phaser.GameObjects.GameObject[] = [];
  private achievementScrollOffset = 0;
  private achievementScrollMax = 0;
  private replayObjects: Phaser.GameObjects.GameObject[] = [];
  private achievementToastObjects: Phaser.GameObjects.GameObject[] = [];
  private gridObjects: Phaser.GameObjects.GameObject[] = [];
  private timerEvent?: Phaser.Time.TimerEvent;
  private transitionEvent?: Phaser.Time.TimerEvent;
  private retryEvent?: Phaser.Time.TimerEvent;
  private retryHandler?: () => void;
  private menuMusic?: Phaser.Sound.BaseSound;
  private menuMusicLayer?: Phaser.Sound.BaseSound;
  private gameMusic?: Phaser.Sound.BaseSound;
  private achievementsMusic?: Phaser.Sound.BaseSound;
  private achievementUnlockSound?: Phaser.Sound.BaseSound;
  private wrongPickSound?: Phaser.Sound.BaseSound;
  private timeUpSound?: Phaser.Sound.BaseSound;
  private correctPickSound?: Phaser.Sound.BaseSound;
  private gameOverSound?: Phaser.Sound.BaseSound;
  private cutsceneVideo?: Phaser.GameObjects.Video;
  private readonly fontFamily =
    '"Yu Mincho", "Hiragino Mincho ProN", "MS Mincho", serif';

  constructor() {
    super("GameScene");
  }

  preload() {
    this.load.image("achievementWelcome", assetPath("achievement-welcome-icon.png"));
    this.load.image("achievementClearLevel10", assetPath("achievement-clear-level10-icon.png"));
    this.load.image("achievementFirstGameOver", assetPath("achievement-first-gameover-icon.png"));
    this.load.image("achievementGuchagucha", assetPath("achievement-guchagucha.png"));
    this.load.image(
      "achievementJamamono",
      assetPath("achievement-jamamono-wa-dokei.png")
    );
    this.load.image("jamamono", assetPath("jamamono.png"));
    this.load.image("jamamonoRepeller", assetPath("jamamono-repeller.png"));
    this.load.image("level11Helper", assetPath("level11-helper.png"));
    this.load.image("achievementLevel11TooHard", assetPath("achievement-level11-too-hard-icon.png"));
    this.load.audio("menuMusic", assetPath("menu.m4a"));
    this.load.audio("menuMusicLayer", assetPath("menu-layer.m4a"));
    this.load.audio("gameMusic", assetPath("game.m4a"));
    this.load.audio("achievementsMusic", assetPath("achievements.m4a"));
    this.load.audio("achievementUnlockSound", assetPath("achievement-unlock.m4a"));
    this.load.audio("wrongPickSound", assetPath("wrong-pick.m4a"));
    this.load.audio("timeUpSound", assetPath("time-up.m4a"));
    this.load.audio("correctPickSound", assetPath("correct-pick.m4a"));
    this.load.audio("gameOverSound", assetPath("game-over.m4a"));
    this.load.video("guchaguchaUnlockVideo", assetPath("guchagucha-unlock.mp4"));
  }

  create() {
    this.challenges = new Challenges(themes, () => this.showMenu(), () => {
      this.showMenu();
      this.themesFromChallenge = true;
      this.showThemeSelect();
    });
    this.cameras.main.setBackgroundColor(colors.paper);
    this.welcomeAchievementUnlocked =
      localStorage.getItem(welcomeAchievementKey) === "true";
    this.clearLevel10AchievementUnlocked =
      localStorage.getItem(clearLevel10AchievementKey) === "true";
    this.firstGameOverAchievementUnlocked =
      localStorage.getItem(firstGameOverAchievementKey) === "true";
    this.tenGameOversAchievementUnlocked =
      localStorage.getItem(tenGameOversAchievementKey) === "true";
    this.gameOverCount = Number(localStorage.getItem(gameOverCountKey) ?? "0");
    this.loadClearedLevels();
    this.guchaguchaAchievementUnlocked =
      localStorage.getItem(guchaguchaAchievementKey) === "true";
    this.jamamonoAchievementUnlocked =
      localStorage.getItem(jamamonoAchievementKey) === "true";
    if (localStorage.getItem(level11AchievementResetKey) !== "true") {
      localStorage.removeItem(level11AchievementKey);
      localStorage.setItem(level11AchievementResetKey, "true");
    }
    this.level11AchievementUnlocked =
      localStorage.getItem(level11AchievementKey) === "true";
    this.level11ClearAchievementUnlocked =
      localStorage.getItem(level11ClearAchievementKey) === "true";

    this.statusText = this.add.text(32, 22, "", {
      align: "center",
      color: colors.uiText,
      fontFamily: this.fontFamily,
      fontSize: "30px"
    });
    this.statusText.setOrigin(0.5, 0);
    this.statusText.setVisible(false);

    this.objectiveText = this.add.text(this.scale.width / 2, 62, "", {
      align: "center",
      color: colors.uiText,
      fontFamily: this.fontFamily,
      fontSize: "22px"
    });
    this.objectiveText.setOrigin(0.5, 0);
    this.objectiveText.setVisible(false);

    this.timerText = this.add.text(this.scale.width - 32, 24, "", {
      color: colors.uiText,
      fontFamily: this.fontFamily,
      fontSize: "24px"
    });
    this.timerText.setOrigin(1, 0);
    this.timerText.setVisible(false);

    this.heartsText = this.add.text(32, 66, "", {
      color: "#b43135",
      fontFamily: this.fontFamily,
      fontSize: "25px"
    });
    this.heartsText.setVisible(false);

    this.messageText = this.add.text(this.scale.width / 2, this.scale.height - 42, "", {
      align: "center",
      color: colors.uiText,
      fontFamily: this.fontFamily,
      fontSize: "20px"
    });
    this.messageText.setOrigin(0.5);
    this.messageText.setVisible(false);

    this.scale.on("resize", this.layoutCurrentScreen, this);
    this.input.keyboard?.on("keydown-ESC", this.returnToMenu, this);
    this.input.keyboard?.on("keydown-SPACE", this.useRepeller, this);
    this.input.keyboard?.on("keydown-Z", this.handleSecretHelperKey, this);
    this.input.on("wheel", this.handleAchievementWheel, this);
    this.input.on("pointerup", () => {
      if (this.screenMode === "menu" || this.screenMode === "themeSelect") {
        this.playMenuMusic();
      }
    });
    this.unlockWelcomeAchievement();
    this.showMenu();
    this.challenges.openLink();
  }

  update(_time: number, delta: number) {
    this.updateJamamono(delta);
  }

  private showMenu() {
    this.themesFromChallenge = false;
    this.screenMode = "menu";
    this.stopGameMusic();
    this.stopAchievementsMusic();
    this.time.delayedCall(0, () => this.playMenuMusic());
    this.clearGrid();
    this.clearAchievements();
    this.clearReplay();
    this.clearJamamono();
    this.clearLevel1Horde();
    this.clearRepeller();
    this.clearLevel11Helper();
    this.timerEvent?.remove();
    this.transitionEvent?.remove();
    this.retryEvent?.remove();
    this.clearRetryHandler();
    this.currentLevel = undefined as unknown as LevelData;
    this.replayLevelActive = false;
    this.repellerLevelIndex = undefined;
    this.repellerUsed = false;
    this.level11HelperAvailable = false;
    this.level11HelperUsed = false;
    this.overlayText?.destroy();
    this.overlayText = undefined;
    this.setHudVisible(false);
    this.clearMenu();
    this.challenges.menu();

    const title = this.add.text(
      this.scale.width / 2,
      this.scale.height * 0.34,
      "漢字を見つけろ！",
      {
        align: "center",
        color: colors.uiText,
        fontFamily: this.fontFamily,
        fontSize: `${Math.max(48, Math.floor(this.scale.width * 0.07))}px`,
        fontStyle: "bold"
      }
    );
    title.setOrigin(0.5);
    title.setInteractive({ useHandCursor: true });
    title.on("pointerover", () => {
      if (this.level1ClearedForSecret && !this.secretButtonVisible) {
        title.setColor("#f1d26a");
      }
    });
    title.on("pointerout", () => title.setColor(colors.uiText));
    title.on("pointerdown", () => this.handleTitleClick());

    const startButton = this.add.text(
      this.scale.width / 2,
      this.scale.height * 0.5,
      "ゲームスタート",
      {
        align: "center",
        color: colors.uiText,
        fontFamily: this.fontFamily,
        fontSize: `${Math.max(28, Math.floor(this.scale.width * 0.034))}px`
      }
    );
    startButton.setOrigin(0.5);
    startButton.setInteractive({ useHandCursor: true });
    startButton.on("pointerover", () => startButton.setColor("#f1d26a"));
    startButton.on("pointerout", () => startButton.setColor(colors.uiText));
    startButton.on("pointerdown", () => this.showThemeSelect());

    const achievementsButton = this.add.text(
      this.scale.width / 2,
      this.scale.height * 0.59,
      "実績",
      {
        align: "center",
        color: colors.uiText,
        fontFamily: this.fontFamily,
        fontSize: `${Math.max(26, Math.floor(this.scale.width * 0.03))}px`
      }
    );
    achievementsButton.setOrigin(0.5);
    achievementsButton.setInteractive({ useHandCursor: true });
    achievementsButton.on("pointerover", () => achievementsButton.setColor("#f1d26a"));
    achievementsButton.on("pointerout", () => achievementsButton.setColor(colors.uiText));
    achievementsButton.on("pointerdown", () => this.showAchievements());

    const replayButton = this.add.text(
      this.scale.width / 2,
      this.scale.height * 0.68,
      "再挑戦",
      {
        align: "center",
        color: colors.uiText,
        fontFamily: this.fontFamily,
        fontSize: `${Math.max(24, Math.floor(this.scale.width * 0.028))}px`
      }
    );
    replayButton.setOrigin(0.5);
    replayButton.setInteractive({ useHandCursor: true });
    replayButton.on("pointerover", () => replayButton.setColor("#f1d26a"));
    replayButton.on("pointerout", () => replayButton.setColor(colors.uiText));
    replayButton.on("pointerdown", () => this.showReplay());

    this.menuObjects.push(title, startButton, achievementsButton, replayButton);

    if (this.secretButtonVisible) {
      const secretButton = this.add.text(
        this.scale.width / 2,
        this.scale.height * 0.77,
        "???",
        {
          align: "center",
          color: colors.uiText,
          fontFamily: this.fontFamily,
          fontSize: `${Math.max(24, Math.floor(this.scale.width * 0.028))}px`
        }
      );
      secretButton.setOrigin(0.5);
      secretButton.setInteractive({ useHandCursor: true });
      secretButton.on("pointerover", () => secretButton.setColor("#f1d26a"));
      secretButton.on("pointerout", () => secretButton.setColor(colors.uiText));
      secretButton.on("pointerdown", () => this.beginSecretLevelIntro());
      this.menuObjects.push(secretButton);
    }
  }

  private startTheme(theme: ThemeData) {
    this.challenges.beginTheme(theme.name);
    this.selectedTheme = theme;
    this.levels = createThemeLevels(theme);
    this.clearMenu();
    this.challenges.hide();
    this.setHudVisible(true);
    this.replayLevelActive = false;
    this.secretLevelActive = false;
    this.repellerLevelIndex = Phaser.Math.Between(4, Math.min(9, this.levels.length - 1));
    this.repellerUsed = false;
    this.startLevel(0);
  }

  private showThemeSelect() {
    this.screenMode = "themeSelect";
    this.stopGameMusic();
    this.stopAchievementsMusic();
    this.playMenuMusic();
    this.clearMenu();
    this.challenges.hide();
    this.clearAchievements();
    this.clearReplay();
    this.setHudVisible(false);

    const title = this.add.text(
      this.scale.width / 2,
      this.scale.height * 0.2,
      "どのテーマにしますか？",
      {
        align: "center",
        color: colors.uiText,
        fontFamily: this.fontFamily,
        fontSize: `${Math.max(32, Math.floor(this.scale.width * 0.044))}px`,
        fontStyle: "bold"
      }
    );
    title.setOrigin(0.5);

    const columns = this.scale.width < 700 ? 2 : 3;
    const buttonWidth = Math.min(220, this.scale.width * 0.28);
    const buttonHeight = 58;
    const gapX = 20;
    const gapY = 18;
    const totalWidth = columns * buttonWidth + (columns - 1) * gapX;
    const startX = this.scale.width / 2 - totalWidth / 2 + buttonWidth / 2;
    const startY = this.scale.height * 0.38;

    const themeObjects: Phaser.GameObjects.GameObject[] = [title];
    themes.forEach((theme, index) => {
      const col = index % columns;
      const row = Math.floor(index / columns);
      const x = startX + col * (buttonWidth + gapX);
      const y = startY + row * (buttonHeight + gapY);
      const box = this.add.rectangle(x, y, buttonWidth, buttonHeight, 0x101010)
        .setStrokeStyle(2, 0xffffff)
        .setInteractive({ useHandCursor: true });
      const label = this.add.text(x, y, theme.name, {
        align: "center",
        color: colors.uiText,
        fontFamily: this.fontFamily,
        fontSize: `${Math.max(18, Math.floor(buttonHeight * 0.36))}px`
      });
      label.setOrigin(0.5);
      box.on("pointerover", () => {
        box.setStrokeStyle(3, colors.hover);
        label.setColor("#f1d26a");
      });
      box.on("pointerout", () => {
        box.setStrokeStyle(2, 0xffffff);
        label.setColor(colors.uiText);
      });
      box.on("pointerdown", () => this.startTheme(theme));
      themeObjects.push(box, label);
    });

    const backButton = this.add.text(this.scale.width / 2, this.scale.height - 72, "戻る", {
      align: "center",
      color: colors.uiText,
      fontFamily: this.fontFamily,
      fontSize: "28px"
    });
    backButton.setOrigin(0.5);
    backButton.setInteractive({ useHandCursor: true });
    backButton.on("pointerover", () => backButton.setColor("#f1d26a"));
    backButton.on("pointerout", () => backButton.setColor(colors.uiText));
    backButton.on("pointerdown", () => this.returnToMenu());
    themeObjects.push(backButton);

    this.menuObjects.push(...themeObjects);
  }

  private handleTitleClick() {
    if (!this.level1ClearedForSecret || this.secretButtonVisible) {
      return;
    }

    this.titleClickCount += 1;
    if (this.titleClickCount >= 10) {
      this.playGuchaguchaUnlockVideo();
    }
  }

  private playGuchaguchaUnlockVideo() {
    this.screenMode = "cutscene";
    this.stopMenuMusic();
    this.stopGameMusic();
    this.stopAchievementsMusic();
    this.clearMenu();
    this.challenges.hide();
    this.clearAchievements();
    this.clearReplay();
    this.setHudVisible(false);
    this.overlayText?.destroy();
    this.overlayText = undefined;

    this.cutsceneVideo?.destroy();
    const video = this.add.video(
      this.scale.width / 2,
      this.scale.height / 2,
      "guchaguchaUnlockVideo"
    );
    video.setOrigin(0.5);
    video.setDepth(20);
    const scale = Math.min(this.scale.width / video.width, this.scale.height / video.height);
    video.setDisplaySize(video.width * scale, video.height * scale);
    video.once("complete", () => {
      this.cutsceneVideo?.destroy();
      this.cutsceneVideo = undefined;
      this.secretButtonVisible = true;
      this.unlockGuchaguchaAchievement();
      this.showMenu();
    });
    this.cutsceneVideo = video;
    video.play(false);
  }

  private beginSecretLevelIntro() {
    this.stopMenuMusic();
    this.clearMenu();
    this.challenges.hide();
    this.clearAchievements();
    this.clearReplay();
    this.setHudVisible(false);
    this.overlayText?.destroy();
    this.overlayText = this.add.text(
      this.scale.width / 2,
      this.scale.height / 2,
      secretIntroText,
      {
        align: "center",
        color: colors.uiText,
        fontFamily: this.fontFamily,
        fontSize: "24px",
        wordWrap: { width: Math.min(920, this.scale.width * 0.86) }
      }
    );
    this.overlayText.setOrigin(0.5);
    this.transitionEvent?.remove();
    this.transitionEvent = this.time.delayedCall(3000, () => this.startSecretLevel11());
  }

  private startSecretLevel11() {
    if (!secretLevel) {
      return;
    }

    this.secretLevelActive = true;
    this.replayLevelActive = false;
    this.setHudVisible(true);
    this.startLevel(0, secretLevel);
  }

  private showReplay() {
    this.screenMode = "replay";
    this.stopGameMusic();
    this.stopAchievementsMusic();
    this.playMenuMusic();
    this.clearMenu();
    this.challenges.hide();
    this.clearAchievements();
    this.clearReplay();
    this.setHudVisible(false);

    const title = this.add.text(this.scale.width / 2, 72, "再挑戦", {
      align: "center",
      color: colors.uiText,
      fontFamily: this.fontFamily,
      fontSize: "42px",
      fontStyle: "bold"
    });
    title.setOrigin(0.5);

    const cleared = this.levels.filter((level) => this.clearedLevels.has(level.level));
    if (cleared.length === 0) {
      const emptyText = this.add.text(
        this.scale.width / 2,
        this.scale.height * 0.5,
        "クリア済みレベルなし",
        {
          align: "center",
          color: colors.muted,
          fontFamily: this.fontFamily,
          fontSize: "28px"
        }
      );
      emptyText.setOrigin(0.5);
      this.replayObjects.push(emptyText);
    } else {
      const columns = this.scale.width < 760 ? 2 : 4;
      const buttonWidth = Math.min(180, this.scale.width * 0.22);
      const buttonHeight = 64;
      const gapX = 24;
      const gapY = 22;
      const totalWidth = columns * buttonWidth + (columns - 1) * gapX;
      const startX = this.scale.width / 2 - totalWidth / 2 + buttonWidth / 2;
      const startY = Math.max(158, this.scale.height * 0.24);

      cleared.forEach((level, index) => {
        const col = index % columns;
        const row = Math.floor(index / columns);
        const x = startX + col * (buttonWidth + gapX);
        const y = startY + row * (buttonHeight + gapY);
        const box = this.add.rectangle(x, y, buttonWidth, buttonHeight, 0x101010)
          .setStrokeStyle(2, 0xffffff)
          .setInteractive({ useHandCursor: true });
        const label = this.add.text(x, y, `Level ${level.level}`, {
          align: "center",
          color: colors.uiText,
          fontFamily: this.fontFamily,
          fontSize: "24px"
        });
        label.setOrigin(0.5);
        box.on("pointerover", () => {
          box.setStrokeStyle(3, colors.hover);
          label.setColor("#f1d26a");
        });
        box.on("pointerout", () => {
          box.setStrokeStyle(2, 0xffffff);
          label.setColor(colors.uiText);
        });
        box.on("pointerdown", () => this.startReplayLevel(level.level));
        this.replayObjects.push(box, label);
      });
    }

    const backButton = this.add.text(this.scale.width / 2, this.scale.height - 72, "戻る", {
      align: "center",
      color: colors.uiText,
      fontFamily: this.fontFamily,
      fontSize: "28px"
    });
    backButton.setOrigin(0.5);
    backButton.setInteractive({ useHandCursor: true });
    backButton.on("pointerover", () => backButton.setColor("#f1d26a"));
    backButton.on("pointerout", () => backButton.setColor(colors.uiText));
    backButton.on("pointerdown", () => this.showMenu());

    this.replayObjects.push(title, backButton);
  }

  private startReplayLevel(levelNumber: number) {
    const index = this.levels.findIndex((level) => level.level === levelNumber);
    if (index < 0 || !this.clearedLevels.has(levelNumber)) {
      return;
    }

    this.clearReplay();
    this.setHudVisible(true);
    this.replayLevelActive = true;
    this.secretLevelActive = false;
    this.repellerLevelIndex = undefined;
    this.repellerUsed = false;
    this.startLevel(index);
  }

  private showAchievements() {
    this.challenges.hide();
    this.screenMode = "achievements";
    this.stopMenuMusic();
    this.stopGameMusic();
    this.playAchievementsMusic();
    this.clearMenu();
    this.clearAchievements();
    this.clearReplay();
    this.setHudVisible(false);

    const compact = this.scale.width < 760 || this.scale.height < 680;
    const title = this.add.text(this.scale.width / 2, compact ? 46 : 72, "実績", {
      align: "center",
      color: colors.uiText,
      fontFamily: this.fontFamily,
      fontSize: compact ? "34px" : "42px",
      fontStyle: "bold"
    });
    title.setOrigin(0.5);

    const achievementItems = [
      ["achievementWelcome", "ようこそ！", "ゲームを初めてプレイすると獲得", this.welcomeAchievementUnlocked],
      ["achievementClearLevel10", "クリアだよ！", "Level 10までクリアすると獲得", this.clearLevel10AchievementUnlocked],
      ["achievementFirstGameOver", "まあ最初はね...", "一回ゲームオーバーになると獲得", this.firstGameOverAchievementUnlocked],
      ["achievementFirstGameOver", "10点!", "10回ゲームオーバーになると獲得", this.tenGameOversAchievementUnlocked],
      ["achievementGuchagucha", "あーぐちゃぐちゃだ（？）", "タイトルを10回クリックすると獲得", this.guchaguchaAchievementUnlocked],
      ["achievementJamamono", "邪魔者はどけい！", "邪魔者を銃で追い払うと獲得", this.jamamonoAchievementUnlocked],
      ["achievementLevel11TooHard", "あ、これ無理だ。難しすぎる。", "秘密のレベル11でゲームオーバーになると獲得", this.level11AchievementUnlocked],
      [null, "クリア不可能！だけどなんでクリアした？", "秘密のレベル11をクリアすると獲得", this.level11ClearAchievementUnlocked],
      [null, "真夜中の生還者", "呪われた漢字をクリアすると獲得", localStorage.getItem("achievement.midnight") === "true"]
    ] as const;
    const columns = compact ? 1 : 2;
    const cardWidth = compact
      ? Math.min(620, this.scale.width * 0.86)
      : Math.min(520, this.scale.width * 0.4);
    const cardHeight = cardWidth < 410 ? 208 : 152;
    const gapX = 26;
    const gapY = compact ? 16 : 22;
    const totalWidth = columns * cardWidth + (columns - 1) * gapX;
    const startX = this.scale.width / 2 - totalWidth / 2 + cardWidth / 2;
    const listTop = compact ? 92 : 118;
    const listBottom = compact ? this.scale.height - 76 : this.scale.height - 122;
    const viewportHeight = Math.max(120, listBottom - listTop);
    const rows = Math.ceil(achievementItems.length / columns);
    const contentHeight = rows * cardHeight + Math.max(0, rows - 1) * gapY;
    this.achievementScrollMax = Math.max(0, contentHeight - viewportHeight);
    this.achievementScrollOffset = Phaser.Math.Clamp(
      this.achievementScrollOffset,
      0,
      this.achievementScrollMax
    );
    const startY = listTop + cardHeight / 2 - this.achievementScrollOffset;

    const maskShape = this.add.graphics();
    maskShape.fillStyle(0xffffff);
    maskShape.fillRect(0, listTop, this.scale.width, viewportHeight);
    maskShape.setVisible(false);
    const listMask = maskShape.createGeometryMask();
    this.achievementObjects.push(maskShape);

    achievementItems.forEach(([imageKey, itemTitle, description, unlocked], index) => {
      const col = index % columns;
      const row = Math.floor(index / columns);
      this.addAchievementCard(
        startX + col * (cardWidth + gapX),
        startY + row * (cardHeight + gapY),
        cardWidth,
        cardHeight,
        imageKey,
        itemTitle,
        description,
        unlocked,
        compact,
        listMask
      );
    });

    const backButton = this.add.text(this.scale.width / 2, compact ? this.scale.height - 34 : this.scale.height - 72, "戻る", {
      align: "center",
      color: colors.uiText,
      fontFamily: this.fontFamily,
      fontSize: compact ? "24px" : "28px"
    });
    backButton.setOrigin(0.5);
    backButton.setInteractive({ useHandCursor: true });
    backButton.on("pointerover", () => backButton.setColor("#f1d26a"));
    backButton.on("pointerout", () => backButton.setColor(colors.uiText));
    backButton.on("pointerdown", () => this.showMenu());

    this.achievementObjects.push(
      title,
      backButton
    );
  }

  private addAchievementCard(
    centerX: number,
    centerY: number,
    cardWidth: number,
    cardHeight: number,
    imageKey: string | null,
    title: string,
    descriptionText: string,
    unlocked: boolean,
    compact: boolean,
    mask?: Phaser.Display.Masks.GeometryMask
  ) {
    const cardX = centerX;
    const card = this.add.rectangle(cardX, centerY, cardWidth, cardHeight, 0x101010)
      .setStrokeStyle(2, 0xffffff);
    card.setAlpha(unlocked ? 1 : 0.65);

    const iconSize = compact ? 64 : 84;
    const iconFrame = this.add.rectangle(
      cardX - cardWidth / 2 + (compact ? 54 : 68),
      centerY,
      iconSize,
      iconSize,
      0xffffff
    )
      .setStrokeStyle(2, 0xffffff);
    iconFrame.setAlpha(unlocked ? 1 : 0.55);
    const icon = imageKey
      ? this.add.image(iconFrame.x, iconFrame.y, imageKey)
      : this.add.rectangle(iconFrame.x, iconFrame.y, iconSize - 14, iconSize - 14, 0x000000);
    if (icon instanceof Phaser.GameObjects.Image) {
      const iconScale = Math.min((iconSize - 12) / icon.width, (iconSize - 12) / icon.height);
      icon.setScale(iconScale);
    }
    if (unlocked) {
      icon.setAlpha(1);
      if (icon instanceof Phaser.GameObjects.Image) {
        icon.clearTint();
      }
    } else {
      icon.setAlpha(imageKey ? 0.35 : 1);
      if (icon instanceof Phaser.GameObjects.Image) {
        icon.setTint(0x777777);
      }
    }

    const textX = cardX - cardWidth / 2 + (compact ? 104 : 122);
    const textWidth = cardWidth - (compact ? 124 : 146);
    const name = this.add.text(textX, centerY - cardHeight / 2 + 10, title, {
      color: unlocked ? colors.uiText : "#9a9a9a",
      fontFamily: this.fontFamily,
      fontSize: compact ? "20px" : "19px",
      fontStyle: "bold",
      wordWrap: { width: textWidth, useAdvancedWrap: true }
    });
    name.setOrigin(0);

    const description = this.add.text(textX, name.y + name.height + 6, descriptionText, {
      color: unlocked ? colors.muted : "#777777",
      fontFamily: this.fontFamily,
      fontSize: compact ? "14px" : "14px",
      wordWrap: { width: textWidth, useAdvancedWrap: true }
    });
    description.setOrigin(0);

    const stateText = this.add.text(
      textX,
      centerY + cardHeight / 2 - 20,
      unlocked ? "入手済み" : "未入手",
      {
        color: unlocked ? "#f1d26a" : "#777777",
        fontFamily: this.fontFamily,
        fontSize: compact ? "16px" : "16px"
      }
    );
    stateText.setOrigin(0, 0.5);

    const cardObjects = [card, iconFrame, icon, name, description, stateText];
    for (const object of cardObjects) {
      if (mask) {
        object.setMask(mask);
      }
    }
    this.achievementObjects.push(...cardObjects);
    this.achievementScrollObjects.push(...cardObjects);
  }

  private startLevel(index: number, overrideLevel?: LevelData) {
    this.stopMenuMusic();
    this.stopAchievementsMusic();
    this.playGameMusic();
    this.clearReplay();
    this.screenMode = "playing";
    this.levelIndex = index;
    this.currentLevel = overrideLevel ?? this.levels[this.levelIndex];
    if (this.currentLevel.level === 11) {
      this.currentLevel = { ...this.currentLevel };
      this.level11HelperAvailable = this.secretHelperArmed;
      this.secretHelperArmed = false;
      this.level11HelperUsed = false;
    }
    this.mistakesLeft = this.currentLevel.hearts;
    this.timeLeft = this.currentLevel.timeLimit;
    this.targetIndex = Phaser.Math.Between(
      0,
      this.currentLevel.rows * this.currentLevel.cols - 1
    );

    this.statusText.setText(`${this.selectedTheme.name}  レベル ${this.currentLevel.level}`);
    this.objectiveText.setText(
      `${this.currentLevel.normal} の中から ${this.currentLevel.odd} を探せ`
    );
    this.messageText.setText("");
    this.overlayText?.destroy();
    this.overlayText = undefined;
    this.updateHearts();
    this.updateTimer();
    this.layoutLevel();

    this.timerEvent?.remove();
    this.transitionEvent?.remove();
    this.retryEvent?.remove();
    this.clearRetryHandler();
    this.timerEvent = this.time.addEvent({
      delay: 1000,
      loop: true,
      callback: () => {
        this.timeLeft -= 1;
        this.updateTimer();
        if (this.timeLeft <= 0) {
          this.failLevel("時間切れ", "timeUp");
        }
      }
    });
  }

  private layoutLevel() {
    this.clearGrid();
    this.clearJamamono();
    this.clearLevel1Horde();
    this.clearRepeller();

    if (!this.currentLevel) {
      return;
    }

    const width = this.scale.width;
    const height = this.scale.height;
    const top = 118;
    const bottom = 78;
    const sidePadding = Math.max(16, Math.min(44, width * 0.04));
    const gap = Math.max(4, Math.min(8, width / 150));
    const gridWidth = width - sidePadding * 2;
    const gridHeight = height - top - bottom;
    const cellSize = Math.floor(
      Math.min(
        (gridWidth - gap * (this.currentLevel.cols - 1)) / this.currentLevel.cols,
        (gridHeight - gap * (this.currentLevel.rows - 1)) / this.currentLevel.rows
      )
    );
    const totalWidth = cellSize * this.currentLevel.cols + gap * (this.currentLevel.cols - 1);
    const totalHeight = cellSize * this.currentLevel.rows + gap * (this.currentLevel.rows - 1);
    const startX = Math.floor((width - totalWidth) / 2);
    const startY = top + Math.floor((gridHeight - totalHeight) / 2);
    const fontSize = Math.max(24, Math.floor(cellSize * 0.58));

    this.timerText.setX(width - 32);
    this.statusText.setPosition(width / 2, 22);
    this.objectiveText.setPosition(width / 2, 62);
    this.messageText.setPosition(width / 2, height - 42);

    for (let row = 0; row < this.currentLevel.rows; row += 1) {
      for (let col = 0; col < this.currentLevel.cols; col += 1) {
        const index = row * this.currentLevel.cols + col;
        const x = startX + col * (cellSize + gap);
        const y = startY + row * (cellSize + gap);
        const isTarget = index === this.targetIndex;
        const cell = this.add.rectangle(x, y, cellSize, cellSize, colors.cell)
          .setOrigin(0)
          .setStrokeStyle(1, colors.line)
          .setInteractive({ useHandCursor: true });
        const label = this.add.text(
          x + cellSize / 2,
          y + cellSize / 2,
          isTarget ? this.currentLevel.odd : this.currentLevel.normal,
          {
            color: colors.ink,
            fontFamily: this.fontFamily,
            fontSize: `${fontSize}px`
          }
        );
        label.setOrigin(0.5);

        cell.on("pointerover", () => {
          cell.setFillStyle(colors.hover);
          cell.setStrokeStyle(2, 0xa97d15);
        });
        cell.on("pointerout", () => {
          cell.setFillStyle(colors.cell);
          cell.setStrokeStyle(1, colors.line);
        });
        cell.on("pointerdown", () => this.handlePick(isTarget, cell));

        this.gridObjects.push(cell, label);
      }
    }

    this.layoutJamamono();
    this.layoutRepeller();
    this.layoutLevel11Helper();
  }

  private layoutLevel1Horde() {
    if (this.screenMode !== "playing" || this.currentLevel.level !== 1) {
      return;
    }

    this.clearLevel1Horde();

    for (let i = 0; i < level1HordeCount; i += 1) {
      const image = this.add.image(
        Phaser.Math.Between(20, Math.max(20, this.scale.width - 20)),
        Phaser.Math.Between(112, Math.max(112, this.scale.height - 72)),
        "jamamono"
      );
      const scale = Phaser.Math.FloatBetween(0.05, 0.09);
      image.setScale(scale);
      image.setAlpha(Phaser.Math.FloatBetween(0.55, 0.9));
      image.setAngle(Phaser.Math.Between(-25, 25));
      image.setDepth(7);
      this.tweens.add({
        targets: image,
        x: image.x + Phaser.Math.Between(-28, 28),
        y: image.y + Phaser.Math.Between(-20, 20),
        angle: image.angle + Phaser.Math.Between(-18, 18),
        duration: Phaser.Math.Between(450, 900),
        ease: "Sine.inOut",
        yoyo: true,
        repeat: -1
      });
      this.level1HordeObjects.push(image);
    }

    const countText = this.add.text(
      this.scale.width / 2,
      this.scale.height * 0.5,
      `邪魔者 ${level1HordeCount}体`,
      {
        align: "center",
        color: "#f1d26a",
        fontFamily: this.fontFamily,
        fontSize: `${Math.max(34, Math.floor(this.scale.width * 0.046))}px`,
        fontStyle: "bold",
        stroke: "#000000",
        strokeThickness: 8
      }
    );
    countText.setOrigin(0.5);
    countText.setDepth(11);
    this.level1HordeObjects.push(countText);
  }

  private layoutJamamono() {
    if (
      this.screenMode !== "playing" ||
      this.currentLevel.level < 5 ||
      this.currentLevel.level > 10
    ) {
      return;
    }

    this.clearJamamono();

    const image = this.add.image(
      Phaser.Math.Between(Math.floor(this.scale.width * 0.2), Math.floor(this.scale.width * 0.8)),
      Phaser.Math.Between(Math.floor(this.scale.height * 0.25), Math.floor(this.scale.height * 0.75)),
      "jamamono"
    );
    const maxSize = Math.min(this.scale.width, this.scale.height) * 0.22;
    const scale = Math.min(maxSize / image.width, maxSize / image.height);
    image.setScale(scale);
    image.setDepth(8);
    image.setAlpha(0.95);
    this.jamamonoVelocity.set(
      Phaser.Math.Between(-260, 260) || 180,
      Phaser.Math.Between(-220, 220) || -160
    );
    this.jamamonoAngularVelocity = Phaser.Math.Between(-90, 90) || 70;

    this.tweens.add({
      targets: image,
      scaleX: image.scaleX * 1.06,
      scaleY: image.scaleY * 0.94,
      duration: 520,
      ease: "Sine.inOut",
      yoyo: true,
      repeat: -1
    });

    this.jamamonoImage = image;
  }

  private layoutRepeller() {
    if (
      this.screenMode !== "playing" ||
      this.levelIndex !== this.repellerLevelIndex ||
      this.repellerUsed
    ) {
      return;
    }

    this.clearRepeller();

    const image = this.add.image(
      Phaser.Math.Between(Math.floor(this.scale.width * 0.18), Math.floor(this.scale.width * 0.82)),
      Phaser.Math.Between(Math.floor(this.scale.height * 0.22), Math.floor(this.scale.height * 0.78)),
      "jamamonoRepeller"
    );
    const maxWidth = this.scale.width * 0.18;
    const maxHeight = this.scale.height * 0.13;
    const scale = Math.min(maxWidth / image.width, maxHeight / image.height);
    image.setScale(scale);
    image.setDepth(9);
    image.setAlpha(0.95);

    this.tweens.add({
      targets: image,
      scaleX: image.scaleX * 1.04,
      scaleY: image.scaleY * 1.04,
      duration: 620,
      ease: "Sine.inOut",
      yoyo: true,
      repeat: -1
    });

    this.repellerImage = image;
    this.messageText.setText("Spaceキーで邪魔者を追い払える");
  }

  private layoutLevel11Helper() {
    if (
      this.screenMode !== "playing" ||
      this.currentLevel.level !== 11 ||
      !this.level11HelperAvailable ||
      this.level11HelperUsed
    ) {
      return;
    }

    this.clearLevel11Helper();

    const image = this.add.image(
      Phaser.Math.Between(Math.floor(this.scale.width * 0.18), Math.floor(this.scale.width * 0.82)),
      Phaser.Math.Between(Math.floor(this.scale.height * 0.22), Math.floor(this.scale.height * 0.78)),
      "level11Helper"
    );
    const maxSize = Math.min(this.scale.width, this.scale.height) * 0.12;
    const scale = Math.min(maxSize / image.width, maxSize / image.height);
    image.setScale(scale);
    image.setDepth(9);
    image.setAlpha(0.95);

    this.tweens.add({
      targets: image,
      angle: 8,
      duration: 700,
      ease: "Sine.inOut",
      yoyo: true,
      repeat: -1
    });

    this.level11HelperImage = image;
    this.messageText.setText("SpaceキーでLevel11を2x2にできる");
  }

  private updateJamamono(delta: number) {
    if (!this.jamamonoImage || this.screenMode !== "playing") {
      return;
    }

    const seconds = delta / 1000;
    const image = this.jamamonoImage;
    const halfWidth = image.displayWidth / 2;
    const halfHeight = image.displayHeight / 2;
    const minX = halfWidth + 12;
    const maxX = this.scale.width - halfWidth - 12;
    const minY = 112 + halfHeight;
    const maxY = this.scale.height - halfHeight - 64;

    image.x += this.jamamonoVelocity.x * seconds;
    image.y += this.jamamonoVelocity.y * seconds;
    image.angle += this.jamamonoAngularVelocity * seconds;

    if (image.x <= minX || image.x >= maxX) {
      image.x = Phaser.Math.Clamp(image.x, minX, maxX);
      this.jamamonoVelocity.x *= -1;
      this.jamamonoVelocity.y += Phaser.Math.Between(-80, 80);
      this.jamamonoAngularVelocity *= -1;
    }

    if (image.y <= minY || image.y >= maxY) {
      image.y = Phaser.Math.Clamp(image.y, minY, maxY);
      this.jamamonoVelocity.y *= -1;
      this.jamamonoVelocity.x += Phaser.Math.Between(-80, 80);
      this.jamamonoAngularVelocity *= -1;
    }

    if (Phaser.Math.Between(0, 100) < 2) {
      this.jamamonoVelocity.x += Phaser.Math.Between(-45, 45);
      this.jamamonoVelocity.y += Phaser.Math.Between(-45, 45);
      this.jamamonoAngularVelocity += Phaser.Math.Between(-20, 20);
    }

    this.jamamonoVelocity.x = Phaser.Math.Clamp(this.jamamonoVelocity.x, -340, 340);
    this.jamamonoVelocity.y = Phaser.Math.Clamp(this.jamamonoVelocity.y, -300, 300);
    this.jamamonoAngularVelocity = Phaser.Math.Clamp(this.jamamonoAngularVelocity, -150, 150);
  }

  private layoutCurrentScreen() {
    if (this.challenges.active) return;
    if (this.screenMode === "playing") {
      this.layoutLevel();
    } else if (this.screenMode === "menu") {
      this.layoutMenu();
    } else if (this.screenMode === "themeSelect") {
      this.layoutThemeSelect();
    } else if (this.screenMode === "achievements") {
      this.layoutAchievements();
    } else if (this.screenMode === "replay") {
      this.layoutReplay();
    }
  }

  private layoutMenu() {
    this.showMenu();
  }

  private layoutThemeSelect() {
    this.showThemeSelect();
  }

  private layoutAchievements() {
    this.showAchievements();
  }

  private handleAchievementWheel(
    _pointer: Phaser.Input.Pointer,
    _gameObjects: Phaser.GameObjects.GameObject[],
    _deltaX: number,
    deltaY: number
  ) {
    if (this.screenMode !== "achievements" || this.achievementScrollMax <= 0) {
      return;
    }

    const nextOffset = Phaser.Math.Clamp(
      this.achievementScrollOffset + deltaY * 0.75,
      0,
      this.achievementScrollMax
    );
    const movement = this.achievementScrollOffset - nextOffset;
    if (movement === 0) {
      return;
    }

    this.achievementScrollOffset = nextOffset;
    for (const object of this.achievementScrollObjects) {
      if ("y" in object && typeof object.y === "number") {
        object.y += movement;
      }
    }
  }

  private layoutReplay() {
    this.showReplay();
  }

  private handlePick(isTarget: boolean, cell: Phaser.GameObjects.Rectangle) {
    if (isTarget) {
      this.playCorrectPickSound();
      cell.setFillStyle(colors.correct);
      this.completeLevel();
      return;
    }

    this.playWrongPickSound();
    this.mistakesLeft -= 1;
    cell.disableInteractive();
    cell.setFillStyle(colors.wrong);
    this.updateHearts();

    if (this.mistakesLeft <= 0) {
      this.failLevel("ハートがなくなりました", "gameOver");
    } else {
      this.messageText.setText("違う漢字です");
    }
  }

  private completeLevel() {
    if (this.timerEvent) {
      this.timerEvent.paused = true;
    }
    this.disableGrid();
    this.clearJamamono();
    this.clearLevel1Horde();
    this.clearRepeller();
    this.clearLevel11Helper();
    this.showOverlay("Good Job!", "#5aa96c");
    this.markLevelCleared(this.currentLevel.level);

    const level1HordeTriggered =
      this.currentLevel.level === 1 && Phaser.Math.Between(1, 20) === 1;

    if (this.currentLevel.level === 1) {
      this.level1ClearedForSecret = true;
      if (level1HordeTriggered) {
        this.layoutLevel1Horde();
      }
    }

    if (this.secretLevelActive && this.currentLevel.level === 11) {
      this.unlockLevel11ClearAchievement();
      this.challenges.secret();
      this.messageText.setText("秘密のレベル11クリア！");
      return;
    }

    if (this.currentLevel.level === 10) {
      this.unlockClearLevel10Achievement();
    }

    if (this.replayLevelActive) {
      this.messageText.setText("再挑戦クリア！");
      this.transitionEvent = this.time.delayedCall(
        level1HordeTriggered ? 1800 : 850,
        () => this.showReplay()
      );
      return;
    }

    if (this.currentLevel.level >= 10) {
      this.challenges.finishTheme();
      if (this.currentLevel.level === 10) {
        this.unlockClearLevel10Achievement();
      }
      this.messageText.setText("全レベルクリア！");
      return;
    }

    const nextIndex = this.levelIndex + 1;
    if (nextIndex >= this.levels.length) {
      this.messageText.setText("全レベルクリア！");
      return;
    }

    this.messageText.setText("クリア！");
    this.transitionEvent = this.time.delayedCall(
      level1HordeTriggered ? 1800 : 850,
      () => this.startLevel(nextIndex)
    );
  }

  private failLevel(reason: string, result: "timeUp" | "gameOver" | null = null) {
    if (this.timerEvent) {
      this.timerEvent.paused = true;
    }
    this.disableGrid();
    this.clearJamamono();
    this.clearLevel1Horde();
    this.clearRepeller();
    this.clearLevel11Helper();
    if (result === "timeUp") {
      this.playTimeUpSound();
      this.showOverlay("Time Up!", "#b43135", "Georgia, 'Times New Roman', serif");
    }
    if (result === "gameOver") {
      this.playGameOverSound();
      this.recordGameOver();
      this.unlockFirstGameOverAchievement();
      this.showOverlay("Game Over!", "#b43135", "Georgia, 'Times New Roman', serif");
    }
    this.messageText.setText(`${reason}  クリックでリトライ`);
    if (this.secretLevelActive && this.currentLevel.level === 11) {
      if (result === "gameOver") {
        this.unlockLevel11Achievement();
      }
      this.resetSecretRoute();
      this.transitionEvent = this.time.delayedCall(1000, () => this.showMenu());
      return;
    }
    this.retryEvent = this.time.delayedCall(250, () => {
      this.retryHandler = () => this.startLevel(this.levelIndex);
      this.input.once("pointerdown", this.retryHandler);
    });
  }

  private showOverlay(text: string, color: string, fontFamily = this.fontFamily) {
    this.overlayText?.destroy();
    this.overlayText = this.add.text(
      this.scale.width / 2,
      this.scale.height / 2,
      text,
      {
        align: "center",
        color,
        fontFamily,
        fontSize: `${Math.max(64, Math.floor(this.scale.width * 0.09))}px`,
        fontStyle: "bold",
        stroke: "#fff8e8",
        strokeThickness: 8
      }
    );
    this.overlayText.setOrigin(0.5);
    this.overlayText.setDepth(10);
  }

  private showAchievementToast(title: string, imageKey?: string) {
    this.playAchievementUnlockSound();

    for (const object of this.achievementToastObjects) {
      object.destroy();
    }
    this.achievementToastObjects = [];

    const width = Math.min(360, this.scale.width * 0.42);
    const height = 128;
    const margin = 24;
    const x = this.scale.width - margin - width / 2;
    const y = margin + height / 2;
    const left = x - width / 2;

    const panel = this.add.rectangle(x, y, width, height, 0x101010, 0.94)
      .setStrokeStyle(2, 0xf1d26a);
    panel.setDepth(30);

    const heading = this.add.text(left + 18, y - 44, "実績解除！", {
      color: "#f1d26a",
      fontFamily: this.fontFamily,
      fontSize: "18px",
      fontStyle: "bold"
    });
    heading.setOrigin(0, 0.5);
    heading.setDepth(31);

    const name = this.add.text(left + 18, y - 12, title, {
      color: colors.uiText,
      fontFamily: this.fontFamily,
      fontSize: "18px",
      fontStyle: "bold",
      wordWrap: { width: width - 112 }
    });
    name.setOrigin(0, 0.5);
    name.setDepth(31);

    const iconFrame = this.add.rectangle(x + width / 2 - 54, y + 18, 74, 74, 0xffffff)
      .setStrokeStyle(1, 0xffffff);
    iconFrame.setDepth(31);

    const icon = imageKey
      ? this.add.image(iconFrame.x, iconFrame.y, imageKey)
      : this.add.rectangle(iconFrame.x, iconFrame.y, 62, 62, 0x000000);
    if (icon instanceof Phaser.GameObjects.Image) {
      const scale = Math.min(66 / icon.width, 66 / icon.height);
      icon.setScale(scale);
    }
    icon.setDepth(32);

    this.achievementToastObjects.push(panel, heading, name, iconFrame, icon);
    this.tweens.add({
      targets: this.achievementToastObjects,
      alpha: 0,
      delay: 2600,
      duration: 450,
      onComplete: () => {
        for (const object of this.achievementToastObjects) {
          object.destroy();
        }
        this.achievementToastObjects = [];
      }
    });
  }

  private updateHearts() {
    this.heartsText.setText("♥".repeat(Math.max(0, this.mistakesLeft)));
  }

  private updateTimer() {
    this.timerText.setText(`残り ${Math.max(0, this.timeLeft)} 秒`);
  }

  private disableGrid() {
    for (const object of this.gridObjects) {
      if (object instanceof Phaser.GameObjects.Rectangle) {
        object.disableInteractive();
      }
    }
  }

  private clearGrid() {
    for (const object of this.gridObjects) {
      object.destroy();
    }
    this.gridObjects = [];
  }

  private clearJamamono() {
    if (this.jamamonoImage) {
      this.tweens.killTweensOf(this.jamamonoImage);
      this.jamamonoImage.destroy();
      this.jamamonoImage = undefined;
    }
  }

  private clearLevel1Horde() {
    for (const object of this.level1HordeObjects) {
      this.tweens.killTweensOf(object);
      object.destroy();
    }
    this.level1HordeObjects = [];
  }

  private clearRepeller() {
    if (this.repellerImage) {
      this.tweens.killTweensOf(this.repellerImage);
      this.repellerImage.destroy();
      this.repellerImage = undefined;
    }
  }

  private clearLevel11Helper() {
    if (this.level11HelperImage) {
      this.tweens.killTweensOf(this.level11HelperImage);
      this.level11HelperImage.destroy();
      this.level11HelperImage = undefined;
    }
  }

  private clearMenu() {
    for (const object of this.menuObjects) {
      object.destroy();
    }
    this.menuObjects = [];
  }

  private clearAchievements() {
    for (const object of this.achievementObjects) {
      object.destroy();
    }
    this.achievementObjects = [];
    this.achievementScrollObjects = [];
    this.achievementScrollOffset = 0;
    this.achievementScrollMax = 0;
  }

  private clearReplay() {
    for (const object of this.replayObjects) {
      object.destroy();
    }
    this.replayObjects = [];
  }

  private setHudVisible(visible: boolean) {
    this.statusText.setVisible(visible);
    this.objectiveText.setVisible(visible);
    this.timerText.setVisible(visible);
    this.heartsText.setVisible(visible);
    this.messageText.setVisible(visible);
  }

  private clearRetryHandler() {
    if (this.retryHandler) {
      this.input.off("pointerdown", this.retryHandler);
      this.retryHandler = undefined;
    }
  }

  private returnToMenu() {
    if (this.screenMode === "themeSelect" && this.themesFromChallenge) {
      this.showMenu();
      this.challenges.hub();
      return;
    }
    if (this.challenges.active) return this.showMenu();
    if (this.screenMode === "menu") {
      return;
    }
    this.showMenu();
  }

  private playMenuMusic() {
    if (!this.menuMusic) {
      this.menuMusic = this.sound.add("menuMusic", {
        loop: true,
        volume: 0.55
      });
    }
    if (!this.menuMusicLayer) {
      this.menuMusicLayer = this.sound.add("menuMusicLayer", {
        loop: true,
        volume: 0.55
      });
    }

    if (!this.menuMusic.isPlaying) {
      this.menuMusic.play();
    }
    if (!this.menuMusicLayer.isPlaying) {
      this.menuMusicLayer.play();
    }
  }

  private stopMenuMusic() {
    if (this.menuMusic?.isPlaying) {
      this.menuMusic.stop();
    }
    if (this.menuMusicLayer?.isPlaying) {
      this.menuMusicLayer.stop();
    }
  }

  private playGameMusic() {
    if (!this.gameMusic) {
      this.gameMusic = this.sound.add("gameMusic", {
        loop: true,
        volume: 0.55
      });
    }

    if (!this.gameMusic.isPlaying) {
      this.gameMusic.play();
    }
  }

  private stopGameMusic() {
    if (this.gameMusic?.isPlaying) {
      this.gameMusic.stop();
    }
  }

  private playAchievementsMusic() {
    if (!this.achievementsMusic) {
      this.achievementsMusic = this.sound.add("achievementsMusic", {
        loop: true,
        volume: 0.55
      });
    }

    if (!this.achievementsMusic.isPlaying) {
      this.achievementsMusic.play();
    }
  }

  private stopAchievementsMusic() {
    if (this.achievementsMusic?.isPlaying) {
      this.achievementsMusic.stop();
    }
  }

  private playAchievementUnlockSound() {
    if (!this.achievementUnlockSound) {
      this.achievementUnlockSound = this.sound.add("achievementUnlockSound", {
        loop: false,
        volume: 0.75
      });
    }

    if (this.achievementUnlockSound.isPlaying) {
      this.achievementUnlockSound.stop();
    }
    this.achievementUnlockSound.play();
  }

  private playOneShotSound(
    key: string,
    currentSound: Phaser.Sound.BaseSound | undefined,
    setSound: (sound: Phaser.Sound.BaseSound) => void,
    volume = 0.75
  ) {
    let sound = currentSound;
    if (!sound) {
      sound = this.sound.add(key, {
        loop: false,
        volume
      });
      setSound(sound);
    }

    if (sound.isPlaying) {
      sound.stop();
    }
    sound.play();
  }

  private playWrongPickSound() {
    this.playOneShotSound("wrongPickSound", this.wrongPickSound, (sound) => {
      this.wrongPickSound = sound;
    });
  }

  private playTimeUpSound() {
    this.playOneShotSound("timeUpSound", this.timeUpSound, (sound) => {
      this.timeUpSound = sound;
    });
  }

  private playCorrectPickSound() {
    this.playOneShotSound("correctPickSound", this.correctPickSound, (sound) => {
      this.correctPickSound = sound;
    });
  }

  private playGameOverSound() {
    this.playOneShotSound("gameOverSound", this.gameOverSound, (sound) => {
      this.gameOverSound = sound;
    });
  }

  private loadClearedLevels() {
    const raw = localStorage.getItem(clearedLevelsKey);
    if (!raw) {
      return;
    }

    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return;
      }

      this.clearedLevels = new Set(
        parsed.filter((level): level is number =>
          typeof level === "number" && Number.isInteger(level)
        )
      );
    } catch {
      this.clearedLevels = new Set<number>();
    }
  }

  private markLevelCleared(level: number) {
    if (this.clearedLevels.has(level)) {
      return;
    }

    this.clearedLevels.add(level);
    localStorage.setItem(
      clearedLevelsKey,
      JSON.stringify([...this.clearedLevels].sort((a, b) => a - b))
    );
  }

  private useRepeller() {
    if (this.useLevel11Helper()) {
      return;
    }

    if (
      this.screenMode !== "playing" ||
      this.repellerUsed ||
      !this.repellerImage ||
      !this.jamamonoImage
    ) {
      return;
    }

    this.repellerUsed = true;
    this.clearRepeller();
    this.clearJamamono();
    this.unlockJamamonoAchievement();
    this.messageText.setText("邪魔者を追い払った！");
  }

  private useLevel11Helper() {
    if (
      this.screenMode !== "playing" ||
      this.currentLevel.level !== 11 ||
      !this.level11HelperImage ||
      this.level11HelperUsed
    ) {
      return false;
    }

    this.level11HelperUsed = true;
    this.level11HelperAvailable = false;
    this.clearLevel11Helper();
    this.currentLevel = {
      ...this.currentLevel,
      rows: 2,
      cols: 2
    };
    this.targetIndex = Phaser.Math.Between(0, this.currentLevel.rows * this.currentLevel.cols - 1);
    this.layoutLevel();
    this.messageText.setText("Level11が2x2になった！");
    return true;
  }

  private unlockJamamonoAchievement() {
    if (this.jamamonoAchievementUnlocked) {
      return;
    }

    this.jamamonoAchievementUnlocked = true;
    localStorage.setItem(jamamonoAchievementKey, "true");
    this.showAchievementToast("邪魔者はどけい！", "achievementJamamono");
  }

  private unlockWelcomeAchievement() {
    if (this.welcomeAchievementUnlocked) {
      return;
    }

    this.welcomeAchievementUnlocked = true;
    localStorage.setItem(welcomeAchievementKey, "true");
    this.showAchievementToast("ようこそ！", "achievementWelcome");
  }

  private unlockClearLevel10Achievement() {
    if (this.clearLevel10AchievementUnlocked) {
      return;
    }

    this.clearLevel10AchievementUnlocked = true;
    localStorage.setItem(clearLevel10AchievementKey, "true");
    this.showAchievementToast("クリアだよ！", "achievementClearLevel10");
  }

  private unlockFirstGameOverAchievement() {
    if (this.firstGameOverAchievementUnlocked) {
      return;
    }

    this.firstGameOverAchievementUnlocked = true;
    localStorage.setItem(firstGameOverAchievementKey, "true");
    this.showAchievementToast("まあ最初はね...", "achievementFirstGameOver");
  }

  private recordGameOver() {
    this.gameOverCount += 1;
    localStorage.setItem(gameOverCountKey, String(this.gameOverCount));
    if (this.gameOverCount >= 10) {
      this.unlockTenGameOversAchievement();
    }
  }

  private unlockTenGameOversAchievement() {
    if (this.tenGameOversAchievementUnlocked) {
      return;
    }

    this.tenGameOversAchievementUnlocked = true;
    localStorage.setItem(tenGameOversAchievementKey, "true");
    this.showAchievementToast("10点!", "achievementFirstGameOver");
  }

  private unlockGuchaguchaAchievement() {
    if (this.guchaguchaAchievementUnlocked) {
      return;
    }

    this.guchaguchaAchievementUnlocked = true;
    localStorage.setItem(guchaguchaAchievementKey, "true");
    this.showAchievementToast("あーぐちゃぐちゃだ（？）", "achievementGuchagucha");
  }

  private unlockLevel11Achievement() {
    if (!this.level11AchievementUnlocked) {
      this.level11AchievementUnlocked = true;
      localStorage.setItem(level11AchievementKey, "true");
      this.showAchievementToast("あ、これ無理だ。難しすぎる。", "achievementLevel11TooHard");
    }
  }

  private unlockLevel11ClearAchievement() {
    if (!this.level11ClearAchievementUnlocked) {
      this.level11ClearAchievementUnlocked = true;
      localStorage.setItem(level11ClearAchievementKey, "true");
      this.showAchievementToast("クリア不可能！だけどなんでクリアした？");
    }
  }

  private resetSecretRoute() {
    this.secretLevelActive = false;
    this.level1ClearedForSecret = false;
    this.titleClickCount = 0;
    this.secretButtonVisible = false;
    this.secretHelperKeyCount = 0;
    this.secretHelperArmed = false;
  }

  private handleSecretHelperKey() {
    if (this.screenMode !== "menu" || !this.secretButtonVisible || this.secretHelperArmed) {
      return;
    }

    this.secretHelperKeyCount += 1;
    if (this.secretHelperKeyCount >= 20) {
      this.secretHelperArmed = true;
    }
  }
}

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: "game",
  width: window.innerWidth,
  height: window.innerHeight,
  backgroundColor: colors.paper,
  scene: GameScene,
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH
  }
};

new Phaser.Game(config);
