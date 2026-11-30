// types/draft.ts

import type {
    AnyDraftPosition, CharacterStat,
    DraftCharacter,
    DraftPosition, DynamicDuoTier,
} from "@/data/draftCharacters";
import {Ascension} from "@/data/draftLogic";

export type DraftPick = {
    character: DraftCharacter;
    position: AnyDraftPosition;

    basePower: number;
    power: number;
    grade: string;

    hasSynergy?: boolean;

    ascensionBonus?: number;
    disruptionPenalty?: number;
    wildcardStats?: CharacterStat[];

    hasDynamicDuo?: boolean;

    dynamicDuoBonus?: number;

    dynamicDuoTier?:
        DynamicDuoTier | null;

    dynamicDuoPartnerId?:
        string | null;
};

export type DraftResult = {
    picks: DraftPick[];

    totalPower: number;
    averagePower: number;
    grade: string;

    ascension?: {
        name: string;
        description: string;
        totalBonus: number;
    };

    isNewHighScore: boolean;
};