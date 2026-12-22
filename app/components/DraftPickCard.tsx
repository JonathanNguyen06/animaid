"use client";

import type { ReactNode } from "react";

import GradeEffectWrap from "@/app/components/GradeEffectWrap";
import { getGradeStyle } from "@/data/draftLogic";
import { draftCharacters } from "@/data/draftCharacters";


const characterById = new Map(
    draftCharacters.map((character) => [character.id, character])
);

/**
 * Saved lineups (high scores, past matches) store the image URL that was
 * current when they were saved. Some of those are old remote MyAnimeList
 * URLs, and cross-origin images render black inside the S+ flame effect
 * (it redraws the card into a canvas). Swap any remote URL for the
 * character's current local image when we know the character.
 */
function resolveImageUrl(character: DraftPickCardData["character"]) {
    const stored = character.imageUrl;

    if (stored && !/^https?:\/\//.test(stored)) {
        return stored;
    }

    const current = character.id ? characterById.get(character.id) : undefined;

    return current?.imageUrl ?? current?.imageUrls?.[0] ?? stored;
}


/**
 * The minimal shape every draft mode's pick already satisfies
 * (solo, daily, multiplayer, and the saved high-score lineup).
 */
export type DraftPickCardData = {
    position: string;
    power: number;
    grade: string;
    character: {
        id?: string;
        name: string;
        anime: string;
        imageUrl?: string;
    };
    hasSynergy?: boolean;
    hasDynamicDuo?: boolean;
    dynamicDuoTier?: string | null;
    dynamicDuoBonus?: number;
};


export function isEliteGrade(grade: string | null | undefined) {
    return grade === "S" || grade === "S+" || grade === "U";
}


/**
 * How far (px) the grade effect may draw outside the card before it is
 * clipped. The defaults match the standard lineup slot: `p-3` padding on the
 * sides and bottom, and the position label + `mt-3` gap above the card.
 * That keeps S / S+ / U effects inside their own slot instead of spilling
 * over neighbouring cards.
 */
export type EffectBleed = {
    top: number;
    side: number;
    bottom: number;
};

export const SLOT_EFFECT_BLEED: EffectBleed = { top: 44, side: 12, bottom: 12 };
export const COMPACT_SLOT_EFFECT_BLEED: EffectBleed = { top: 32, side: 8, bottom: 8 };

const CARD_RADIUS = 16;

const sizeStyles = {
    md: {
        info: "p-4 lg:p-5",
        badge: "mb-2 text-[10px]",
        name: "text-lg lg:text-xl",
        anime: "text-xs lg:text-sm",
        gradeRow: "mt-3",
        grade: "text-3xl lg:text-4xl",
        power: "text-xl",
        powerLabel: "text-[9px]",
    },
    sm: {
        info: "p-3",
        badge: "mb-1 text-[8px]",
        name: "text-base",
        anime: "text-[10px]",
        gradeRow: "mt-1",
        grade: "text-2xl",
        power: "text-lg",
        powerLabel: "text-[7px]",
    },
} as const;


export default function DraftPickCard({
                                          pick,
                                          className = "h-[255px]",
                                          size = "md",
                                          power,
                                          showPower = true,
                                          bleed = size === "sm" ? COMPACT_SLOT_EFFECT_BLEED : SLOT_EFFECT_BLEED,
                                      }: {
    pick: DraftPickCardData;
    /** Sizing / spacing of the card box itself, e.g. "mt-3 h-[255px]". */
    className?: string;
    size?: keyof typeof sizeStyles;
    /** Custom power node (e.g. an animated counter). Defaults to pick.power. */
    power?: ReactNode;
    showPower?: boolean;
    bleed?: EffectBleed;
}) {
    const gradeStyle = getGradeStyle(pick.grade);
    const elite = isEliteGrade(pick.grade);
    const s = sizeStyles[size];
    const imageUrl = resolveImageUrl(pick.character);

    const showDuo =
        Boolean(pick.hasDynamicDuo && pick.dynamicDuoTier && (pick.dynamicDuoBonus ?? 0) > 0);

    const card = (
        <div
            className={`
                relative
                h-full
                w-full
                overflow-hidden
                rounded-2xl
                border-2
                bg-black
                transition
                ${
                    elite
                        ? "border-transparent !shadow-none !ring-0"
                        : showDuo
                            ? "border-yellow-300 shadow-[0_0_20px_rgba(250,204,21,0.45)]"
                            : pick.hasSynergy
                                ? "border-pink-300 shadow-[0_0_18px_rgba(244,114,182,0.5)]"
                                : gradeStyle.border
                }
            `}
        >
            {imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                    src={imageUrl}
                    alt={pick.character.name}
                    draggable={false}
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[50%_20%]"
                />
            ) : (
                <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-purple-950 via-black to-pink-950">
                    <span className="text-5xl font-black text-white/20">
                        {pick.character.name[0] ?? "?"}
                    </span>
                </div>
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

            <div className={`absolute bottom-0 left-0 right-0 text-left ${s.info}`}>
                {pick.hasSynergy && !showDuo && (
                    <p className={`${s.badge} font-black uppercase tracking-widest text-pink-300`}>
                        Series Link
                    </p>
                )}

                {showDuo && (
                    <p className={`${s.badge} font-black uppercase tracking-widest text-yellow-200 drop-shadow-[0_0_8px_rgba(250,204,21,0.5)]`}>
                        ⚡ {pick.dynamicDuoTier} Duo +{pick.dynamicDuoBonus}
                    </p>
                )}

                <h3 className={`truncate font-black leading-tight text-white drop-shadow ${s.name}`}>
                    {pick.character.name}
                </h3>

                <p className={`mt-0.5 truncate font-medium text-white/65 ${s.anime}`}>
                    {pick.character.anime}
                </p>

                <div className={`flex items-end justify-between gap-3 ${s.gradeRow}`}>
                    {/* px/pb keep italic + clipped-gradient grades (U, S+) from being cut off */}
                    <p className={`inline-block w-fit px-1 pb-1 font-black italic leading-none ${s.grade} ${gradeStyle.grade}`}>
                        {pick.grade}
                    </p>

                    {showPower && (
                        <div className="shrink-0 text-right">
                            <p className={`font-black leading-none text-white ${s.power}`}>
                                {power ?? pick.power}
                            </p>

                            <p className={`mt-1 font-black uppercase tracking-widest text-white/35 ${s.powerLabel}`}>
                                Power
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );

    if (!elite) {
        return (
            <div className={`relative w-full ${className}`}>
                {card}
            </div>
        );
    }

    /*
     * Elite grades: the effect canvases draw far outside the card (flames
     * rise ~140px, electric / star overlays reach 64–80px). Wrap them in a
     * clipping window that is only `bleed` px bigger than the card, so the
     * aura stays inside the card's own slot.
     */
    return (
        <div className={`relative w-full ${className}`}>
            <div
                className="pointer-events-none absolute overflow-hidden rounded-[22px]"
                style={{
                    top: -bleed.top,
                    left: -bleed.side,
                    right: -bleed.side,
                    bottom: -bleed.bottom,
                }}
            >
                <div
                    className="pointer-events-auto absolute"
                    style={{
                        top: bleed.top,
                        left: bleed.side,
                        right: bleed.side,
                        bottom: bleed.bottom,
                    }}
                >
                    <GradeEffectWrap
                        grade={pick.grade}
                        radius={CARD_RADIUS}
                        compact
                        className="relative h-full w-full"
                    >
                        {card}
                    </GradeEffectWrap>
                </div>
            </div>
        </div>
    );
}
