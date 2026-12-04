"use client";
import {useEffect, useMemo, useState, type ReactNode,} from "react";
import {useParams, useRouter,} from "next/navigation";
import {onAuthStateChanged, type User,} from "firebase/auth";
import {auth,} from "@/lib/firebase";
import {
    beginDraftRematchIfReady,
    completeDraftMatch, getDraftPlayerState, getFinalMultiplayerMatchPicks, getFinalMultiplayerPicks,
    listenToDraftMatch,
    prepareDraftRematch,
    requestDraftRematch, saveDraftMatchHistory, startDraftRematchIfReady,
} from "@/lib/multiplayerDraft";
import {draftCharacters, DynamicDuoTier, type DraftPosition,} from "@/data/draftCharacters";
import {
    draftPositions,
    ascensionInfo,
    getDraftPickGrade,
    getPowerPositionMatchupPoints,
    getLetterGrade, disruptionInfo, getGradeStyle, getPositionIcon,
} from "@/data/draftLogic";
import type {DraftMatch, MultiplayerDraftPlayerState,} from "@/types/multiplayerDraft";
import {RevealProgressBar} from "@/app/components/RevealProgressBar";
import {RollingPower} from "@/app/components/RollingPower";
import GradeEffectWrap from "@/app/components/GradeEffectWrap";

type MultiplayerRevealPhase =
    | "intro"
    | "ascension"
    | "disruption"
    | "matchups"
    | "final";

type MatchupEffectStage =
    | "initial"
    | "ascension"
    | "disruption"
    | "power-position"
    | "resolved";

type MatchupOutcome =
    | "win"
    | "loss"
    | "tie";

function getDynamicDuoBadgeStyle(
    tier: DynamicDuoTier
) {
    switch (tier) {
        case "Linked":
            return `
                border-cyan-300/25
                bg-cyan-500/20
                text-cyan-200
            `;

        case "Iconic":
            return `
                border-fuchsia-300/25
                bg-fuchsia-500/20
                text-fuchsia-200
            `;

        case "Dynamic":
            return `
                border-yellow-300/30
                bg-yellow-500/20
                text-yellow-200
                shadow-[0_0_14px_rgba(250,204,21,0.15)]
            `;
    }
}

function isEliteGrade(grade: string | null) {
    return (
        grade === "S" ||
        grade === "S+" ||
        grade === "U"
    );
}

function StableGradeFrame({
                              grade,
                              radius,
                              className = "",
                              cardClassName = "",
                              children,
                          }: {
    grade: string;
    radius: number;
    className?: string;
    cardClassName?: string;
    children: ReactNode;
}) {
    const style = getGradeStyle(grade);
    const elite = isEliteGrade(grade);

    const effectFrameClass =
        grade === "U"
            ? "absolute -inset-[10px] sm:-inset-[14px]"
            : "absolute inset-0";

    return (
        <div
            className={`
                relative
                overflow-visible
                ${grade === "U" ? "z-30" : ""}
                ${className}
            `}
        >
            {elite && (
                <div
                    className={`
                        pointer-events-none
                        z-20
                        overflow-visible
                        ${effectFrameClass}
                    `}
                >
                    <GradeEffectWrap
                        grade={grade}
                        radius={radius}
                        className="relative h-full w-full overflow-visible"
                    >
                        <div className="h-full w-full" />
                    </GradeEffectWrap>
                </div>
            )}

            <div
                className={`
                    absolute
                    inset-0
                    z-10
                    h-full
                    w-full
                    overflow-hidden
                    border-2
                    bg-black

                    ${
                        elite
                            ? "border-transparent !shadow-none !ring-0"
                            : style.border
                    }

                    ${cardClassName}
                `}
            >
                {children}
            </div>
        </div>
    );
}

function hasPowerPositionRevealEffect(
    position: string | null
) {
    return (
        position === "Decoy"
    );
}

function HiddenPortraitCard({
                                side,
                            }: {
    side:
        | "you"
        | "opponent";
}) {
    return (
        <div
            className={`
                relative
                aspect-[2/3]
                overflow-hidden
                rounded-2xl
                border
                bg-black/50

                ${
                side === "you"
                    ? "border-pink-500/15"
                    : "border-purple-500/15"
            }
            `}
        >
            <div className="absolute inset-0 bg-gradient-to-br from-white/[0.025] to-transparent" />

            <div className="absolute inset-0 flex items-center justify-center">
                <p className="text-4xl font-black text-white/10">
                    ?
                </p>
            </div>

            <div className="absolute bottom-2 left-0 right-0 text-center">
                <p
                    className={`text-[8px] font-black uppercase tracking-widest ${
                        side === "you"
                            ? "text-pink-300/25"
                            : "text-purple-300/25"
                    }`}
                >
                    {side === "you"
                        ? "You"
                        : "Opponent"}
                </p>
            </div>
        </div>
    );
}

function HeadToHeadReveal({
                              slot,
                              revealed,
                              ascensionApplied,
                              myState,
                              opponentState,
                              opponentName,
                              outcome
                          }: {
    slot: {
        label: string;

        myPick:
            | MultiplayerDraftPlayerState["picks"][number]
            | null;

        opponentPick:
            | MultiplayerDraftPlayerState["picks"][number]
            | null;

        isPowerPosition: boolean;
    };

    revealed: boolean;
    ascensionApplied: boolean;

    myState: MultiplayerDraftPlayerState;
    opponentState: MultiplayerDraftPlayerState;
    opponentName: string;
    outcome: MatchupOutcome;
}) {
    const myCharacter =
        slot.myPick
            ? draftCharacters.find(
            (character) =>
                character.id ===
                slot.myPick!.characterId
        ) ?? null
            : null;

    const opponentCharacter =
        slot.opponentPick
            ? draftCharacters.find(
            (character) =>
                character.id ===
                slot.opponentPick!.characterId
        ) ?? null
            : null;

    const myPower =
        slot.myPick
            ? ascensionApplied
                ? slot.myPick.power
                : getPreAscensionPower(
                    slot.myPick
                )
            : 0;

    const opponentPower =
        slot.opponentPick
            ? ascensionApplied
                ? slot.opponentPick.power
                : getPreAscensionPower(
                    slot.opponentPick
                )
            : 0;

    const myGrade =
        slot.myPick &&
        myCharacter
            ? getDraftPickGrade(
                myCharacter,
                slot.myPick.position,
                myPower
            )
            : null;

    const opponentGrade =
        slot.opponentPick &&
        opponentCharacter
            ? getDraftPickGrade(
                opponentCharacter,
                slot.opponentPick.position,
                opponentPower
            )
            : null;

    const myGradeStyle =
        getGradeStyle(
            myGrade ?? ""
        );

    const opponentGradeStyle =
        getGradeStyle(
            opponentGrade ?? ""
        );

    const label =
        slot.isPowerPosition
            ? "⚡ Power Position"
            : `${getPositionIcon(
                slot.label as DraftPosition
            )} ${slot.label}`;

    return (
        <div
            className={`
                relative
                overflow-visible
                rounded-2xl
                border
                p-2

                sm:rounded-3xl
                sm:p-3
                transition-all
                duration-500

                ${
                outcome === "win"
                    ? `
                        border-emerald-400/40
                        bg-zinc-950
                        shadow-[0_0_25px_rgba(52,211,153,0.12)]
                    `
                    : outcome === "loss"
                        ? `
                            border-red-400/40
                            bg-zinc-950
                            shadow-[0_0_25px_rgba(248,113,113,0.10)]
                        `
                        : `
                            border-white/15
                            bg-zinc-950
                        `
            }

                ${
                slot.isPowerPosition
                    ? "ring-1 ring-yellow-400/20"
                    : ""
                }
            `}
        >
            {/* POSITION */}
                <div className="relative z-30 mb-4 flex items-center justify-between gap-2 sm:mb-5">

                <p
                    className={`
                        truncate
                        text-[10px]
                        font-black
                        uppercase
                        tracking-[0.16em]
            
                        ${
                        slot.isPowerPosition
                            ? "text-yellow-300"
                            : "text-pink-300/70"
                        }
                    `}
                >
                    {label}
                </p>

                <span
                    className={`
                        rounded-full
                        border
                        px-2
                        py-1
                        text-[8px]
                        font-black
                        uppercase
                        tracking-widest
            
                        ${
                        outcome === "win"
                            ? `
                        border-emerald-400/30
                        bg-emerald-500/10
                        text-emerald-300
                            `
                            : outcome === "loss"
                                ? `
                            border-red-400/30
                            bg-red-500/10
                            text-red-300
                            `
                                : `
                            border-white/15
                            bg-white/5
                            text-white/40
                            `
                        }
                    `}
                >
                    {outcome === "win"
                        ? "Won"
                        : outcome === "loss"
                            ? "Lost"
                            : "Tie"}
                </span>
            </div>


            <div className="relative z-10 mt-2 grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:mt-3">

                {/* ======================================= */}
                {/* YOUR CARD */}
                {/* ======================================= */}

                <div>
                    {revealed &&
                    slot.myPick &&
                    myCharacter ? (
                        <StableGradeFrame
                            grade={myGrade ?? ""}
                            radius={16}
                            className="aspect-[2/3] w-full"
                            cardClassName="rounded-2xl transition-all duration-500"
                        >
                            <img
                                src={
                                    myCharacter.imageUrl
                                }
                                alt={
                                    myCharacter.name
                                }
                                className="
                                    absolute
                                    inset-0
                                    h-full
                                    w-full
                                    object-cover
                                    object-[50%_20%]
                                "
                            />

                            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent" />


                            {/* GRADE */}
                            <div className="absolute left-1.5 top-1.5 sm:left-2 sm:top-2">
                                <div
                                    className="
                                        rounded-md
                                        border
                                        border-black/30
                                        bg-black/75
                                        px-1.5
                                        py-0.5
                                        backdrop-blur

                                        sm:rounded-lg
                                        sm:px-2
                                        sm:py-1

                                        lg:px-1
                                        lg:py-0.5

                                        xl:px-1.5
                                        xl:py-1
                                    "
                                >
                                    <p
                                        className={`
                                            text-sm
                                            font-black
                                            italic
                            
                                            sm:text-base
                                            lg:text-xs
                                            xl:text-sm
                            
                                            ${myGradeStyle.grade}
                                        `}
                                    >
                                        {myGrade}
                                    </p>
                                </div>
                            </div>


                            {/* POWER */}
                            <div className="absolute right-1.5 top-1.5 sm:right-2 sm:top-2">
                                <div
                                    className="
                                        rounded-md
                                        border
                                        border-black/30
                                        bg-black/75
                                        px-1.5
                                        py-0.5
                                        text-center
                                        backdrop-blur

                                        sm:rounded-lg
                                        sm:px-2
                                        sm:py-1

                                        lg:px-1
                                        lg:py-0.5

                                        xl:px-1.5
                                        xl:py-1
                                    "
                                >
                                    <p
                                        className={
                                            ascensionApplied &&
                                            (slot.myPick.ascensionBonus ?? 0) > 0
                                                ? `
                                                    animate-[powerBoost_500ms_cubic-bezier(.16,1,.3,1)]
                                                    text-[10px]
                                                    font-black
                                                    text-yellow-200
                            
                                                    sm:text-xs
                                                    lg:text-[9px]
                                                    xl:text-[11px]
                                                `
                                                : `
                                                    text-[10px]
                                                    font-black
                                                    text-white
                            
                                                    sm:text-xs
                                                    lg:text-[9px]
                                                    xl:text-[11px]
                                                `
                                        }
                                    >
                                        <RollingPower value={myPower} />
                                    </p>

                                    <p
                                        className="
                                            text-[5px]
                                            font-black
                                            uppercase
                                            tracking-[0.05em]
                                            text-white/40

                                            sm:text-[6px]
                                            lg:text-[4px]
                                            xl:text-[5px]
                                        "
                                    >
                                        Power
                                    </p>
                                </div>
                            </div>


                            {/* NAME */}
                            <div className="absolute bottom-0 left-0 right-0 p-2.5">
                                <p className="text-[8px] font-black uppercase tracking-widest text-pink-300">
                                    You
                                </p>

                                {slot.myPick.hasDynamicDuo &&
                                    slot.myPick.dynamicDuoTier &&
                                    (slot.myPick.dynamicDuoBonus ?? 0) > 0 && (
                                        <div
                                            className={`
                                                mt-1
                                                inline-flex
                                                rounded-full
                                                border
                                                px-1.5
                                                py-0.5
                                                text-[6px]
                                                font-black
                                                uppercase
                                                tracking-[0.08em]
                                
                                                ${getDynamicDuoBadgeStyle(
                                                    slot.myPick.dynamicDuoTier
                                                )}
                                            `}
                                        >
                                            ⚡ {slot.myPick.dynamicDuoTier} +{slot.myPick.dynamicDuoBonus}
                                        </div>
                                    )}

                                <p className="mt-0.5 line-clamp-2 text-sm font-black leading-tight text-white">
                                    {
                                        myCharacter.name
                                    }
                                </p>

                                {slot.isPowerPosition && (
                                    <p className="mt-1 truncate text-[9px] font-bold text-yellow-300/80">
                                        {
                                            myState.selectedPowerPosition
                                        }
                                    </p>
                                )}
                            </div>
                        </StableGradeFrame>
                    ) : (
                        <HiddenPortraitCard
                            side="you"
                        />
                    )}
                </div>


                {/* ======================================= */}
                {/* VS */}
                {/* ======================================= */}

                <div className="flex flex-col items-center justify-center">
                    <p className="text-xs font-black italic text-white/20">
                        VS
                    </p>
                </div>


                {/* ======================================= */}
                {/* OPPONENT CARD */}
                {/* ======================================= */}

                <div>
                    {revealed &&
                    slot.opponentPick &&
                    opponentCharacter ? (
                        <StableGradeFrame
                            grade={opponentGrade ?? ""}
                            radius={16}
                            className="aspect-[2/3] w-full"
                            cardClassName="rounded-2xl transition-all duration-500"
                        >
                            <img
                                src={
                                    opponentCharacter.imageUrl
                                }
                                alt={
                                    opponentCharacter.name
                                }
                                className="
                                    absolute
                                    inset-0
                                    h-full
                                    w-full
                                    object-cover
                                    object-[50%_20%]
                                "
                            />

                            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent" />


                            {/* GRADE */}
                            <div className="absolute left-1.5 top-1.5 sm:left-2 sm:top-2">
                                <div
                                    className="
                                        rounded-md
                                        border
                                        border-black/30
                                        bg-black/75
                                        px-1.5
                                        py-0.5
                                        backdrop-blur

                                        sm:rounded-lg
                                        sm:px-2
                                        sm:py-1

                                        lg:px-1
                                        lg:py-0.5

                                        xl:px-1.5
                                        xl:py-1
                                    "
                                >
                                    <p
                                        className={`
                                            text-sm
                                            font-black
                                            italic
                            
                                            sm:text-base
                                            lg:text-xs
                                            xl:text-sm
                            
                                            ${opponentGradeStyle.grade}
                                        `}
                                    >
                                        {opponentGrade}
                                    </p>
                                </div>
                            </div>


                            {/* POWER */}
                            <div className="absolute right-1.5 top-1.5 sm:right-2 sm:top-2">
                                <div
                                    className="
                                        rounded-md
                                        border
                                        border-black/30
                                        bg-black/75
                                        px-1.5
                                        py-0.5
                                        text-center
                                        backdrop-blur

                                        sm:rounded-lg
                                        sm:px-2
                                        sm:py-1

                                        lg:px-1
                                        lg:py-0.5

                                        xl:px-1.5
                                        xl:py-1
                                    "
                                >
                                    <p
                                        className={
                                            ascensionApplied &&
                                            (slot.opponentPick.ascensionBonus ?? 0) > 0
                                                ? `
                                                    animate-[powerBoost_500ms_cubic-bezier(.16,1,.3,1)]
                                                    text-[10px]
                                                    font-black
                                                    text-yellow-200
                            
                                                    sm:text-xs
                                                    lg:text-[9px]
                                                    xl:text-[11px]
                                                `
                                                : `
                                                    text-[10px]
                                                    font-black
                                                    text-white
                            
                                                    sm:text-xs
                                                    lg:text-[9px]
                                                    xl:text-[11px]
                                                `
                                        }
                                    >
                                        <RollingPower value={opponentPower} />
                                    </p>

                                    <p
                                        className="
                                            text-[5px]
                                            font-black
                                            uppercase
                                            tracking-[0.05em]
                                            text-white/40

                                            sm:text-[6px]
                                            lg:text-[4px]
                                            xl:text-[5px]
                                        "
                                    >
                                        Power
                                    </p>
                                </div>
                            </div>


                            {/* NAME */}
                            <div className="absolute bottom-0 left-0 right-0 p-2.5">
                                <p className="text-[8px] font-black uppercase tracking-widest text-purple-300">
                                    {opponentName}
                                </p>

                                {slot.opponentPick.hasDynamicDuo &&
                                    slot.opponentPick.dynamicDuoTier &&
                                    (slot.opponentPick.dynamicDuoBonus ?? 0) > 0 && (
                                        <div
                                            className={`
                                                mt-1
                                                inline-flex
                                                rounded-full
                                                border
                                                px-1.5
                                                py-0.5
                                                text-[6px]
                                                font-black
                                                uppercase
                                                tracking-[0.08em]
                                
                                                ${getDynamicDuoBadgeStyle(
                                                    slot.opponentPick.dynamicDuoTier
                                                )}
                                            `}
                                        >
                                            ⚡ {slot.opponentPick.dynamicDuoTier} +{slot.opponentPick.dynamicDuoBonus}
                                        </div>
                                    )}

                                <p className="mt-0.5 line-clamp-2 text-sm font-black leading-tight text-white">
                                    {
                                        opponentCharacter.name
                                    }
                                </p>

                                {slot.isPowerPosition && (
                                    <p className="mt-1 truncate text-[9px] font-bold text-yellow-300/80">
                                        {
                                            opponentState.selectedPowerPosition
                                        }
                                    </p>
                                )}
                            </div>
                        </StableGradeFrame>
                    ) : (
                        <HiddenPortraitCard
                            side="opponent"
                        />
                    )}
                </div>
            </div>
        </div>
    );
}

function getPreAscensionPower(
    pick: {
        power: number;
        ascensionBonus?: number;
    }
) {
    return (
        pick.power -
        (pick.ascensionBonus ?? 0)
    );
}

function getPreAscensionPick(
    pick:
    MultiplayerDraftPlayerState[
        "picks"
        ][number]
) {
    const power =
        getPreAscensionPower(
            pick
        );

    const character =
        draftCharacters.find(
            (character) =>
                character.id ===
                pick.characterId
        );

    return {
        ...pick,

        power,

        grade:
            character
                ? getDraftPickGrade(
                    character,
                    pick.position,
                    power
                )
                : getLetterGrade(
                    power
                ),

        disruptionPenalty:
            0,
    };
}

function getMatchupOutcome(
    slot: {
        myPick:
            | MultiplayerDraftPlayerState["picks"][number]
            | null;

        opponentPick:
            | MultiplayerDraftPlayerState["picks"][number]
            | null;
    }
): MatchupOutcome {
    const myPower =
        slot.myPick?.power ?? 0;

    const opponentPower =
        slot.opponentPick?.power ?? 0;

    if (myPower > opponentPower) {
        return "win";
    }

    if (myPower < opponentPower) {
        return "loss";
    }

    return "tie";
}

function CinematicMatchup({
                              slot,
                              matchupNumber,
                              totalMatchups,
                              myMatchupScore,
                              opponentMatchupScore,
                              myState,
                              opponentState,
                              opponentName,

                              myInitialPower,
                              myAscendedPower,
                              myDisruptedPower,
                              myFinalPower,

                              opponentInitialPower,
                              opponentAscendedPower,
                              opponentDisruptedPower,
                              opponentFinalPower,
                              effectStage,

                              myDecoySiphon,
                              opponentDecoySiphon
                          }: {
    slot: {
        label: string;

        myPick:
            | MultiplayerDraftPlayerState["picks"][number]
            | null;

        opponentPick:
            | MultiplayerDraftPlayerState["picks"][number]
            | null;

        isPowerPosition: boolean;
    };

    matchupNumber: number;
    totalMatchups: number;

    myMatchupScore: number;
    opponentMatchupScore: number;

    myState: MultiplayerDraftPlayerState;
    opponentState: MultiplayerDraftPlayerState;

    opponentName: string;

    myInitialPower: number;
    myAscendedPower: number;
    myDisruptedPower: number;
    myFinalPower: number;

    opponentInitialPower: number;
    opponentAscendedPower: number;
    opponentDisruptedPower: number;
    opponentFinalPower: number;

    myDecoySiphon: number;
    opponentDecoySiphon: number;

    effectStage:
        MatchupEffectStage;
}) {
    const myCharacter =
        slot.myPick
            ? draftCharacters.find(
            (character) =>
                character.id ===
                slot.myPick!.characterId
        ) ?? null
            : null;

    const opponentCharacter =
        slot.opponentPick
            ? draftCharacters.find(
            (character) =>
                character.id ===
                slot.opponentPick!.characterId
        ) ?? null
            : null;

    if (
        !slot.myPick ||
        !slot.opponentPick ||
        !myCharacter ||
        !opponentCharacter
    ) {
        return null;
    }

    const label =
        slot.isPowerPosition
            ? "⚡ POWER POSITION"
            : `${getPositionIcon(
                slot.label as DraftPosition
            )} ${slot.label}`;

    const ascensionApplied =
        effectStage ===
        "ascension" ||
        effectStage ===
        "disruption" ||
        effectStage ===
        "power-position" ||
        effectStage ===
        "resolved";


    const disruptionApplied =
        effectStage ===
        "disruption" ||
        effectStage ===
        "power-position" ||
        effectStage ===
        "resolved";


    const powerPositionApplied =
        effectStage ===
        "power-position" ||
        effectStage ===
        "resolved";


    const myPower =
        powerPositionApplied
            ? myFinalPower
            : disruptionApplied
                ? myDisruptedPower
                : ascensionApplied
                    ? myAscendedPower
                    : myInitialPower;


    const opponentPower =
        powerPositionApplied
            ? opponentFinalPower
            : disruptionApplied
                ? opponentDisruptedPower
                : ascensionApplied
                    ? opponentAscendedPower
                    : opponentInitialPower;

    const myPowerColor =
        powerPositionApplied &&
        myFinalPower !==
        myDisruptedPower
            ? `
            text-cyan-200
            drop-shadow-[0_0_14px_rgba(103,232,249,0.9)]
        `

            : disruptionApplied &&
            myDisruptedPower !==
            myAscendedPower
                ? "text-red-200"

                : ascensionApplied &&
                myAscendedPower !==
                myInitialPower
                    ? "text-yellow-200"

                    : "text-white";


    const opponentPowerColor =
        powerPositionApplied &&
        opponentFinalPower !==
        opponentDisruptedPower
            ? `
            text-cyan-200
            drop-shadow-[0_0_14px_rgba(103,232,249,0.9)]
        `

            : disruptionApplied &&
            opponentDisruptedPower !==
            opponentAscendedPower
                ? "text-red-200"

                : ascensionApplied &&
                opponentAscendedPower !==
                opponentInitialPower
                    ? "text-yellow-200"

                    : "text-white";

    const myPowerPositionEffectActive =
        slot.isPowerPosition &&
        effectStage ===
        "power-position" &&
        myState
            .selectedPowerPosition ===
        "Decoy" &&
        myDecoySiphon > 0;


    const opponentPowerPositionEffectActive =
        slot.isPowerPosition &&
        effectStage ===
        "power-position" &&
        opponentState
            .selectedPowerPosition ===
        "Decoy" &&
        opponentDecoySiphon > 0;


    const showPowerPositionEffect =
        myPowerPositionEffectActive ||
        opponentPowerPositionEffectActive;

    const myGrade =
        getDraftPickGrade(
            myCharacter,
            slot.myPick.position,
            myPower
        );

    const opponentGrade =
        getDraftPickGrade(
            opponentCharacter,
            slot.opponentPick.position,
            opponentPower
        );

    const myGradeStyle =
        getGradeStyle(
            myGrade
        );

    const opponentGradeStyle =
        getGradeStyle(
            opponentGrade
        );

    const finalOutcome:
        MatchupOutcome =
        myFinalPower >
        opponentFinalPower
            ? "win"
            : myFinalPower <
            opponentFinalPower
                ? "loss"
                : "tie";


    const showResult =
        effectStage ===
        "resolved";


    const myWon =
        showResult &&
        finalOutcome ===
        "win";


    const opponentWon =
        showResult &&
        finalOutcome ===
        "loss";


    const matchupTied =
        showResult &&
        finalOutcome ===
        "tie";

    return (
        <div
            key={slot.label}
            className="
                cinematic-matchup
                relative
                flex
                min-h-[410px]
                flex-col
                items-center
                justify-start
                overflow-visible
                pb-2
                pt-28

                sm:min-h-[520px]
                sm:pb-3
                sm:pt-32

                lg:min-h-[550px]
                lg:pb-3
                lg:pt-28
            "
        >
            {/* PROGRESS */}

            <div className="absolute left-0 right-0 top-4 z-[60] text-center">
                <p className="text-[8px] font-black uppercase tracking-[0.2em] text-white/25 sm:text-[10px] sm:tracking-[0.35em]">
                    Matchup {matchupNumber} / {totalMatchups}
                </p>

                <p
                    className={`
                        font-black
                        uppercase
                        mt-1
                        text-[10px]
                        tracking-[0.16em]
                        
                        sm:mt-2
                        sm:text-sm
                        sm:tracking-[0.3em]

                        ${
                        slot.isPowerPosition
                            ? "text-yellow-300"
                            : "text-pink-300"
                    }
                    `}
                >
                    {label}
                </p>
            </div>


            {/* CENTER ENERGY */}

            <div
                className="
                    pointer-events-none
                    absolute
                    left-1/2
                    top-1/2
                    h-72
                    w-72
                    -translate-x-1/2
                    -translate-y-1/2
                    animate-[battleEnergy_1600ms_ease-out_both]
                    rounded-full
                    bg-fuchsia-500/10
                    blur-[80px]
                "
            />

            {showPowerPositionEffect && (
                <div
                    className="
                        pointer-events-none
                        absolute
                        inset-0
                        z-40
                        flex
                        items-center
                        justify-center
                    "
                >
                    <div
                        className="
                            relative
                            flex
                            flex-col
                            items-center
                        "
                    >
                        <div
                            className="
                                absolute
                                h-44
                                w-44
                                animate-[powerPositionPulse_900ms_ease-out_both]
                                rounded-full
                                bg-cyan-400/20
                                blur-[60px]
                            "
                        />

                        <div
                            className="
                                relative
                                rounded-2xl
                                border
                                border-cyan-300/30
                                bg-black/85
                                px-6
                                py-4
                                text-center
                                shadow-[0_0_40px_rgba(34,211,238,0.25)]
                                backdrop-blur-xl
                            "
                        >
                            <p
                                className="
                                    text-[8px]
                                    font-black
                                    uppercase
                                    tracking-[0.35em]
                                    text-cyan-300/55
                                "
                            >
                                Power Position
                            </p>

                            <p
                                className="
                                    mt-1
                                    text-xl
                                    font-black
                                    italic
                                    text-cyan-100
                                "
                            >
                                DECOY ACTIVATED
                            </p>

                            <p
                                className="
                                    mt-1
                                    text-[9px]
                                    font-black
                                    uppercase
                                    tracking-[0.2em]
                                    text-white/35
                                "
                            >
                                Power Siphon
                            </p>

                            {myPowerPositionEffectActive && (
                                <div
                                    className="
                                        mt-3
                                        animate-[powerPositionPullLeft_700ms_cubic-bezier(.16,1,.3,1)_both]
                                        text-sm
                                        font-black
                                        text-cyan-200
                                    "
                                >
                                    ← SIPHON{" "}
                                    {myDecoySiphon}
                                </div>
                            )}

                            {opponentPowerPositionEffectActive && (
                                <div
                                    className="
                                        mt-3
                                        animate-[powerPositionPullRight_700ms_cubic-bezier(.16,1,.3,1)_both]
                                        text-sm
                                        font-black
                                        text-cyan-200
                                    "
                                >
                                    SIPHON{" "}
                                    {opponentDecoySiphon}
                                    {" "}→
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}


            <div
                className="
                    cinematic-matchup-grid
                    relative
                    z-10
                    grid
                    w-full
                    max-w-[1650px]
                    grid-cols-[28px_minmax(0,1fr)_40px_minmax(0,1fr)_28px]
                    items-center
                    justify-center
                    gap-1
                    overflow-visible

                    sm:grid-cols-[80px_minmax(0,220px)_56px_minmax(0,220px)_80px]
                    sm:gap-3

                    lg:grid-cols-[180px_minmax(0,270px)_80px_minmax(0,270px)_180px]
                    lg:gap-4

                    xl:grid-cols-[220px_270px_88px_270px_220px]

                    2xl:grid-cols-[300px_270px_96px_270px_300px]
                "
            >

                {/* YOUR SCORE */}
                <div
                    className="
                        relative
                        z-20
                        flex
                        h-full
                        items-center
                        justify-end
                        overflow-visible
                        pr-0 sm:pr-2 lg:pr-4
                    "
                >
                    <span
                        key={`my-score-${myMatchupScore}`}
                        className={`
                            block
                            whitespace-nowrap
                            text-right
                            pl-10
                            text-[3.75rem]
                            font-black
                            italic
                            leading-none
                            tracking-[-0.1em]
                            text-pink-300/[0.22]
                
                            sm:text-[7rem]
                            sm:pr-12
                            lg:text-[11rem]
                            lg:pr-15
                            xl:pr-15
                            2xl:pr-35
                            2xl:text-[18rem]
                
                            ${
                                showResult &&
                                finalOutcome === "win"
                                    ? "animate-[scoreboardPop_550ms_cubic-bezier(.16,1,.3,1)_both]"
                                    : ""
                            }
                        `}
                    >
                        {myMatchupScore}
                    </span>
                </div>

                {/* ============================== */}
                {/* YOUR SIDE */}
                {/* ============================== */}

                <div className="flex min-w-0 justify-end">
                    <div
                        className="
                            cinematic-card-shell
                            w-full
                            max-w-[165px]
                            animate-[battleCardLeft_850ms_cubic-bezier(.16,1,.3,1)_both]

                            sm:max-w-[220px]
                            lg:max-w-[270px]
                        "
                    >

                        <div
                            className={
                                myWon
                                    ? "animate-[battleWinner_700ms_cubic-bezier(.16,1,.3,1)_forwards]"
                                    : showResult &&
                                    !matchupTied
                                        ? "animate-[battleLoser_500ms_ease-out_forwards]"
                                        : ""
                            }
                        >
                            <StableGradeFrame
                                grade={myGrade}
                                radius={32}
                                className="aspect-[2/3] w-full"
                                cardClassName="rounded-2xl sm:rounded-[2rem]"
                            >
                                <img
                                    src={
                                        myCharacter.imageUrl
                                    }
                                    alt={
                                        myCharacter.name
                                    }
                                    className="
                                        absolute
                                        inset-0
                                        h-full
                                        w-full
                                        object-cover
                                        object-[50%_20%]
                                    "
                                />

                                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent" />


                                {/* GRADE */}

                                <div className="absolute left-2 top-2 rounded-lg border border-white/10 bg-black/75 px-2 py-1 backdrop-blur-xl sm:left-4 sm:top-4 sm:rounded-xl sm:px-3 sm:py-2">
                                    <p
                                        className={`
                                            text-lg
                                            font-black
                                            italic
                                    
                                            sm:text-3xl
                                    
                                            ${myGradeStyle.grade}
                                        `}
                                    >
                                        {myGrade}
                                    </p>
                                </div>


                                {/* POWER */}

                                <div
                                    className="
                                        absolute
                                        right-2
                                        top-2
                                        rounded-lg
                                        border
                                        border-white/10
                                        bg-black/75
                                        px-2
                                        py-1
                                        text-center
                                        backdrop-blur-xl

                                        sm:right-4
                                        sm:top-4
                                        sm:rounded-xl
                                        sm:px-3
                                        sm:py-2
                                    "
                                >
                                    <p
                                        className={`
                                            text-sm sm:text-2xl
                                            font-black
                                            transition-colors
                                            duration-300
                                    
                                            ${myPowerColor}
                                        `}
                                    >
                                        <RollingPower
                                            value={myPower}
                                        />
                                    </p>

                                    <p className="text-[6px] sm:text-[8px] font-black uppercase tracking-widest text-white/35">
                                        Power
                                    </p>
                                </div>


                                {/* INFO */}

                                <div className="absolute bottom-0 left-0 right-0 p-2.5 text-left sm:p-5">
                                    <p className="text-[10px] font-black uppercase tracking-[0.25em] text-pink-300">
                                        You
                                    </p>

                                    <h3 className="mt-0.5 line-clamp-2 text-sm font-black leading-tight text-white sm:mt-1 sm:text-2xl">
                                        {myCharacter.name}
                                    </h3>

                                    <p className="mt-0.5 truncate text-[8px] font-semibold text-white/45 sm:mt-1 sm:text-xs">
                                        {myCharacter.anime}
                                    </p>

                                    {slot.myPick.hasDynamicDuo &&
                                        slot.myPick.dynamicDuoTier &&
                                        (slot.myPick.dynamicDuoBonus ?? 0) > 0 && (
                                            <div
                                                className={`
                                                    mt-1
                                                    inline-flex
                                                    rounded-full
                                                    border
                                                    px-1.5
                                                    py-0.5
                                                    text-[6px]
                                                    font-black
                                                    uppercase
                                                    tracking-[0.06em]
                                    
                                                    sm:mt-2
                                                    sm:px-2
                                                    sm:py-1
                                                    sm:text-[9px]
                                    
                                                    ${getDynamicDuoBadgeStyle(
                                                        slot.myPick.dynamicDuoTier
                                                    )}
                                                `}
                                            >
                                                ⚡ {slot.myPick.dynamicDuoTier} Duo +{slot.myPick.dynamicDuoBonus}
                                            </div>
                                        )}

                                    {slot.isPowerPosition && (
                                        <p className="mt-1 truncate text-[8px] font-black text-yellow-300 sm:mt-2 sm:text-xs">
                                            {myState.selectedPowerPosition}
                                        </p>
                                    )}
                                </div>
                            </StableGradeFrame>
                        </div>
                    </div>
                </div>


                {/* ============================== */}
                {/* CENTER / VS */}
                {/* ============================== */}

                <div
                    className="
                        relative
                        z-30
                        flex
                        w-full
                        items-center
                        justify-center
                        self-center
                    "
                >
                    <div
                        className="
                            flex
                            h-8
                            w-8
                            animate-[battleVs_700ms_500ms_cubic-bezier(.16,1,.3,1)_both]
                            items-center
                            justify-center
                            rounded-full
                            border
                            border-pink-300/30
                            bg-black/90
                            text-[8px]
                            font-black
                            text-white
                            shadow-[0_0_20px_rgba(236,72,153,0.3)]
                            backdrop-blur-xl

                            sm:h-16
                            sm:w-16
                            sm:text-lg

                            lg:h-20
                            lg:w-20
                            lg:text-2xl
                        "
                    >
                        <span className="relative translate-x-[1px] not-italic leading-none">
                            VS
                        </span>
                    </div>
                </div>

                {/* TIE SLASH */}
                {showResult && matchupTied && (
                    <>
                        <div
                            className="
                                pointer-events-none
                                absolute
                                left-1/2
                                top-1/2
                                z-40
                                h-[2px]
                                w-[170px]
                                animate-[tieVsCross_650ms_cubic-bezier(.16,1,.3,1)_both]
                                bg-gradient-to-r
                                from-transparent
                                via-white
                                to-transparent
                                shadow-[0_0_16px_rgba(255,255,255,0.95)]

                                sm:w-[420px]
                                lg:w-[560px]
                            "
                        />

                        <div
                            className="
                                pointer-events-none
                                absolute
                                left-1/2
                                top-1/2
                                z-20
                                h-28
                                w-28
                                -translate-x-1/2
                                -translate-y-1/2
                                animate-[tieBurst_800ms_ease-out_both]
                                rounded-full
                                bg-white/15
                                blur-[38px]
                            "
                        />
                    </>
                )}


                {/* ============================== */}
                {/* OPPONENT */}
                {/* ============================== */}

                <div className="flex min-w-0 justify-start">
                    <div
                        className="
                            cinematic-card-shell
                            w-full
                            max-w-[165px]
                            animate-[battleCardRight_850ms_cubic-bezier(.16,1,.3,1)_both]

                            sm:max-w-[220px]
                            lg:max-w-[270px]
                        "
                    >

                        <div
                            className={
                                opponentWon
                                    ? "animate-[battleWinner_700ms_cubic-bezier(.16,1,.3,1)_forwards]"
                                    : showResult &&
                                    !matchupTied
                                        ? "animate-[battleLoser_500ms_ease-out_forwards]"
                                        : ""
                            }
                        >
                            <StableGradeFrame
                                grade={opponentGrade}
                                radius={32}
                                className="aspect-[2/3] w-full"
                                cardClassName="rounded-2xl sm:rounded-[2rem]"
                            >
                                <img
                                    src={
                                        opponentCharacter.imageUrl
                                    }
                                    alt={
                                        opponentCharacter.name
                                    }
                                    className="
                                        absolute
                                        inset-0
                                        h-full
                                        w-full
                                        object-cover
                                        object-[50%_20%]
                                    "
                                />

                                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent" />

                                <div
                                    className="
                                        absolute
                                        left-2
                                        top-2
                                        rounded-lg
                                        border
                                        border-white/10
                                        bg-black/75
                                        px-2
                                        py-1
                                        backdrop-blur-xl

                                        sm:left-4
                                        sm:top-4
                                        sm:rounded-xl
                                        sm:px-3
                                        sm:py-2
                                    "
                                >
                                    <p
                                        className={`
                                            text-lg
                                            font-black
                                            italic
                                
                                            sm:text-3xl
                                
                                            ${opponentGradeStyle.grade}
                                        `}
                                    >
                                        {opponentGrade}
                                    </p>
                                </div>

                                <div
                                    className="
                                        absolute
                                        right-2
                                        top-2
                                        rounded-lg
                                        border
                                        border-white/10
                                        bg-black/75
                                        px-2
                                        py-1
                                        text-center
                                        backdrop-blur-xl

                                        sm:right-4
                                        sm:top-4
                                        sm:rounded-xl
                                        sm:px-3
                                        sm:py-2
                                    "
                                >
                                    <p
                                        className={`
                                            text-sm sm:text-2xl
                                            font-black
                                            transition-colors
                                            duration-300
                                    
                                            ${opponentPowerColor}
                                        `}
                                    >
                                        <RollingPower
                                            value={opponentPower}
                                        />
                                    </p>

                                    <p className="text-[6px] sm:text-[8px] font-black uppercase tracking-widest text-white/35">
                                        Power
                                    </p>
                                </div>

                                <div className="absolute bottom-0 left-0 right-0 p-2.5 text-left sm:p-5">
                                    <p className="text-[7px] font-black uppercase tracking-[0.12em] text-pink-300 sm:text-[10px] sm:tracking-[0.25em]">
                                        {opponentName}
                                    </p>

                                    <h3 className="mt-0.5 line-clamp-2 text-sm font-black leading-tight text-white sm:mt-1 sm:text-2xl">
                                        {opponentCharacter.name}
                                    </h3>

                                    <p className="mt-0.5 truncate text-[8px] font-semibold text-white/45 sm:mt-1 sm:text-xs">
                                        {opponentCharacter.anime}
                                    </p>

                                    {slot.opponentPick.hasDynamicDuo &&
                                        slot.opponentPick.dynamicDuoTier &&
                                        (slot.opponentPick.dynamicDuoBonus ?? 0) > 0 && (
                                            <div
                                                className={`
                                                    mt-1
                                                    inline-flex
                                                    rounded-full
                                                    border
                                                    px-1.5
                                                    py-0.5
                                                    text-[6px]
                                                    font-black
                                                    uppercase
                                                    tracking-[0.06em]
                                    
                                                    sm:mt-2
                                                    sm:px-2
                                                    sm:py-1
                                                    sm:text-[9px]
                                    
                                                    ${getDynamicDuoBadgeStyle(
                                                        slot.opponentPick.dynamicDuoTier
                                                    )}
                                                `}
                                            >
                                                ⚡ {slot.opponentPick.dynamicDuoTier} Duo +{slot.opponentPick.dynamicDuoBonus}
                                            </div>
                                        )}

                                    {slot.isPowerPosition && (
                                        <p className="mt-1 truncate text-[8px] font-black text-yellow-300 sm:mt-2 sm:text-xs">
                                            {opponentState.selectedPowerPosition}
                                        </p>
                                    )}
                                </div>
                            </StableGradeFrame>
                        </div>
                    </div>
                </div>

                {/* OPPONENT SCORE */}
                <div
                    className="
                        relative
                        z-20
                        flex
                        h-full
                        -translate-x-4
                        items-center
                        justify-start
                        overflow-visible
                        pl-0

                        sm:translate-x-0
                        sm:pl-2

                        lg:pl-4
                    "
                >
                    <span
                        key={`opponent-score-${opponentMatchupScore}`}
                        className={`
                            block
                            whitespace-nowrap
                            mr-10
                            text-left
                            text-[3.75rem]
                            font-black
                            italic
                            leading-none
                            tracking-[-0.1em]
                            text-purple-300/[0.22]
                    
                            sm:text-[7rem]
                            lg:text-[11rem]
                            xl:text-[14rem]
                    
                            2xl:pl-15
                            2xl:text-[18rem]
                    
                            ${
                                showResult &&
                                finalOutcome === "loss"
                                    ? "animate-[scoreboardPop_550ms_cubic-bezier(.16,1,.3,1)_both]"
                                    : ""
                            }
                        `}
                    >
                        {opponentMatchupScore}
                    </span>
                </div>
            </div>
        </div>
    );
}


function RevealEffectChoice({
                                owner,
                                name,
                                description,
                                type,
                                compact,
                                glowing,
                            }: {
    owner: string;

    name: string | null;

    description:
        string | null;

    type:
        | "ascension"
        | "disruption";

    compact: boolean;

    glowing: boolean;
}) {
    return (
        <div
            className={`
                reveal-effect-choice
                ${!compact ? "reveal-effect-choice-full" : ""}
            
                relative
                overflow-hidden
                border
                backdrop-blur-xl

                transition-all
                duration-700
                ease-[cubic-bezier(.16,1,.3,1)]

                ${
                compact
                    ? `
                        w-[calc(50vw-1rem)]
                        max-w-[220px]
                        rounded-xl
                        px-3
                        py-2
                
                        sm:w-[220px]
                        sm:max-w-none
                    `
                        : `
                        w-[calc(50vw-1.25rem)]
                        max-w-[170px]
                        rounded-2xl
                        px-3
                        py-4
            
                        sm:w-[420px]
                        sm:max-w-none
                        sm:rounded-3xl
                        sm:px-6
                        sm:py-6
                    `
                }

                ${
                type ===
                "ascension"
                    ? `
                            border-yellow-400/30
                            bg-yellow-500/[0.08]
                        `
                    : `
                            border-red-400/30
                            bg-red-500/[0.08]
                        `
                }

                ${
                glowing &&
                type === "ascension"
                    ? `
                            border-yellow-200
                            shadow-[0_0_40px_rgba(250,204,21,0.55)]
                          `
                    : ""
                }

                ${
                glowing &&
                type === "disruption"
                    ? `
                            border-red-300
                            shadow-[0_0_40px_rgba(248,113,113,0.50)]
                          `
                    : ""
                }
            `}
        >

            <p
                className={`
                    font-black
                    uppercase
                    tracking-[0.3em]

                    ${
                        type === "ascension"
                            ? "text-yellow-300/55"
                            : "text-red-300/55"
                    }
                    ${
                        compact
                            ? "text-[7px] sm:text-[8px]"
                            : "text-[8px]"
                    }
                `}
            >
                {owner}
            </p>


            <p
                className={`
                    mt-1
                    font-black

                    ${
                    compact
                        ? "text-[11px] sm:text-sm"
                        : "text-base sm:text-2xl"
                }

                    ${
                    type ===
                    "ascension"
                        ? "text-yellow-100"
                        : "text-red-100"
                }
                `}
            >
                {name ?? "None"}
            </p>


            {description && (
                <p
                    className={
                        compact
                            ? "mt-1.5 text-[9px] leading-4 text-white/40 sm:text-[10px]"
                            : "mt-2 text-xs leading-5 text-white/40"
                    }
                >
                    {description}
                </p>
            )}

        </div>
    );
}

export default function MultiplayerDraftResultsPage() {
    const router = useRouter();
    const params = useParams<{ code: string; }>();
    const code = params.code?.toUpperCase();
    const [user, setUser] = useState<User | null>(null);
    const [match, setMatch] = useState<DraftMatch | null>(null);
    const [hostState, setHostState,] = useState<MultiplayerDraftPlayerState | null>(null);
    const [guestState, setGuestState,] = useState<MultiplayerDraftPlayerState | null>(null);
    const [revealPhase, setRevealPhase] = useState<MultiplayerRevealPhase>("intro");
    const [requestingRematch, setRequestingRematch,] = useState(false);
    const [finalTeamsLoaded, setFinalTeamsLoaded,] = useState(false);
    const [historySaved, setHistorySaved,] = useState(false);
    const [currentMatchupIndex, setCurrentMatchupIndex,] = useState(0);
    const [matchupEffectStage, setMatchupEffectStage,] = useState<MatchupEffectStage>("initial");
    const [canSkipReveal, setCanSkipReveal] = useState(false);


    // ---------------------------------------------------------
    // AUTH
    // ---------------------------------------------------------

    useEffect(() => {
        return onAuthStateChanged(
            auth,
            (currentUser) => {
                setUser(currentUser);
            }
        );
    }, []);


    // ---------------------------------------------------------
    // MATCH LISTENER
    // ---------------------------------------------------------

    useEffect(() => {
        if (!code) return;

        return listenToDraftMatch(
            code,
            (updatedMatch) => {
                if (!updatedMatch) {
                    router.replace(
                        "/games/draft/multiplayer"
                    );

                    return;
                }

                setMatch(updatedMatch);
            }
        );
    }, [
        code,
        router,
    ]);


    // ---------------------------------------------------------
    // FINAL PLAYER STATES
    // ---------------------------------------------------------

    useEffect(() => {
        if (
            !code ||
            !user ||
            !match ||
            !match.guest ||
            finalTeamsLoaded
        ) {
            return;
        }

        const isPlayer =
            match.host.uid === user.uid ||
            match.guest.uid === user.uid;

        if (!isPlayer) {
            router.replace(
                "/games/draft/multiplayer"
            );

            return;
        }

        if (match.endReason === "forfeit") {
            return;
        }

        if (
            match.status !== "reveal" &&
            match.status !== "complete"
        ) {
            return;
        }

        const hostUid =
            match.host.uid;

        const guestUid =
            match.guest.uid;

        let cancelled = false;

        async function loadFinalTeams() {
            try {
                const [
                    loadedHostState,
                    loadedGuestState,
                ] = await Promise.all([
                    getDraftPlayerState(
                        code,
                        hostUid
                    ),

                    getDraftPlayerState(
                        code,
                        guestUid
                    ),
                ]);

                if (cancelled) {
                    return;
                }

                if (
                    !loadedHostState ||
                    !loadedGuestState
                ) {
                    throw new Error(
                        "FINAL_PLAYER_STATE_MISSING"
                    );
                }

                setHostState(
                    loadedHostState
                );

                setGuestState(
                    loadedGuestState
                );

                setFinalTeamsLoaded(
                    true
                );
            } catch (error) {
                if (cancelled) {
                    return;
                }

                console.error(
                    "Failed to load final teams:",
                    error
                );
            }
        }

        loadFinalTeams();

        return () => {
            cancelled = true;
        };
    }, [
        code,
        user,
        match?.status,
        match?.endReason,
        match?.host.uid,
        match?.guest?.uid,
        router,
        finalTeamsLoaded,
    ]);

    useEffect(() => {
        const navigation =
            performance.getEntriesByType(
                "navigation"
            )[0] as PerformanceNavigationTiming | undefined;

        if (!navigation) {
            return;
        }

        const loadedUrl =
            new URL(navigation.name);

        const refreshedThisPage =
            navigation.type === "reload" &&
            loadedUrl.pathname ===
            window.location.pathname;

        setCanSkipReveal(
            refreshedThisPage
        );
    }, []);

    // ---------------------------------------------------------
    // RESOLVE VIEWER SIDES
    // ---------------------------------------------------------

    const amHost =
        !!user &&
        !!match &&
        user.uid === match.host.uid;

    const revealMyState =
        hostState && guestState
            ? amHost
                ? hostState
                : guestState
            : null;

    const revealOpponentState =
        hostState && guestState
            ? amHost
                ? guestState
                : hostState
            : null;

    const myPreAscensionPicks =
        useMemo(
            () =>
                revealMyState
                    ? revealMyState.picks.map(
                        getPreAscensionPick
                    )
                    : [],
            [
                revealMyState,
            ]
        );


    const opponentPreAscensionPicks =
        useMemo(
            () =>
                revealOpponentState
                    ? revealOpponentState.picks.map(
                        getPreAscensionPick
                    )
                    : [],
            [
                revealOpponentState,
            ]
        );


    const disruptedMyPicks =
        useMemo(
            () => {
                if (
                    !revealMyState ||
                    !revealOpponentState
                ) {
                    return [];
                }

                return getFinalMultiplayerPicks(
                    revealMyState,
                    revealOpponentState
                        .selectedDisruption
                );
            },
            [
                revealMyState,
                revealOpponentState,
            ]
        );


    const disruptedOpponentPicks =
        useMemo(
            () => {
                if (
                    !revealMyState ||
                    !revealOpponentState
                ) {
                    return [];
                }

                return getFinalMultiplayerPicks(
                    revealOpponentState,
                    revealMyState
                        .selectedDisruption
                );
            },
            [
                revealMyState,
                revealOpponentState,
            ]
        );


    const finalMatchPicks =
        useMemo(
            () => {
                if (
                    !revealMyState ||
                    !revealOpponentState
                ) {
                    return null;
                }

                return getFinalMultiplayerMatchPicks(
                    revealMyState,
                    revealOpponentState
                );
            },
            [
                revealMyState,
                revealOpponentState,
            ]
        );


    const finalMyPicks =
        finalMatchPicks?.playerPicks ??
        [];


    const finalOpponentPicks =
        finalMatchPicks?.opponentPicks ??
        [];


    const myDecoySiphon =
        finalMatchPicks
            ?.playerDecoySiphon ??
        0;


    const opponentDecoySiphon =
        finalMatchPicks
            ?.opponentDecoySiphon ??
        0;

    const finalRevealSlots =
        useMemo(() => {
            if (
                !revealMyState ||
                !revealOpponentState
            ) {
                return [];
            }

            const normalSlots =
                draftPositions.map(
                    (position) => ({
                        label: position,

                        myPick:
                            finalMyPicks.find(
                                (pick) =>
                                    pick.position ===
                                    position
                            ) ?? null,

                        opponentPick:
                            finalOpponentPicks.find(
                                (pick) =>
                                    pick.position ===
                                    position
                            ) ?? null,

                        isPowerPosition:
                            false,
                    })
                );

            const myPowerPick =
                finalMyPicks.find(
                    (pick) =>
                        pick.position ===
                        revealMyState
                            .selectedPowerPosition
                ) ?? null;

            const opponentPowerPick =
                finalOpponentPicks.find(
                    (pick) =>
                        pick.position ===
                        revealOpponentState
                            .selectedPowerPosition
                ) ?? null;

            return [
                ...normalSlots,

                {
                    label:
                        "Power Position",

                    myPick:
                    myPowerPick,

                    opponentPick:
                    opponentPowerPick,

                    isPowerPosition:
                        true,
                },
            ];
        }, [
            revealMyState,
            revealOpponentState,
            finalMyPicks,
            finalOpponentPicks,
        ]);

    const finalNormalSlots =
        finalRevealSlots.filter(
            (slot) => !slot.isPowerPosition
        );

    const finalPowerSummarySlot =
        finalRevealSlots.find(
            (slot) => slot.isPowerPosition
        ) ?? null;


// ---------------------------------------------------------
// BUILD 9 REVEAL MATCHUPS
// ---------------------------------------------------------

    useEffect(() => {
        if (
            !hostState ||
            !guestState ||
            revealPhase !== "intro"
        ) {
            return;
        }

        const timeout =
            window.setTimeout(
                () => {
                    setRevealPhase(
                        "ascension"
                    );
                },
                1200
            );

        return () =>
            window.clearTimeout(
                timeout
            );
    }, [
        hostState,
        guestState,
        revealPhase,
    ]);

    useEffect(() => {
        if (
            revealPhase !==
            "ascension"
        ) {
            return;
        }

        const timeout =
            window.setTimeout(
                () => {
                    setRevealPhase(
                        "disruption"
                    );
                },
                2800
            );

        return () =>
            window.clearTimeout(
                timeout
            );
    }, [
        revealPhase,
    ]);

    useEffect(() => {
        if (
            revealPhase !==
            "disruption"
        ) {
            return;
        }

        const timeout =
            window.setTimeout(
                () => {
                    setCurrentMatchupIndex(
                        0
                    );

                    setMatchupEffectStage(
                        "initial"
                    );

                    setRevealPhase(
                        "matchups"
                    );
                },
                2800
            );

        return () =>
            window.clearTimeout(
                timeout
            );
    }, [
        revealPhase,
    ]);

    useEffect(() => {
        if (
            revealPhase !==
            "matchups"
        ) {
            return;
        }

        setMatchupEffectStage(
            "initial"
        );

        const activeSlot =
            finalRevealSlots[
                currentMatchupIndex
                ] ?? null;

        const hasPowerPositionEffect =
            activeSlot
                ?.isPowerPosition &&
            (
                hasPowerPositionRevealEffect(
                    revealMyState
                        ?.selectedPowerPosition ??
                    null
                ) ||
                hasPowerPositionRevealEffect(
                    revealOpponentState
                        ?.selectedPowerPosition ??
                    null
                )
            );

        const ascensionTimer =
            window.setTimeout(
                () => {
                    setMatchupEffectStage(
                        "ascension"
                    );
                },
                800
            );

        const disruptionTimer =
            window.setTimeout(
                () => {
                    setMatchupEffectStage(
                        "disruption"
                    );
                },
                1600
            );

        let powerPositionTimer:
            number |
            undefined;

        if (hasPowerPositionEffect) {
            powerPositionTimer =
                window.setTimeout(
                    () => {
                        setMatchupEffectStage(
                            "power-position"
                        );
                    },
                    2450
                );
        }

        const resolvedTimer =
            window.setTimeout(
                () => {
                    setMatchupEffectStage(
                        "resolved"
                    );
                },
                hasPowerPositionEffect
                    ? 3250
                    : 2450
            );

        const nextTimer =
            window.setTimeout(
                () => {
                    const isLast =
                        currentMatchupIndex ===
                        finalRevealSlots.length -
                        1;

                    if (isLast) {
                        setRevealPhase(
                            "final"
                        );

                        return;
                    }

                    setCurrentMatchupIndex(
                        (current) =>
                            current + 1
                    );
                },
                hasPowerPositionEffect
                    ? 4150
                    : 3300
            );

        return () => {
            window.clearTimeout(
                ascensionTimer
            );

            window.clearTimeout(
                disruptionTimer
            );

            if (
                powerPositionTimer !==
                undefined
            ) {
                window.clearTimeout(
                    powerPositionTimer
                );
            }

            window.clearTimeout(
                resolvedTimer
            );

            window.clearTimeout(
                nextTimer
            );
        };
    }, [
        revealPhase,
        currentMatchupIndex,
        finalRevealSlots,
        revealMyState
            ?.selectedPowerPosition,
        revealOpponentState
            ?.selectedPowerPosition,
    ]);

    useEffect(() => {
        if (
            !user ||
            !match ||
            !code
        ) {
            return;
        }

        if (
            revealPhase !==
            "final"
        ) {
            return;
        }

        // Only host finalizes the match
        if (
            match.host.uid !==
            user.uid
        ) {
            return;
        }

        if (
            match.status ===
            "complete"
        ) {
            return;
        }

        if (
            match.status !==
            "reveal"
        ) {
            return;
        }

        if (match.endReason === "forfeit") {
            return;
        }

        completeDraftMatch(
            code,
            user.uid
        ).catch((error) => {
            console.error(
                "Failed to complete match:",
                error
            );
        });
    }, [
        user,
        code,
        match,
        revealPhase,
    ]);

    useEffect(() => {
        if (
            !user ||
            !code ||
            !match
        ) {
            return;
        }

        if (
            match.status !==
            "complete"
        ) {
            return;
        }

        if (
            match.host.uid !==
            user.uid
        ) {
            return;
        }

        if (
            !match.hostRematchRequested ||
            !match.guestRematchRequested
        ) {
            return;
        }

        beginDraftRematchIfReady(
            code,
            user.uid
        ).catch((error) => {
            console.error(
                "Failed to begin rematch:",
                error
            );
        });
    }, [
        user,
        code,
        match?.status,
        match?.host.uid,
        match?.hostRematchRequested,
        match?.guestRematchRequested,
    ]);

    useEffect(() => {
        if (
            !user ||
            !code ||
            !match
        ) {
            return;
        }

        if (
            match.status !==
            "rematch"
        ) {
            return;
        }

        const isHost =
            match.host.uid ===
            user.uid;

        const alreadyReady =
            isHost
                ? match.hostRematchReady
                : match.guestRematchReady;

        if (alreadyReady) {
            return;
        }

        prepareDraftRematch(
            code,
            user.uid
        ).catch((error) => {
            console.error(
                "Failed to prepare rematch:",
                error
            );
        });
    }, [
        user,
        code,
        match?.status,
        match?.host.uid,
        match?.hostRematchReady,
        match?.guestRematchReady,
    ]);

    useEffect(() => {
        if (
            !user ||
            !code ||
            !match
        ) {
            return;
        }

        if (
            match.status !==
            "rematch"
        ) {
            return;
        }

        if (
            match.host.uid !==
            user.uid
        ) {
            return;
        }

        if (
            !match.hostRematchReady ||
            !match.guestRematchReady
        ) {
            return;
        }

        startDraftRematchIfReady(
            code,
            user.uid
        ).catch((error) => {
            console.error(
                "Failed to start rematch:",
                error
            );
        });
    }, [
        user,
        code,
        match?.status,
        match?.host.uid,
        match?.hostRematchReady,
        match?.guestRematchReady,
    ]);

    useEffect(() => {
        if (!code) {
            return;
        }

        if (
            match?.status !==
            "power-selection"
        ) {
            return;
        }

        router.replace(
            `/games/draft/multiplayer/${code}/play`
        );
    }, [
        code,
        match?.status,
        router,
    ]);

    useEffect(() => {
        if (
            !user ||
            !code ||
            !match
        ) {
            return;
        }

        if (
            match.status !==
            "complete"
        ) {
            return;
        }

        if (historySaved) {
            return;
        }

        let cancelled = false;

        async function saveHistory() {
            try {
                await saveDraftMatchHistory(
                    code,
                    user!.uid
                );

                if (!cancelled) {
                    setHistorySaved(
                        true
                    );
                }
            } catch (error) {
                console.error(
                    "Failed to save match history:",
                    error
                );
            }
        }

        saveHistory();

        return () => {
            cancelled = true;
        };
    }, [
        user,
        code,
        match?.status,
        match?.gameNumber,
        historySaved,
    ]);

    useEffect(() => {
        if (
            match?.status ===
            "power-selection"
        ) {
            setHistorySaved(
                false
            );
        }
    }, [
        match?.status,
        match?.gameNumber,
    ]);

    if (
        user &&
        match &&
        match.guest &&
        match.status === "complete" &&
        match.endReason === "forfeit"
    ) {
        const iWon =
            match.winnerUid === user.uid;

        const opponent =
            match.host.uid === user.uid
                ? match.guest
                : match.host;

        return (
            <main className="relative mx-auto min-h-[calc(100vh-130px)] max-w-[1500px] overflow-hidden px-2 py-2 sm:px-4 sm:py-4">
                <div className="pointer-events-none fixed inset-0 overflow-hidden">
                    <div className="absolute left-0 top-0 h-[500px] w-[500px] rounded-full bg-pink-500/10 blur-[150px]" />
                    <div className="absolute right-0 top-0 h-[500px] w-[500px] rounded-full bg-purple-500/10 blur-[150px]" />
                    <div className="absolute bottom-0 left-1/2 h-[400px] w-[400px] -translate-x-1/2 rounded-full bg-yellow-400/5 blur-[120px]" />
                </div>

                <section
                    className={`
                        relative
                        z-10
                        mx-auto
                        max-w-4xl
                        overflow-visible
                        rounded-3xl
                        border
                        bg-black/50
                        p-3
                        text-center
                        backdrop-blur-xl
                        sm:p-4

                        ${
                            iWon
                                ? "border-yellow-400/25 shadow-[0_0_40px_rgba(250,204,21,0.10)]"
                                : "border-red-400/20 shadow-[0_0_40px_rgba(248,113,113,0.08)]"
                        }
                    `}
                >
                    <div className="absolute left-1/2 top-0 h-px w-3/4 -translate-x-1/2 bg-gradient-to-r from-transparent via-yellow-300/70 to-transparent" />

                    <h1 className="p-3 text-lg font-black uppercase tracking-[0.22em] text-white sm:text-4xl sm:tracking-[0.28em]">
                        Final Draft Report
                    </h1>

                    <div className="mt-2 grid grid-cols-3 gap-2">
                        <div className="m-2 flex min-h-[58px] flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] sm:m-3 sm:min-h-[72px]">
                            <p className="text-[7px] font-black uppercase tracking-[0.18em] text-white/35 sm:text-[9px]">Result</p>
                            <p className={`mt-1 text-lg font-black leading-none sm:text-3xl ${iWon ? "text-yellow-300" : "text-red-300"}`}>
                                {iWon ? "VICTORY" : "DEFEAT"}
                            </p>
                        </div>

                        <div className="m-2 flex min-h-[58px] flex-col items-center justify-center rounded-2xl border border-yellow-300/15 bg-yellow-300/[0.04] sm:m-3 sm:min-h-[72px]">
                            <p className="text-[7px] font-black uppercase tracking-[0.18em] text-white/35 sm:text-[9px]">Ended By</p>
                            <p className="mt-1 text-lg font-black leading-none text-yellow-300 sm:text-3xl">Forfeit</p>
                        </div>

                        <div className="m-2 flex min-h-[58px] min-w-0 flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] px-2 sm:m-3 sm:min-h-[72px]">
                            <p className="text-[7px] font-black uppercase tracking-[0.18em] text-white/35 sm:text-[9px]">Opponent</p>
                            <p className="mt-1 max-w-full truncate text-sm font-black leading-none text-white sm:text-xl">
                                {opponent.displayName}
                            </p>
                        </div>
                    </div>

                    <p className="mx-auto mt-2 max-w-xl px-3 text-sm font-medium leading-6 text-white/45">
                        {iWon
                            ? `${opponent.displayName} did not reconnect within 30 seconds. You win the match by forfeit.`
                            : "You were disconnected for too long, so the match was awarded to your opponent."}
                    </p>

                    <button
                        type="button"
                        onClick={() =>
                            router.push(
                                "/games/draft/multiplayer"
                            )
                        }
                        className="mt-5 rounded-2xl bg-gradient-to-r from-pink-600 via-fuchsia-600 to-purple-700 px-7 py-3 text-sm font-black text-white shadow-[0_0_30px_rgba(236,72,153,0.3)] transition hover:-translate-y-1 hover:cursor-pointer hover:shadow-[0_0_45px_rgba(236,72,153,0.55)]"
                    >
                        Back to Multiplayer
                    </button>
                </section>
            </main>
        );
    }

    if (
        !user ||
        !match ||
        !match.guest ||
        !hostState ||
        !guestState
    ) {
        return (
            <main className="flex min-h-[calc(100vh-130px)] items-center justify-center">
                <div className="text-center">

                    <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-pink-500/20 border-t-pink-400" />

                    <p className="mt-4 text-sm font-semibold text-white/40">
                        Preparing final showdown...
                    </p>
                </div>
            </main>
        );
    }

    const myRematchRequested =
        amHost
            ? match.hostRematchRequested
            : match?.guestRematchRequested;

    const opponentRematchRequested =
        amHost
            ? match.guestRematchRequested
            : match?.hostRematchRequested;

    async function handleRematch() {
        if (
            !user ||
            !code ||
            !match ||
            !historySaved ||
            requestingRematch ||
            myRematchRequested
        ) {
            return;
        }

        setRequestingRematch(true);

        try {
            await requestDraftRematch(
                code,
                user.uid
            );
        } catch (error) {
            console.error(
                "Failed to request rematch:",
                error
            );
        } finally {
            setRequestingRematch(false);
        }
    }


    // ---------------------------------------------------------
    // YOUR SIDE
    // ---------------------------------------------------------

    const myState =
        amHost
            ? hostState
            : guestState;

    const opponentState =
        amHost
            ? guestState
            : hostState;

    const opponentPlayer =
        amHost
            ? match.guest
            : match.host;

    const myTotalPower =
        finalMyPicks.reduce(
            (total, pick) =>
                total + pick.power,
            0
        );


    const opponentTotalPower =
        finalOpponentPicks.reduce(
            (total, pick) =>
                total + pick.power,
            0
        );


    const matchupOutcomes =
        finalRevealSlots.map(
            (slot) =>
                getMatchupOutcome(slot)
        );

    const resolvedMatchupCount =
        revealPhase === "matchups"
            ? currentMatchupIndex +
            (matchupEffectStage === "resolved" ? 1 : 0)
            : 0;

    const liveMatchupScore =
        finalRevealSlots
            .slice(0, resolvedMatchupCount)
            .reduce(
                (score, slot, index) => {
                    const outcome =
                        matchupOutcomes[index];

                    if (outcome === "win") {
                        score.me +=
                            slot.isPowerPosition
                                ? getPowerPositionMatchupPoints(
                                    myState.selectedPowerPosition
                                )
                                : 1;
                    }

                    if (outcome === "loss") {
                        score.opponent +=
                            slot.isPowerPosition
                                ? getPowerPositionMatchupPoints(
                                    opponentState.selectedPowerPosition
                                )
                                : 1;
                    }

                    return score;
                },
                {
                    me: 0,
                    opponent: 0,
                }
            );


    const myPositionWins =
        finalRevealSlots.reduce(
            (
                total,
                slot,
                index
            ) => {
                const outcome =
                    matchupOutcomes[index];

                if (
                    outcome !== "win"
                ) {
                    return total;
                }

                const points =
                    slot.isPowerPosition
                        ? getPowerPositionMatchupPoints(
                            myState
                                .selectedPowerPosition
                        )
                        : 1;

                return (
                    total +
                    points
                );
            },
            0
        );


    const opponentPositionWins =
        finalRevealSlots.reduce(
            (
                total,
                slot,
                index
            ) => {
                const outcome =
                    matchupOutcomes[index];

                if (
                    outcome !== "loss"
                ) {
                    return total;
                }

                const points =
                    slot.isPowerPosition
                        ? getPowerPositionMatchupPoints(
                            opponentState
                                .selectedPowerPosition
                        )
                        : 1;

                return (
                    total +
                    points
                );
            },
            0
        );



    const tiedPositions =
        matchupOutcomes.filter(
            (result) =>
                result === "tie"
        ).length;


    const positionalScoreTied =
        myPositionWins ===
        opponentPositionWins;


    const finalIsDraw =
        positionalScoreTied &&
        myTotalPower ===
        opponentTotalPower;


    const iWonFinal =
        !finalIsDraw &&
        (
            myPositionWins >
            opponentPositionWins ||
            (
                positionalScoreTied &&
                myTotalPower >
                opponentTotalPower
            )
        );

    const currentMatchupSlot =
        revealPhase === "matchups"
            ? finalRevealSlots[
            currentMatchupIndex
            ] ?? null
            : null;

    const currentMyInitialPick =
        currentMatchupSlot
            ? myPreAscensionPicks.find(
            (pick) =>
                pick.position ===
                currentMatchupSlot
                    .myPick
                    ?.position
        ) ?? null
            : null;


    const currentMyAscendedPick =
        currentMatchupSlot
            ? revealMyState?.picks.find(
            (pick) =>
                pick.position ===
                currentMatchupSlot
                    .myPick
                    ?.position
        ) ?? null
            : null;


    const currentMyFinalPick =
        currentMatchupSlot
            ? finalMyPicks.find(
            (pick) =>
                pick.position ===
                currentMatchupSlot
                    .myPick
                    ?.position
        ) ?? null
            : null;

    const currentMyDisruptedPick =
        currentMatchupSlot
            ? disruptedMyPicks.find(
            (pick) =>
                pick.position ===
                currentMatchupSlot
                    .myPick
                    ?.position
        ) ?? null
            : null;

    const currentOpponentInitialPick =
        currentMatchupSlot
            ? opponentPreAscensionPicks.find(
            (pick) =>
                pick.position ===
                currentMatchupSlot
                    .opponentPick
                    ?.position
        ) ?? null
            : null;


    const currentOpponentAscendedPick =
        currentMatchupSlot
            ? revealOpponentState
            ?.picks.find(
                (pick) =>
                    pick.position ===
                    currentMatchupSlot
                        .opponentPick
                        ?.position
            ) ?? null
            : null;


    const currentOpponentFinalPick =
        currentMatchupSlot
            ? finalOpponentPicks.find(
            (pick) =>
                pick.position ===
                currentMatchupSlot
                    .opponentPick
                    ?.position
        ) ?? null
            : null;

    const currentOpponentDisruptedPick =
        currentMatchupSlot
            ? disruptedOpponentPicks.find(
            (pick) =>
                pick.position ===
                currentMatchupSlot
                    .opponentPick
                    ?.position
        ) ?? null
            : null;

    const myAscensionAffectsCurrent =
        !!currentMyInitialPick &&
        !!currentMyAscendedPick &&
        currentMyAscendedPick.power >
        currentMyInitialPick.power;


    const opponentAscensionAffectsCurrent =
        !!currentOpponentInitialPick &&
        !!currentOpponentAscendedPick &&
        currentOpponentAscendedPick.power >
        currentOpponentInitialPick.power;


    const opponentDisruptionAffectsCurrent =
        !!currentMyAscendedPick &&
        !!currentMyDisruptedPick &&
        currentMyDisruptedPick.power <
        currentMyAscendedPick.power;


    const myDisruptionAffectsCurrent =
        !!currentOpponentAscendedPick &&
        !!currentOpponentDisruptedPick &&
        currentOpponentDisruptedPick.power <
        currentOpponentAscendedPick.power;

    const ascensionStageActive =
        matchupEffectStage ===
        "ascension" ||
        matchupEffectStage ===
        "disruption" ||
        matchupEffectStage ===
        "power-position" ||
        matchupEffectStage ===
        "resolved";


    const disruptionStageActive =
        matchupEffectStage ===
        "disruption" ||
        matchupEffectStage ===
        "power-position" ||
        matchupEffectStage ===
        "resolved";


    const powerPositionStageActive =
        matchupEffectStage ===
        "power-position" ||
        matchupEffectStage ===
        "resolved";

    const myAscensionActive =
        ascensionStageActive &&
        myAscensionAffectsCurrent;


    const opponentAscensionActive =
        ascensionStageActive &&
        opponentAscensionAffectsCurrent;


    const myDisruptionActive =
        disruptionStageActive &&
        myDisruptionAffectsCurrent;


    const opponentDisruptionActive =
        disruptionStageActive &&
        opponentDisruptionAffectsCurrent;

    function skipReveal() {
        if (!canSkipReveal) {
            return;
        }
        setCurrentMatchupIndex(
            Math.max(
                0,
                finalRevealSlots.length - 1
            )
        );

        setMatchupEffectStage(
            "resolved"
        );

        setRevealPhase(
            "final"
        );
    }

    return (
        <main
            className={`
                mx-auto
                min-h-[calc(100vh-130px)]
                max-w-[1700px]
                px-2
                py-2

                sm:px-4
                sm:py-4

                ${
                    revealPhase !== "final"
                        ? "lg:h-[calc(100vh-130px)] lg:overflow-hidden"
                        : ""
                }
            `}
        >

            {canSkipReveal &&
                revealPhase !== "final" && (
                    <button
                        type="button"
                        onClick={skipReveal}
                        className="fixed right-6 top-32 z-[200] flex items-center gap-2 rounded-full border border-white/15 bg-black/75 px-4 py-2.5 text-xs font-black uppercase tracking-[0.18em] text-white/60 shadow-[0_0_20px_rgba(0,0,0,0.3)] backdrop-blur-xl transition hover:cursor-pointer hover:border-pink-400/40 hover:bg-pink-500/10 hover:text-pink-200"
                    >
                        <span className="text-sm">
                            ⏭
                        </span>

                        Skip Reveal
                    </button>
                )}

            {/* BACKGROUND */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute left-0 top-0 h-[500px] w-[500px] rounded-full bg-pink-500/10 blur-[150px]" />

                <div className="absolute right-0 top-0 h-[500px] w-[500px] rounded-full bg-purple-500/10 blur-[150px]" />

                <div className="absolute bottom-0 left-1/2 h-[400px] w-[400px] -translate-x-1/2 rounded-full bg-fuchsia-500/10 blur-[120px]" />
            </div>

            {/* REMATCH REQUEST NOTIFICATION */}
            {revealPhase === "final" &&
                match.status === "complete" &&
                opponentRematchRequested &&
                !myRematchRequested && (
                    <div
                        className="
                fixed
                right-6
                top-24
                z-[100]
                w-[340px]
                animate-[rematchNotificationIn_450ms_cubic-bezier(.16,1,.3,1)_both]
                overflow-hidden
                rounded-3xl
                border
                border-yellow-400/30
                bg-black/90
                p-5
                shadow-[0_0_40px_rgba(250,204,21,0.18)]
                backdrop-blur-xl
            "
                        role="status"
                        aria-live="polite"
                    >
                        {/* GLOW */}
                        <div
                            className="
                    pointer-events-none
                    absolute
                    -right-12
                    -top-12
                    h-32
                    w-32
                    rounded-full
                    bg-yellow-400/15
                    blur-3xl
                "
                        />

                        <div className="relative z-10">
                            <div className="flex items-start gap-4">

                                {/* ICON */}
                                <div
                                    className="
                            flex
                            h-11
                            w-11
                            shrink-0
                            items-center
                            justify-center
                            rounded-2xl
                            border
                            border-yellow-400/25
                            bg-yellow-500/10
                            text-xl
                            shadow-[0_0_20px_rgba(250,204,21,0.12)]
                        "
                                >
                                    ⚡
                                </div>

                                <div className="min-w-0 flex-1">
                                    <p
                                        className="
                                text-[10px]
                                font-black
                                uppercase
                                tracking-[0.3em]
                                text-yellow-300/60
                            "
                                    >
                                        Rematch Request
                                    </p>

                                    <p className="mt-1 text-base font-black text-white">
                                        {opponentPlayer.displayName} wants a rematch
                                    </p>

                                    <p className="mt-1 text-xs leading-5 text-white/40">
                                        Run it back?
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={handleRematch}
                                disabled={requestingRematch || !historySaved || myRematchRequested}
                                className="
                                    mt-4
                                    w-full
                                    rounded-2xl
                                    border
                                    border-yellow-300/40
                                    bg-gradient-to-r
                                    from-yellow-400
                                    via-amber-400
                                    to-yellow-500
                                    px-5
                                    py-3
                                    text-sm
                                    font-black
                                    text-black
                                    shadow-[0_0_22px_rgba(250,204,21,0.22)]
                                    transition-all
                                    duration-200
                                    hover:-translate-y-0.5
                                    hover:shadow-[0_0_32px_rgba(250,204,21,0.4)]
                                    hover:cursor-pointer
                                    disabled:cursor-not-allowed
                                    disabled:opacity-60
                                "
                            >
                                {!historySaved
                                    ? "Saving Match..."
                                    : requestingRematch
                                        ? "Requesting..."
                                        : myRematchRequested
                                            ? "Rematch Requested"
                                            : "Rematch"}
                            </button>
                        </div>
                    </div>
                )}

            {(
                revealPhase ===
                        "ascension" ||
                        revealPhase ===
                        "disruption" ||
                        revealPhase ===
                        "matchups"
                    ) && (
                        <div
                            className="
                    pointer-events-none
                    fixed
                    inset-0
                    z-40
                "
                >

                    {/* ====================================== */}
                    {/* ASCENSIONS */}
                    {/* ====================================== */}

                            <div
                                className={`
                                    matchup-ascension-row
                                    absolute
                                    left-4
                                    right-4
                                    top-1/2
                                    flex
                                    items-start
                                    justify-center
                                    gap-2
                                    transition-transform
                                    duration-700
                                    ease-[cubic-bezier(.16,1,.3,1)]
                            
                                    sm:left-0
                                    sm:right-0
                                    sm:gap-10
                            
                                    ${
                                        revealPhase === "ascension"
                                            ? "effect-row-center"
                                            : "ascension-row-bottom"
                                    }
                                `}
                            >

                        <RevealEffectChoice
                            owner="Your Ascension"
                            name={
                                revealMyState
                                    ?.selectedAscension ??
                                null
                            }
                            description={
                                revealMyState
                                    ?.selectedAscension
                                    ? ascensionInfo[
                                        revealMyState
                                            .selectedAscension
                                        ].description
                                    : null
                            }
                            type="ascension"
                            compact={false}
                            glowing={
                                revealPhase ===
                                "matchups" &&
                                myAscensionActive
                            }
                        />


                        <RevealEffectChoice
                            owner={`${opponentPlayer.displayName}'s Ascension`}
                            name={
                                revealOpponentState
                                    ?.selectedAscension ??
                                null
                            }
                            description={
                                revealOpponentState
                                    ?.selectedAscension
                                    ? ascensionInfo[
                                        revealOpponentState
                                            .selectedAscension
                                        ].description
                                    : null
                            }
                            type="ascension"
                            compact={false}
                            glowing={
                                revealPhase ===
                                "matchups" &&
                                opponentAscensionActive
                            }
                        />

                    </div>


                    {/* ====================================== */}
                    {/* DISRUPTIONS */}
                    {/* ====================================== */}

                    {revealPhase !==
                        "ascension" && (
                            <div
                                className={`
                                    matchup-disruption-row
                                    absolute
                                    left-4
                                    right-4
                                    top-1/2
                                    flex
                                    items-start
                                    justify-center
                                    gap-2
                                    transition-transform
                                    duration-700
                                    ease-[cubic-bezier(.16,1,.3,1)]
                            
                                    sm:left-0
                                    sm:right-0
                                    sm:gap-10
                            
                                    ${revealPhase === "disruption"
                                        ? "disruption-row-center"
                                        : "disruption-row-bottom"
                                    }
                                `}
                            >

                                <RevealEffectChoice
                                    owner="Your Disruption"
                                    name={
                                        revealMyState
                                            ?.selectedDisruption ??
                                        null
                                    }
                                    description={
                                        revealMyState
                                            ?.selectedDisruption
                                            ? disruptionInfo[
                                                revealMyState
                                                    .selectedDisruption
                                                ].description
                                            : null
                                    }
                                    type="disruption"
                                    compact={false}
                                    glowing={
                                        revealPhase ===
                                        "matchups" &&
                                        myDisruptionActive
                                    }
                                />


                                <RevealEffectChoice
                                    owner={`${opponentPlayer.displayName}'s Disruption`}
                                    name={
                                        revealOpponentState
                                            ?.selectedDisruption ??
                                        null
                                    }
                                    description={
                                        revealOpponentState
                                            ?.selectedDisruption
                                            ? disruptionInfo[
                                                revealOpponentState
                                                    .selectedDisruption
                                                ].description
                                            : null
                                    }
                                    type="disruption"
                                    compact={false}
                                    glowing={
                                        revealPhase ===
                                        "matchups" &&
                                        opponentDisruptionActive
                                    }
                                />

                            </div>
                        )}

                </div>
            )}


            <div className="text-center">

                {/* ============================== */}
                {/* INTRO */}
                {/* ============================== */}

                {revealPhase === "intro" && (
                    <div
                        className="
                            flex
                            min-h-[520px]
                            flex-col
                            items-center
                            justify-center
                            animate-[finalReveal_700ms_cubic-bezier(.16,1,.3,1)_both]
                        "
                    >
                        <p className="text-xs font-black uppercase tracking-[0.4em] text-pink-300/50">
                            Multiplayer Draft
                        </p>

                        <h1 className="mt-2 text-4xl font-black uppercase tracking-[0.16em] text-white sm:text-6xl sm:tracking-[0.22em]">
                            Final Showdown
                        </h1>

                        <p className="mt-4 text-sm font-semibold text-white/40">
                            Every position matters.
                        </p>
                    </div>
                )}


                {/* ============================== */}
                {/* ASCENSION REVEAL */}
                {/* ============================== */}

                {revealPhase ===
                    "ascension" && (
                        <div
                            className="
                                reveal-phase-panel
                                relative
                                flex
                                min-h-[560px]
                                flex-col
                                items-center
                                justify-start
                                pt-10

                                lg:h-full
                                lg:min-h-0
                                lg:pt-8
                            "
                        >
                            <p className="text-xs font-black uppercase tracking-[0.4em] text-yellow-300/55">
                                Ascension Reveal
                            </p>

                            <h2 className="mt-2 text-3xl font-black text-yellow-100 sm:text-4xl">
                                POWER AWAKENS
                            </h2>

                            <p className="mt-2 text-sm text-white/35">
                                Both players reveal their Ascension.
                            </p>

                            <RevealProgressBar
                                tone="ascension"
                            />
                        </div>
                    )}

                {/* ============================== */}
                {/* DISRUPTION REVEAL */}
                {/* ============================== */}

                {revealPhase ===
                    "disruption" && (
                        <div
                            className="
                                reveal-phase-panel
                                relative
                                flex
                                min-h-[560px]
                                flex-col
                                items-center
                                justify-start
                                pt-10

                                lg:h-full
                                lg:min-h-0
                                lg:pt-8
                            "
                        >
                            <p className="text-xs font-black uppercase tracking-[0.4em] text-red-300/55">
                                Disruption Reveal
                            </p>

                            <h2 className="mt-2 text-3xl font-black text-red-100 sm:text-4xl">
                                COUNTERATTACK
                            </h2>

                            <p className="mt-2 text-sm text-white/35">
                                Both players reveal their Disruption.
                            </p>

                            <RevealProgressBar
                                tone="disruption"
                            />
                        </div>
                    )}


                {/* ============================== */}
                {/* SINGLE MATCHUP */}
                {/* ============================== */}

                {revealPhase ===
                    "matchups" &&
                    currentMatchupSlot &&
                    currentMyInitialPick &&
                    currentMyAscendedPick &&
                    currentMyFinalPick &&
                    currentOpponentInitialPick &&
                    currentOpponentAscendedPick &&
                    currentOpponentFinalPick &&
                    currentMyDisruptedPick &&
                    currentOpponentDisruptedPick && (
                        <CinematicMatchup
                            key={
                                currentMatchupIndex
                            }
                            slot={
                                currentMatchupSlot
                            }
                            matchupNumber={
                                currentMatchupIndex +
                                1
                            }
                            totalMatchups={
                                finalRevealSlots.length
                            }
                            myMatchupScore={
                                liveMatchupScore.me
                            }
                            opponentMatchupScore={
                                liveMatchupScore.opponent
                            }
                            myState={
                                myState
                            }
                            opponentState={
                                opponentState
                            }
                            opponentName={
                                opponentPlayer.displayName
                            }

                            myInitialPower={
                                currentMyInitialPick.power
                            }
                            myAscendedPower={
                                currentMyAscendedPick.power
                            }
                            myFinalPower={
                                currentMyFinalPick.power
                            }

                            opponentInitialPower={
                                currentOpponentInitialPick.power
                            }
                            opponentAscendedPower={
                                currentOpponentAscendedPick.power
                            }
                            opponentFinalPower={
                                currentOpponentFinalPick.power
                            }

                            effectStage={
                                matchupEffectStage
                            }

                            myDisruptedPower={
                                currentMyDisruptedPick.power
                            }

                            opponentDisruptedPower={
                                currentOpponentDisruptedPick.power
                            }

                            myDecoySiphon={
                                myDecoySiphon
                            }

                            opponentDecoySiphon={
                                opponentDecoySiphon
                            }
                        />
                    )}


                {/* ============================== */}
                {/* FINAL SUMMARY */}
                {/* ============================== */}

                {revealPhase === "final" && (
                    <div className="animate-[finalReveal_900ms_cubic-bezier(.16,1,.3,1)_both] text-left">
                        <section
                            className="
                                relative
                                overflow-visible
                                rounded-3xl
                                border
                                border-pink-500/20
                                bg-black/50
                                p-3
                                shadow-[0_0_35px_rgba(236,72,153,0.10)]
                                backdrop-blur-xl

                                sm:p-4
                            "
                        >
                            <div className="absolute left-1/2 top-0 h-px w-3/4 -translate-x-1/2 bg-gradient-to-r from-transparent via-yellow-300/70 to-transparent" />

                            <div className="relative text-center">
                                <h1 className="p-3 text-lg font-black uppercase tracking-[0.22em] text-white sm:text-4xl sm:tracking-[0.28em]">
                                    Final Draft Report
                                </h1>
                            </div>

                            {/* SCORE STRIP */}
                            <div className="mt-2 grid grid-cols-3 gap-2">
                                <div className="m-2 flex min-h-[58px] flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] px-1 text-center sm:m-3 sm:min-h-[72px]">
                                    <p className="text-[7px] font-black uppercase tracking-[0.18em] text-white/35 sm:text-[9px]">
                                        Result
                                    </p>
                                    <p
                                        className={`
                                            mt-1
                                            text-base
                                            font-black
                                            leading-none
                                            sm:text-3xl

                                            ${
                                                finalIsDraw
                                                    ? "text-white"
                                                    : iWonFinal
                                                        ? "text-yellow-300 drop-shadow-[0_0_14px_rgba(250,204,21,0.55)]"
                                                        : "text-purple-300 drop-shadow-[0_0_14px_rgba(168,85,247,0.5)]"
                                            }
                                        `}
                                    >
                                        {finalIsDraw
                                            ? "DRAW"
                                            : iWonFinal
                                                ? "VICTORY"
                                                : "DEFEAT"}
                                    </p>
                                </div>

                                <div className="m-2 flex min-h-[58px] flex-col items-center justify-center rounded-2xl border border-yellow-300/15 bg-yellow-300/[0.04] text-center sm:m-3 sm:min-h-[72px]">
                                    <p className="text-[7px] font-black uppercase tracking-[0.16em] text-white/35 sm:text-[9px]">
                                        Position Score
                                    </p>
                                    <p className="mt-1 text-xl font-black leading-none text-white sm:text-4xl">
                                        {myPositionWins}
                                        <span className="mx-1 text-white/20">-</span>
                                        {opponentPositionWins}
                                    </p>
                                </div>

                                <div className="m-2 flex min-h-[58px] flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-center sm:m-3 sm:min-h-[72px]">
                                    <p className="text-[7px] font-black uppercase tracking-[0.18em] text-white/35 sm:text-[9px]">
                                        Team Power
                                    </p>
                                    <p className="mt-1 flex items-center justify-center gap-1 text-lg font-black leading-none text-yellow-300 sm:text-3xl">
                                        <RollingPower value={myTotalPower} />
                                        <span className="text-white/20">-</span>
                                        <RollingPower value={opponentTotalPower} />
                                    </p>
                                </div>
                            </div>

                            {positionalScoreTied && (
                                <div className="mx-3 mt-1 rounded-xl border border-yellow-400/15 bg-yellow-500/[0.04] px-3 py-2 text-center">
                                    <p className="text-[8px] font-black uppercase tracking-[0.18em] text-yellow-200/55">
                                        {finalIsDraw
                                            ? "Position score and Team Power are tied"
                                            : "Position score tied • Team Power decides the winner"}
                                    </p>
                                </div>
                            )}

                            {/* EFFECT SUMMARY */}
                            <div className="mx-3 mt-3 grid grid-cols-2 gap-2 lg:grid-cols-4">
                                <div className="min-w-0 rounded-2xl border border-yellow-400/20 bg-yellow-500/[0.05] p-3">
                                    <p className="text-[7px] font-black uppercase tracking-[0.16em] text-pink-300/50">Your Ascension</p>
                                    <p className="mt-1 truncate text-xs font-black text-yellow-100 sm:text-sm">
                                        {myState.selectedAscension ?? "None"}
                                    </p>
                                </div>

                                <div className="min-w-0 rounded-2xl border border-yellow-400/20 bg-yellow-500/[0.05] p-3">
                                    <p className="truncate text-[7px] font-black uppercase tracking-[0.16em] text-purple-300/50">
                                        {opponentPlayer.displayName}&apos;s Ascension
                                    </p>
                                    <p className="mt-1 truncate text-xs font-black text-yellow-100 sm:text-sm">
                                        {opponentState.selectedAscension ?? "None"}
                                    </p>
                                </div>

                                <div className="min-w-0 rounded-2xl border border-red-400/20 bg-red-500/[0.04] p-3">
                                    <p className="text-[7px] font-black uppercase tracking-[0.16em] text-pink-300/50">Your Disruption</p>
                                    <p className="mt-1 truncate text-xs font-black text-red-100 sm:text-sm">
                                        {myState.selectedDisruption ?? "None"}
                                    </p>
                                </div>

                                <div className="min-w-0 rounded-2xl border border-red-400/20 bg-red-500/[0.04] p-3">
                                    <p className="truncate text-[7px] font-black uppercase tracking-[0.16em] text-purple-300/50">
                                        {opponentPlayer.displayName}&apos;s Disruption
                                    </p>
                                    <p className="mt-1 truncate text-xs font-black text-red-100 sm:text-sm">
                                        {opponentState.selectedDisruption ?? "None"}
                                    </p>
                                </div>
                            </div>

                            {/* MATCH BREAKDOWN */}
                            <div className="mx-3 mt-3">
                                <div className="flex items-center justify-between gap-3">
                                    <p className="text-[8px] font-black uppercase tracking-[0.22em] text-pink-300/50 sm:text-[10px]">
                                        Match Breakdown
                                    </p>

                                    {tiedPositions > 0 && (
                                        <p className="text-[8px] font-black uppercase tracking-widest text-white/25">
                                            {tiedPositions} {tiedPositions === 1 ? "Tie" : "Ties"}
                                        </p>
                                    )}
                                </div>

                                <div
                                    className="
                                        mt-2
                                        grid
                                        gap-2

                                        xl:grid-cols-[minmax(0,4fr)_minmax(210px,1fr)]
                                        xl:items-center
                                    "
                                >
                                    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                                        {finalNormalSlots.map(
                                            (slot) => (
                                                <HeadToHeadReveal
                                                    key={slot.label}
                                                    slot={slot}
                                                    revealed={true}
                                                    ascensionApplied={true}
                                                    myState={myState}
                                                    opponentState={opponentState}
                                                    opponentName={opponentPlayer.displayName}
                                                    outcome={getMatchupOutcome(slot)}
                                                />
                                            )
                                        )}
                                    </div>

                                    {finalPowerSummarySlot && (
                                        <div
                                            className="
                                                flex
                                                h-full
                                                items-center
                                                justify-center
                                            "
                                        >
                                            <div
                                                className="
                                                    w-full

                                                    sm:max-w-[calc((100%-0.5rem)/2)]

                                                    lg:max-w-[calc((100%-1.5rem)/4)]

                                                    xl:max-w-none
                                                "
                                            >
                                                <HeadToHeadReveal
                                                    slot={finalPowerSummarySlot}
                                                    revealed={true}
                                                    ascensionApplied={true}
                                                    myState={myState}
                                                    opponentState={opponentState}
                                                    opponentName={opponentPlayer.displayName}
                                                    outcome={getMatchupOutcome(
                                                        finalPowerSummarySlot
                                                    )}
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </section>

                        {/* ACTIONS */}
                        <div className="mt-4 flex flex-col justify-center gap-3 sm:flex-row">
                            <button
                                type="button"
                                onClick={handleRematch}
                                disabled={
                                    requestingRematch ||
                                    myRematchRequested ||
                                    match.status !== "complete"
                                }
                                className={`
                                    rounded-2xl
                                    border
                                    px-8
                                    py-4
                                    font-black
                                    transition-all
                                    duration-300

                                    ${
                                        myRematchRequested
                                            ? "cursor-not-allowed border-yellow-400/25 bg-yellow-500/10 text-yellow-200 opacity-70"
                                            : "border-yellow-300/40 bg-gradient-to-r from-yellow-300 via-amber-300 to-yellow-500 text-purple-950 shadow-[0_0_25px_rgba(250,204,21,0.3)] hover:-translate-y-1 hover:cursor-pointer hover:shadow-[0_0_40px_rgba(250,204,21,0.55)]"
                                    }
                                `}
                            >
                                {myRematchRequested
                                    ? opponentRematchRequested
                                        ? "Starting Rematch..."
                                        : "Waiting for Opponent..."
                                    : requestingRematch
                                        ? "Requesting..."
                                        : "⚡ Rematch"}
                            </button>

                            <button
                                type="button"
                                onClick={() =>
                                    router.push(
                                        "/games/draft/multiplayer"
                                    )
                                }
                                className="rounded-2xl bg-gradient-to-r from-pink-600 via-fuchsia-600 to-purple-700 px-8 py-4 font-black text-white shadow-[0_0_30px_rgba(236,72,153,0.3)] transition hover:-translate-y-1 hover:cursor-pointer hover:shadow-[0_0_45px_rgba(236,72,153,0.55)]"
                            >
                                Leave Match
                            </button>
                        </div>
                    </div>
                )}
            </div>

            <style>{`   
                    
                    .effect-row-center {
                        transform: translateY(-50%);
                    }
                    
                    .disruption-row-center {
                        transform: translateY(
                            calc(-50% + 80px)
                        );
                    }
                    
                    .ascension-row-bottom {
                        transform:
                            translateY(
                                calc(50vh - 235px - 50%)
                            );
                    }
                    
                    .disruption-row-bottom {
                        transform:
                            translateY(
                                calc(50vh - 85px - 50%)
                            );
                    }    
                    
                    @media (max-height: 760px) {
                        .reveal-phase-panel {
                            min-height: 540px !important;
                            padding-top: 2rem !important;
                        }
                    }
                    
                    @media (max-height: 680px) {
                        .reveal-phase-panel {
                            min-height: 480px !important;
                            padding-top: 1.25rem !important;
                        }
                    }
                    
                    @media (max-height: 760px) and (min-width: 640px) {
                        .reveal-effect-choice-full {
                            width: 360px !important;
                            padding: 1rem 1.25rem !important;
                            border-radius: 1.25rem !important;
                        }
                    
                        .reveal-effect-choice-full p:nth-of-type(1) {
                            font-size: 7px !important;
                        }
                    
                        .reveal-effect-choice-full p:nth-of-type(2) {
                            font-size: 1.15rem !important;
                            margin-top: 0.25rem !important;
                        }
                    
                        .reveal-effect-choice-full p:nth-of-type(3) {
                            font-size: 0.7rem !important;
                            line-height: 1.05rem !important;
                            margin-top: 0.5rem !important;
                        }
                    }
                    
                    @media (max-height: 680px) and (min-width: 640px) {
                        .reveal-effect-choice-full {
                            width: 320px !important;
                            padding: 0.8rem 1rem !important;
                        }
                    
                        .reveal-effect-choice-full p:nth-of-type(2) {
                            font-size: 1rem !important;
                        }
                    
                        .reveal-effect-choice-full p:nth-of-type(3) {
                            font-size: 0.65rem !important;
                            line-height: 0.95rem !important;
                        }
                    }
            
                    @media (max-height: 760px) {
                        .cinematic-matchup-grid {
                            transform: none;
                        }
                    }
            
                    @media (max-height: 850px) and (min-width: 640px) {
                        .cinematic-matchup {
                            min-height: 500px !important;
                            padding-top: 7rem !important;
                            padding-bottom: 0.75rem !important;
                        }
                    
                        .cinematic-card-shell {
                            max-width: 220px !important;
                        }
                    }
                    
                    @media (max-height: 720px) and (min-width: 640px) {
                        .cinematic-matchup {
                            min-height: 470px !important;
                            padding-top: 6.5rem !important;
                            padding-bottom: 0.5rem !important;
                        }
                    }
                    
                    @media (max-height: 760px) and (min-width: 640px) {
                        .cinematic-card-shell {
                            max-width: 220px !important;
                        }
                    }
                
                    @keyframes powerBoost {
                        0% {
                            transform: scale(1);
                            filter: brightness(1);
                        }
                
                        45% {
                            transform: scale(1.35);
                            filter: brightness(2);
                        }
                
                        100% {
                            transform: scale(1);
                            filter: brightness(1);
                        }
                    }
                
                    @keyframes finalReveal {
                        0% {
                            opacity: 0;
                            transform:
                                scale(0.85)
                                translateY(35px);
                        }
                
                        60% {
                            opacity: 1;
                            transform:
                                scale(1.03)
                                translateY(0);
                        }
                
                        100% {
                            opacity: 1;
                            transform: scale(1);
                        }
                    }
                    
                    @keyframes rematchNotificationIn {
                        0% {
                            opacity: 0;
                            transform:
                                translateX(50px)
                                scale(0.92);
                            filter: blur(6px);
                        }
                    
                        60% {
                            opacity: 1;
                            transform:
                                translateX(-5px)
                                scale(1.02);
                            filter: blur(0);
                        }
                    
                        100% {
                            opacity: 1;
                            transform:
                                translateX(0)
                                scale(1);
                            filter: blur(0);
                        }
                    }
                    @keyframes battleCardLeft {
                        0% {
                            opacity: 0;
                            transform:
                                translateX(-70vw)
                                scale(0.65)
                                rotate(-8deg);
                            filter: blur(10px);
                        }
                    
                        65% {
                            opacity: 1;
                            transform:
                                translateX(18px)
                                scale(1.04)
                                rotate(1deg);
                            filter: blur(0);
                        }
                    
                        100% {
                            opacity: 1;
                            transform:
                                translateX(0)
                                scale(1)
                                rotate(0);
                        }
                    }
                    
                    @keyframes battleCardRight {
                        0% {
                            opacity: 0;
                            transform:
                                translateX(70vw)
                                scale(0.65)
                                rotate(8deg);
                            filter: blur(10px);
                        }
                    
                        65% {
                            opacity: 1;
                            transform:
                                translateX(-18px)
                                scale(1.04)
                                rotate(-1deg);
                            filter: blur(0);
                        }
                    
                        100% {
                            opacity: 1;
                            transform:
                                translateX(0)
                                scale(1)
                                rotate(0);
                        }
                    }
                    
                    @keyframes battleVs {
                        0%,
                        55% {
                            opacity: 0;
                            transform: scale(3);
                        }
                    
                        70% {
                            opacity: 1;
                            transform: scale(0.8);
                        }
                    
                        85% {
                            transform: scale(1.15);
                        }
                    
                        100% {
                            opacity: 1;
                            transform: scale(1);
                        }
                    }
                    
                    @keyframes battleImpact {
                        0%,
                        55% {
                            opacity: 0;
                            transform: scale(0.2);
                        }
                    
                        70% {
                            opacity: 0.8;
                            transform: scale(1);
                        }
                    
                        100% {
                            opacity: 0;
                            transform: scale(2.8);
                        }
                    }
                    
                    @keyframes battleWinner {
                        0% {
                            transform: scale(1);
                            filter: brightness(1);
                        }
                    
                        60% {
                            transform: scale(1.075);
                            filter: brightness(1.35);
                        }
                    
                        100% {
                            transform: scale(1.055);
                            filter: brightness(1.15);
                        }
                    }
                    
                    @keyframes battleLoser {
                        0% {
                            transform: scale(1);
                            opacity: 1;
                            filter: brightness(1);
                        }
                    
                        100% {
                            transform: scale(0.94);
                            opacity: 0.55;
                            filter: brightness(0.55);
                        }
                    }
                    
                    
                    @keyframes battleEnergy {
                        0% {
                            opacity: 0;
                            transform:
                                translate(-50%, -50%)
                                scale(0.5);
                        }
                    
                        45% {
                            opacity: 1;
                        }
                    
                        100% {
                            opacity: 0.35;
                            transform:
                                translate(-50%, -50%)
                                scale(1.4);
                        }
                    }
                    
                    @keyframes revealProgress {
                        from {
                            transform: scaleX(0);
                        }
                    
                        to {
                            transform: scaleX(1);
                        }
                    }
                    
                    @keyframes victoryWash {
                        0% {
                            opacity: 0;
                        }
                    
                        30% {
                            opacity: 1;
                        }
                    
                        100% {
                            opacity: 0.7;
                        }
                    }
                    
                    
                    @keyframes victoryBurst {
                        0% {
                            opacity: 0;
                            transform:
                                translateY(-50%)
                                scale(0.2);
                        }
                    
                        35% {
                            opacity: 1;
                            transform:
                                translateY(-50%)
                                scale(1.15);
                        }
                    
                        100% {
                            opacity: 0.3;
                            transform:
                                translateY(-50%)
                                scale(1.45);
                        }
                    }
                    
                    
                    @keyframes victorySlash {
                        0% {
                            opacity: 0;
                            transform:
                                translateX(-100%)
                                scaleX(0.2);
                        }
                    
                        35% {
                            opacity: 1;
                        }
                    
                        100% {
                            opacity: 0;
                            transform:
                                translateX(100%)
                                scaleX(1);
                        }
                    }
                    
                    
                    @keyframes victorySlashSecondary {
                        0% {
                            opacity: 0;
                            transform:
                                translateX(-70%)
                                scaleX(0.3);
                        }
                    
                        45% {
                            opacity: 0.8;
                        }
                    
                        100% {
                            opacity: 0;
                            transform:
                                translateX(70%)
                                scaleX(1);
                        }
                    }
                    
                    
                    @keyframes victoryFrame {
                        0% {
                            opacity: 0;
                            transform: scale(1.12);
                            filter: brightness(2);
                        }
                    
                        45% {
                            opacity: 1;
                            transform: scale(0.98);
                        }
                    
                        100% {
                            opacity: 0.7;
                            transform: scale(1);
                        }
                    }
                    
                    
                    @keyframes victoryWord {
                        0% {
                            opacity: 0;
                            transform:
                                translateY(-50%)
                                translateX(-40px)
                                scale(1.2);
                            filter: blur(10px);
                        }
                    
                        60% {
                            opacity: 1;
                            filter: blur(0);
                        }
                    
                        100% {
                            opacity: 1;
                            transform:
                                translateY(-50%)
                                translateX(0)
                                scale(1);
                        }
                    }
                    
                    
                    @keyframes victoryStamp {
                        0% {
                            opacity: 0;
                            transform:
                                translateY(25px)
                                scale(1.35);
                            filter: blur(5px);
                        }
                    
                        60% {
                            opacity: 1;
                            transform:
                                translateY(-3px)
                                scale(0.97);
                            filter: blur(0);
                        }
                    
                        100% {
                            opacity: 1;
                            transform:
                                translateY(0)
                                scale(1);
                        }
                    }
                    
                    
                    @keyframes tieBurst {
                        0% {
                            opacity: 0;
                            transform:
                                translate(-50%, -50%)
                                scale(0.3);
                        }
                    
                        55% {
                            opacity: 1;
                        }
                    
                        100% {
                            opacity: 0.4;
                            transform:
                                translate(-50%, -50%)
                                scale(1.4);
                        }
                    }
                    
                    
                    @keyframes tieSlash {
                        0% {
                            opacity: 0;
                            transform:
                                translate(-50%, -50%)
                                scaleX(0);
                        }
                    
                        50% {
                            opacity: 1;
                        }
                    
                        100% {
                            opacity: 0;
                            transform:
                                translate(-50%, -50%)
                                scaleX(1.2);
                        }
                    }
                    
                    @keyframes powerPositionPulse {
                        0% {
                            opacity: 0;
                            transform: scale(0.3);
                        }
                    
                        45% {
                            opacity: 1;
                            transform: scale(1.15);
                        }
                    
                        100% {
                            opacity: 0.45;
                            transform: scale(1.5);
                        }
                    }
                    
                    
                    @keyframes powerPositionPullLeft {
                        0% {
                            opacity: 0;
                            transform:
                                translateX(45px)
                                scale(0.7);
                            filter: blur(6px);
                        }
                    
                        50% {
                            opacity: 1;
                            filter: blur(0);
                        }
                    
                        100% {
                            opacity: 1;
                            transform:
                                translateX(-12px)
                                scale(1);
                            filter: blur(0);
                        }
                    }
                    
                    
                    @keyframes powerPositionPullRight {
                        0% {
                            opacity: 0;
                            transform:
                                translateX(-45px)
                                scale(0.7);
                            filter: blur(6px);
                        }
                    
                        50% {
                            opacity: 1;
                            filter: blur(0);
                        }
                    
                        100% {
                            opacity: 1;
                            transform:
                                translateX(12px)
                                scale(1);
                            filter: blur(0);
                        }
                    }
                    
                    @keyframes tieVsCross {
                        0% {
                            opacity: 0;
                            transform:
                                translate(-50%, -50%)
                                scaleX(0.1);
                            filter: brightness(1);
                        }

                        45% {
                            opacity: 1;
                            transform:
                                translate(-50%, -50%)
                                scaleX(1.08);
                            filter: brightness(2);
                        }

                        100% {
                            opacity: 0.9;
                            transform:
                                translate(-50%, -50%)
                                scaleX(1);
                            filter: brightness(1.2);
                        }
                    }

                    @keyframes tieClashLeft {
                        0% {
                            opacity: 0;
                            transform:
                                translateX(-60px)
                                scaleX(0.3);
                        }
                    
                        55% {
                            opacity: 1;
                        }
                    
                        100% {
                            opacity: 0.8;
                            transform:
                                translateX(0)
                                scaleX(1);
                        }
                    }
                    
                    @keyframes tieClashRight {
                        0% {
                            opacity: 0;
                            transform:
                                translateX(60px)
                                scaleX(0.3);
                        }
                    
                        55% {
                            opacity: 1;
                        }
                    
                        100% {
                            opacity: 0.8;
                            transform:
                                translateX(0)
                                scaleX(1);
                        }
                    }
                    
                    @keyframes scoreboardPop {
                        0% {
                            transform: scale(1);
                            filter:
                                brightness(1)
                                drop-shadow(0 0 0 currentColor);
                        }
                    
                        45% {
                            transform: scale(1.12);
                            filter:
                                brightness(2.3)
                                drop-shadow(0 0 18px currentColor)
                                drop-shadow(0 0 40px currentColor);
                        }
                    
                        100% {
                            transform: scale(1);
                            filter:
                                brightness(1.45)
                                drop-shadow(0 0 10px currentColor)
                                drop-shadow(0 0 24px currentColor);
                        }
                    }
                    
                    @media (max-width: 639px) {
                        .ascension-row-bottom {
                            transform:
                                translateY(
                                    calc(50vh - 250px - 50%)
                                );
                        }
                    
                        .disruption-row-bottom {
                            transform:
                                translateY(
                                    calc(50vh - 100px - 50%)
                                );
                        }
                    }
                   
                `}
            </style>
        </main>
    );
}