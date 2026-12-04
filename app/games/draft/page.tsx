"use client";

import {useEffect, useState, useRef, useMemo, type ReactNode,} from "react";
import {draftCharacters, DraftCharacter, DraftPosition, AnyDraftPosition, DynamicDuoTier} from "@/data/draftCharacters";
import {
    applyTeamBonuses,
    calculateDraftPower,
    draftPositions,
    getDraftPickGrade, getDynamicDuoMatchForCharacter, getGradeGlow, getGradeStyle, getPositionIcon,
} from "@/data/draftLogic";
import {auth, getDraftHighScore, saveDraftHighScore, type DraftHighScore,} from "@/lib/firebase";
import { onAuthStateChanged, type User } from "firebase/auth";
import { useRouter } from "next/navigation";
import type { DraftPick, DraftResult } from "@/types/draft";
import PositionBreakdownTooltip from "@/app/components/PositionBreakdownToolTip";
import DynamicDuoRainbowAura from "@/app/components/dynamic-duo/DynamicDuoRainbowAura";
import DynamicDuoReveal, {DynamicDuoRevealData} from "@/app/components/dynamic-duo/DynamicDuoReveal";
import LegendaryPickReveal from "@/app/components/LegendaryPickReveal";
import GradeEffectWrap from "@/app/components/GradeEffectWrap";

function getDraftGrade(totalPower: number) {
    if (totalPower >= 750) return "Legendary";
    if (totalPower >= 704) return "S";
    if (totalPower >= 656) return "A";
    if (totalPower >= 592) return "B";
    if (totalPower >= 528) return "C";
    return "D";
}

const TEST_DUO_IDS = [
    "",
    "",
];

function getRandomCharacter(
    usedIds: string[]
): DraftCharacter {
    const applyRandomImage = (
        character: DraftCharacter
    ): DraftCharacter => {
        if (!character.imageUrls?.length) {
            return character;
        }

        const randomImage =
            character.imageUrls[
                Math.floor(
                    Math.random() *
                    character.imageUrls.length
                )
                ];

        return {
            ...character,
            imageUrl: randomImage,
        };
    };

    const testCharacterId =
        TEST_DUO_IDS[
            usedIds.length
            ];

    if (testCharacterId) {
        const testCharacter =
            draftCharacters.find(
                (character) =>
                    character.id ===
                    testCharacterId
            );

        if (testCharacter) {
            return applyRandomImage(
                testCharacter
            );
        }
    }

    const available =
        draftCharacters.filter(
            (character) =>
                !usedIds.includes(
                    character.id
                )
        );

    const character =
        available[
            Math.floor(
                Math.random() *
                available.length
            )
            ];

    return applyRandomImage(character);
}

export default function DraftPage() {
    const [usedCharacterIds, setUsedCharacterIds] = useState<string[]>([]);
    const [currentCharacter, setCurrentCharacter] = useState<DraftCharacter | null>(null);
    const [hoveredPosition, setHoveredPosition] = useState<AnyDraftPosition | null>(null);
    const [picks, setPicks] = useState<DraftPick[]>([]);
    const [user, setUser] = useState<User | null>(null);
    const [highScore, setHighScore] = useState<DraftHighScore | null>(null);
    const [rerollUsed, setRerollUsed] = useState(false);
    const [isNewHighScore, setIsNewHighScore] = useState(false);
    const [isDraggingCard, setIsDraggingCard] = useState(false);
    const [pendingPick, setPendingPick] = useState<{
        character: DraftCharacter;
        position: AnyDraftPosition;
    } | null>(null);
    const [legendaryReveal, setLegendaryReveal] = useState<DraftPick | null>(null);
    const [dynamicDuoReveal, setDynamicDuoReveal,] = useState<DynamicDuoRevealData | null>(null);
    const [isLeavingDraft, setIsLeavingDraft] = useState(false);
    const [showDraftInfo, setShowDraftInfo] = useState(false);
    const [hoveredInfoPosition, setHoveredInfoPosition,] = useState<AnyDraftPosition | null>(null);
    const availablePositions = draftPositions;

    const totalRounds = availablePositions.length;

    const currentRound = Math.min(
        picks.length + 1,
        totalRounds
    );

    const router = useRouter();

    const droppedInSlotRef = useRef(false);
    const dragSkeletonTimeoutRef = useRef<number | null>(null);

    const filledPositions = picks.map((pick) => pick.position);
    const draftComplete =
        picks.length === availablePositions.length;

    const gridPositions = draftPositions;

    const currentDynamicDuo =
        useMemo(() => {
            if (!currentCharacter) {
                return null;
            }

            return getDynamicDuoMatchForCharacter(
                currentCharacter.id,
                picks.map(
                    pick =>
                        pick.character.id
                )
            );
        }, [
            currentCharacter,
            picks,
        ]);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            setUser(currentUser);

            if (!currentUser) {
                setHighScore(null);
                return;
            }

            const savedHighScore = await getDraftHighScore(currentUser.uid);
            setHighScore(savedHighScore);
        });

        return () => unsubscribe();
    }, []);

    useEffect(() => {
        setCurrentCharacter(getRandomCharacter([]));
    }, []);

    if (!currentCharacter) {
        return null;
    }

    function handleDragStart(
        event: React.DragEvent<HTMLDivElement>
    ) {
        if (
            pendingPick ||
            !currentCharacter
        ) {
            return;
        }

        event.dataTransfer.setData(
            "text/plain",
            currentCharacter.id
        );

        event.dataTransfer.effectAllowed =
            "move";

        /*
         * Hide any info tooltip as soon
         * as dragging begins.
         */
        setHoveredInfoPosition(null);

        setIsDraggingCard(true);
    }

    function handleDragEnd() {
        setIsDraggingCard(false);

        /*
         * Drag/drop highlight.
         */
        setHoveredPosition(null);

        /*
         * Information tooltip.
         */
        setHoveredInfoPosition(null);
    }

    function handleDrop(
        event: React.DragEvent<HTMLDivElement>,
        position: AnyDraftPosition
    ) {
        event.preventDefault();
        event.stopPropagation();

        if (dragSkeletonTimeoutRef.current !== null) {
            window.clearTimeout(dragSkeletonTimeoutRef.current);
            dragSkeletonTimeoutRef.current = null;
        }

        if (
            filledPositions.includes(position) ||
            draftComplete ||
            !currentCharacter
        ) {
            setIsDraggingCard(false);
            return;
        }

        droppedInSlotRef.current = true;

        setPendingPick({
            character: currentCharacter,
            position,
        });

        setHoveredPosition(null);
        setHoveredInfoPosition(null);
        setIsDraggingCard(false);
    }

    function rerollCharacter() {
        if (rerollUsed || draftComplete || !currentCharacter || pendingPick) return;

        setCurrentCharacter(
            getRandomCharacter([...usedCharacterIds, currentCharacter.id])
        );

        setRerollUsed(true);
    }

    function cancelPendingPick() {
        setPendingPick(null);
        setHoveredPosition(null);
        setHoveredInfoPosition(null);
        setIsDraggingCard(false);
    }

    async function finishDraft(
        finalPicks: DraftPick[],
        revealDelay = 800
    ) {
        const completedTotalPower = finalPicks.reduce(
            (total, pick) => total + pick.power,
            0
        );

        const completedAveragePower = Math.round(
            completedTotalPower / finalPicks.length
        );

        const completedGrade = getDraftGrade(
            completedTotalPower
        );

        const isNewRecord =
            !highScore ||
            completedTotalPower > highScore.totalPower;

        if (isNewRecord && user) {
            const newHighScore: Omit<
                DraftHighScore,
                "userId" | "updatedAt"
            > = {
                totalPower: completedTotalPower,
                averagePower: completedAveragePower,
                grade: completedGrade,

                lineup: finalPicks.map((pick) => ({
                    position:
                        pick.position as DraftPosition,

                    power:
                    pick.power,

                    grade:
                    pick.grade,

                    character: {
                        id:
                        pick.character.id,

                        name:
                        pick.character.name,

                        anime:
                        pick.character.anime,

                        imageUrl:
                            pick.character.imageUrl ?? "",
                    },
                })),
            };

            await saveDraftHighScore(
                user.uid,
                newHighScore
            );

            setIsNewHighScore(true);

            setHighScore({
                userId: user.uid,
                ...newHighScore,
            });
        }

        const result: DraftResult = {
            picks: finalPicks,

            totalPower: completedTotalPower,
            averagePower: completedAveragePower,
            grade: completedGrade,

            isNewHighScore: isNewRecord,
        };

        sessionStorage.setItem(
            "anime-draft-result",
            JSON.stringify(result)
        );

        setIsLeavingDraft(true);

        window.setTimeout(() => {
            router.push(
                "/games/draft/results"
            );
        }, revealDelay);
    }

    function handleMobilePositionTap(
        position: DraftPosition
    ) {
        if (
            !currentCharacter ||
            draftComplete ||
            isLeavingDraft ||
            legendaryReveal ||
            dynamicDuoReveal
        ) {
            return;
        }

        const alreadyFilled =
            picks.some(
                (pick) =>
                    pick.position === position
            );

        if (alreadyFilled) {
            return;
        }


        // SECOND TAP ON THE SAME POSITION
        // = CONFIRM THE PICK
        if (
            pendingPick?.position ===
            position
        ) {
            confirmPick();
            return;
        }


        // FIRST TAP, OR TAP ON A DIFFERENT
        // EMPTY POSITION
        setPendingPick({
            character:
            currentCharacter,

            position,
        });

        setHoveredPosition(
            null
        );
    }

    function confirmPick() {
        if (!pendingPick) return;

        const activatedDynamicDuo =
            currentDynamicDuo;

        const basePower =
            calculateDraftPower(
                pendingPick.character,
                pendingPick.position
            );

        const newPick: DraftPick = {
            character:
            pendingPick.character,

            position:
            pendingPick.position,

            basePower,

            power:
            basePower,

            grade:
                getDraftPickGrade(
                    pendingPick.character,
                    pendingPick.position,
                    basePower
                ),
        };

        const updatedPicks =
            applyTeamBonuses([
                ...picks,
                newPick,
            ]);

        const revealedPick = updatedPicks.find(
            (pick) => pick.position === pendingPick.position
        );

        const newUsedIds = [
            ...usedCharacterIds,
            pendingPick.character.id,
        ];

        setPicks(updatedPicks);
        setUsedCharacterIds(newUsedIds);
        setPendingPick(null);
        setHoveredPosition(null);

        let revealDuration = 0;

        if (
            activatedDynamicDuo
        ) {
            const partner =
                draftCharacters.find(
                    (character) =>
                        character.id ===
                        activatedDynamicDuo
                            .partnerId
                );

            if (partner) {
                const DUO_REVEAL_DURATION =
                    2400;

                revealDuration =
                    DUO_REVEAL_DURATION;

                setLegendaryReveal(
                    null
                );

                setDynamicDuoReveal({
                    imageUrl:
                    activatedDynamicDuo
                        .revealImageUrl,

                    tier:
                    activatedDynamicDuo
                        .tier,

                    bonus:
                    activatedDynamicDuo
                        .bonus,

                    firstCharacterName:
                    partner.name,

                    secondCharacterName:
                    pendingPick
                        .character
                        .name,
                });

                window.setTimeout(() => {
                    setDynamicDuoReveal(
                        null
                    );
                }, DUO_REVEAL_DURATION);
            }
        } else if (
            revealedPick &&
            (
                revealedPick.grade === "S" ||
                revealedPick.grade === "S+" ||
                revealedPick.grade === "U"
            )
        ) {
            const legendaryRevealDuration =
                revealedPick.grade === "U"
                    ? 2100
                    : revealedPick.grade === "S+"
                        ? 2050
                        : 1850;

            revealDuration =
                legendaryRevealDuration;

            setLegendaryReveal(
                revealedPick
            );

            window.setTimeout(() => {
                setLegendaryReveal(
                    null
                );
            }, legendaryRevealDuration);
        }

        const completedDraft =
            updatedPicks.length === availablePositions.length;

        if (completedDraft) {
            void finishDraft(
                updatedPicks,
                revealDuration > 0
                    ? revealDuration
                    : 800
            );

            return;
        }

        setCurrentCharacter(getRandomCharacter(newUsedIds));
    }

    return (
        <main className="mx-auto min-h-[calc(100vh-130px)] max-w-[1700px] px-2 py-2 sm:px-4 sm:py-4 md:py-6">
            {showDraftInfo && (
                <div
                    className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm"
                    onClick={() => setShowDraftInfo(false)}
                >
                    <div
                        onClick={(event) => event.stopPropagation()}
                        className="w-full max-w-xl max-h-[85vh] overflow-y-auto rounded-2xl border border-pink-500/20 bg-black/90 p-5 shadow-[0_0_30px_rgba(236,72,153,0.15)] backdrop-blur-xl"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-bold uppercase tracking-widest text-pink-300/60">
                                    Blind Draft
                                </p>

                                <h2 className="mt-1 text-xl font-black text-white">
                                    How to Play
                                </h2>
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowDraftInfo(false)}
                                className="text-pink-300/70 transition hover:text-pink-200 hover:cursor-pointer"
                                aria-label="Close rules"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="mt-4 space-y-3 text-left text-[13px] leading-5 text-purple-100/70">
                            <p>
                                Build the strongest anime team possible by assigning random
                                characters to the positions where they fit best.
                            </p>

                            <div>
                                <h3 className="font-semibold text-white">
                                    Drafting
                                </h3>

                                <ul className="mt-2 list-disc space-y-1 pl-5">
                                    <li>
                                        You receive 1 random anime character each round.
                                    </li>
                                    <li>
                                        Drag the character into any open position.
                                    </li>
                                    <li>
                                        Once you confirm a placement, that character and
                                        position are permanently locked.
                                    </li>
                                    <li>
                                        The draft ends once all 8 positions are filled.
                                    </li>
                                </ul>
                            </div>

                            <div>
                                <h3 className="font-semibold text-white">
                                    Character Attributes
                                </h3>

                                <p className="mt-2">
                                    Every character is rated using 6 attributes:
                                </p>

                                <div className="mt-2 flex flex-wrap gap-1.5">
                                    {[
                                        "Leadership",
                                        "Power",
                                        "Utility",
                                        "Speed",
                                        "IQ",
                                        "Defense",
                                    ].map((stat) => (
                                        <span
                                            key={stat}
                                            className="rounded-md border border-purple-400/20 bg-purple-500/10 px-2 py-0.5 text-xs font-semibold text-purple-200"
                                        >
                                {stat}
                            </span>
                                    ))}
                                </div>

                                <p className="mt-3">
                                    Each position values those attributes differently, so
                                    the same character can perform very differently
                                    depending on where you place them.
                                </p>
                            </div>

                            <div>
                                <h3 className="font-semibold text-white">
                                    Position Rating
                                </h3>

                                <div className="mt-2 space-y-2">
                                    <p>
                                        After confirming a character, they receive a rating
                                        based on how well their attributes fit that
                                        position.
                                    </p>

                                    <p>
                            <span className="rounded-md border border-yellow-400/20 bg-yellow-500/10 px-2 py-1 font-semibold text-yellow-200">
                                S / S+
                            </span>{" "}
                                        represents an elite fit.
                                    </p>

                                    <p>
                            <span className="rounded-md border border-purple-400/20 bg-purple-500/10 px-2 py-1 font-semibold text-purple-200">
                                A / B
                            </span>{" "}
                                        represents a strong or solid fit.
                                    </p>

                                    <p>
                            <span className="rounded-md border border-pink-500/20 bg-white/[0.03] px-2 py-1 font-semibold text-purple-100/70">
                                C / D / F
                            </span>{" "}
                                        represents a weaker fit for that position.
                                    </p>
                                </div>
                            </div>

                            <div>
                                <h3 className="font-semibold text-white">
                                    Series Synergy
                                </h3>

                                <p className="mt-2">
                                    Drafting multiple characters from the same anime creates
                                    a Series Link and gives those characters a small rating
                                    boost.
                                </p>
                            </div>

                            <div>
                                <h3 className="font-semibold text-white">
                                    Fate Rewrite
                                </h3>

                                <p className="mt-2">
                                    You can reroll your current character once per draft.
                                    Once used, your reroll is gone for the rest of the game.
                                </p>
                            </div>

                            <div>
                                <h3 className="font-semibold text-white">
                                    Goal
                                </h3>

                                <p className="mt-2">
                                    Fill all 8 positions and finish with the highest total
                                    team rating possible.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {dynamicDuoReveal && (
                <DynamicDuoReveal
                    duo={dynamicDuoReveal}
                />
            )}

            {legendaryReveal &&
                !dynamicDuoReveal && (
                    <LegendaryPickReveal
                        pick={legendaryReveal}
                    />
                )}

            {isLeavingDraft && (
                <div className="pointer-events-none fixed inset-0 z-[90] bg-black/10 backdrop-blur-[1px]">
                    <div className="absolute bottom-8 left-1/2 -translate-x-1/2 rounded-full border border-white/10 bg-black/70 px-5 py-3 text-xs font-black uppercase tracking-[0.3em] text-white/70 shadow-xl backdrop-blur-xl">
                        Preparing Draft Report
                    </div>
                </div>
            )}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute left-0 top-0 h-[500px] w-[500px] rounded-full bg-pink-500/10 blur-[150px]" />
                <div className="absolute right-0 top-0 h-[500px] w-[500px] rounded-full bg-purple-500/10 blur-[150px]" />
                <div className="absolute bottom-0 left-1/2 h-[400px] w-[400px] -translate-x-1/2 rounded-full bg-fuchsia-500/10 blur-[120px]" />
            </div>
            <section
                className="
                    relative
                    z-10
                    rounded-3xl
                    border
                    border-pink-500/20
                    bg-black/40
                    p-3
                    shadow-[0_0_25px_rgba(236,72,153,0.08)]
                    backdrop-blur-xl
                    sm:p-4
                    md:p-6
                "
            >
                {/* ========================================= */}
                {/* MOBILE HEADER */}
                {/* ========================================= */}

                <div
                    className="
                        flex
                        items-center
                        justify-between
                        gap-3
                        md:hidden
                    "
                >
                    <div className="min-w-0">
                        <p
                            className="
                                text-[9px]
                                font-black
                                uppercase
                                tracking-[0.25em]
                                text-pink-300/50
                            "
                        >
                            Solo Draft
                        </p>

                        <h1
                            className="
                                mt-0.5
                                truncate
                                text-xl
                                font-black
                                text-white
                            "
                        >
                            Blind Anime Draft
                        </h1>
                    </div>


                    <button
                        type="button"
                        onClick={() =>
                            setShowDraftInfo(
                                true
                            )
                        }
                        aria-label="How to play Anime Draft"
                        className="
                            flex
                            h-9
                            w-9
                            shrink-0
                            items-center
                            justify-center
                            rounded-full
                            border
                            border-pink-400/30
                            bg-pink-500/10
                            text-xs
                            font-black
                            text-pink-200
                            active:scale-95
                        "
                    >
                        ?
                    </button>
                </div>


                {/* ========================================= */}
                {/* DESKTOP HEADER */}
                {/* ========================================= */}

                <div className="hidden md:block">

                    <h1
                        className="
                            mt-3
                            text-5xl
                            font-black
                            text-white
                        "
                    >
                        Blind Anime Character Draft
                    </h1>


                    <div
                        className="
                            mt-3
                            flex
                            items-center
                            gap-2
                        "
                    >
                        <p className="text-purple-100/70">
                            Drag the character into a position.
                            Once confirmed, that slot is locked.
                        </p>

                        <button
                            type="button"
                            onClick={() =>
                                setShowDraftInfo(
                                    true
                                )
                            }
                            aria-label="How to play Anime Draft"
                            className="
                                flex
                                h-6
                                w-6
                                shrink-0
                                items-center
                                justify-center
                                rounded-full
                                border
                                border-pink-400/40
                                bg-pink-500/10
                                text-xs
                                font-black
                                text-pink-200
                                transition-all
                                duration-200
                                hover:scale-110
                                hover:border-pink-300
                                hover:bg-pink-500/20
                                hover:text-white
                                hover:shadow-[0_0_14px_rgba(236,72,153,0.4)]
                                hover:cursor-pointer
                            "
                        >
                            ?
                        </button>
                    </div>


                    <p
                        className="
                            mt-3
                            text-xs
                            font-black
                            uppercase
                            tracking-[0.25em]
                            text-pink-300/60
                        "
                    >
                        Round {currentRound} / {totalRounds}
                    </p>

                </div>

                {(!draftComplete || isLeavingDraft) && (
                    <div
                        className={`mt-3 md:mt-6 grid gap-3 md:gap-6 xl:grid-cols-[300px_1fr] ${
                            isLeavingDraft
                                ? "pointer-events-none"
                                : ""
                        }`}
                    >
                        <div
                            className="
                                hidden
                                md:block
                                xl:flex
                                xl:flex-col
                                xl:justify-center
                                xl:py-8
                            "
                        >
                            <h2 className="mb-4 text-xl font-bold text-white">
                                Current Character
                            </h2>

                            <div className="relative">
                                {currentDynamicDuo && (
                                    <DynamicDuoRainbowAura />
                                )}

                                <div
                                    draggable={!pendingPick}
                                    onDragStart={handleDragStart}
                                    onDragEnd={handleDragEnd}
                                    className={`relative z-10 min-h-[390px] overflow-hidden rounded-3xl border border-pink-500/30 bg-black transition shadow-[0_0_30px_rgba(236,72,153,0.18)] ${
                                        pendingPick
                                            ? "cursor-not-allowed opacity-40"
                                            : isDraggingCard
                                                ? "cursor-grabbing scale-95 opacity-40"
                                                : "cursor-grab active:cursor-grabbing"
                                    }`}
                                >
                                    <img
                                        src={currentCharacter.imageUrl}
                                        alt={currentCharacter.name}
                                        draggable={false}
                                        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[50%_20%]"
                                    />

                                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

                                    <div className="absolute bottom-0 left-0 right-0 p-5">
                                        <p className="text-xs font-bold uppercase tracking-widest text-purple-300">
                                            Drag to Position
                                        </p>

                                        <h3 className="mt-2 text-3xl font-black text-white drop-shadow">
                                            {currentCharacter.name}
                                        </h3>

                                        <p className="text-base font-medium text-white/75">
                                            {currentCharacter.anime}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={rerollCharacter}
                                disabled={rerollUsed || !!pendingPick}
                                className={`group relative mt-4 w-full overflow-hidden rounded-3xl border px-5 py-4 transition-all duration-300 hover:cursor-pointer ${
                                    rerollUsed
                                        ? "cursor-not-allowed border-zinc-300 bg-zinc-100 text-zinc-500 opacity-70"
                                        : "border-yellow-400 bg-gradient-to-br from-yellow-300 via-amber-300 to-yellow-500 text-purple-950 shadow-[0_0_18px_rgba(250,204,21,0.45)] hover:-translate-y-1 hover:shadow-[0_0_30px_rgba(250,204,21,0.75)]"
                                }`}
                            >
                                {!rerollUsed && (
                                    <>
                                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent opacity-0 transition group-hover:opacity-100" />
                                        <div className="absolute -right-6 -top-6 h-16 w-16 rounded-full bg-white/20 blur-xl" />
                                    </>
                                )}

                                <div className="relative z-10 flex items-center justify-center gap-3">
                                    <span className="text-xl">
                                        {rerollUsed ? "✓" : "🎲"}
                                    </span>

                                    <div className="text-left">
                                        <p className="text-sm font-black uppercase tracking-widest">
                                            {rerollUsed ? "Reroll Used" : "Fate Rewrite"}
                                        </p>

                                        <p
                                            className={`text-xs ${
                                                rerollUsed
                                                    ? "text-zinc-500"
                                                    : "text-purple-950/70"
                                            }`}
                                        >
                                            {rerollUsed
                                                ? "No rerolls remaining"
                                                : "One chance to redraw"}
                                        </p>
                                    </div>
                                </div>
                            </button>
                        </div>

                        <div>
                            <h2 className="mb-4 hidden text-xl font-bold text-white md:block">
                                Team Positions
                            </h2>

                            {/* ========================================= */}
                            {/* MOBILE CURRENT CHARACTER */}
                            {/* ========================================= */}

                            <div className="md:hidden">

                                <div className="mb-2 flex items-center justify-between">
                                    <p
                                        className="
                                            text-[10px]
                                            font-black
                                            uppercase
                                            tracking-[0.22em]
                                            text-pink-300/55
                                        "
                                    >
                                        Current Character
                                    </p>

                                    <p
                                        className="
                                            text-[10px]
                                            font-black
                                            uppercase
                                            tracking-[0.18em]
                                            text-white/30
                                        "
                                    >
                                        Round {currentRound} / {totalRounds}
                                    </p>
                                </div>


                                {/* CHARACTER CARD */}

                                <div className="relative">
                                    {currentDynamicDuo && (
                                        <DynamicDuoRainbowAura />
                                    )}

                                    <div
                                        className={`
                                            mobile-current-character-card
                                            relative
                                            z-10
                                            h-[210px]
                                            overflow-hidden
                                            rounded-3xl
                                            border
                                            border-pink-500/30
                                            bg-black
                                            shadow-[0_0_25px_rgba(236,72,153,0.12)]
                                            transition-all
                                
                                            ${
                                            pendingPick
                                                ? "opacity-55"
                                                : ""
                                            }
                                        `}
                                    >

                                        <img
                                            src={
                                                currentCharacter.imageUrl
                                            }
                                            alt={
                                                currentCharacter.name
                                            }
                                            draggable={false}
                                            className="
                                                pointer-events-none
                                                absolute
                                                inset-0
                                                h-full
                                                w-full
                                                object-cover
                                                object-[50%_20%]
                                            "
                                        />

                                        <div
                                            className="
                                                absolute
                                                inset-0
                                                bg-gradient-to-t
                                                from-black
                                                via-black/20
                                                to-transparent
                                            "
                                        />


                                        {/* CHARACTER INFO */}

                                        <div
                                            className="
                                                absolute
                                                bottom-0
                                                left-0
                                                right-0
                                                p-4
                                            "
                                        >
                                            <h3
                                                className="
                                                    truncate
                                                    text-2xl
                                                    font-black
                                                    text-white
                                                    drop-shadow
                                                "
                                            >
                                                {
                                                    currentCharacter.name
                                                }
                                            </h3>

                                            <p
                                                className="
                                                    mobile-current-anime
                                                    mt-0.5
                                                    truncate
                                                    text-xs
                                                    font-semibold
                                                    text-white/60
                                                "
                                            >
                                                {currentCharacter.anime}
                                            </p>
                                        </div>


                                        {/* PENDING INDICATOR */}

                                        {pendingPick && (
                                            <div
                                                className="
                                                    absolute
                                                    right-3
                                                    top-3
                                                    rounded-full
                                                    border
                                                    border-yellow-300/30
                                                    bg-black/75
                                                    px-3
                                                    py-1.5
                                                    backdrop-blur-xl
                                                "
                                            >
                                                <p
                                                    className="
                                                        text-[8px]
                                                        font-black
                                                        uppercase
                                                        tracking-[0.16em]
                                                        text-yellow-200
                                                    "
                                                >
                                                    Position Selected
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </div>


                                {/* MOBILE FATE REWRITE */}

                                <button
                                    type="button"
                                    onClick={
                                        rerollCharacter
                                    }
                                    disabled={
                                        rerollUsed ||
                                        !!pendingPick
                                    }
                                    className={`
                                        mobile-fate-rewrite
                                        mt-2
                                        flex
                                        h-[46px]
                                        w-full
                                        items-center
                                        justify-between
                                        rounded-2xl
                                        border
                                        px-4
                                        transition-all
                            
                                        ${
                                        rerollUsed
                                            ? `
                                                cursor-not-allowed
                                                border-white/10
                                                bg-white/[0.03]
                                                text-white/30
                                            `
                                            : pendingPick
                                                ? `
                                                    cursor-not-allowed
                                                    border-white/10
                                                    bg-white/[0.03]
                                                    text-white/25
                                                `
                                                : `
                                                    border-yellow-400/35
                                                    bg-yellow-500/10
                                                    text-yellow-200
                                                    active:scale-[0.98]
                                                `
                                        }
                                    `}
                                >
                                    <div className="flex items-center gap-2">
                                        <span>
                                            {rerollUsed
                                                ? "✓"
                                                : "🎲"}
                                        </span>

                                        <p
                                            className="
                                                text-xs
                                                font-black
                                                uppercase
                                                tracking-[0.14em]
                                            "
                                        >
                                            {rerollUsed
                                                ? "Fate Rewrite Used"
                                                : "Fate Rewrite"}
                                        </p>
                                    </div>

                                    {!rerollUsed && (
                                        <span
                                            className="
                                                text-[9px]
                                                font-black
                                                uppercase
                                                tracking-widest
                                                opacity-60
                                            "
                                        >
                                            1 Left
                                        </span>
                                    )}
                                </button>


                                {/* CHOOSE POSITION LABEL */}

                                <div
                                    className="
                                        mobile-position-heading
                                        mb-2
                                        mt-4
                                        flex
                                        items-center
                                        justify-between
                                    "
                                >
                                    <p
                                        className="
                                            text-[10px]
                                            font-black
                                            uppercase
                                            tracking-[0.22em]
                                            text-pink-300/55
                                        "
                                    >
                                        Choose a Position
                                    </p>

                                    {pendingPick && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setPendingPick(
                                                    null
                                                )
                                            }
                                            className="
                                                text-[9px]
                                                font-black
                                                uppercase
                                                tracking-widest
                                                text-white/35
                                                transition
                                                active:text-white/70
                                            "
                                        >
                                            Cancel
                                        </button>
                                    )}
                                </div>

                            </div>

                            <div
                                className="
                                    mobile-position-grid
                                    grid
                                    grid-cols-2
                                    gap-2
                                    md:hidden
                                "
                            >
                                {gridPositions.map((position) => {
                                    const pick =
                                        picks.find(
                                            (pick) =>
                                                pick.position ===
                                                position
                                        );

                                    const pendingForThisPosition =
                                        pendingPick?.position ===
                                        position
                                            ? pendingPick
                                            : null;

                                    return (
                                        <button
                                            key={position}
                                            type="button"
                                            onClick={() =>
                                                handleMobilePositionTap(
                                                    position
                                                )
                                            }

                                            disabled={
                                                !!pick ||
                                                isLeavingDraft ||
                                                !!legendaryReveal
                                            }

                                            aria-pressed={
                                                !!pendingForThisPosition
                                            }
                                            className={`
                                                mobile-position-tile
                                                relative
                                                h-[64px]
                                                min-w-0
                                                overflow-hidden
                                                rounded-2xl
                                                border
                                                px-3
                                                py-2
                                                text-left
                                                transition-all
                                                duration-200

                                                ${
                                                pick
                                                    ? `
                                                        border-pink-500/25
                                                        bg-black/55
                                                    `
                                                    : pendingForThisPosition
                                                        ? `
                                                            border-yellow-300/70
                                                            bg-yellow-500/10
                                                            shadow-[0_0_18px_rgba(250,204,21,0.16)]
                                                        `
                                                        : `
                                                            border-pink-500/20
                                                            bg-white/[0.025]
                                                            active:scale-[0.97]
                                                        `
                                                }
                                            `}
                                        >
                                            {/* POSITION */}

                                            <p
                                                className={`
                                                    truncate
                                                    text-[9px]
                                                    font-black
                                                    uppercase
                                                    tracking-[0.15em]

                                                    ${
                                                    pendingForThisPosition
                                                        ? "text-yellow-300"
                                                        : "text-pink-300/55"
                                                    }
                                                `}
                                            >
                                                {getPositionIcon(
                                                    position
                                                )}{" "}
                                                {position}
                                            </p>


                                            {/* EMPTY */}

                                            {!pick &&
                                                !pendingForThisPosition && (
                                                    <p
                                                        className="
                                                            mt-2
                                                            text-xs
                                                            font-bold
                                                            text-white/25
                                                        "
                                                    >
                                                        Tap to place
                                                    </p>
                                                )}


                                            {/* PENDING */}

                                            {!pick &&
                                                pendingForThisPosition && (
                                                    <div className="mt-0.5">
                                                        <p
                                                            className="
                                                                truncate
                                                                text-xs
                                                                font-black
                                                                text-white
                                                            "
                                                        >
                                                            {
                                                                pendingForThisPosition
                                                                    .character.name
                                                            }
                                                        </p>

                                                        <p
                                                            className="
                                                                text-[7px]
                                                                font-black
                                                                uppercase
                                                                tracking-[0.1em]
                                                                text-yellow-300/70
                                                            "
                                                        >
                                                            Tap again to confirm
                                                        </p>
                                                    </div>
                                                )}

                                            {/* CONFIRMED */}

                                            {pick && (
                                                <div
                                                    className="
                                                        mt-1
                                                        flex
                                                        min-w-0
                                                        items-center
                                                        justify-between
                                                        gap-2
                                                    "
                                                >
                                                    <div className="min-w-0 flex-1">
                                                        <p
                                                            className="
                                                                truncate
                                                                text-xs
                                                                font-black
                                                                leading-tight
                                                                text-white
                                                            "
                                                        >
                                                            {pick.character.name}
                                                        </p>

                                                        <p
                                                            className="
                                                                mt-0.5
                                                                truncate
                                                                text-[8px]
                                                                font-semibold
                                                                leading-none
                                                                text-white/40
                                                            "
                                                        >
                                                            {pick.character.anime}
                                                        </p>
                                                    </div>

                                                    <p
                                                        className={`
                                                            inline-block
                                                            shrink-0
                                                            px-1
                                                            pb-1
                                                    
                                                            text-2xl
                                                            font-black
                                                            italic
                                                            leading-none
                                                    
                                                            ${
                                                                getGradeStyle(
                                                                    pick.grade
                                                                ).grade
                                                            }
                                                        `}
                                                    >
                                                        {pick.grade}
                                                    </p>
                                                </div>
                                            )}

                                            {pick?.hasDynamicDuo &&
                                                pick.dynamicDuoTier &&
                                                (pick.dynamicDuoBonus ?? 0) > 0 && (
                                                    <p
                                                        className="
                                                            mt-0.5
                                                            truncate
                                                            text-[7px]
                                                            font-black
                                                            uppercase
                                                            tracking-[0.07em]
                                                            text-yellow-200
                                                        "
                                                    >
                                                        ⚡ {pick.dynamicDuoTier} +{pick.dynamicDuoBonus}
                                                    </p>
                                                )}
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="hidden md:grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                                {gridPositions.map((position) => {
                                    const pick = picks.find(
                                        (pick) => pick.position === position
                                    );

                                    const pendingForThisPosition =
                                        pendingPick?.position === position ? pendingPick : null;

                                    const isHovered = hoveredPosition === position;

                                    return (
                                        <div
                                            key={position}
                                            onDragOver={(event) => {
                                                event.preventDefault();

                                                if (
                                                    !pick &&
                                                    !pendingPick
                                                ) {
                                                    setHoveredPosition(
                                                        position
                                                    );
                                                }
                                            }}
                                            onDragLeave={() => setHoveredPosition(null)}
                                            onDrop={(event) => handleDrop(event, position)}
                                            onMouseEnter={() => {
                                                if (
                                                    !isDraggingCard &&
                                                    !pendingPick
                                                ) {
                                                    setHoveredInfoPosition(
                                                        position
                                                    );
                                                }
                                            }}

                                            onMouseLeave={() => {
                                                setHoveredInfoPosition(
                                                    null
                                                );
                                            }}
                                            className={`
                                                relative
                                                min-h-[325px]
                                                rounded-3xl
                                                border-2
                                                border-dashed
                                                p-3
                                                transition
                                    
                                                ${
                                                pick
                                                    ? "border-pink-500/30 bg-black/40 backdrop-blur-xl"
                                                    : pendingForThisPosition
                                                        ? "border-yellow-400 bg-yellow-500/10 shadow-[0_0_25px_rgba(250,204,21,0.25)]"
                                                        : isHovered
                                                            ? "border-pink-400 bg-pink-500/10 shadow-[0_0_25px_rgba(236,72,153,0.25)]"
                                                            : "border-pink-500/20 bg-black/20"
                                                }
                                            `}
                                        >
                                            <PositionBreakdownTooltip
                                                position={position}
                                                visible={
                                                    !isDraggingCard &&
                                                    !pendingPick &&
                                                    hoveredInfoPosition ===
                                                    position
                                                }
                                            />

                                            <p className="text-sm font-bold uppercase tracking-widest text-pink-300/60">
                                                {getPositionIcon(position)} {position}
                                            </p>

                                            {!pick && !pendingForThisPosition && (
                                                <div className="mt-8 text-center text-sm font-semibold text-pink-300/60">
                                                    Drop character here
                                                </div>
                                            )}

                                            {!pick && pendingForThisPosition && (
                                                <div className="relative mt-3 min-h-[255px] overflow-hidden rounded-2xl border-2 border-yellow-300 bg-black shadow-md">
                                                    <img
                                                        src={pendingForThisPosition.character.imageUrl}
                                                        alt={pendingForThisPosition.character.name}
                                                        draggable={false}
                                                        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[50%_20%]"
                                                    />

                                                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent" />

                                                    <div className="absolute bottom-0 left-0 right-0 p-4 text-left">
                                                        <p className="text-xs font-bold uppercase tracking-widest text-yellow-300">
                                                            Confirm placement?
                                                        </p>

                                                        <h3 className="mt-2 text-xl font-black text-white drop-shadow">
                                                            {pendingForThisPosition.character.name}
                                                        </h3>

                                                        <p className="text-sm font-medium text-white/75">
                                                            {pendingForThisPosition.character.anime}
                                                        </p>

                                                        <div className="mt-4 flex flex-wrap gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={confirmPick}
                                                                className="rounded-xl bg-yellow-300 px-4 py-2 text-sm font-black text-purple-950 transition hover:cursor-pointer hover:bg-yellow-200"
                                                            >
                                                                Confirm
                                                            </button>

                                                            <button
                                                                type="button"
                                                                onClick={cancelPendingPick}
                                                                className="rounded-xl border border-white/30 bg-white/10 px-4 py-2 text-sm font-bold text-white backdrop-blur transition hover:cursor-pointer hover:bg-white/20"
                                                            >
                                                                Cancel
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                            {pick && (
                                                <GradeEffectWrap
                                                    grade={pick.grade}
                                                    radius={
                                                        pick.grade === "S+"
                                                            ? 32
                                                            : 16
                                                    }
                                                    className="
                                                        relative
                                                        mt-3
                                                        h-[255px]
                                                        w-full
                                                    "
                                                >
                                                    <div
                                                        className={`
                                                            relative
                                                            overflow-hidden
                                                            border-2
                                                            bg-black
                                                            transition
                                                    
                                                            ${
                                                            pick.grade === "S+"
                                                                ? `
                                                                    mx-auto
                                                                    h-[calc(100%-4px)]
                                                                    w-[calc(100%-4px)]
                                                                    rounded-[40px]
                                                                `
                                                                : pick.grade === "S"
                                                                    ? `
                                                                        h-full
                                                                        w-full
                                                                        rounded-2xl
                                                                    `
                                                                    : `
                                                                        mt-3
                                                                        min-h-[255px]
                                                                        w-full
                                                                        rounded-2xl
                                                                    `
                                                            }

                                                            ${
                                                                pick.grade === "S" ||
                                                                pick.grade === "S+" ||
                                                                pick.grade === "U"
                                                                    ? `
                                                                        border-transparent
                                                                        !shadow-none
                                                                        !ring-0
                                                                    `
                                                                    : pick.hasDynamicDuo
                                                                        ? "border-yellow-300 shadow-[0_0_28px_rgba(250,204,21,0.5)]"
                                                                        : pick.hasSynergy
                                                                            ? "border-pink-300 shadow-[0_0_24px_rgba(244,114,182,0.55)]"
                                                                            : getGradeGlow(pick.grade)
                                                            }
                                                        `}
                                                    >
                                                        <img
                                                            src={pick.character.imageUrl}
                                                            alt={pick.character.name}
                                                            draggable={false}
                                                            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[50%_20%]"
                                                        />

                                                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

                                                        <div
                                                            className="
                                                                absolute
                                                                bottom-0
                                                                left-0
                                                                right-0
                                                                p-4
                                                                text-left

                                                                lg:p-5
                                                            "
                                                        >
                                                            {pick.hasSynergy &&
                                                                !pick.hasDynamicDuo && (
                                                                    <p className="mb-2 text-[10px] font-black uppercase tracking-widest text-pink-300">
                                                                        Series Link
                                                                    </p>
                                                                )}

                                                            {pick.hasDynamicDuo &&
                                                                pick.dynamicDuoTier &&
                                                                (pick.dynamicDuoBonus ?? 0) > 0 && (
                                                                    <p className="mb-2 text-[10px] font-black uppercase tracking-widest text-yellow-200">
                                                                        ⚡ {pick.dynamicDuoTier} Duo +{pick.dynamicDuoBonus}
                                                                    </p>
                                                                )}

                                                            <h3
                                                                className="
                                                                    text-lg
                                                                    font-black
                                                                    leading-tight
                                                                    text-white
                                                                    drop-shadow

                                                                    lg:text-xl
                                                                "
                                                            >
                                                                {pick.character.name}
                                                            </h3>

                                                            <p
                                                                className="
                                                                    mt-0.5
                                                                    text-xs
                                                                    font-medium
                                                                    text-white/65

                                                                    lg:text-sm
                                                                "
                                                            >
                                                                {pick.character.anime}
                                                            </p>

                                                            <p
                                                                className={`
                                                                    mt-3
                                                                    text-3xl
                                                                    font-black
                                                                    italic
                                                                    leading-none
                                                        
                                                                    lg:text-4xl
                                                        
                                                                    ${
                                                                    getGradeStyle(
                                                                        pick.grade
                                                                    ).grade
                                                                    }
                                                                `}
                                                            >
                                                                {pick.grade}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </GradeEffectWrap>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                )}
            </section>
        </main>
    );
}