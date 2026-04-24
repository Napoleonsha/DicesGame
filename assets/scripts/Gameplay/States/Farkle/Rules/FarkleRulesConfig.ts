import { _decorator } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('FarkleRulesConfig')
export class FarkleRulesConfig {

    @property
    singleOneScore = 100;

    @property
    singleFiveScore = 50;

    @property
    smallStraightScore = 1000;

    @property
    bigStraightScore = 1500;

    @property
    threePairsScore = 1500;

    @property
    twoTripletsScore = 2500;

    @property
    fourOfKindScore = 0; 

    @property
    fiveOfKindScore = 0;

    @property
    sixOfKindScore = 0;

    @property
    threeOfKind1 = 1000;
    @property
    threeOfKind2 = 200;
    @property
    threeOfKind3 = 300;
    @property
    threeOfKind4 = 400;
    @property
    threeOfKind5 = 500;
    @property
    threeOfKind6 = 600;

    getThreeOfKindScore(value: number) {
        switch (value) {
            case 1: return this.threeOfKind1;
            case 2: return this.threeOfKind2;
            case 3: return this.threeOfKind3;
            case 4: return this.threeOfKind4;
            case 5: return this.threeOfKind5;
            case 6: return this.threeOfKind6;
        }
        return 0;
    }

    getMultipleOfKindScore(value: number, count: number): number {
        const base = this.getThreeOfKindScore(value);
        if (count <= 3) return base;
        return base * Math.floor(count / 3) + this.getThreeOfKindScore(value) * (count % 3 > 0 ? 1 : 0);
    }
}