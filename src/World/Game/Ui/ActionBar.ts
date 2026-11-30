/**
 * All credits to Runi95 for 99% of the work of these modules
 */

import { AbstractActionButton } from './Buttons/AbstractActionButton';
import { WarcraftMaul } from '../../WarcraftMaul';
import { ExampleMaze } from './Buttons/ExampleMaze';
import { ClaimButton } from './Buttons/ClaimButton';
import { HybridBuildButton } from './Buttons/HybridBuildButton';
import { RaceSelectButton } from './Buttons/RaceSelectButton';
import { RangeCheckButton } from './Buttons/RangeCheckButton';
import { RecipeBookButton } from './Buttons/RecipeBookButton';
import {Frame} from "w3ts";
import {Defender} from '../../Entity/Players/Defender';
import {createBackdrop, uiRoot} from './Frames';
import {BUTTON_PITCH, BUTTON_SIZE, RAIL_CENTER_X, RAIL_CENTER_Y, RAIL_HEIGHT, RAIL_PADDING} from './ActionBarLayout';

// Design handoff "Action bar, full rail": a rail on the console ledge, 0.042 tall, holding
// the buttons at 0.026 on a 0.032 pitch as one cluster: the six buttons, a divider, and
// a reserved well. The rail is sized to the cluster plus padding and centred above the
// console (anchoring it to the minimap and inventory frames collapsed it to a line).
const BUTTON_COUNT = 6;
const RESERVED_WELLS = 1;
// Extra room either side of the divider
const DIVIDER_GAP = 0.006;
const WELL_TEXTURE = 'uiImport\\CommandButtons\\frame-icon.dds';
const DIVIDER_TEXTURE = 'Textures\\White.blp';

export class ActionBar {
    private readonly game: WarcraftMaul;
    private readonly rail: Frame;
    private readonly buttons: AbstractActionButton[] = [];
    private readonly hybridBuild: HybridBuildButton;
    private readonly recipeBook: RecipeBookButton;
    // Exposed so the experience save can auto-show the sample maze and light this button.
    public exampleMaze!: ExampleMaze;

    constructor(game: WarcraftMaul) {
        this.game = game;
        // The game's recessed control backdrop (EscMenuTemplates, loaded through our TOC)
        this.rail = Frame.createType('actionbarRail', uiRoot(), 0, 'BACKDROP', 'EscMenuControlBackdropTemplate')!;
        this.rail.setSize(ActionBar.clusterSpan() + 2 * RAIL_PADDING, RAIL_HEIGHT);
        this.rail.setAbsPoint(FRAMEPOINT_CENTER, RAIL_CENTER_X, RAIL_CENTER_Y);

        this.hybridBuild = this.initializeButtons();
        // Only a hybrid random player has a build menu; the button appears when they random
        this.hybridBuild.setVisible(false);
        const span = ActionBar.clusterSpan();
        this.recipeBook = new RecipeBookButton(game, this.rail, -span / 2 + BUTTON_PITCH / 2 + 5 * BUTTON_PITCH, BUTTON_SIZE, 5);
        this.buttons.push(this.recipeBook);
        // Only an Elementalist has a recipe book; the button appears when they pick the race
        this.recipeBook.setVisible(false);
    }

    /** Shows the recipe book button on that player's client. */
    public showRecipeBook(player: Defender): void {
        if (player.isLocal()) {
            this.recipeBook.setVisible(true);
        }
    }

    /** Shows the hybrid build button on that player's client. */
    public showHybridBuild(player: Defender): void {
        if (player.isLocal()) {
            this.hybridBuild.setVisible(true);
        }
    }

    /** Width of the button cluster: the buttons, the divider's room, the reserved wells. */
    private static clusterSpan(): number {
        return (BUTTON_COUNT + RESERVED_WELLS) * BUTTON_PITCH + 2 * DIVIDER_GAP;
    }

    private initializeButtons(): HybridBuildButton {
        // Cluster layout in pitches, centred: buttons 0..5 (5, the recipe book, is made by the
        // constructor), divider, the well
        const span = ActionBar.clusterSpan();
        const first = -span / 2 + BUTTON_PITCH / 2;
        const offset = (index: number): number => first + index * BUTTON_PITCH + (index >= BUTTON_COUNT ? 2 * DIVIDER_GAP : 0);

        this.exampleMaze = new ExampleMaze(this.game, this.rail, offset(0), BUTTON_SIZE, 0);
        this.buttons.push(this.exampleMaze);
        this.buttons.push(new ClaimButton(this.game, this.rail, offset(1), BUTTON_SIZE, 1));
        const hybridBuild = new HybridBuildButton(this.game, this.rail, offset(2), BUTTON_SIZE, 2);
        this.buttons.push(hybridBuild);
        this.buttons.push(new RaceSelectButton(this.game, this.rail, offset(3), BUTTON_SIZE, 3));
        this.buttons.push(new RangeCheckButton(this.game, this.rail, offset(4), BUTTON_SIZE, 4));

        const divider = createBackdrop('actionbarDivider', this.rail, DIVIDER_TEXTURE);
        divider.setSize(0.001, BUTTON_SIZE);
        divider.setPoint(FRAMEPOINT_CENTER, this.rail, FRAMEPOINT_CENTER,
            first + BUTTON_COUNT * BUTTON_PITCH - BUTTON_PITCH / 2 + DIVIDER_GAP, 0);
        divider.setAlpha(110);

        // Reserved wells: empty frames, dimmed, where the next buttons go
        for (let i = 0; i < RESERVED_WELLS; i++) {
            const well = createBackdrop(`actionbarReserved${i}`, this.rail, WELL_TEXTURE);
            well.setSize(BUTTON_SIZE, BUTTON_SIZE);
            well.setPoint(FRAMEPOINT_CENTER, this.rail, FRAMEPOINT_CENTER, offset(BUTTON_COUNT + i), 0);
            well.setAlpha(107);
        }
        return hybridBuild;
    }
}
