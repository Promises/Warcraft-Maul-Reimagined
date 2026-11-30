import {Defender} from './Entity/Players/Defender';
import * as settings from './GlobalSettings';
import {Attacker} from './Entity/Players/Attacker';
import {WorldMap} from './WorldMap';
import {Commands} from './Game/Commands';
import {AbstractGameRound} from './Game/BaseMaul/AbstractGameRound';
import {Vote} from './Game/Vote';
import {RacePicking} from './Game/RacePicking';
import {MultiBoard} from './Game/MultiBoard';
import {AdaptiveDifficultyEngine} from './Game/AdaptiveDifficultyEngine';
// import {Quests} from '../Generated/questsGEN';
import {Log, LogLevel} from '../lib/Serilog/Serilog';
import {SellTower} from './Entity/Tower/SellTower';
import {DamageEngine} from './Game/DamageEngine';
import {DamageEngineGlobals} from './Game/DamageEngineGlobals';
import {TowerTicker} from './Game/TowerTicker';
import {BuffHandler} from './Entity/Buff/BuffHandler';
import {ItemHandler} from './Entity/Item/ItemHandler';
import {GenericAbilityHandler} from './Entity/GenericAbilities/GenericAbilityHandler';
import {CreepAbilityHandler} from './Entity/CreepAbilities/CreepAbilityHandler';
import {VoidTicker} from './Game/VoidTicker';
import {ActionBar} from './Game/Ui/ActionBar';
import {HybridBuildPanel} from './Game/Ui/HybridBuild/HybridBuildPanel';
import {DraftPanel} from './Game/Ui/HybridDraft/DraftPanel';
import {PlayerSync} from './Game/PlayerSync';
import {Saves} from './Game/Saves';
import {ExperienceSave} from './Game/ExperienceSave';
import {RecipeBook} from './Entity/GenericAbilities/Elementalist/RecipeBook';
import {ObserverSupport} from './Game/ObserverSupport';
import {HostDetection} from './Game/HostDetection';
import {LaneTransfer} from './Game/LaneTransfer';
import {GrayVacancy} from './Game/GrayVacancy';
import {Quests} from '../Generated/questsGEN';
import {RaceSelectPanel} from './Game/Ui/RaceSelect/RaceSelectPanel';
import {RatePanel} from './Game/Ui/RatePanel';
import {WarcraftMaulSettings} from './WarcraftMaulSettings';
import {IMapSettings} from './IMapSettings';
import {EventQueue} from "../lib/WCEventQueue/EventQueue";
import {SafeEventQueue} from "../lib/WCEventQueue/SafeEventQueue";
import {TimedEventQueue} from "../lib/WCEventQueue/TimedEventQueue";
import {Effect, MapPlayer, Timer} from "w3ts";
import {COLOUR, DecodeFourCC, SendMessage, SendMessageUnlogged, Util} from "../lib/translators";
import {StringSink} from "../lib/Serilog/Sinks/StringSink";
import {installSlopHooks} from './Game/SlopHooks';

/** True when built with WCM_DEV=1 (npm run build:dev); enables debug mode regardless of player names. */
const DEV_BUILD = compiletime(() => process.env.WCM_DEV === '1') as boolean;
/**
 * Build stamp shown at game start, so a report can be matched to a build: the version
 * (the newest patch notes file in Quests/), the commit (a + when the tree had uncommitted
 * changes) and the build time. Computed when the map is built, not when it runs.
 */
const BUILD_STAMP = compiletime(() => {
    var fs = require('fs');
    var path = require('path');
    var execSync = require('child_process').execSync;
    var root = (process as any).cwd() as string;
    var notes = fs.readdirSync(path.join(root, 'Quests'))
        .filter(function (name: string) { return /^\d+\.\d+\.\d+\.md$/.test(name); })
        .map(function (name: string) { return name.replace(/\.md$/, ''); })
        .sort(function (a: string, b: string) {
            var pa = a.split('.').map(Number), pb = b.split('.').map(Number);
            return (pa[0] - pb[0]) || (pa[1] - pb[1]) || (pa[2] - pb[2]);
        });
    var version = notes.length > 0 ? notes[notes.length - 1] : '?';
    var commit = 'unknown';
    try {
        commit = execSync('git rev-parse --short HEAD', {cwd: root, stdio: ['ignore', 'pipe', 'ignore']}).toString().trim();
        if (execSync('git status --porcelain', {cwd: root, stdio: ['ignore', 'pipe', 'ignore']}).toString().trim() !== '') {
            commit += '+';
        }
    } catch (error) {
        // Not a git checkout: the version and time still identify the build
    }
    var now = new Date();
    var pad = function (n: number) { return (n < 10 ? '0' : '') + n; };
    var built = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate())
        + ' ' + pad(now.getHours()) + ':' + pad(now.getMinutes());
    return 'v' + version + ' (' + commit + ') built ' + built;
}) as string;

export class WarcraftMaul {

    public debugMode: boolean = false;
    public gameEnded: boolean = false;
    public waveTimer: number;
    public gameTime: number = 0;
    public gameEndTimer: number;
    public gameLives: number;
    public startLives: number;
    public worldMap: WorldMap;
    // public gameRoundHandler: AbstractGameRound;
    public gameCommandHandler: Commands;
    public gameDamageEngineGlobals: DamageEngineGlobals;
    public gameDamageEngine: DamageEngine;
    public diffVote: Vote;
    public readonly towerTicker: TowerTicker;
    public buffHandler: BuffHandler;
    public scoreBoard: MultiBoard | undefined;
    // Set only when the scaling (adaptive) difficulty is chosen; drives per-lane creep HP and the
    // team ability level. Undefined for flat difficulties (vote/host/normal), which read diffVote.
    public adaptiveDifficulty: AdaptiveDifficultyEngine | undefined;
    // An end-of-game rating survey a host bot turned on (a "rate" sync at game start): whether to
    // show it and the category labels shown after the 1-5 stars. Set only from the attacker slot.
    public rateEnabled: boolean = false;
    public rateCategories: string[] = [];
    // Optional "rate-at wave N" trigger: show the survey once wave N completes (-1 = none, game-end only).
    public rateAtWave: number = -1;
    private rateAtWaveShown: boolean = false;
    private itemHandler: ItemHandler;
    public sellTower: SellTower;
    public abilityHandler: GenericAbilityHandler;


    public players: Map<number, Defender> = new Map<number, Defender>();
    // Who defends each lane, by lane index: a player's own colour unless they took another lane over
    public laneHolders: Map<number, Defender> = new Map<number, Defender>();
    public hybridBuildPanel: HybridBuildPanel;
    public draftPanel: DraftPanel;
    public playerSync: PlayerSync;
    public saves: Saves;
    public experience: ExperienceSave;
    public recipeBook: RecipeBook;
    public hostDetection: HostDetection;
    public observerSupport: ObserverSupport;
    public laneTransfer: LaneTransfer;
    public raceSelectPanel: RaceSelectPanel;
    public ratePanel: RatePanel;
    public actionBar: ActionBar;
    public grayVacancy: GrayVacancy;
    /**
     * Counts build phases: it goes up when a wave starts, so a tower can tell whether the gold
     * it cost was spent in the build phase that is still running (Tower.GetSellRefund).
     */
    public buildPhase: number = 0;

    public enemies: Attacker[] = [];
    private readonly _creepAbilityHandler: CreepAbilityHandler;
    private voidTicker: VoidTicker;
    public eventQueue: EventQueue;
    public safeEventQueue: SafeEventQueue;
    public timedEventQueue: TimedEventQueue;
    public racePicking: RacePicking;
    private TeleportMovement: boolean = false;
    public readonly mapSettings: IMapSettings;

    // public mmd: MMD;

    constructor(creepAbilityHandler: CreepAbilityHandler/*, mmd: MMD*/) {
        // this.mmd = mmd;
        const mapType: string = GetLocalizedString('TRIGSTR_990001') || '';
        switch (mapType) {
            default:
                this.mapSettings = new WarcraftMaulSettings();
                break;
        }
        this.waveTimer = this.mapSettings.GAME_TIME_BEFORE_START;
        this.gameEndTimer = this.mapSettings.GAME_END_TIME;
        this.gameLives = this.mapSettings.INITIAL_LIVES;
        this.startLives = this.mapSettings.INITIAL_LIVES;
        this.eventQueue = new EventQueue();
        this.safeEventQueue = new SafeEventQueue(this);
        this.timedEventQueue = new TimedEventQueue(this);
        // Debug mode: dev builds (npm run build:dev), or player red is the World Editor / offline test player
        // FourCC reads four characters and throws on fewer, which a LAN or offline name can be
        const redPlayerName = MapPlayer.fromIndex(COLOUR.RED)!.name;
        const redName = redPlayerName.length >= 4 ? FourCC(redPlayerName.substring(0, 4)) : 0;
        if (DEV_BUILD || redName === FourCC('Worl') || redName === FourCC('Loca')) {
            this.debugMode = true;
            Log.replaceSinks((new StringSink(LogLevel.Debug)));
            Log.Debug("DEBUG MODE ENABLED")

        }
        if (this.debugMode) {
            // Log.addSink(
            //     new StringSink(LogLevel.Debug),
            //     // new PreloadSink(LogLevel.Message, `WCMAUL\\${os.time()}.txt`),
            // );
        }
        // this.mmd.DefineSettingBoolean('debug_mode', this.debugMode);
        this.gameCommandHandler = new Commands(this);
        // Set up all players
        for (let i: number = 0; i < bj_MAX_PLAYER_SLOTS; i++) {
            // Only a lane's player defends. Past the lanes are the attackers (13-16) and the free
            // slots: a host bot may take the attackers' slot, or the wc3-slop-lan test harness's
            // host a seat there to send commands from (a test that seats it in a lane makes it one
            // more player, driven by the test's commands). An observer watches: no lane either
            if (i >= this.mapSettings.PLAYER_AREAS.length || IsPlayerObserver(Player(i)!)) {
                continue;
            }
            if (MapPlayer.fromIndex(i)?.slotState === PLAYER_SLOT_STATE_PLAYING) {
                if (MapPlayer.fromIndex(i)?.controller === MAP_CONTROL_USER) {
                    this.players.set(i, new Defender(i, this));
                }
            }
        }
        // Set up enemies
        this.enemies.push(new Attacker(COLOUR.NAVY, this));
        this.enemies.push(new Attacker(COLOUR.TURQUOISE, this));
        this.enemies.push(new Attacker(COLOUR.VOILET, this));
        this.enemies.push(new Attacker(COLOUR.WHEAT, this));


        // All enemies should be allied with each other
        for (const enemy of this.enemies) {
            for (const enemyAlly of this.enemies) {
                enemy.makeAlliance(enemyAlly);
            }
        }

        // Initialise sounds
        settings.InitializeStaticSounds();

        // Create the map
        this.worldMap = new WorldMap(this);

        this.gameDamageEngineGlobals = new DamageEngineGlobals();
        this.towerTicker = new TowerTicker();
        this.voidTicker = new VoidTicker(this);
        this.gameDamageEngine = new DamageEngine(this.gameDamageEngineGlobals);
        // Adaptive difficulty telemetry (capture-only): record each lethal blow's overkill against the
        // dying creep's lane, for the v2 kill-headroom signal. Only does work in an adaptive game.
        this.gameDamageEngine.AddLethalDamageEvent(() => this.captureAdaptiveOverkill());
        this.buffHandler = new BuffHandler(this);
        this.abilityHandler = new GenericAbilityHandler(this);
        this.itemHandler = new ItemHandler(this);

        this._creepAbilityHandler = creepAbilityHandler;
        creepAbilityHandler.SetupGame(this);


        this.racePicking = new RacePicking(this);
        this.sellTower = new SellTower(this);

        // this.gameRoundHandler = new AbstractGameRound(this);


        // The F9 quest log: patch notes per version (Quests/*.md, generated into questsGEN)
        // and the fixed help entries
        for (const quest of Quests) {
            CreateQuestBJ(quest.stype, quest.title, quest.body, quest.icon);
        }

        SendMessage('Welcome to Warcraft Maul Reimagined');
        SendMessage(`|cff999999Build ${BUILD_STAMP}${DEV_BUILD ? ', dev' : ''}|r`);
        this.playerSync = new PlayerSync(this);
        this.saves = new Saves(this);
        this.recipeBook = new RecipeBook(this);
        this.hostDetection = new HostDetection(this);
        this.observerSupport = new ObserverSupport(this);
        this.laneTransfer = new LaneTransfer(this);
        this.grayVacancy = new GrayVacancy(this);
        this.playerSync.on('build', (player, data) => player.placeTower(data));
        // Inbound from a host bot (sent as a sync at game start): turn on the end-of-game rating
        // survey and set its category labels. Trusted only from the attacker slot (13), where only a
        // host bot can sit. Format: "stars|Cat1|Cat2|..." (the first token is the UI marker).
        this.playerSync.onAnyPlayer('rate', (player, data) => {
            if (player.id !== 13) {
                return;
            }
            const parts: string[] = data.split('|');
            this.rateEnabled = true;
            this.rateCategories = parts.slice(1, 6);
        });
        // Optional triggers (host bot, slot 13). `rate-at` data "wave:<n>" shows the survey when wave n
        // completes (the game-end show is the fallback if n is never reached); `rate-now` shows it now.
        this.playerSync.onAnyPlayer('rate-at', (player, data) => {
            if (player.id !== 13) {
                return;
            }
            const parts: string[] = data.split(':');
            const wave: number = Number(parts[1]);
            if (parts[0] === 'wave' && wave > 0) {
                this.rateAtWave = wave;
            }
        });
        this.playerSync.onAnyPlayer('rate-now', (player) => {
            if (player.id === 13) {
                this.showRateSurveyMidGame();
            }
        });
        // Outbound-only messages for a host bot reading the game (research/stats). No map handler.
        for (const broadcast of
            ['version', 'settings-final', 'race', 'wave', 'wave-end', 'game-end', 'difficulty-mode', 'difficulty',
             'adapt-tuning', 'adapt-global', 'adapt-lane', 'adapt-econ', 'adapt-leak', 'adapt-towers', 'adapt-rate',
             'adapt-rate-preview', 'exp']) {
            this.playerSync.registerBroadcast(broadcast);
        }
        this.hybridBuildPanel = new HybridBuildPanel(this);
        // 9 tiers, 2 options each; the hybrid specifics live in RacePicking (built above).
        this.draftPanel = new DraftPanel(this, 9, 2,
            (player, row, option) => this.racePicking.onDraftSelect(player, row, option),
            player => this.racePicking.onDraftConfirm(player));
        this.raceSelectPanel = new RaceSelectPanel(this);
        this.ratePanel = new RatePanel(this);
        this.diffVote = new Vote(this);
        this.actionBar = new ActionBar(this);
        this.experience = new ExperienceSave(this);
        installSlopHooks(this);
    }

    public DefeatAllPlayers(): void {
        for (const player of this.players.values()) {
            player.defeatPlayer();
        }
    }

    /**
     * On a lethal blow, records the overkill (killing-blow damage past the creep's remaining HP)
     * against the dying creep's lane, for the adaptive difficulty telemetry. A no-op unless the
     * adaptive difficulty is on and the dying unit is a tracked wave creep.
     */
    private captureAdaptiveOverkill(): void {
        const engine = this.adaptiveDifficulty;
        if (!engine) {
            return;
        }
        const target: unit | undefined = this.gameDamageEngineGlobals.udg_DamageEventTarget;
        if (!target) {
            return;
        }
        const creep = this.worldMap.spawnedCreeps?.unitMap.get(GetHandleId(target));
        if (!creep) {
            return;
        }
        const overkill: number =
            this.gameDamageEngineGlobals.udg_DamageEventAmount - this.gameDamageEngineGlobals.udg_LethalDamageHP;
        engine.registerOverkill(creep.spawnLane, Math.max(0, overkill));
    }

    public GameWin(): void {
        if (this.gameLives > 0) {
            this.playerSync.sendGlobal('game-end', `win:${this.worldMap.gameRoundHandler ? this.worldMap.gameRoundHandler.currentWave : 0}`);
            settings.Sounds.victorySound.start()
            SendMessage('|cFFF48C42YOU HAVE WON!|r');
            SendMessage('You can either leave the game or stay for bonus rounds');
            this.GameWinEffects();
            this.showRateSurvey();
        }
    }

    /** Shows the end-of-game rating survey (centred panel) to each player, if a host bot enabled it. */
    private showRateSurvey(): void {
        for (const player of this.players.values()) {
            this.ratePanel.show(player);
        }
    }

    /** Shows the mid-game survey (compact left widget, so play stays visible) to each player. */
    private showRateSurveyMidGame(): void {
        for (const player of this.players.values()) {
            this.ratePanel.showMidGame(player);
        }
    }

    /** Shows the survey when the bot's `rate-at` wave has completed; fires once (SpawnCreeps calls it). */
    public checkRateAtWave(completedWave: number): void {
        if (this.rateEnabled && !this.rateAtWaveShown && this.rateAtWave > 0 && completedWave >= this.rateAtWave) {
            this.rateAtWaveShown = true;
            this.showRateSurveyMidGame();
        }
    }

    public GameWinEffects(): void {
        this.eventQueue.AddLow(() => this.SpamEffects());
    }

    private SpamEffects(): boolean {
        const x: number = GetRandomInt(0, 10000) - 5000;
        const y: number = GetRandomInt(0, 10000) - 5000;
        const effect = new Effect('Abilities\\Spells\\Human\\DispelMagic\\DispelMagicTarget.mdl', x, y);
        effect.destroy();
        this.eventQueue.AddLow(() => this.SpamEffects());
        return true;
    }

    public PrettifyGameTime(sec: number): string {
        const hrs: number = Math.floor(sec / 3600);
        const min: number = Math.floor((sec - (hrs * 3600)) / 60);
        let seconds: number = sec - (hrs * 3600) - (min * 60);
        seconds = Math.round(seconds * 100) / 100;

        const prettyMinutes: string = (min < 10 ? `0${min}` : `${min}`);
        const prettySeconds: string = (seconds < 10 ? `0${Math.floor(seconds)}` : `${Math.floor(seconds)}`);
        let result: string = (hrs < 10 ? `0${hrs}` : `${hrs}`);
        result += `:${prettyMinutes}`;
        result += `:${prettySeconds}`;
        return Util.ColourString('#999999', `${result}`);
    }

    public GameOver(): void {
        this.gameEndTimer = this.mapSettings.GAME_END_TIME;
        this.gameEnded = true;
        this.playerSync.sendGlobal('game-end', `loss:${this.worldMap.gameRoundHandler ? this.worldMap.gameRoundHandler.currentWave : 0}`);
        settings.Sounds.defeatSound.start()
        SendMessage('|cFFFF0000GAME OVER|r');
        this.worldMap.RemoveEveryUnit();
        this.showRateSurvey();
    }

    get creepAbilityHandler(): CreepAbilityHandler {
        return this._creepAbilityHandler;
    }

    // private startDebugUI(): void {
    //     Log.Debug('Launching debug UI');
    //     const goldButton: framehandle = BlzCreateFrameByType(
    //         'BUTTON',
    //         'goldButton',
    //         BlzGetOriginFrame(ORIGIN_FRAME_GAME_UI, 0),
    //         'StandardButtonTemplate',
    //         0,
    //     );
    //     const goldBackdrop: framehandle = BlzCreateFrameByType('BACKDROP', 'goldBackdrop', goldButton, 'ButtonBackdropTemplate', 0);
    //     const lumberButton: framehandle = BlzCreateFrameByType(
    //         'BUTTON',
    //         'lumberButton',
    //         BlzGetOriginFrame(ORIGIN_FRAME_GAME_UI, 0),
    //         'StandardButtonTemplate',
    //         0,
    //     );
    //     const lumberBackdrop: framehandle = BlzCreateFrameByType('BACKDROP', 'lumberBackdrop', lumberButton, 'ButtonBackdropTemplate', 0);
    //     const teleportButton: framehandle = BlzCreateFrameByType(
    //         'BUTTON',
    //         'teleportButton',
    //         BlzGetOriginFrame(ORIGIN_FRAME_GAME_UI, 0),
    //         'StandardButtonTemplate',
    //         0,
    //     );
    //     const teleportBackdrop: framehandle = BlzCreateFrameByType(
    //         'BACKDROP',
    //         'teleportBackdrop',
    //         teleportButton,
    //         'ButtonBackdropTemplate',
    //         0,
    //     );
    //     const healHitpointsButton: framehandle = BlzCreateFrameByType(
    //         'BUTTON',
    //         'healHitpointsButton',
    //         BlzGetOriginFrame(ORIGIN_FRAME_GAME_UI, 0),
    //         'StandardButtonTemplate',
    //         0,
    //     );
    //     const healHitpointsBackdrop: framehandle = BlzCreateFrameByType(
    //         'BACKDROP',
    //         'healHitpointsBackdrop',
    //         healHitpointsButton,
    //         'ButtonBackdropTemplate',
    //         0,
    //     );
    //     const healManaButton: framehandle = BlzCreateFrameByType(
    //         'BUTTON',
    //         'healManaButton',
    //         BlzGetOriginFrame(ORIGIN_FRAME_GAME_UI, 0),
    //         'StandardButtonTemplate',
    //         0,
    //     );
    //     const healManaBackdrop: framehandle = BlzCreateFrameByType(
    //         'BACKDROP',
    //         'healManaBackdrop',
    //         healManaButton,
    //         'ButtonBackdropTemplate',
    //         0,
    //     );
    //     const resetCooldownButton: framehandle = BlzCreateFrameByType(
    //         'BUTTON',
    //         'resetCooldownButton',
    //         BlzGetOriginFrame(ORIGIN_FRAME_GAME_UI, 0),
    //         'StandardButtonTemplate',
    //         0,
    //     );
    //     const resetCooldownBackdrop: framehandle = BlzCreateFrameByType(
    //         'BACKDROP',
    //         'resetCooldownBackdrop',
    //         resetCooldownButton,
    //         'ButtonBackdropTemplate',
    //         0,
    //     );
    //     const levelUpButton: framehandle = BlzCreateFrameByType(
    //         'BUTTON',
    //         'levelUpButton',
    //         BlzGetOriginFrame(ORIGIN_FRAME_GAME_UI, 0),
    //         'StandardButtonTemplate',
    //         0,
    //     );
    //     const levelUpBackdrop: framehandle = BlzCreateFrameByType(
    //         'BACKDROP',
    //         'levelUpBackdrop',
    //         levelUpButton,
    //         'ButtonBackdropTemplate',
    //         0,
    //     );
    //     BlzFrameSetSize(goldButton, 0.02, 0.02);
    //     BlzFrameSetSize(goldBackdrop, 0.02, 0.02);
    //     BlzFrameSetSize(lumberButton, 0.02, 0.02);
    //     BlzFrameSetSize(lumberBackdrop, 0.02, 0.02);
    //     BlzFrameSetSize(teleportButton, 0.02, 0.02);
    //     BlzFrameSetSize(teleportBackdrop, 0.02, 0.02);
    //     BlzFrameSetSize(healHitpointsButton, 0.02, 0.02);
    //     BlzFrameSetSize(healHitpointsBackdrop, 0.02, 0.02);
    //     BlzFrameSetSize(healManaButton, 0.02, 0.02);
    //     BlzFrameSetSize(healManaBackdrop, 0.02, 0.02);
    //     BlzFrameSetSize(resetCooldownButton, 0.02, 0.02);
    //     BlzFrameSetSize(resetCooldownBackdrop, 0.02, 0.02);
    //     BlzFrameSetSize(levelUpButton, 0.02, 0.02);
    //     BlzFrameSetSize(levelUpBackdrop, 0.02, 0.02);
    //     BlzFrameSetTexture(goldBackdrop, 'UI\\Feedback\\Resources\\ResourceGold.blp', 0, true);
    //     BlzFrameSetTexture(lumberBackdrop, 'UI\\Feedback\\Resources\\ResourceLumber.blp', 0, true);
    //     BlzFrameSetTexture(teleportBackdrop, 'uiImport\\CommandButtons\\BTNUnloadCrossed.blp', 0, true);
    //     BlzFrameSetTexture(healHitpointsBackdrop, 'uiImport\\CommandButtons\\BTNPotionGreenNoBorder.blp', 0, true);
    //     BlzFrameSetTexture(healManaBackdrop, 'uiImport\\CommandButtons\\BTNPotionBlueNoBorder.blp', 0, true);
    //     BlzFrameSetTexture(resetCooldownBackdrop, 'uiImport\\CommandButtons\\BTNSelectUnitNoBorder.blp', 0, true);
    //     BlzFrameSetTexture(levelUpBackdrop, 'uiImport\\CommandButtons\\BTNStatUpNoBorder.blp', 0, true);
    //     BlzFrameSetAbsPoint(goldButton, FRAMEPOINT_CENTER, 0.215, 0.15);
    //     BlzFrameSetAbsPoint(lumberButton, FRAMEPOINT_CENTER, 0.24, 0.15);
    //     BlzFrameSetAbsPoint(teleportButton, FRAMEPOINT_CENTER, 0.265, 0.15);
    //     BlzFrameSetAbsPoint(healHitpointsButton, FRAMEPOINT_CENTER, 0.505, 0.15);
    //     BlzFrameSetAbsPoint(healManaButton, FRAMEPOINT_CENTER, 0.53, 0.15);
    //     BlzFrameSetAbsPoint(resetCooldownButton, FRAMEPOINT_CENTER, 0.555, 0.15);
    //     BlzFrameSetAbsPoint(levelUpButton, FRAMEPOINT_CENTER, 0.58, 0.15);
    //     BlzFrameSetPoint(goldBackdrop, FRAMEPOINT_CENTER, goldButton, FRAMEPOINT_CENTER, 0.0, 0.0);
    //     BlzFrameSetPoint(lumberBackdrop, FRAMEPOINT_CENTER, lumberButton, FRAMEPOINT_CENTER, 0.0, 0.0);
    //     BlzFrameSetPoint(teleportBackdrop, FRAMEPOINT_CENTER, teleportButton, FRAMEPOINT_CENTER, 0.0, 0.0);
    //     BlzFrameSetPoint(healHitpointsBackdrop, FRAMEPOINT_CENTER, healHitpointsButton, FRAMEPOINT_CENTER, 0.0, 0.0);
    //     BlzFrameSetPoint(healManaBackdrop, FRAMEPOINT_CENTER, healManaButton, FRAMEPOINT_CENTER, 0.0, 0.0);
    //     BlzFrameSetPoint(resetCooldownBackdrop, FRAMEPOINT_CENTER, resetCooldownButton, FRAMEPOINT_CENTER, 0.0, 0.0);
    //     BlzFrameSetPoint(levelUpBackdrop, FRAMEPOINT_CENTER, levelUpButton, FRAMEPOINT_CENTER, 0.0, 0.0);
    //
    //     const createButtonTrigger: (frame: framehandle, event: () => void) => void = (frame: framehandle, event: () => void) => {
    //         const trig: Trigger = Trigger.create();
    //         trig.addAction(() => event());
    //         trig.registerFrameEvent(frame, FRAMEEVENT_CONTROL_CLICK);
    //     };
    //     createButtonTrigger(goldButton, () => {
    //         BlzFrameSetEnable(goldButton, false);
    //         SetPlayerState(Player(0), PLAYER_STATE_RESOURCE_GOLD, GetPlayerState(Player(0), PLAYER_STATE_RESOURCE_GOLD) + 1000);
    //         BlzFrameSetEnable(goldButton, true);
    //     });
    //     createButtonTrigger(lumberButton, () => {
    //         BlzFrameSetEnable(lumberButton, false);
    //         SetPlayerState(Player(0), PLAYER_STATE_RESOURCE_LUMBER, GetPlayerState(Player(0), PLAYER_STATE_RESOURCE_LUMBER) + 1000);
    //         BlzFrameSetEnable(lumberButton, true);
    //     });
    //     createButtonTrigger(teleportButton, () => {
    //         BlzFrameSetEnable(teleportButton, false);
    //         const teleportMovement: boolean = this.TeleportMovement;
    //
    //         if (teleportMovement) {
    //             this.TeleportMovement = false;
    //             BlzFrameSetTexture(teleportBackdrop, 'ReplaceableTextures\\CommandButtons\\BTNUnloadCrossed.blp', 0, true);
    //         } else {
    //             this.TeleportMovement = true;
    //             BlzFrameSetTexture(teleportBackdrop, 'ReplaceableTextures\\CommandButtons\\BTNUnloadNoBorder.blp', 0, true);
    //         }
    //         BlzFrameSetEnable(teleportButton, true);
    //     });
    //     createButtonTrigger(healHitpointsButton, () => {
    //         BlzFrameSetEnable(healHitpointsButton, false);
    //         const grp: Group = new Group(GetUnitsSelectedAll(Player(0)));
    //         grp.for((u: unit) => {
    //             SetUnitLifePercentBJ(u, 100);
    //         });
    //
    //         grp.destroy();
    //         BlzFrameSetEnable(healHitpointsButton, true);
    //     });
    //     createButtonTrigger(healManaButton, () => {
    //         BlzFrameSetEnable(healManaButton, false);
    //         const grp: Group = new Group(GetUnitsSelectedAll(Player(0)));
    //         grp.for((u: unit) => {
    //             SetUnitManaPercentBJ(u, 100);
    //         });
    //
    //         grp.destroy();
    //         BlzFrameSetEnable(healManaButton, true);
    //     });
    //     createButtonTrigger(resetCooldownButton, () => {
    //         BlzFrameSetEnable(resetCooldownButton, false);
    //         const grp: Group = new Group(GetUnitsSelectedAll(Player(0)));
    //         grp.for((u: unit) => {
    //             UnitResetCooldown(u);
    //         });
    //
    //         grp.destroy();
    //         BlzFrameSetEnable(resetCooldownButton, true);
    //     });
    //     createButtonTrigger(levelUpButton, () => {
    //         BlzFrameSetEnable(levelUpButton, false);
    //         const grp: Group = new Group(GetUnitsSelectedAll(Player(0)));
    //         grp.for((u: unit) => {
    //             if (IsUnitType(u, UNIT_TYPE_HERO)) {
    //                 SetHeroLevel(u, GetHeroLevel(u) + 1, true);
    //             }
    //         });
    //
    //         grp.destroy();
    //         BlzFrameSetEnable(levelUpButton, true);
    //     });
    // }
}
