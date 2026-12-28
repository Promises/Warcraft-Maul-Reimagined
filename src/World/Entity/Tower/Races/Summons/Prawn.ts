import { Tower } from '../../Specs/Tower';
import { GenericAutoAttackTower } from '../../Specs/GenericAutoAttackTower';
import { SellActionTower } from '../../Specs/SellActionTower';
import { Unit } from 'w3ts';

export class Prawn extends Tower implements GenericAutoAttackTower, SellActionTower {

    // Water Spray (A086) shares the attack's 0.25 s cooldown, so ordering the Prawn itself to cast it
    // every attack ate the shot that would have landed her 1000 damage - her own attack never hit. A
    // kept dummy casts the spray instead, leaving her attack uninterrupted. ONE dummy per Prawn, reused:
    // making or losing a unit drops the player's damage auras for 0.1 s, and she attacks four times a
    // second. It is a locust (u008), so it never blocks the maze, and it dies with her (SellAction,
    // reached by sale, upgrade and owner change through Tower.Sell()).
    private sprayDummy?: Unit;

    public GenericAttack(): void {
        const attacked = Unit.fromEvent();
        if (!attacked) {
            return;
        }
        if (!this.sprayDummy) {
            this.sprayDummy = Unit.create(this.owner, FourCC('u008'), this.unit.x, this.unit.y, bj_UNIT_FACING);
            this.sprayDummy?.addAbility(FourCC('A086'));
        }
        // Follow the tower (a Prawn can be relocated); repositioning a locust costs no aura blip.
        if (this.sprayDummy) {
            this.sprayDummy.x = this.unit.x;
            this.sprayDummy.y = this.unit.y;
            this.sprayDummy.issueOrderAt('carrionswarm', attacked.x, attacked.y);
        }
    }

    public SellAction(): void {
        this.sprayDummy?.destroy();
        this.sprayDummy = undefined;
    }

}
