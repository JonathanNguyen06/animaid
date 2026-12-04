"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import type {
    DraftPosition,
    AnyDraftPosition, DynamicDuoTier,
} from "@/data/draftCharacters";

import type {
    DraftPick,
    DraftResult,
} from "@/types/draft";
import {draftPositions, getGradeStyle, getPositionIcon} from "@/data/draftLogic";
import SPlusFlame from "@/app/components/SPlusFlame";
import GradeEffectWrap from "@/app/components/GradeEffectWrap";
import {RollingPower} from "@/app/components/RollingPower";

type RevealPhase =
    | "lineup"
    | "final";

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

export default function DraftResultsPage() {
    const router = useRouter();
    const [result, setResult] =
        useState<DraftResult | null>(null);
    const [loading, setLoading] =
        useState(true);
    const [shareMessage, setShareMessage] =
        useState("");
    const [revealPhase, setRevealPhase] =
        useState<RevealPhase>("lineup");
    const [revealedCount, setRevealedCount] =
        useState(0);
    const [revealSkipped, setRevealSkipped] =
        useState(false);

    useEffect(() => {
        const savedResult = sessionStorage.getItem(
            "anime-draft-result"
        );

        if (!savedResult) {
            router.replace("/games/draft");
            return;
        }

        try {
            const parsedResult =
                JSON.parse(savedResult) as DraftResult;

            setResult(parsedResult);
        } catch {
            sessionStorage.removeItem(
                "anime-draft-result"
            );

            router.replace("/games/draft");
        } finally {
            setLoading(false);
        }
    }, [router]);

    /*
     * Always display the eight Solo positions
     * in their intended formation order.
     */
    const gridPicks = useMemo<DraftPick[]>(() => {
        if (!result) {
            return [];
        }

        return draftPositions.flatMap(
            (position) => {
                const pick =
                    result.picks.find(
                        (pick) =>
                            pick.position ===
                            position
                    );

                return pick
                    ? [pick]
                    : [];
            }
        );
    }, [result]);


    const sortedPicks =
        gridPicks;

    /*
     * Sequential lineup reveal.
     *
     * S / S+ characters receive a longer
     * reveal window before moving on.
     */
    useEffect(() => {
        if (!result) return;
        if (revealPhase !== "lineup") return;

        if (revealedCount >= gridPicks.length) {
            const timeout = window.setTimeout(() => {
                setRevealPhase("final");
            }, 800);

            return () =>
                window.clearTimeout(timeout);
        }

        const lastRevealedPick =
            revealedCount > 0
                ? gridPicks[revealedCount - 1]
                : null;

        const lastRevealedGrade =
            lastRevealedPick?.grade ?? null;

        const revealDelay =
            lastRevealedGrade === "S+"
                ? 1500
                : lastRevealedGrade === "S"
                    ? 1200
                    : 850;

        const timeout = window.setTimeout(() => {
            setRevealedCount(
                (current) => current + 1
            );
        }, revealDelay);

        return () =>
            window.clearTimeout(timeout);
    }, [
        result,
        revealPhase,
        revealedCount,
        gridPicks,
    ]);

    /*
     * Team Power increases as each
     * lineup card is revealed.
     */
    const revealedPower = useMemo(() => {
        return gridPicks
            .slice(0, revealedCount)
            .reduce(
                (total, pick) =>
                    total + pick.power,
                0
            );
    }, [
        gridPicks,
        revealedCount,
    ]);

    const displayedTeamPower =
        revealPhase === "final"
            ? result?.totalPower ?? 0
            : revealedPower;

    const strongestPick = useMemo(() => {
        if (!result) return null;

        return [...result.picks].sort(
            (a, b) =>
                b.power - a.power
        )[0];
    }, [result]);

    function startNewDraft() {
        sessionStorage.removeItem(
            "anime-draft-result"
        );

        router.push("/games/draft");
    }

    function skipReveal() {
        if (!result) {
            return;
        }

        setRevealSkipped(true);

        // Reveal every card immediately.
        setRevealedCount(
            gridPicks.length
        );

        // Jump directly to completed results.
        setRevealPhase(
            "final"
        );
    }

    async function shareDraft() {
        if (!result) return;

        const lineupText = sortedPicks
            .map(
                (pick) =>
                    `${getPositionIcon(pick.position)} ${pick.position}: ` +
                    `${pick.character.name} — ${pick.grade} (${pick.power})`
            )
            .join("\n");

        const mvpText = strongestPick
            ? `⭐ Draft MVP: ${strongestPick.character.name} — ${strongestPick.power} Power`
            : "";

        const shareText = [
            "🔥 I just completed an Anime Draft!",
            "",
            `🏆 Grade: ${result.grade}`,
            `⚡ Total Power: ${result.totalPower}`,
            `📊 Average Power: ${result.averagePower}`,
            mvpText,
            "",
            lineupText,
            "",
            "Can you build a stronger team?",
        ]
            .filter(Boolean)
            .join("\n");

        const shareData: ShareData = {
            title: `${result.grade} Anime Draft`,
            text: shareText,
            url:
                window.location.origin +
                "/games/draft",
        };

        try {
            if (navigator.share) {
                await navigator.share(
                    shareData
                );

                setShareMessage(
                    "Draft shared!"
                );
            } else {
                await navigator.clipboard.writeText(
                    `${shareText}\n\n${shareData.url}`
                );

                setShareMessage(
                    "Results copied!"
                );
            }
        } catch (error) {
            if (
                error instanceof DOMException &&
                error.name === "AbortError"
            ) {
                return;
            }

            try {
                await navigator.clipboard.writeText(
                    `${shareText}\n\n${shareData.url}`
                );

                setShareMessage(
                    "Results copied!"
                );
            } catch {
                setShareMessage(
                    "Unable to share"
                );
            }
        }

        window.setTimeout(() => {
            setShareMessage("");
        }, 2500);
    }

    if (loading || !result) {
        return (
            <main className="flex min-h-[calc(100vh-130px)] items-center justify-center px-4">
                <div className="h-12 w-12 animate-spin rounded-full border-4 border-pink-500/20 border-t-pink-400" />
            </main>
        );
    }

    return (
        <main className="relative min-h-[calc(100vh-130px)] overflow-hidden px-4 py-10">
            {revealPhase !== "final" && (
                <button
                    type="button"
                    onClick={skipReveal}
                    className="
                        fixed
                        right-6
                        top-32
                        z-[200]
                        flex
                        items-center
                        gap-2
                        rounded-full
                        border
                        border-white/15
                        bg-black/75
                        px-4
                        py-2.5
                        text-xs
                        font-black
                        uppercase
                        tracking-[0.18em]
                        text-white/60
                        shadow-[0_0_20px_rgba(0,0,0,0.3)]
                        backdrop-blur-xl
                        transition
                        hover:cursor-pointer
                        hover:border-pink-400/40
                        hover:bg-pink-500/10
                        hover:text-pink-200
                    "
                >
                    <span className="text-sm">
                        ⏭
                    </span>

                    Skip Reveal
                </button>
            )}

            {/* Background glow */}
            <div className="pointer-events-none fixed inset-0">
                <div className="absolute left-0 top-0 h-[550px] w-[550px] rounded-full bg-pink-500/10 blur-[160px]" />

                <div className="absolute right-0 top-10 h-[550px] w-[550px] rounded-full bg-purple-500/10 blur-[160px]" />

                <div className="absolute bottom-0 left-1/2 h-[450px] w-[450px] -translate-x-1/2 rounded-full bg-yellow-400/5 blur-[140px]" />
            </div>

            <div className="relative z-10 mx-auto max-w-[1500px]">

                {/* ================================================= */}
                {/* COMPACT RESULT HEADER */}
                {/* ================================================= */}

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
                    {/* TOP ACCENT */}
                    <div
                        className="
                            absolute
                            left-1/2
                            top-0
                            h-px
                            w-3/4
                            -translate-x-1/2
                            bg-gradient-to-r
                            from-transparent
                            via-yellow-300/70
                            to-transparent
                        "
                    />

                    {/* RESULT TITLE */}
                    <div className="relative text-center">
                        <h1
                            className="
                                text-lg
                                font-black
                                uppercase
                                tracking-[0.22em]
                                text-white
                                p-4

                                sm:text-4xl
                                sm:tracking-[0.28em]
                            "
                        >
                            Final Draft Report
                        </h1>

                        {revealPhase === "final" &&
                            result.isNewHighScore && (
                                <div
                                    className="
                                        mt-2
                                        inline-flex
                                        rounded-full
                                        border
                                        border-yellow-300/35
                                        bg-yellow-300/10
                                        px-3
                                        py-1
                                        text-[7px]
                                        font-black
                                        uppercase
                                        tracking-[0.12em]
                                        text-yellow-300
                                        shadow-[0_0_14px_rgba(250,204,21,0.15)]

                                        sm:absolute
                                        sm:right-0
                                        sm:top-1/2
                                        sm:mt-0
                                        sm:-translate-y-1/2
                                        sm:text-[9px]
                                    "
                                >
                                    ✨ New Record
                                </div>
                            )}
                    </div>

                    {/* SCORE STRIP */}
                    <div
                        className="
                            mt-3
                            grid
                            grid-cols-3
                            gap-2
                        "
                    >
                        {/* GRADE */}
                        <div
                            className="
                                flex
                                min-h-[58px]
                                flex-col
                                items-center
                                justify-center
                                rounded-2xl
                                border
                                border-white/10
                                bg-white/[0.04]
                                m-3

                                sm:min-h-[72px]
                            "
                        >
                            <p
                                className="
                                    text-[7px]
                                    font-black
                                    uppercase
                                    tracking-[0.18em]
                                    text-white/35

                                    sm:text-[9px]
                                "
                            >
                                Grade
                            </p>

                            <p
                                className={`
                                    mt-0.5
                                    text-2xl
                                    font-black
                                    leading-none
                
                                    sm:text-4xl
                
                                    ${
                                        revealPhase !== "final"
                                            ? "text-white/20"
                                            : result.grade === "Legendary"
                                                ? `
                                                    text-yellow-300
                                                    drop-shadow-[0_0_18px_rgba(250,204,21,.7)]
                                                `
                                                : result.grade === "S"
                                                    ? `
                                                        text-fuchsia-300
                                                        drop-shadow-[0_0_16px_rgba(217,70,239,.7)]
                                                    `
                                                    : "text-white"
                                    }
                                `}
                            >
                                {revealPhase === "final"
                                    ? result.grade
                                    : "?"}
                            </p>
                        </div>

                        {/* TEAM POWER */}
                        <div
                            className="
                                flex
                                min-h-[58px]
                                flex-col
                                items-center
                                justify-center
                                rounded-2xl
                                border
                                border-yellow-300/15
                                bg-yellow-300/[0.04]
                                m-3

                                sm:min-h-[72px]
                            "
                        >
                            <p
                                className="
                                    text-[7px]
                                    font-black
                                    uppercase
                                    tracking-[0.16em]
                                    text-white/35

                                    sm:text-[9px]
                                "
                            >
                                Team Power
                            </p>

                            <p
                                className="
                                    mt-0.5
                                    text-2xl
                                    font-black
                                    leading-none
                                    text-yellow-300
                                    drop-shadow-[0_0_12px_rgba(250,204,21,0.45)]

                                    sm:text-4xl
                                "
                            >
                                <RollingPower
                                    value={displayedTeamPower}
                                />
                            </p>
                        </div>

                        {/* AVERAGE */}
                        <div
                            className="
                                flex
                                min-h-[58px]
                                flex-col
                                items-center
                                justify-center
                                rounded-2xl
                                border
                                border-white/10
                                bg-white/[0.04]
                                m-3

                                sm:min-h-[72px]
                            "
                        >
                            <p
                                className="
                                    text-[7px]
                                    font-black
                                    uppercase
                                    tracking-[0.18em]
                                    text-white/35

                                    sm:text-[9px]
                                "
                            >
                                Average
                            </p>

                            <p
                                className="
                                    mt-0.5
                                    text-2xl
                                    font-black
                                    leading-none
                                    text-white

                                    sm:text-4xl
                                "
                            >
                                {revealPhase === "final"
                                    ? result.averagePower
                                    : "?"}
                            </p>
                        </div>
                    </div>

                    <div
                        className={`
                            grid
                            grid-cols-2
                            gap-2
                            sm:gap-3
                            lg:grid-cols-4
                            lg:gap-4
                            mt-3
                            mx-3

                            ${
                                revealSkipped
                                    ? "skipped-solo-reveal"
                                    : ""
                            }
                        `}
                    >
                        {gridPicks.map(
                            (pick, index) => {
                                const isRevealed =
                                    index <
                                    revealedCount;

                                const isJustRevealed =
                                    revealPhase ===
                                    "lineup" &&
                                    isRevealed &&
                                    index ===
                                    revealedCount -
                                    1;

                                const displayedPower =
                                    pick.power;

                                const displayedGrade =
                                    pick.grade;

                                const style =
                                    getGradeStyle(
                                        displayedGrade
                                    );

                                const isSPlus =
                                    displayedGrade ===
                                    "S+";

                                const isElite =
                                    displayedGrade === "S" ||
                                    displayedGrade === "S+" ||
                                    displayedGrade === "U";

                                return (
                                    <GradeEffectWrap
                                        key={pick.position}
                                        grade={displayedGrade}
                                        radius={24}
                                        className="
                                            relative
                                            h-[140px]
                                            w-full

                                            sm:h-[250px]

                                            lg:h-[390px]
                                        "
                                    >
                                        <article
                                            className={`
                                                solo-result-card
                                                relative
                                                w-full
                                                overflow-hidden
                                                rounded-2xl
                                                border-2
                                                bg-black
                                                text-left
                                                transition
                                                duration-300
                                        
                                                sm:rounded-3xl
                                        
                                                ${
                                                isSPlus
                                                    ? `
                                                        h-full
                                                    `
                                                    : `
                                                        min-h-[140px]
                                                        sm:min-h-[250px]
                                                        lg:min-h-[390px]
                                                    `
                                                }

                                                ${
                                                isSPlus
                                                    ? "border-transparent !shadow-none !ring-0"
                                                    : style.border
                                                }
                                                
                                                ${
                                                isElite
                                                    ? "h-full"
                                                    : `
                                                        min-h-[140px]
                                                        sm:min-h-[250px]
                                                        lg:min-h-[390px]
                                                    `
                                                }
                                                
                                                ${
                                                isElite
                                                    ? "border-transparent !shadow-none !ring-0"
                                                    : style.border
                                                }
                                            `}
                                            style={{
                                                animation:
                                                    "resultCardEnter 650ms ease-out both",

                                                animationDelay:
                                                    `${index * 80}ms`,
                                            }}
                                        >
                                            {isRevealed ? (
                                                <div
                                                    className={`
                                                        absolute
                                                        inset-0
                                                        overflow-hidden
                                                        rounded-2xl
                                                        sm:rounded-3xl
                                                
                                                        ${
                                                            isJustRevealed
                                                                ? isElite
                                                                    ? "animate-[eliteCardReveal_950ms_ease-out_both]"
                                                                    : "animate-[draftCardReveal_700ms_ease-out_both]"
                                                                : ""
                                                        }
                                                    `}
                                                >
                                                    {/* Elite screen flash */}
                                                    {isJustRevealed &&
                                                        isElite && (
                                                            <div
                                                                className={`
                                                                    pointer-events-none
                                                                    fixed inset-0
                                                                    z-[120]
                                                                    animate-[eliteScreenFlash_850ms_ease-out_forwards]
                                                                    ${
                                                                    isSPlus
                                                                        ? "bg-yellow-200"
                                                                        : "bg-purple-400"
                                                                }
                                                                `}
                                                            />
                                                        )}

                                                    {/* Card reveal effects */}
                                                    {isJustRevealed && (
                                                        <>
                                                            <div
                                                                className={`
                                                                    pointer-events-none
                                                                    absolute inset-0
                                                                    z-40
                                                                    animate-[draftRevealFlash_650ms_ease-out_forwards]
                                                                    ${
                                                                    isElite
                                                                        ? "bg-purple-300"
                                                                        : "bg-pink-300"
                                                                }
                                                                `}
                                                            />

                                                            <div
                                                                className={`
                                                                    pointer-events-none
                                                                    absolute
                                                                    left-1/2
                                                                    top-1/2
                                                                    z-30
                                                                    h-28
                                                                    w-28
                                                                    -translate-x-1/2
                                                                    -translate-y-1/2
                                                                    animate-[draftRevealRing_800ms_ease-out_forwards]
                                                                    rounded-full
                                                                    border-4
                                                                    ${
                                                                    isElite
                                                                        ? "border-purple-300"
                                                                        : "border-pink-400"
                                                                }
                                                                `}
                                                            />

                                                            {isElite && !isSPlus && (
                                                                <div
                                                                    className="
                                                                        pointer-events-none
                                                                        absolute
                                                                        left-1/2
                                                                        top-1/2
                                                                        z-30
                                                                        h-36
                                                                        w-36
                                                                        -translate-x-1/2
                                                                        -translate-y-1/2
                                                                        animate-[eliteRevealRing_1100ms_150ms_ease-out_forwards]
                                                                        rounded-full
                                                                        border-4
                                                                        border-fuchsia-300
                                                                        opacity-0
                                                                    "
                                                                />
                                                            )}

                                                            {isElite && !isSPlus && (
                                                                <div
                                                                    className="
                                                                        pointer-events-none
                                                                        absolute
                                                                        left-1/2
                                                                        top-1/2
                                                                        z-20
                                                                        h-64
                                                                        w-64
                                                                        -translate-x-1/2
                                                                        -translate-y-1/2
                                                                        animate-[eliteGlowBurst_1s_ease-out_forwards]
                                                                        rounded-full
                                                                        bg-purple-500/60
                                                                        blur-[55px]
                                                                    "
                                                                />
                                                            )}

                                                            {/* Particles */}
                                                            <div className="pointer-events-none absolute inset-0 z-40">
                                                                {Array.from(
                                                                    {
                                                                        length: 12,
                                                                    }
                                                                ).map(
                                                                    (
                                                                        _,
                                                                        particleIndex
                                                                    ) => (
                                                                        <span
                                                                            key={
                                                                                particleIndex
                                                                            }
                                                                            className="
                                                                                absolute
                                                                                left-1/2
                                                                                top-1/2
                                                                                h-2
                                                                                w-2
                                                                                animate-[draftRevealParticle_800ms_ease-out_forwards]
                                                                                rounded-full
                                                                                bg-pink-300
                                                                                shadow-[0_0_12px_rgba(244,114,182,1)]
                                                                            "
                                                                            style={
                                                                                {
                                                                                    "--particle-angle":
                                                                                        `${particleIndex * 30}deg`,

                                                                                    animationDelay:
                                                                                        `${particleIndex * 18}ms`,
                                                                                } as React.CSSProperties
                                                                            }
                                                                        />
                                                                    )
                                                                )}
                                                            </div>

                                                            {/* Shine */}
                                                            <div className="pointer-events-none absolute inset-y-0 -left-1/2 z-30 w-1/3 animate-[draftRevealShine_850ms_100ms_ease-out_forwards] skew-x-[-18deg] bg-gradient-to-r from-transparent via-white/80 to-transparent" />
                                                        </>
                                                    )}

                                                    <img
                                                        src={
                                                            pick
                                                                .character
                                                                .imageUrl
                                                        }
                                                        alt={
                                                            pick
                                                                .character
                                                                .name
                                                        }
                                                        draggable={
                                                            false
                                                        }
                                                        className="
                                                            absolute inset-0
                                                            h-full w-full
                                                            object-cover
                                                            object-[50%_20%]
                                                            transition
                                                            duration-700
                                                            group-hover:scale-105
                                                        "
                                                    />

                                                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-transparent" />

                                                    {/* Badges */}
                                                    <div className="absolute inset-x-0 top-0 flex items-start justify-between p-2 sm:p-4">
                                                        <span
                                                            className={`
                                                                rounded-full
                                                                border
                                                                border-white/10
                                                                bg-black/45
                                                                px-2
                                                                py-1
                                                                text-[9px]
                                                                
                                                                sm:px-3
                                                                sm:py-1.5
                                                                sm:text-xs
                                                                font-black
                                                                uppercase
                                                                tracking-wider
                                                                text-white
                                                                backdrop-blur-md
                                                                ${
                                                                isJustRevealed
                                                                    ? "animate-[draftBadgeDrop_550ms_180ms_cubic-bezier(.16,1,.3,1)_both]"
                                                                    : ""
                                                            }
                                                            `}
                                                        >
                                                            {getPositionIcon(
                                                                pick.position
                                                            )}{" "}
                                                            {
                                                                pick.position
                                                            }
                                                        </span>

                                                        {pick.hasDynamicDuo &&
                                                        pick.dynamicDuoTier &&
                                                        (pick.dynamicDuoBonus ?? 0) > 0 ? (
                                                            <span
                                                                className={`
                                                                    animate-[draftBadgeDrop_550ms_250ms_cubic-bezier(.16,1,.3,1)_both]
                                                                    rounded-full
                                                                    border
                                                                    px-3
                                                                    py-1.5
                                                                    text-[10px]
                                                                    font-black
                                                                    uppercase
                                                                    tracking-widest
                                                                    backdrop-blur-md
                                                        
                                                                    ${getDynamicDuoBadgeStyle(
                                                                        pick.dynamicDuoTier
                                                                    )}
                                                                `}
                                                            >
                                                                ⚡ {pick.dynamicDuoTier} +{pick.dynamicDuoBonus}
                                                            </span>
                                                        ) : pick.hasSynergy ? (
                                                            <span className="animate-[draftBadgeDrop_550ms_250ms_cubic-bezier(.16,1,.3,1)_both] rounded-full border border-pink-300/20 bg-pink-500/20 px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-pink-200 backdrop-blur-md">
                                                                Series Link
                                                            </span>
                                                        ) : null}
                                                    </div>

                                                    {/* Character info */}
                                                    <div
                                                        className="
                                                            absolute
                                                            bottom-0
                                                            left-0
                                                            right-0
                                                            p-2

                                                            sm:p-4
                                                            lg:p-5
                                                        "
                                                    >
                                                        <div
                                                            className={
                                                                isJustRevealed
                                                                    ? "animate-[draftInfoRise_600ms_220ms_cubic-bezier(.16,1,.3,1)_both]"
                                                                    : ""
                                                            }
                                                        >
                                                            <h3
                                                                className="
                                                                    line-clamp-1
                                                                    text-xs
                                                                    font-black
                                                                    leading-tight
                                                                    text-white

                                                                    sm:line-clamp-2
                                                                    sm:text-lg
                                                                    lg:text-xl
                                                                "
                                                            >
                                                                {pick.character.name}
                                                            </h3>

                                                            <p
                                                                className="
                                                                    mt-0.5
                                                                    truncate
                                                                    text-[8px]
                                                                    font-semibold
                                                                    leading-none
                                                                    text-white/45

                                                                    sm:text-xs
                                                                "
                                                            >
                                                                {pick.character.anime}
                                                            </p>
                                                        </div>

                                                        <div className="mt-1 flex items-end justify-between">
                                                            <span
                                                                className={`
                                                                    inline-block
                                                                    px-1
                                                                    pb-0.5
                                                        
                                                                    text-2xl
                                                                    sm:text-4xl
                                                                    lg:text-5xl
                                                        
                                                                    font-black
                                                                    italic
                                                                    leading-none
                                                        
                                                                    ${style.grade}
                                                        
                                                                    ${
                                                                        isJustRevealed
                                                                            ? isElite
                                                                                ? "animate-[eliteGradeReveal_700ms_250ms_ease-out_both]"
                                                                                : "animate-[draftGradeReveal_550ms_250ms_ease-out_both]"
                                                                            : ""
                                                                    }
                                                                `}
                                                            >
                                                                {displayedGrade}
                                                            </span>

                                                            <div className="text-right">
                                                                <p className="text-xl font-black leading-none text-white sm:text-3xl">
                                                                    {displayedPower}
                                                                </p>

                                                                <p className="mt-0.5 text-[7px] font-black uppercase tracking-widest text-white/35 sm:text-[10px]">
                                                                    Power
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-black via-purple-950/40 to-black">
                                                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(236,72,153,0.08),transparent_60%)]" />

                                                    <p className="relative text-4xl text-pink-300/25">
                                                        {getPositionIcon(
                                                            pick.position
                                                        )}
                                                    </p>

                                                    <p className="relative mt-4 text-xs font-black uppercase tracking-[0.25em] text-white/25">
                                                        {
                                                            pick.position
                                                        }
                                                    </p>

                                                    <p className="relative mt-2 text-[10px] font-bold uppercase tracking-widest text-white/15">
                                                        Awaiting
                                                        Reveal
                                                    </p>
                                                </div>
                                            )}
                                        </article>
                                    </GradeEffectWrap>
                                );
                            }
                        )}
                    </div>
                </section>

                {/* Actions */}
                {revealPhase === "final" && (
                    <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
                        <button
                            type="button"
                            onClick={shareDraft}
                            className="
                                group
                                relative
                                overflow-hidden
                                rounded-2xl
                                border
                                border-yellow-300/40
                                bg-gradient-to-r
                                from-yellow-300
                                via-amber-300
                                to-yellow-500
                                px-8
                                py-4
                                font-black
                                text-purple-950
                                shadow-[0_0_25px_rgba(250,204,21,0.3)]
                                transition-all
                                duration-300
                                hover:-translate-y-1
                                hover:cursor-pointer
                                hover:shadow-[0_0_40px_rgba(250,204,21,0.55)]
                            "
                        >
                            <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 group-hover:translate-x-full" />

                            <span className="relative flex items-center justify-center gap-2">
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="h-5 w-5"
                                    aria-hidden="true"
                                >
                                    <circle
                                        cx="18"
                                        cy="5"
                                        r="3"
                                    />

                                    <circle
                                        cx="6"
                                        cy="12"
                                        r="3"
                                    />

                                    <circle
                                        cx="18"
                                        cy="19"
                                        r="3"
                                    />

                                    <path d="m8.6 13.5 6.8 4" />
                                    <path d="m15.4 6.5-6.8 4" />
                                </svg>

                                Share Draft
                            </span>
                        </button>

                        <button
                            type="button"
                            onClick={
                                startNewDraft
                            }
                            className="
                                rounded-2xl
                                bg-gradient-to-r
                                from-pink-600
                                via-fuchsia-600
                                to-purple-700
                                px-8
                                py-4
                                font-black
                                text-white
                                shadow-[0_0_30px_rgba(236,72,153,0.3)]
                                transition
                                hover:-translate-y-1
                                hover:cursor-pointer
                                hover:shadow-[0_0_45px_rgba(236,72,153,0.55)]
                            "
                        >
                            Draft Again
                        </button>

                        <button
                            type="button"
                            onClick={() =>
                                router.push(
                                    "/games"
                                )
                            }
                            className="
                                rounded-2xl
                                border
                                border-white/10
                                bg-white/5
                                px-8
                                py-4
                                font-black
                                text-white/70
                                backdrop-blur
                                transition
                                hover:cursor-pointer
                                hover:border-pink-400/30
                                hover:bg-pink-500/10
                                hover:text-white
                            "
                        >
                            Back to Games
                        </button>
                    </div>
                )}
            </div>

            {/* Share toast */}
            {shareMessage && (
                <div className="fixed bottom-7 left-1/2 z-[100] -translate-x-1/2 animate-[shareToast_250ms_ease-out] rounded-full border border-yellow-300/30 bg-black/85 px-6 py-3 text-sm font-black text-yellow-200 shadow-[0_0_30px_rgba(250,204,21,0.25)] backdrop-blur-xl">
                    {shareMessage}
                </div>
            )}

            <style>{`
                @keyframes resultCardEnter {
                    from {
                        opacity: 0;
                        transform: translateY(18px);
                    }
                
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                @keyframes shareToast {
                    from {
                        opacity: 0;
                        transform:
                            translate(-50%, 16px)
                            scale(0.95);
                    }

                    to {
                        opacity: 1;
                        transform:
                            translate(-50%, 0)
                            scale(1);
                    }
                }

                @keyframes draftCardReveal {
                    0% {
                        opacity: 0;
                        filter:
                            brightness(1.8)
                            blur(6px);
                    }
                
                    35% {
                        opacity: 1;
                        filter:
                            brightness(1.35)
                            blur(0);
                    }
                
                    100% {
                        opacity: 1;
                        filter:
                            brightness(1);
                    }
                }
                
                @keyframes draftGradeReveal {
                    0% {
                        opacity: 0;
                        filter: blur(5px) brightness(1.8);
                    }
                
                    45% {
                        opacity: 1;
                        filter: blur(0) brightness(1.3);
                    }
                
                    100% {
                        opacity: 1;
                        filter: blur(0) brightness(1);
                    }
                }
                
                @keyframes eliteGradeReveal {
                    0% {
                        opacity: 0;
                        filter:
                            blur(7px)
                            brightness(2.4);
                    }
                
                    35% {
                        opacity: 1;
                        filter:
                            blur(0)
                            brightness(1.6);
                    }
                
                    100% {
                        opacity: 1;
                        filter:
                            blur(0)
                            brightness(1);
                    }
                }

                @keyframes draftRevealFlash {
                    0% {
                        opacity: 0;
                    }

                    12% {
                        opacity: 0.9;
                    }

                    35% {
                        opacity: 0.25;
                    }

                    100% {
                        opacity: 0;
                    }
                }

                @keyframes draftRevealRing {
                    0% {
                        opacity: 0;
                        transform:
                            translate(-50%, -50%)
                            scale(0.2);
                    }

                    20% {
                        opacity: 1;
                    }

                    100% {
                        opacity: 0;
                        transform:
                            translate(-50%, -50%)
                            scale(4);
                    }
                }

                @keyframes draftRevealShine {
                    0% {
                        left: -60%;
                        opacity: 0;
                    }

                    15% {
                        opacity: 1;
                    }

                    100% {
                        left: 140%;
                        opacity: 0;
                    }
                }

                @keyframes draftRevealParticle {
                    0% {
                        opacity: 0;
                        transform:
                            translate(-50%, -50%)
                            rotate(var(--particle-angle))
                            translateX(0)
                            scale(0);
                    }

                    20% {
                        opacity: 1;
                        transform:
                            translate(-50%, -50%)
                            rotate(var(--particle-angle))
                            translateX(20px)
                            scale(1.7);
                    }

                    100% {
                        opacity: 0;
                        transform:
                            translate(-50%, -50%)
                            rotate(var(--particle-angle))
                            translateX(130px)
                            scale(0.2);
                    }
                }

                @keyframes draftBadgeDrop {
                    0% {
                        opacity: 0;
                        transform:
                            translateY(-24px)
                            scale(0.8);
                    }

                    70% {
                        opacity: 1;
                        transform:
                            translateY(3px)
                            scale(1.04);
                    }

                    100% {
                        opacity: 1;
                        transform:
                            translateY(0)
                            scale(1);
                    }
                }

                @keyframes draftInfoRise {
                    from {
                        opacity: 0;
                        transform:
                            translateY(24px);
                    }

                    to {
                        opacity: 1;
                        transform:
                            translateY(0);
                    }
                }

               

                @keyframes eliteCardReveal {
                    0% {
                        opacity: 0;
                        filter:
                            brightness(3)
                            blur(8px)
                            saturate(1.4);
                    }
                
                    22% {
                        opacity: 1;
                        filter:
                            brightness(1.8)
                            blur(0)
                            saturate(1.2);
                    }
                
                    55% {
                        filter:
                            brightness(1.25)
                            saturate(1.1);
                    }
                
                    100% {
                        opacity: 1;
                        filter:
                            brightness(1)
                            blur(0)
                            saturate(1);
                    }
                }

                @keyframes eliteScreenFlash {
                    0% {
                        opacity: 0;
                    }

                    8% {
                        opacity: 0.75;
                    }

                    20% {
                        opacity: 0.2;
                    }

                    100% {
                        opacity: 0;
                    }
                }

                @keyframes eliteRevealRing {
                    0% {
                        opacity: 0;
                        transform:
                            translate(-50%, -50%)
                            scale(0.15);
                    }

                    15% {
                        opacity: 1;
                    }

                    100% {
                        opacity: 0;
                        transform:
                            translate(-50%, -50%)
                            scale(5);
                    }
                }

                @keyframes eliteGlowBurst {
                    0% {
                        opacity: 0;
                        transform:
                            translate(-50%, -50%)
                            scale(0.2);
                    }

                    30% {
                        opacity: 1;
                        transform:
                            translate(-50%, -50%)
                            scale(1);
                    }

                    100% {
                        opacity: 0;
                        transform:
                            translate(-50%, -50%)
                            scale(2.2);
                    }
                }

               
            `}</style>
        </main>
    );
}

function ResultStat({
                        label,
                        value,
                        highlight = false,
                    }: {
    label: string;
    value: string | number;
    highlight?: boolean;
}) {
    return (
        <div
            className="
                rounded-2xl
                border
                border-white/10
                bg-white/[0.045]
                px-3
                py-3.5
                backdrop-blur-xl

                sm:rounded-3xl
                sm:px-5
                sm:py-5
            "
        >
            <p
                className="
                    text-[7px]
                    font-black
                    uppercase
                    tracking-[0.18em]
                    text-white/35

                    sm:text-[10px]
                    sm:tracking-[0.25em]
                "
            >
                {label}
            </p>

            <p
                className={`
                    mt-1.5
                    text-2xl
                    font-black

                    sm:mt-3
                    sm:text-4xl

                    ${
                    highlight
                        ? `
                                text-yellow-300
                                drop-shadow-[0_0_16px_rgba(250,204,21,0.55)]
                            `
                        : "text-white"
                }
                `}
            >
                {value}
            </p>
        </div>
    );
}