import { CreepAbility } from './specs/CreepAbility';
import { FinalDamageModificationCreepAbility } from './specs/FinalDamageModificationCreepAbility';
import {Unit} from "w3ts";

export class WalkItOff extends CreepAbility implements FinalDamageModificationCreepAbility {
    constructor(abilityUnit: Unit) {
        super('A01T', abilityUnit);
    }

    // Did nothing before, for two reasons: it looked for buff B01H (the Vampiric Aura's, not its own),
    // and it lowered udg_DamageEventAmount from an AttackAction (onHit), after the final damage was
    // already decided, so the change was never applied. Now it runs as a final-damage modifier, like
    // Divine Shield, and recognises the creep by its own ability (A01T) rather than a buff.
    public ModifyFinalDamage(): void {
        if (!this.game || !this.game.worldMap.gameRoundHandler) {
            return;
        }
        const target: unit | undefined = this.game.gameDamageEngineGlobals.udg_DamageEventTarget;
        if (!target) {
            return;
        }
        if (GetUnitAbilityLevel(target, this.GetID()) <= 0) {
            return;
        }
        if (!(GetUnitMoveSpeed(target) < GetUnitDefaultMoveSpeed(target))) {
            return;
        }
        this.game.gameDamageEngineGlobals.udg_DamageEventAmount *= (1.00 - 0.50 * (this.game.worldMap.gameRoundHandler.currentWave + 1) * 0.01);
    }

}
