import {WarcraftMaul} from '../WarcraftMaul';
import {resetGame} from './ResetGame';
import {COLOUR_CODES, DIFFICULTIES, GAME_MODES, NO_LIVES_LOST} from '../GlobalSettings';
import {AdaptiveDifficultyEngine} from './AdaptiveDifficultyEngine';
import {Defender} from '../Entity/Players/Defender';
import {Log} from '../../lib/Serilog/Serilog';
import {CheckPoint} from '../Entity/CheckPoint';
import {createSampleMaze, SAMPLE_MAZES} from '../Holograms/SampleMazes';
import {AbstractHologramMaze} from '../Holograms/AbstractHologramMaze';
import {Rectangle} from '../../JassOverrides/Rectangle';
import {SpawnedCreeps} from '../Entity/SpawnedCreeps';
import {TimedEvent} from '../../lib/WCEventQueue/TimedEvent';
import {DummyPlayer} from '../Entity/EmulatedPlayer/DummyPlayer';
import {Maze, Walkable} from '../Antiblock/Maze';
import {COLOUR, DecodeFourCC, SendMessage, Util} from "../../lib/translators";
import {Effect, Frame, MapPlayer, Timer, Trigger, Unit} from "w3ts";
import {Image} from "../../JassOverrides/Image";
import {DebugGameRound} from './DebugMaul/DebugGameRound';
import {SyncTrace} from '../../lib/SyncTrace';

/**
 * One of the array, rolled on the game's generator so every client picks the same one.
 */
function RandomChoice<T>(a: Array<T>): T {
    return a[Util.RandomInt(0, a.length - 1)];
}

// A lane's two waypoints are each marked by one tile of Cityscape white marble on the lane's
// Icecrown rough dirt; terrain tiles are 128 wide with their centres on the half grid
const WAYPOINT_TILE: number = FourCC('Ywmb');
const LANE_GROUND_TILE: number = FourCC('Idtr');
const TILE_SIZE: number = 128;
// The checkpoints inside a player's build area, before the lane leaves it
const WAYPOINTS_IN_AREA: number = 2;

/** The centre of the terrain tile a point falls in. */
function snapToTile(value: number): number {
    return Math.floor(value / TILE_SIZE) * TILE_SIZE + TILE_SIZE / 2;
}

export class Commands {

    public commandTrigger: Trigger;
    public game: WarcraftMaul;
    private voteKickInProgress: boolean = false;
    private voteAgainstPlayer: Defender | undefined;
    private hasVotedToKick: boolean[] = [];
    // Counts votekicks, so a votekick's expiry cannot end a later one
    private voteKickNumber: number = 0;
    private voteKickTimer: timer = CreateTimer();
    private drawings: Image[][] = [];
    // Debug: waypoint marker tiles painted by -wptest, so they can be put back
    private waypointTestTiles: {x: number, y: number}[] = [];
    // Debug: the real marker tiles -hidewp painted over, so they can be put back
    private hiddenWaypointTiles: {x: number, y: number}[] = [];
    private points: Image[] = [];


    constructor(game: WarcraftMaul) {
        this.game = game;
        this.commandTrigger = Trigger.create();

        this.commandTrigger.addAction(() => this.handleCommand());
        for (let i: number = 0; i < bj_MAX_PLAYER_SLOTS; i++) {
            this.hasVotedToKick[i] = false;
        }
    }

    private handleDebugCommand(player: Defender, command: string[], command2: string[]): void {
        Log.Debug(Util.ArraysToString(command));
        let amount: number = 0;
        switch (command[0]) {
            case 'dummy':
                // const dummy1: DummyPlayer = new DummyPlayer(this.game, 11);
                // const dummy2: DummyPlayer = new DummyPlayer(this.game, 12);
                // const dummy3: DummyPlayer = new DummyPlayer(this.game, 10);
                // const dummy4: DummyPlayer = new DummyPlayer(this.game, 9);
                // const dummy5: DummyPlayer = new DummyPlayer(this.game, 8);
                // const dummy6: DummyPlayer = new DummyPlayer(this.game, 7);
                // const dummy7: DummyPlayer = new DummyPlayer(this.game, 6);
                // const dummy8: DummyPlayer = new DummyPlayer(this.game, 5);
                // const dummy9: DummyPlayer = new DummyPlayer(this.game, 4);
                // const dummy10: DummyPlayer = new DummyPlayer(this.game, 3);
                // const dummy11: DummyPlayer = new DummyPlayer(this.game, 2);

                break;
            case 'ui':
                print('Nothing here')
                break;
            case 'openall':
                player.sendMessage('All spawns are now open!');
                this.OpenAllSpawns();
                break;
            case 'gold':
                amount = Util.ParseInt(command[1]);
                if (!amount) {
                    player.sendMessage(Util.ColourString(COLOUR_CODES[COLOUR.RED], 'Invalid Amount'));
                    return;
                }
                player.sendMessage(`Gold was set to |cFFFFCC00${amount}|r`);
                player.setGold(amount);
                break;
            case 'fragments':
                amount = Util.ParsePositiveInt(command[1]);
                if (!command[1] || isNaN(amount)) {
                    player.sendMessage(Util.ColourString(COLOUR_CODES[COLOUR.RED], 'Invalid Amount'));
                    return;
                }
                player.setVoidFragments(amount);
                player.sendMessage(`Void fragments were set to |cFFAA66FF${player.GetVoidFragments()}|r`);
                break;
            case 'lumber':
                amount = Util.ParsePositiveInt(command[1]);
                if (!amount) {
                    player.sendMessage(Util.ColourString(COLOUR_CODES[COLOUR.RED], 'Invalid Amount'));
                    return;

                }
                player.sendMessage(`Lumber was set to |cFF00C850${amount}|r`);
                player.setLumber(amount);
                break;
            case 'lives':
                amount = Util.ParseInt(command[1]);
                if (!amount) {
                    player.sendMessage(Util.ColourString(COLOUR_CODES[COLOUR.RED], 'Invalid Amount'));
                    return;

                }
                amount = Math.floor(Number(amount));
                this.game.gameLives = amount;
                this.game.startLives = amount;
                player.sendMessage(`Lives were set to |cFFFFCC00${amount}|r`);
                break;
            case 'closeall':
                player.sendMessage('All spawns are now closed!');
                this.CloseAllSpawns();

                break;
            // case 'item':
            //     // player.hybridBuilder?.useItem(player.hybridBuilder?.getItemInSlot(1)!);
            //
            //     print(BlzGetUnitStringField(player.hybridBuilder!.handle, ConvertUnitStringField(FourCC('ubui'))!))
            //     print(BlzSetUnitStringField(player.hybridBuilder!.handle, ConvertUnitStringField(FourCC('ubui'))!, ''))
            //
            //
            //
            //     break;
            // case 'up':
            //     Log.Debug('Keys')
            //     const whichToEnable = Object.keys(HybridSpells);
            //     Log.Debug(`Choice ${whichToEnable}`)
            //
            //     const randomChoice = RandomChoice(whichToEnable);
            //     Log.Debug(`Grab ${randomChoice}`)
            //
            //     const toEnable = HybridSpells[randomChoice]
            //     Log.Debug(`Should enable`)
            //     Log.Debug(`Should enable ${toEnable.newId}`)
            //
            //     for (const spell of Object.values(HybridSpells)) {
            //         let ability = player.hybridBuilder?.getAbility(FourCC(spell.newId));
            //         Log.Debug(`Setting ${spell.newId} ${spell.newId === toEnable.newId ? 'enable': 'disable'}`)
            //         player.hybridBuilder?.removeAbility(BlzGetAbilityId(ability!));
            //         if(spell.newId === toEnable.newId) {
            //             // player.hybridBuilder?.addAbility(FourCC(spell.newId))
            //             // player.hybridBuilder?.setAbilityLevel(FourCC(spell.newId), player.hybridTowers[parseInt(randomChoice)].level)
            //         }
            //     }
            //     // player.hybridBuilder?.issueImmediateOrder('cannibalize');
            //     const ability = HybridSpells['0']
            //     player.hybridBuilder?.addAbility(FourCC(toEnable.newId));
            //     // player.hybridBuilder?.disableAbility()
            //     player.hybridBuilder?.setAbilityLevel(FourCC(toEnable.newId), player.hybridTowers[parseInt(randomChoice)].level)
            //     // player.hybridBuilder?.addAbility(FourCC('AIbt'));
            //     // player.hybridBuilder?.addAbility(FourCC('AIbl'));
            //     // player.hybridBuilder?.addAbility(FourCC('AIbg'));
            //     // player.hybridBuilder?.addAbility(FourCC('AIbb'));
            //     // player.hybridBuilder?.addAbility(FourCC('AIbf'));
            //     // player.hybridBuilder?.addAbility(FourCC('AIbr'));
            //     // player.hybridBuilder?.addAbility(FourCC('AIbs'));
            //     // player.hybridBuilder?.addAbility(FourCC('AIbh'));
            //     player.hybridBuilder?.addItemById(FourCC('itxb'));
            //     player.hybridBuilder?.addItemById(FourCC('itxb'));
            //     player.hybridBuilder?.addItemById(FourCC('itxb'));
            //     player.hybridBuilder?.addItemById(FourCC('itxb'));
            //     player.hybridBuilder?.addItemById(FourCC('itxb'));
            //     player.hybridBuilder?.addItemById(FourCC('itxb'));
            //
            //
            //
            //
            //     // const abilityId = HybridSpells['1'].newId;
            //     // const newValue = !player.metadata['abilityEnabled'];
            //
            //     if (player.isLocal()) {
            //         // BlzFrameClick(BlzGetFrameByName("InventoryButton_0", 0)!);
            //
            //         // Log.Debug(BlzGetOriginFrame(ORIGIN_FRAME_COMMAND_BUTTON, 0))
            //         // let commandButtonFrame = BlzGetOriginFrame(ORIGIN_FRAME_COMMAND_BUTTON, 0);
            //         // const childCount =BlzFrameGetChildrenCount(commandButtonFrame!);
            //         const numberOfButtons = 12; // This is a typical number, but it may vary
            //
            //         for (let i = 0; i < numberOfButtons; i++) {
            //             let abilityButton = Frame.fromName("CommandButton_" + i, 0);
            //             Log.Debug(abilityButton?.id && `${abilityButton?.id}` || `${i} not found`);
            //         }
            //         //
            //         //     // Perform your operations with the abilityButton here
            //         //     // For example, checking if this ability is the one you're looking for
            //         // }
            //
            //
            //     }
            //
            //
            //     // print(abilityId);
            //     // player.hybridBuilder?.incAbilityLevel(FourCC(abilityId))
            //     // const level = player.hybridBuilder?.getAbilityLevel(FourCC(abilityId))
            //     // print(level);
            //     //
            //     // BlzSetAbilityIcon(BlzGetAbilityId(ability!), HybridTierOne.find(a => a.level === level)?.icon!);
            //     break;

            case "test":
                print('Nothing here')

                break;
            case 'forget':
                // Empties the player's Elementalist recipe book, and their save's copy of it
                this.game.recipeBook.forget(player);
                player.sendMessage('Your recipe book is empty');
                break;
            case 'learn':
                // Puts fusion results in the player's recipe book as found (an Ascended's id: as ascended)
                player.sendMessage(`Learnt ${this.game.recipeBook.learn(player, command2.slice(1))} of ${command2.length - 1}`);
                break;
            case 'diff':
                // -diff scaling (or -diff s): turn on the adaptive difficulty, so it can be tested
                // without a host bot. Plain -diff <n> is a flat difficulty and turns adaptive off.
                if (command[1] === 'scaling' || command[1] === 's') {
                    this.game.adaptiveDifficulty = new AdaptiveDifficultyEngine();
                    this.game.diffVote.scaling = true;
                    player.sendMessage(
                        `Difficulty set to adaptive, starting at ${this.game.adaptiveDifficulty.globalDifficulty()}%`);
                    break;
                }
                amount = Util.ParsePositiveInt(command[1]);
                if (!amount) {
                    player.sendMessage(Util.ColourString(COLOUR_CODES[COLOUR.RED], 'Invalid Amount'));
                    return;

                }
                // A plain -diff is flat: turn adaptive off so you can toggle back to a fixed multiplier
                this.game.adaptiveDifficulty = undefined;
                this.game.diffVote.scaling = false;
                player.sendMessage(`Difficulty was set to ${amount}%`);
                // Applies to creeps spawned from now on; Creep scales each unit itself
                this.game.diffVote.difficulty = amount;
                break;
            case 'resetgame':
                resetGame(this.game, player);
                break;
            case 'wave':
                amount = Util.ParsePositiveInt(command[1]);
                if (!amount) {
                    player.sendMessage(Util.ColourString(COLOUR_CODES[COLOUR.RED], 'Invalid Amount'));
                    return;

                }
                if (amount > this.game.worldMap.waveCreeps.length) {
                    player.sendMessage(Util.ColourString(COLOUR_CODES[COLOUR.RED], 'Invalid Amount'));
                    return;
                }
                player.sendMessage(`Current wave was set to ${amount}`);

                if (this.game.worldMap.gameRoundHandler) {
                    this.game.worldMap.gameRoundHandler.currentWave = amount;
                }
                break;
            case 'draw':
                const arr: Maze[] = this.game.worldMap.playerMazes;
                switch (command[1]) {
                    case 'ab':
                    case 'antiblock':
                        break;
                }
                for (let i: number = 0; i < command.length - 2; i++) {
                    if (!command[2 + i]) {
                        Log.Error('Missing arguments');
                        return;
                    }
                    if (!arr) {
                        Log.Error('invalid array');
                        return;
                    }

                    if (!arr[+command[2 + i]]) {
                        Log.Error('invalid index');
                        return;
                    }
                    this.DrawMaze(arr[+command[2 + i]]);

                }

                break;
            case 'undraw':

                this.DestroyDrawings();
                break;
            case 'point':
                this.drawPoint(player!);
                break;
            case 'bird':
                SetCameraField(CAMERA_FIELD_ANGLE_OF_ATTACK, 270, 1);
                break;
            case 'killall':
                const spawnedCreeps: SpawnedCreeps | undefined = this.game.worldMap.spawnedCreeps;
                if (spawnedCreeps !== undefined) {
                    // Kill, not remove: death events (kill gold, wave end) must run as in a real wave
                    spawnedCreeps.unitMap.forEach(u => u.unit.kill());
                }
                break;
            case 'events':
                Log.Debug(`TickEvents: ${this.game.towerTicker.GetTickingTowerCount()}`);
                break;
            case 'timer':
                this.TestTimeout();
                break;
            case 'start':
            case 'startwave':
                this.game.waveTimer = 1;
                break;
            // case 'mmd':
            //     switch (command2[1]) {
            //         case 'define':
            //             switch (command2[2]) {
            //                 case 'string':
            //                     this.game.mmd.DefineValue(command2[3], MMDType.String, MMDGoal.None, MMDSuggest.Track);
            //                     break;
            //                 case 'number':
            //                     this.game.mmd.DefineValue(command2[3], MMDType.Number, MMDGoal.Low, MMDSuggest.Track);
            //                     break;
            //                 case 'event':
            //                     this.game.mmd.DefineEvent(command2[3], ...command2.slice(4));
            //                     break;
            //             }
            //             break;
            //         case 'update':
            //             switch (command2[2]) {
            //                 case 'string':
            //                     this.game.mmd.UpdateValueString(command2[3], player.wcPlayer, command2.slice(4).join(' '));
            //                     break;
            //                 case 'number':
            //                     this.game.mmd.UpdateValueNumber(command2[3], player.wcPlayer, MMDOperator.Set, +command2[4]);
            //                     break;
            //                 case 'event':
            //                     this.game.mmd.LogEvent(command2[3], ...command2.slice(4));
            //                     break;
            //             }
            //             break;
            //     }
            //     break;
            case 'leave':
                player.PlayerLeftTheGame();
                break;
            case 'swap': {
                // Colour name or index; getPlayerIdFromColourName is undefined for unknown names
                const byName: number | undefined = this.getPlayerIdFromColourName(command[1] ?? '');
                const lane: number = byName ?? Util.ParseInt(command[1] ?? '');
                if (lane >= 0 && lane < this.game.mapSettings.PLAYER_AREAS.length && command[1] !== undefined) {
                    this.game.laneTransfer.moveToLane(player, lane);
                } else {
                    player.sendMessage('Usage: -swap <colour|0-12>, e.g. -swap gray or -swap 8');
                }
                break;
            }
            case 'vacategray':
                // Simulates gray leaving: frees the lane and offers it around
                this.game.laneHolders.delete(COLOUR.GRAY);
                this.game.grayVacancy.laneVacated(COLOUR.GRAY, undefined);
                break;
            case 'wptest': {
                // Paints the waypoint marker tile at random spots in the red lane, to judge how a
                // randomised waypoint would look on the ground; -wptest 0 puts the dirt back
                const count: number = Util.ParseInt(command[1] ?? '5');
                this.paintWaypointTest(isNaN(count) ? 5 : count, player);
                break;
            }
            case 'hidewp':
                // Hides the red lane's two real waypoint markers, and puts them back
                this.toggleWaypointMarkers(player);
                break;
            case 'lanecheck':
                this.game.laneTransfer.reportLaneDifferences();
                player.sendMessage('Lane differences written to the log');
                break;
            case 'fillmaze':
                this.fillMaze(player, command[1] ?? '3', FourCC(command2[2] ?? 'hC66'));
                break;
            case 'spawn':
                const id: string = command2[1];
                if (id.length === 4) {
                    const u = Unit.create(
                        player, FourCC(id), BlzGetTriggerPlayerMouseX(), BlzGetTriggerPlayerMouseY(), bj_UNIT_FACING);
                    this.game.worldMap.towerConstruction.SetupTower(u!, player);
                }
                break;
            case 'tm':
                player.sendMessage(Util.ArraysToString(this.game.worldMap.playerMazes[player.lane].maze));
                PreloadGenStart();
                this.MazeToString(this.game.worldMap.playerMazes[player.id].maze);

                PreloadGenEnd('testmap.txt');
                break;
            case 'sanity':
                this.game.worldMap.playerMazes[player.id].SanityCheck();
                this.game.worldMap.playerMazes[player.id].CheckAll();
                break;
            case 'time':
                amount = Util.ParsePositiveInt(command[1]);
                if (!amount) {
                    player.sendMessage(Util.ColourString(COLOUR_CODES[COLOUR.RED], 'Invalid Amount'));
                    return;

                }
                this.game.waveTimer = amount;
                break;
        }
    }

    /** The sample maze 1/2/3 drawn in the player's lane, or undefined for any other choice. */
    private holoMazeFor(player: Defender, choice: string): AbstractHologramMaze | undefined {
        const index: number = SAMPLE_MAZES.findIndex((_, i) => `${i + 1}` === choice);
        return index === -1 ? undefined : createSampleMaze(this.game, player.lane, index);
    }

    /** Debug: builds real towers on every point of a sample maze in the player's lane. */
    private fillMaze(player: Defender, choice: string, typeId: number): void {
        const maze = this.holoMazeFor(player, choice);
        if (!maze) {
            player.sendMessage('Usage: -fillmaze 1 [tower id], e.g. -fillmaze 1 hC66');
            return;
        }
        let built: number = 0;
        for (const point of maze.points) {
            if (this.game.worldMap.towerConstruction.placeTower(player, typeId, point.x, point.y)) {
                built++;
            }
        }
        maze.Destroy();
        player.sendMessage(`Built ${built} of ${maze.points.length} towers of maze ${choice}`);
    }

    private handleCommand(): void {
        const player: Defender | undefined = this.game.players.get(GetPlayerId(GetTriggerPlayer()!));
        if (!player) {
            return;
        }
        this.runCommand(player, GetEventPlayerChatString() ?? '');
    }

    /**
     * -start: in Debug mode (no wave progression) starts the current wave, in any build; debug
     * builds also take it in the other modes (handleDebugCommand).
     */
    private startWave(player: Defender): void {
        const round = this.game.worldMap.gameRoundHandler;
        if (!(round instanceof DebugGameRound)) {
            return;
        }
        if (!round.StartWave()) {
            player.sendMessage('|cFF999999A wave is already on its way|r');
        }
    }

    /**
     * -s / -settings (or .s / .settings) [mode] [vote | difficulty]: the host's game settings in one
     * line, for host bots and automated tests - the same choice as the host's panel, so only the
     * detected host, while the game waits for it. Mode: n/normal (classic, the default), b/blitz,
     * d/debug (no wave progression); then either `v`/`vote` to leave the difficulty to the players
     * (what MaulBot does by default), or a difficulty: any whole percentage from 100 to 400 (100 by
     * default), in between too, as a vote can give. `vote` wins if both are given.
     */
    private hostSettings(player: Defender, words: string[]): void {
        const lowest: number = DIFFICULTIES[0];
        const highest: number = DIFFICULTIES[DIFFICULTIES.length - 1];
        let mode: number = GAME_MODES.CLASSIC;
        let difficulty: number = lowest;
        let letPlayersVote: boolean = false;
        let adaptive: boolean = false;
        for (const word of words) {
            const percent: number = Number(word);
            if (word === 'n' || word === 'normal') {
                mode = GAME_MODES.CLASSIC;
            } else if (word === 'b' || word === 'blitz') {
                mode = GAME_MODES.BLITZ;
            } else if (word === 'd' || word === 'debug') {
                mode = GAME_MODES.DEBUG;
            } else if (word === 'v' || word === 'vote') {
                letPlayersVote = true;
            } else if (word === 'a' || word === 'adaptive') {
                adaptive = true;
            } else if (word !== '' && percent === Math.floor(percent) && percent >= lowest && percent <= highest) {
                difficulty = percent;
            } else if (word !== '') {
                player.sendMessage(`|cFF999999Usage: -s [n|normal / b|blitz / d|debug] [vote | ${lowest}-${highest} | adaptive]|r`);
                return;
            }
        }
        if (adaptive && mode !== GAME_MODES.BLITZ) {
            player.sendMessage('|cFF999999Adaptive difficulty is only available with Blitz|r');
            return;
        }
        const taken: boolean = letPlayersVote
            ? this.game.diffVote.applyHostVote(player)
            : this.game.diffVote.applyHostChoice(player, mode, difficulty, adaptive);
        if (!taken) {
            player.sendMessage('|cFF999999Only the host sets the game, while it waits for their choice|r');
        }
    }

    /**
     * Runs one chat line as the player who sent it. Split out from the chat event so the same
     * line can arrive from somewhere else and behave identically - under the wc3-slop-lan test
     * harness its commands arrive as sync data (see SlopHooks), so every client runs them here
     * with the same sender.
     */
    public runCommand(player: Defender, chat: string): void {
        // The settings command also answers to a dot, the prefix host bots use for their own
        if (chat.substr(0, 1) === '.') {
            const words: string[] = chat.substr(1).toLowerCase().split(' ');
            if (words[0] === 's' || words[0] === 'settings') {
                this.hostSettings(player, words.slice(1));
                return;
            }
        }
        if (chat.substr(0, 1) !== '-') {
            Log.Event(0, `{"message":"${chat}", "sender": "${player.GetLogStr()}"}`);

            return;
        }

        const playerCommand: string = chat.substr(1).toLowerCase();
        const playerCommand2: string = chat.substr(1);
        const command: string[] = playerCommand.split(' ');
        const command2: string[] = playerCommand2.split(' ');


        Log.Event(4, `{"command":"${Util.ArraysToString(command)}", "sender": "${player.GetLogStr()}"}`);

        if (command[0] === 'air') {
            player.sendMessage('|cFF999999Air:|r 5 / 15 / 20 / 25 / 30');
        } else if (command[0] === 'boss') {
            player.sendMessage('|cFF3737F2Boss:|r 9 / 14 / 19 / 24 / 29 / 31');
        } else if ((command[0] === 'champ') || (command[0] === 'champion')) {
            player.sendMessage('|cFFF2A137Champion:|r 35 / 36');
        } else if (command[0] === 'light') {
            player.sendMessage('|cFF6d7c86Light:|r 4 / 8 / 11 / 16 / 19 / 23 / 27 / 32');
        } else if (command[0] === 'medium') {
            player.sendMessage('|cFF416073Medium:|r 3 / 7 / 12 / 17 / 24 / 28 / 33');
        } else if (command[0] === 'heavy') {
            player.sendMessage('|cFF154360Heavy:|r 2 / 5 / 13 / 15 / 20 / 25 / 30 / 32 / 35');
        } else if (command[0] === 'fortified') {
            player.sendMessage('|cFFCA8500Fortified:|r 10 / 18 / 22 / 26 / 31');
        } else if (command[0] === 'hero') {
            player.sendMessage('|cFF7525FFHero:|r 36');
        } else if (command[0] === 'waves') {
            player.sendMessage(
                `|cFF999999Air:|r 5 / 15 / 20 / 25 / 30
|cFF3737F2Boss:|r 9 / 14 / 19 / 24 / 29 / 31
|cFFF2A137Champion:|r 35 / 36
|cFF6d7c86Light:|r 4 / 8 / 11 / 16 / 19 / 23 / 27 / 32
|cFF416073Medium:|r 3 / 7 / 12 / 17 / 24 / 28 / 33
|cFF154360Heavy:|r 2 / 5 / 13 / 15 / 20 / 25 / 30 / 32 / 35
|cFFCA8500Fortified:|r 10 / 18 / 22 / 26 / 31
|cFF7525FFHero:|r 36`);
        } else if (command[0] === 's' || command[0] === 'settings') {
            this.hostSettings(player, command.slice(1));
        } else if ((command[0] === 'start' || command[0] === 'startwave') && !this.game.debugMode) {
            this.startWave(player);
        } else if (command[0] === 'buffs') {
            player.sendMessage(
                '|cFFFFCC00Hardened Skin:|r Creeps ignore 2x creep level incoming physical damage\n' +
                '|cFFFFCC00Evasion:|r Creeps will have a 1x creep level chance to evade physical damage\n' +
                '|cFFFFCC00Armor Bonus:|r Increases creep armor by creep level divided by 3\n' +
                '|cFFFFCC00Cripple Aura:|r Whenever a creep takes damage it has a 10% chance to cripple the attacking tower,' +
                'slowing attack speed by 1.5% times creep level\n' +
                '|cFFFFCC00Spell Shield:|r Blocks targetting spells from casting every 4 (minus 0.1 times creep level) second\n' +
                '|cFFFFCC00Tornado Aura:|r Nearby towers are slowed by 1% times creep level\n' +
                '|cFFFFCC00Vampiric Aura:|r Creeps have a 10% chance to heal for 4x creep level\n' +
                '|cFFFFCC00Divine Shield:|r Creeps ignore damage until they\'ve been damaged 1x creep level times\n' +
                '|cFFFFCC00Walk it Off:|r slowed down creeps take 0.5% times creep level less damage\n' +
                '|cFFFFCC00Morning Person:|r creeps heal for 0.5% times creep level of their max health every time they ' +
                'reach a checkpoint (not teleports)');
        } else if (command[0] === 'repick') {
            if (this.RepickConditions(player)) {
                this.RepickActions(player);
            } else {
                DisplayTimedTextToPlayer(player.handle, 0, 0, 5, 'You can only repick before wave 1!');
            }
        } else if ((command[0] === 'sa') || (command[0] === 'sellall')) {
            // player.sendMessage('SellAll Is Disabled');
            //
            // Log.Debug('[command] sellall');
            // player.SellAll();
        } else if (command[0] === 'y' || command[0] === 'yes') {
            this.VoteYes(player);
        } else if (command[0] === 'kick' || command[0] === 'votekick') {
            if (command[1]) {
                const receiver: number = this.getPlayerIdFromColourName(command[1]);
                const receivingPlayer: Defender | undefined = this.game.players.get(receiver);
                if (receivingPlayer) {
                    this.VoteKick(player, receivingPlayer);
                } else {
                    player.sendMessage('Player not available');
                }
            }
        } else if (command[0] === 'give' || command[0] === 'send') {
            const receiver: number = this.getPlayerIdFromColourName(command[1]);
            const receivingPlayer: Defender | undefined = this.game.players.get(receiver);

            const amount: number = Util.ParsePositiveInt(command[2]);
            if (!amount) {
                player.sendMessage(Util.ColourString(COLOUR_CODES[COLOUR.RED], 'Invalid Amount'));
                return;
            }
            this.giveGoldToPlayer(receivingPlayer, player, amount);
        } else if (command[0] === 'allow') {
            // AllowSpecificPlayer();
            if (command[1]) {
                const receiver: number = this.getPlayerIdFromColourName(command[1]);
                const receivingPlayer: Defender | undefined = this.game.players.get(receiver);
                if (receivingPlayer) {
                    player.AllowPlayer(receivingPlayer.id);
                } else {
                    player.sendMessage(Util.ColourString(COLOUR_CODES[COLOUR.RED], 'Invalid Colour'));
                }
            }
        } else if (command[0] === 'deny') {
            // DenySpecificPlayer();
            if (command[1]) {
                const receiver: number = this.getPlayerIdFromColourName(command[1]);
                const receivingPlayer: Defender | undefined = this.game.players.get(receiver);
                if (receivingPlayer) {
                    player.DenyPlayer(receivingPlayer.id);
                    player.ClaimTowers();
                } else {
                    player.sendMessage(Util.ColourString(COLOUR_CODES[COLOUR.RED], 'Invalid Colour'));
                }
            }
        } else if (command[0] === 'allowall') {
            // AllowAllPlayers();
            // for (let i: number = 0; i < 13; i++) {
            //     player.AllowPlayer(i);
            // }.
            player.AllowAllPlayers();
            player.sendMessage('ALL players are now |cFF00FF00allowed|r to build in your spawn!');
        } else if (command[0] === 'denyall') {
            // DenyAllPlayers();
            // for (let i: number = 0; i < 13; i++) {
            //     player.DenyPlayer(i);
            // }
            player.DenyAllPlayers();
            player.ClaimTowers();
            player.sendMessage('ALL players are now |cFFFF0000denied|r access to your spawn!');
        } else if (command[0] === 'claim') {
            player.ClaimTowers();
        } else if (command[0] === 'range') {
            player.toggleRangeCheck();
        } else if (command[0] === 'book') {
            this.game.recipeBook.togglePanel(player);
        } else if (command[0] === 'gray' || command[0] === 'grey') {
            this.game.laneTransfer.moveToGray(player);
        } else if (command[0] === 'forceblitz') {
            if (player.isDeveloper) {
                this.game.diffVote.forceBlitz = true;
            }
        } else if (command[0] === 'build') {
            // Chat events fire on every client with the speaker; toggle handles per player
            this.game.hybridBuildPanel.toggle(player);
        } else if (command[0] === 'race') {
            this.game.raceSelectPanel.toggle(player);
        } else if (command[0] === 'rate') {
            // Debug: preview the rating panels. a=pips, b=overall, c=bars, d=combo bars, e=combo stars
            // (the end-game centre panel); mid=the compact mid-game left widget.
            if (this.game.debugMode) {
                const which: string = (command[1] ?? 'd').toLowerCase();
                if (which === 'mid') {
                    this.game.ratePanel.debugShowMid(player);
                } else if (which === 'real' || which === 'realmid') {
                    // Exercise the REAL (non-preview) survey path as the host bot would: enable it,
                    // set the bot's categories (none = Overall only), then show the end-game or
                    // mid-game prompt. Lets the real show()/done-flag path be tested without a bot.
                    this.game.rateEnabled = true;
                    this.game.rateCategories = command.slice(2, 7);
                    if (which === 'realmid') {
                        this.game.ratePanel.showMidGame(player);
                    } else {
                        this.game.ratePanel.show(player);
                    }
                } else {
                    const index: number = which === 'e' || which === '5' ? 4
                        : which === 'd' || which === '4' ? 3
                        : which === 'c' || which === '3' ? 2
                        : which === 'b' || which === '2' ? 1 : 0;
                    this.game.ratePanel.debugShow(player, index);
                }
            }
        } else if (command[0] === 'ratesubmit') {
            // Debug: submit the shown rating headlessly, so the desync gate can exercise Submit.
            if (this.game.debugMode) {
                this.game.ratePanel.debugSubmit();
            }
        } else if (command[0] === 'exp') {
            // Debug: show the local player's games-played count from the experience save, to check
            // the bump (reach wave 3) and the save round-trip (restart and read it back).
            if (this.game.debugMode) {
                player.sendMessage(`experience: games=${this.game.experience.gamesPlayed(player)}`);
            }
        } else if (command[0] === 'draft') {
            // Debug: drive the hybrid draft headlessly (the harness can't click the frame buttons).
            // -draft starts a random roll, -draft fixed a deterministic one (same set every run, for
            // UI-fidelity baselines), -draftpick <tier 1-9> <option 1-2> selects, -draftok confirms,
            // -draftbuild <tier> <maze> <cornerX> <cornerY> places a drafted tower.
            if (this.game.debugMode) {
                if (command[1] === 'fixed') {
                    this.game.racePicking.startFixedDraft(player);
                } else {
                    this.game.racePicking.PickRaceForPlayerByItem(player, FourCC('I00X'));
                }
            }
        } else if (command[0] === 'draftpick') {
            if (this.game.debugMode && command[1] !== undefined && command[2] !== undefined) {
                this.game.racePicking.onDraftSelect(player, Number(command[1]) - 1, Number(command[2]) - 1);
            }
        } else if (command[0] === 'draftok') {
            if (this.game.debugMode) {
                this.game.racePicking.onDraftConfirm(player);
            }
        } else if (command[0] === 'draftbuild') {
            if (this.game.debugMode && command[1] !== undefined && command[2] !== undefined
                && command[3] !== undefined && command[4] !== undefined) {
                // placeTower expects maze:cornerX:cornerY:tier(0-indexed):keep
                player.placeTower(`${Number(command[2])}:${Number(command[3])}:${Number(command[4])}:${Number(command[1]) - 1}:0`);
            }
        } else if (command[0] === 'host') {
            this.game.hostDetection.report(player);
        } else if (command[0] === 'log') {
            Log.flush();
            player.sendMessage('Log flushed');
        } else if (command[0] === 'buildings' || command[0] === 'towers') {
            if (command[1]) {
                const receiver: number = this.getPlayerIdFromColourName(command[1]);
                const receivingPlayer: Defender | undefined = this.game.players.get(receiver);
                if (receivingPlayer) {
                    if (receivingPlayer.hasHybridRandomed) {
                        for (const tower of receivingPlayer.hybridTowers) {
                            player.sendMessage(GetLocalizedString(tower.name) || '');
                        }
                    } else {
                        player.sendMessage(`${receivingPlayer.getNameWithColour()} has not hybrid randomed.`);

                    }
                } else {
                    player.sendMessage(Util.ColourString(COLOUR_CODES[COLOUR.RED], 'Invalid Colour'));
                }
            } else {
                player.sendMessage('Wrong Usage: -buildings <colour>');
            }
        } else if (command[0] === 'maze') {
            const choice: string = command.length === 2 ? command[1] : '';
            if (choice === 'none') {
                player.setHoloMaze(undefined);
            } else {
                const maze = this.holoMazeFor(player, choice);
                if (maze) {
                    player.setHoloMaze(maze);
                } else {
                    player.sendMessage(
                        'Maze options:\n' +
                        '|cFFFFCC00-maze 1|r: shows a simple sample maze in your lane\n' +
                        '|cFFFFCC00-maze none|r: hides it');
                }
            }
        }
        if (this.game.debugMode) {
            this.handleDebugCommand(player, command, command2);
        }
    }

    /**
     * Debug: every lane's two waypoints are marked by a single tile of white marble in the
     * terrain. This paints that tile at random tile centres in the red lane and restores the
     * ones painted before, so randomised waypoints can be looked at before any checkpoint
     * really moves. Terrain is game state and a chat command runs on every client, so all
     * clients paint the same tiles.
     */
    private paintWaypointTest(count: number, player: Defender): void {
        for (const tile of this.waypointTestTiles) {
            SetTerrainType(tile.x, tile.y, LANE_GROUND_TILE, -1, 1, 0);
        }
        this.waypointTestTiles = [];
        const area: Rectangle = this.game.mapSettings.PLAYER_AREAS[COLOUR.RED];
        for (let i: number = 0; i < count; i++) {
            const x: number = snapToTile(GetRandomReal(area.minX + TILE_SIZE, area.maxX - TILE_SIZE));
            const y: number = snapToTile(GetRandomReal(area.minY + TILE_SIZE, area.maxY - TILE_SIZE));
            SetTerrainType(x, y, WAYPOINT_TILE, -1, 1, 0);
            Log.Info(`Waypoint test tile at ${x}, ${y}, terrain there is now ${DecodeFourCC(GetTerrainType(x, y))}`);
            this.waypointTestTiles.push({x, y});
        }
        PanCameraToTimedForPlayer(player.handle, (area.minX + area.maxX) / 2, (area.minY + area.maxY) / 2, 0);
        player.sendMessage(count > 0
            ? `Painted ${count} waypoint tiles in the red lane; |cffffcc00-wptest 0|r puts the ground back`
            : 'Waypoint test tiles removed');
    }

    /**
     * Debug: paints over the white marble tiles that mark the red lane's two waypoints, and
     * puts them back when run again, so a rolled marker can be judged without the real ones
     * beside it. A marker sits on the tile a checkpoint's centre is a corner of, so the tiles
     * around each checkpoint are searched for one rather than assuming which it is.
     */
    private toggleWaypointMarkers(player: Defender): void {
        if (this.hiddenWaypointTiles.length > 0) {
            for (const tile of this.hiddenWaypointTiles) {
                SetTerrainType(tile.x, tile.y, WAYPOINT_TILE, -1, 1, 0);
            }
            this.hiddenWaypointTiles = [];
            player.sendMessage('The red lane\'s waypoint markers are back');
            return;
        }
        const offsets: number[] = [-TILE_SIZE, 0, TILE_SIZE];
        let checkpoint: CheckPoint | undefined = this.game.worldMap.playerSpawns[COLOUR.RED].spawnOne?.next;
        for (let waypoint: number = 0; waypoint < WAYPOINTS_IN_AREA && checkpoint; waypoint++) {
            const centreX: number = GetRectCenterX(checkpoint.rectangle);
            const centreY: number = GetRectCenterY(checkpoint.rectangle);
            for (const dx of offsets) {
                for (const dy of offsets) {
                    const x: number = snapToTile(centreX + dx);
                    const y: number = snapToTile(centreY + dy);
                    if (GetTerrainType(x, y) === WAYPOINT_TILE) {
                        SetTerrainType(x, y, LANE_GROUND_TILE, -1, 1, 0);
                        this.hiddenWaypointTiles.push({x, y});
                    }
                }
            }
            checkpoint = checkpoint.next;
        }
        player.sendMessage(`Hid ${this.hiddenWaypointTiles.length} waypoint marker tiles in the red lane;`
            + ' |cffffcc00-hidewp|r again puts them back');
    }

    public getPlayerIdFromColourName(color: string): number {
        return Util.COLOUR_IDS[color.toUpperCase()];
    }

    public RepickActions(player: Defender): void {
        const maxGold: number = player.lane === COLOUR.GRAY ? 150 : 100;
        if (player.getGold() > maxGold) {
            player.setGold(maxGold);
        }
        player.setLumber(1);
        // Its towers through their sell bookkeeping, their maze cells freed (destroying the units
        // left them in the player's tower list and the maze's cells blocked)
        player.removeOwnUnits(true);
        // A fresh pick: the same race again, or Hybrid Random after a chosen race
        player.forgetRacePicks();
        this.game.racePicking.cancelDraft(player);
        this.game.raceSelectPanel.open(player);
    }

    public RepickConditions(player: Defender): boolean {
        if (!(this.game.worldMap.gameRoundHandler && this.game.worldMap.gameRoundHandler.currentWave === 1)) {
            return false;
        }
        if (this.game.worldMap.gameRoundHandler && this.game.worldMap.gameRoundHandler.isWaveInProgress) {
            return false;
        }
        if (player.hasHardcoreRandomed) {
            return false;
        }
        if (player.hasHybridRandomed) {
            return false;
        }
        return true;
    }

    public OpenAllSpawns(): void {
        for (const spawn of this.game.worldMap.playerSpawns) {
            spawn.isOpen = true;
        }
    }

    public CloseAllSpawns(): void {
        for (const spawn of this.game.worldMap.playerSpawns) {
            spawn.isOpen = false;
        }
    }

    private giveGoldToPlayer(receivingPlayer: Defender | undefined, player: Defender, amount: number): void {
        if (receivingPlayer) {
            if (player.getGold() >= amount) {
                player.setGold(player.getGold() - amount);
                receivingPlayer.setGold(receivingPlayer.getGold() + amount);
                player.sendMessage(
                    `You've sent ${Util.ColourString('#FFCC00', `${amount}`)} gold to ${receivingPlayer.getNameWithColour()}`);
                receivingPlayer.sendMessage(
                    `You've received ${Util.ColourString('#FFCC00', `${amount}`)} gold from ${player.getNameWithColour()}`);

            } else {
                player.sendMessage('You do not have this much gold');
            }
        } else {
            player.sendMessage(Util.ColourString(COLOUR_CODES[COLOUR.RED], 'Invalid Receiver'));
        }
    }

    private VoteKick(player: Defender, receivingPlayer: Defender): void {
        if (!this.voteKickInProgress) {
            if (player !== receivingPlayer) {
                SendMessage(
                    `${player.getNameWithColour()} has started a votekick for ${receivingPlayer.getNameWithColour()} (say -y to vote)`);
                this.voteKickInProgress = true;
                this.voteAgainstPlayer = receivingPlayer;
                // A fresh vote: the last votekick's votes do not count, and its voters may vote again
                for (let i: number = 0; i < bj_MAX_PLAYER_SLOTS; i++) {
                    this.hasVotedToKick[i] = false;
                }
                this.hasVotedToKick[player.id] = true;
                const number: number = ++this.voteKickNumber;
                this.game.timedEventQueue.AddEvent(new TimedEvent(() => this.VotekickExpire(number), 300, false));

            } else {
                player.sendMessage('You idiot, you cannot stomp your own ass with the front of your own foot.');
                // this.game.timedEventQueue.AddEvent(new TimedEvent(() => this.VotekickExpire(), 30, false));
                // TimerStart(this.voteKickTimer, 30.00, false, () => this.VotekickExpire());
            }
        } else {
            player.sendMessage('There is already a votekick in progress');
        }

    }

    private VotekickExpire(number: number): boolean {
        if (number !== this.voteKickNumber || !this.voteKickInProgress) {
            return true;
        }
        const count: number = this.CountCurrentVotes();
        if (this.voteAgainstPlayer) {
            SendMessage(`Votekick for ${this.voteAgainstPlayer.getNameWithColour()} has ended with ${count} votes`);
        }
        this.voteKickInProgress = false;
        return true;
    }

    private VoteYes(player: Defender): void {
        if (this.voteKickInProgress) {
            if (!this.hasVotedToKick[player.id]) {
                if (!(this.voteAgainstPlayer === player)) {
                    this.hasVotedToKick[player.id] = true;
                    this.CheckVotes();
                } else {
                    player.sendMessage('You can not kick yourself');

                }
            } else {
                player.sendMessage('You have already voted to kick this player');
            }
        } else {
            player.sendMessage('There is no votekick in progress');
        }
    }

    private CheckVotes(): void {
        const currentVotes: number = this.CountCurrentVotes();
        // A majority of the players, the one voted on included: with 3 players 2 votes, with 4 three
        const neededVotes: number = Math.floor(this.game.players.size / 2) + 1;
        const missingVotes: number = neededVotes - currentVotes;
        SyncTrace.note('votekick', `p${this.voteAgainstPlayer?.id} votes=${currentVotes} needed=${neededVotes}`
            + ` players=${this.game.players.size}`);


        if (currentVotes >= neededVotes) {
            if (this.voteAgainstPlayer) {
                this.game.worldMap.playerSpawns[this.voteAgainstPlayer.lane].isOpen = false;

                this.RemoveAllKickedPlayerTowers();
                if (this.game.scoreBoard) {
                    MultiboardSetItemValueBJ(this.game.scoreBoard.board, 1, this.game.scoreBoard.playerRow(this.voteAgainstPlayer.scoreSlot),
                        Util.ColourString(this.voteAgainstPlayer.getColourCode(), '<Kicked>'));
                }
                this.game.players.delete(this.voteAgainstPlayer.id);
                this.game.laneHolders.delete(this.voteAgainstPlayer.lane);
                this.game.grayVacancy.laneVacated(this.voteAgainstPlayer.lane, this.voteAgainstPlayer);

                SendMessage(`Votekick for ${this.voteAgainstPlayer.getNameWithColour()} has succeeded!`);
                SyncTrace.note('votekick', `p${this.voteAgainstPlayer.id} kicked`);
                CustomDefeatBJ(this.voteAgainstPlayer.handle, 'Kicked!');

                // DestroyTimer(this.voteKickTimer);
                this.voteKickInProgress = false;
            }
        } else {
            SendMessage(`You'll need ${missingVotes} more votes to kick`);
        }
    }

    private CountCurrentVotes(): number {
        let count: number = 0;
        for (let i: number = 0; i < this.hasVotedToKick.length; i++) {
            if (this.hasVotedToKick[i]) {
                count++;
            }
        }
        return count;
    }

    private RemoveAllKickedPlayerTowers(): void {
        const grp: group = GetUnitsInRectAll(GetPlayableMapRect()!)!;
        ForGroupBJ(GetUnitsInRectAll(GetPlayableMapRect()!)!, () => this.RemoveKickedPlayerTowers());
        DestroyGroup(grp);
    }

    private RemoveKickedPlayerTowers(): void {
        if (this.IsPickedUnitOwnedByKickedPlayer()) {
            const unit = Unit.fromEnum();
            unit?.destroy();
        }
    }

    private IsPickedUnitOwnedByKickedPlayer(): boolean {
        if (!this.voteAgainstPlayer) {
            return false;
        }

        const unit = Unit.fromEnum();
        if (!(unit?.owner.id === this.voteAgainstPlayer.id)) {
            return false;
        }

        return unit.typeId !== FourCC('h03S');


    }

    private DrawRect(rectangle: Rectangle): void {
        const x1: number = rectangle.minX;
        const y1: number = rectangle.minY;
        const x2: number = rectangle.maxX;
        const y2: number = rectangle.maxY;

        const imagePath: string = 'ReplaceableTextures\\Splats\\SuggestedPlacementSplat.blp';


        const sfx: Image[] = [];
        for (let x: number = x1; x < x2; x = x + 16) {
            sfx.push(new Image(imagePath, 96, x, y1, 0.00));
        }

        for (let y: number = y1; y < y2; y = y + 16) {
            sfx.push(new Image(imagePath, 96, x2, y, 0.00));
        }

        for (let x: number = x1; x < x2; x = x + 16) {
            sfx.push(new Image(imagePath, 96, x, y2, 0.00));
        }
        for (let y: number = y1; y < y2; y = y + 16) {
            sfx.push(new Image(imagePath, 96, x1, y, 0.00));
        }
        this.drawings.push(sfx);
        sfx.forEach((img: Image) => {
            img.SetImageRenderAlways(true);
            img.visible = true;
        });
    }

    private DrawMaze(maze: Maze): void {
        const x1: number = maze.minX;
        const y1: number = maze.minY;
        const x2: number = maze.maxX;
        const y2: number = maze.maxY;

        const imagePath: string = 'ReplaceableTextures\\Splats\\SuggestedPlacementSplat.blp';


        const sfx: Image[] = [];
        for (let x: number = x1; x < x2; x = x + 72) {
            sfx.push(new Image(imagePath, 96, x, y1, 0.00));
        }

        for (let y: number = y1; y < y2; y = y + 72) {
            sfx.push(new Image(imagePath, 96, x2, y, 0.00));
        }

        for (let x: number = x1; x < x2; x = x + 72) {
            sfx.push(new Image(imagePath, 96, x, y2, 0.00));
        }
        for (let y: number = y1; y < y2; y = y + 72) {
            sfx.push(new Image(imagePath, 96, x1, y, 0.00));
        }
        this.drawings.push(sfx);
        sfx.forEach((img: Image) => {
            img.SetImageRenderAlways(true);
            img.visible = true;
        });
    }

    private drawPoint(player: Defender): void {
        let playerSpawnId: number | undefined;
        // Find which maze belongs to the player
        // for (let i: number = 0; i < this.game.mapSettings.PLAYER_AREAS.length; i++) {
        //     if (this.game.mapSettings.PLAYER_AREAS[i].ContainsUnit(player.builders[0])) {
        //         playerSpawnId = i;
        //         break;
        //     }
        // }
        //
        // if (playerSpawnId === undefined) {
        //     Log.Debug('Could not find player maze');
        //     return;
        // }

        const playerMouseX = player.mouseX;
        const playerMouseY = player.mouseY;
        const imagePath: string = 'ReplaceableTextures\\Splats\\SuggestedPlacementSplat.blp';

        // const img: Image = new Image(imagePath, 128, player.mouseX-32, player.mouseY-32, 0.00);
        // img.setColour(255, 255, 255, 153);
        // img.SetImageRenderAlways(true);
        // img.ShowImage(true);
        // this.points.push(img);
        const effect = Effect.create('units\\nightelf\\Chimaera\\Chimaera', playerMouseX, playerMouseY);
        effect?.setColor(128, 128, 128);
        effect?.setAlpha(153);
        effect?.setYaw(Deg2Rad(270));
        effect?.setTimeScale(0.01);


        // const maze: Maze = this.game.worldMap.playerMazes[playerSpawnId];
        // const imagePath: string = 'ReplaceableTextures\\Splats\\SuggestedPlacementSplat.blp';
        //
        // // Draw grid points at cell centers
        // for (let x: number = 0; x < maze.width; x++) {
        //     for (let y: number = 0; y < maze.height; y++) {
        //         const xPos = maze.minX + (x * 64) + 32; // Add 32 to center in cell
        //         const yPos = maze.minY + (y * 64) + 32; // Add 32 to center in cell
        //         const img: Image = new Image(imagePath, 64, xPos, yPos, 0.00);
        //
        //         img.setColour(0, 0, 255, 153);
        //         img.SetImageRenderAlways(true);
        //         img.ShowImage(true);
        //         this.points.push(img);
        //     }
        // }
        //
        // player.sendMessage(`Maze dimensions: ${maze.width}x${maze.height}`);
    }


    private DestroyDrawings(): void {
        for (const drawing of this.drawings) {
            for (const sfx of drawing) {
                sfx.Destroy();
            }
        }
        for (const sfx of this.points) {
            sfx.Destroy();
        }
        this.drawings = [];
        this.points = [];
    }

    //
    // private TestUi(): void {
    //     // const fh: framehandle = BlzCreateSimpleFrame('TestPanel', BlzGetOriginFrame(ORIGIN_FRAME_GAME_UI, 0), 0);
    //     // // const fh: framehandle = BlzGetFrameByName('SimpleUnitStatsPanel', 0);
    //     // // BlzFrameClearAllPoints(fh);
    //     // BlzFrameSetSize(fh, 0.1, 0.1);
    //     //
    //     // BlzFrameSetAbsPoint(fh, FRAMEPOINT_CENTER, 0.4, 0.3);
    //     // Log.Debug(ToString(GetHandleId(fh)));
    //     // // BlzFrameSetPoint(fh, FRAMEPOINT_TOP, BlzGetOriginFrame(ORIGIN_FRAME_GAME_UI, 0), FRAMEPOINT_TOP, 0, -0.3);
    //     // // Log.Debug(ToString(BlzFrameGetValue(fh)));
    //     // // BlzFrameSetAbsPoint(fh, FRAMEPOINT_TOP, 0.0, 0.1);
    //     // // BlzFrameSetValue(fh, 100);
    //     // // BlzFrameSetText(BlzGetFrameByName('MyBarText', 0), '');
    //     // // BlzFrameSetTexture(BlzGetFrameByName('MyBarBackground', 0), 'Replaceabletextures\\CommandButtons\\BTNHeroDeathKnight.blp', 0, true);
    //     // // BlzFrameSetTexture(fh, 'Replaceabletextures\\CommandButtons\\BTNArthas.blp', 0, false);
    //     // // BlzFrameSetSize(fh, 0.02, 0.02);
    //     // // TimerStart(CreateTimer(), 0.08, true, () => this.ChangeUI());
    // }
    //
    //
    // private ChangeUI(): void {
    //     const fh: framehandle = BlzGetFrameByName('MyBar', 0);
    //     BlzFrameSetValue(fh, BlzFrameGetValue(fh) + GetRandomReal(-3, 3));
    //
    // }
    private TestTimeout(): void {
        this.game.timedEventQueue.AddEvent(new TimedEvent(() => this.Timeout(), 20, false));
    }

    private Timeout(): boolean {
        Log.Debug('Hello world');
        return true;
    }

    private MazeToString(maze: Walkable[][]): void {
        let output: string = '[';
        Preload(`{"logevent":}`);
        for (let i: number = 0; i < maze.length; i++) {
            if (i === maze.length - 1) {
                Preload(`"${Util.ArraysToString(maze[i])}"`);
                continue;
            }
            Preload(`"${Util.ArraysToString(maze[i])}"`);
        }
    }
}
