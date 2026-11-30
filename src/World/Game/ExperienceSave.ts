import {SavePart} from './Saves';
import {BitReader, BitWriter} from '../../lib/Save/Bits';
import {WarcraftMaul} from '../WarcraftMaul';
import {Defender} from '../Entity/Players/Defender';
import {SyncTrace} from '../../lib/SyncTrace';
import {createSampleMaze} from '../Holograms/SampleMazes';

/** A new player sees the sample maze automatically for their first few games. */
const AUTO_SHOW_BELOW = 5;
/** Counted once per game, when the player is still present as this wave spawns. */
const BUMP_WAVE = 3;

/**
 * Save section 2 ("experience"): how many games the player has finished (wave 3 reached while they
 * were still in). While that is below AUTO_SHOW_BELOW, the sample maze is shown for them on load, so
 * newcomers get a starting hint without the host bot's help. Section ids are never reused; an old
 * save without section 2 reads as 0 (see docs/save-format.md). Counting at wave 3 rather than at
 * load skips instant leavers; the owner's client writes the bumped save the next second, so a later
 * leave does not lose it.
 */
export class ExperienceSave implements SavePart {
    public readonly section = 2;
    // games finished, per player id; filled on load, bumped once at BUMP_WAVE
    private readonly games: Map<number, number> = new Map<number, number>();
    // players already counted this game, so the bump fires once each
    private readonly bumped: Set<number> = new Set<number>();

    constructor(private readonly game: WarcraftMaul) {
        game.saves.register(this);
    }

    public gamesPlayed(player: Defender): number {
        return this.games.get(player.id) ?? 0;
    }

    public load(player: Defender, reader: BitReader | undefined): void {
        const played: number = reader ? reader.smart() : 0;
        this.games.set(player.id, played);
        // Deterministic on every client, for the desync trace.
        if (played < AUTO_SHOW_BELOW) {
            SyncTrace.note('maze', `p${player.id} auto games=${played}`);
        }
        if (!player.isLocal()) {
            return;
        }
        // Telemetry: each player's own client reports its count; the bot attributes it by sender.
        this.game.playerSync.send('exp', `games:${played}`);
        if (played < AUTO_SHOW_BELOW) {
            this.autoShowSampleMaze(player);
        }
    }

    public save(player: Defender, writer: BitWriter): void {
        writer.smart(this.games.get(player.id) ?? 0);
    }

    /** Called as each wave spawns (every client); at BUMP_WAVE, counts every player still present. */
    public onWaveStart(wave: number): void {
        if (wave !== BUMP_WAVE) {
            return;
        }
        for (const player of this.game.players.values()) {
            if (this.bumped.has(player.id)) {
                continue;
            }
            this.bumped.add(player.id);
            this.games.set(player.id, (this.games.get(player.id) ?? 0) + 1);
            // The owner's client writes the file; a no-op on everyone else's.
            this.game.saves.changed(player);
        }
    }

    /** Local-only visual: show the lane's first sample maze and light the maze button. */
    private autoShowSampleMaze(player: Defender): void {
        const maze = createSampleMaze(this.game, player.lane, 0);
        if (!maze) {
            return;
        }
        // Through setHoloMaze so the maze button's own next/hide cycle still works.
        player.setHoloMaze(maze);
        this.game.actionBar.exampleMaze.setIcon(true);
        player.sendMessage('Sample maze shown (your first games). Click the maze button to cycle or hide it.');
    }
}
