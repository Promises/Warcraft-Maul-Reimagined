import { Tower } from '../../Specs/Tower';
import { AttackActionTower } from '../../Specs/AttackActionTower';
import {Util} from "../../../../../lib/translators";
import {Unit} from "w3ts";

export class StormPandaren extends Tower implements AttackActionTower {
    public AttackAction(): void {
        const u: unit | undefined = this.game.gameDamageEngineGlobals.udg_DamageEventSource;
        if (u === this.unit.handle) {
            const randomInt: number = Util.RandomInt(1, 6);
            const target = Unit.fromHandle(this.game.gameDamageEngineGlobals.udg_DamageEventTarget);
            if (!target) {
                return;
            }
            const tempUnit = Unit.create(this.owner, FourCC('u008'), this.unit.x, this.unit.y, bj_UNIT_FACING);
            tempUnit?.applyTimedLife(FourCC('BTLF'), 3.00);
            switch (randomInt) {
                case 1:
                    tempUnit?.addAbility(FourCC('A078')); // Dazzle
                    tempUnit?.issueOrderAt('clusterrockets', target.x, target.y);
                    break;
                case 2: {
                    // A00F is a Storm Bolt (single-target stun), not the Flame Strike the tooltip
                    // promises, so 'flamestrike' never fired. A09N is a real Flame Strike, but at its
                    // own numbers far too strong for him (~16000 a creep). Tone it down on THIS dummy's
                    // instance only - the Void Cult's A09N is untouched - to ~450 over ~1s, area 225,
                    // range 700, in line with his other rolls. Set before the order.
                    tempUnit?.addAbility(FourCC('A09N')); // Flame Strike (toned down per-instance below)
                    if (tempUnit) {
                        const flameStrike = BlzGetUnitAbility(tempUnit.handle, FourCC('A09N'));
                        if (flameStrike) {
                            const setReal = (code: string, value: number): void => {
                                const field = ConvertAbilityRealLevelField(FourCC(code));
                                if (field) {
                                    BlzSetAbilityRealLevelField(flameStrike, field, 0, value);
                                }
                            };
                            setReal('Hfs1', 100); // damage per 0.25s interval (was 400)
                            setReal('Hfs3', 50);  // secondary damage (was 200)
                            BlzSetAbilityRealLevelField(flameStrike, ABILITY_RLF_DURATION_HERO, 0, 1.0);   // was 10
                            BlzSetAbilityRealLevelField(flameStrike, ABILITY_RLF_DURATION_NORMAL, 0, 1.0); // was 10
                            BlzSetAbilityRealLevelField(flameStrike, ABILITY_RLF_CAST_RANGE, 0, 700);      // was 400
                            BlzSetAbilityRealLevelField(flameStrike, ABILITY_RLF_AREA_OF_EFFECT, 0, 225);  // was 400
                        }
                    }
                    tempUnit?.issueOrderAt('flamestrike', target.x, target.y);
                    break;
                }
                case 3:
                    tempUnit?.addAbility(FourCC('A02N')); // Impale
                    tempUnit?.issueOrderAt('impale', target.x, target.y);
                    break;
                case 4:
                    tempUnit?.addAbility(FourCC('A02M')); // Carrion Swarm
                    tempUnit?.issueOrderAt('carrionswarm', target.x, target.y);
                    break;
                case 5:
                    tempUnit?.addAbility(FourCC('A08P')); // Rain of Fire
                    tempUnit?.issueOrderAt('rainoffire', target.x, target.y);
                    break;
                default:
                    // Fan of Knives is a no-target spell: ordered at a point it never cast. It strikes
                    // around the dummy, which stands at the tower.
                    tempUnit?.addAbility(FourCC('A00J')); // Fan of Knives
                    tempUnit?.issueImmediateOrder('fanofknives');
                    break;
            }
        }
    }

}
