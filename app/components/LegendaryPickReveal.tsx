"use client";

import type {DraftPick} from "@/types/draft";
import {AnyDraftPosition, DraftPosition} from "@/data/draftCharacters";
import {getPositionIcon} from "@/data/draftLogic";
import GradeEffectWrap from "@/app/components/GradeEffectWrap";

export function getLegendaryRevealDuration(
    grade: string
) {
    switch (grade) {
        case "U":
            return 2300;

        case "S+":
            return 2050;

        case "S":
            return 1850;

        default:
            return 0;
    }
}

export default function LegendaryPickReveal({
                                                pick,
                                            }: {
    pick: DraftPick;
}) {
    const isUltra =
        pick.grade === "U";

    const isSPlus =
        pick.grade === "S+";

    const isS =
        pick.grade === "S";


    const revealLabel =
        isUltra
            ? "ULTRA"
            : isSPlus
                ? "LIMIT BREAK"
                : "ELITE PICK";

    const revealRadius =
        isUltra
            ? 24
            : 32;


    const cardBorder =
        isUltra
            ? "border-white/80"
            : "border-transparent";


    const cardShadow =
        isUltra
            ? `
            shadow-[
                0_0_18px_rgba(255,255,255,0.8),
                0_0_45px_rgba(34,211,238,0.4),
                0_0_70px_rgba(217,70,239,0.4),
                0_0_95px_rgba(250,204,21,0.32)
            ]
        `
            : "";


    const labelStyle =
        isUltra
            ? `
            bg-gradient-to-r
            from-cyan-200
            via-white
            to-fuchsia-200
            bg-clip-text
            text-transparent
            drop-shadow-[0_0_18px_rgba(255,255,255,0.65)]
        `
            : isSPlus
                ? `
                text-[#FF9000]
                drop-shadow-[0_0_14px_rgba(255,144,0,0.75)]
            `
                : `
                text-[#7df9ff]
                drop-shadow-[0_0_14px_rgba(125,249,255,0.7)]
            `;


    const gradeStyle =
        isUltra
            ? `
            bg-[linear-gradient(
                90deg,
                #ffffff,
                #67e8f9,
                #f0abfc,
                #fde68a,
                #ffffff
            )]
            bg-[length:300%_100%]
            bg-clip-text
            text-transparent
            animate-[ultraChromeText_1600ms_linear_infinite]
            drop-shadow-[0_0_16px_rgba(255,255,255,0.7)]
        `
            : isSPlus
                ? `
                text-[#FF9000]
                drop-shadow-[0_0_18px_rgba(255,144,0,0.9)]
            `
                : `
                text-[#7df9ff]
                drop-shadow-[0_0_16px_rgba(125,249,255,0.85)]
            `;


    return (
        <div
            className="
                pointer-events-none
                fixed
                inset-0
                z-[100]
                flex
                items-center
                justify-center
                overflow-hidden
            "
        >
            {/* ===================================== */}
            {/* BACKDROP */}
            {/* ===================================== */}

            <div
                className={`
                    absolute
                    inset-0
                    bg-black/90
                    backdrop-blur-md

                    ${isUltra
                        ? "animate-[ultraBackdrop_2100ms_ease-out_forwards]"
                        : isSPlus
                            ? "animate-[eliteBackdrop_2050ms_ease-out_forwards]"
                            : "animate-[eliteBackdrop_1850ms_ease-out_forwards]"
                    }
                `}
            />


            {/* ===================================== */}
            {/* MAIN AURA */}
            {/* ===================================== */}

            {isUltra ? (

                // =================================
                // U — CHROME / RAINBOW
                // =================================

                <>
                    <div
                        className="
                            absolute
                            left-1/2
                            top-1/2
                            h-[620px]
                            w-[620px]
                            -translate-x-1/2
                            -translate-y-1/2
                            animate-[ultraAura_2300ms_cubic-bezier(.16,1,.3,1)_forwards]
                            rounded-full
                            bg-[conic-gradient(
                                from_0deg,
                                rgba(103,232,249,0.3),
                                rgba(217,70,239,0.3),
                                rgba(250,204,21,0.3),
                                rgba(96,165,250,0.3),
                                rgba(255,255,255,0.35),
                                rgba(103,232,249,0.3)
                            )]
                            blur-[95px]
                        "
                    />


                    {/* WHITE-HOT IMPACT */}

                    <div
                        className="
                            absolute
                            left-1/2
                            top-1/2
                            h-[280px]
                            w-[280px]
                            -translate-x-1/2
                            -translate-y-1/2
                            animate-[ultraBurst_900ms_ease-out_forwards]
                            rounded-full
                            bg-white/35
                            blur-[65px]
                        "
                    />


                    {/* PRISM RING */}

                    <div
                        className="
                            legendary-ultra-ring
                            absolute
                            left-1/2
                            top-1/2
                            h-[420px]
                            w-[420px]
                            -translate-x-1/2
                            -translate-y-1/2
                            animate-[ultraRing_1200ms_cubic-bezier(.16,1,.3,1)_forwards]
                            rounded-full
                            p-[3px]
                            opacity-0
                            bg-[conic-gradient(
                                from_0deg,
                                #ffffff,
                                #67e8f9,
                                #f0abfc,
                                #fde047,
                                #60a5fa,
                                #ffffff
                            )]
                        "
                    >
                        <div className="h-full w-full rounded-full bg-black" />
                    </div>


                    {/* CHROMATIC SLASHES */}

                    <div
                        className="
                            absolute
                            left-1/2
                            top-[46%]
                            h-[3px]
                            w-[85vw]
                            -translate-x-1/2
                            -rotate-[9deg]
                            animate-[ultraSlash_750ms_ease-out_forwards]
                            bg-gradient-to-r
                            from-transparent
                            via-cyan-200
                            to-transparent
                            shadow-[0_0_24px_rgba(103,232,249,0.9)]
                        "
                    />

                    <div
                        className="
                            absolute
                            left-1/2
                            top-[49%]
                            h-[2px]
                            w-[80vw]
                            -translate-x-1/2
                            rotate-[7deg]
                            animate-[ultraSlash_800ms_60ms_ease-out_forwards]
                            bg-gradient-to-r
                            from-transparent
                            via-fuchsia-200
                            to-transparent
                            shadow-[0_0_20px_rgba(240,171,252,0.8)]
                        "
                    />

                    <div
                        className="
                            absolute
                            left-1/2
                            top-[52%]
                            h-px
                            w-[75vw]
                            -translate-x-1/2
                            -rotate-[3deg]
                            animate-[ultraSlash_850ms_120ms_ease-out_forwards]
                            bg-gradient-to-r
                            from-transparent
                            via-yellow-100
                            to-transparent
                        "
                    />
                </>

            ) : isSPlus ? (

                // =================================
                // S+ — STRONGER GOLD CINEMATIC
                // =================================

                <>
                    {/* ORANGE FIRE AURA */}
                    <div
                        className="
                            absolute
                            left-1/2
                            top-1/2
                            h-[600px]
                            w-[600px]
                            -translate-x-1/2
                            -translate-y-1/2
                            animate-[eliteAura_2050ms_cubic-bezier(.16,1,.3,1)_forwards]
                            rounded-full
                            bg-orange-500/25
                            blur-[105px]
                        "
                    />

                    {/* FIRE IMPACT RING */}
                    <div
                        className="
                            absolute
                            left-1/2
                            top-1/2
                            h-[390px]
                            w-[390px]
                            -translate-x-1/2
                            -translate-y-1/2
                            animate-[sPlusRing_1100ms_ease-out_forwards]
                            rounded-full
                            border-2
                            border-orange-400/70
                            shadow-[0_0_35px_rgba(255,144,0,0.7)]
                        "
                    />

                    {/* HOT INNER RING */}
                    <div
                        className="
                            absolute
                            left-1/2
                            top-1/2
                            h-[390px]
                            w-[390px]
                            -translate-x-1/2
                            -translate-y-1/2
                            animate-[sPlusRing_1200ms_100ms_ease-out_forwards]
                            rounded-full
                            border
                            border-amber-100/60
                            opacity-0
                        "
                    />

                    {/* FIRE SLASH */}
                    <div
                        className="
                            absolute
                            left-1/2
                            top-[48%]
                            h-[3px]
                            w-[80vw]
                            -translate-x-1/2
                            -rotate-[8deg]
                            animate-[eliteSlash_650ms_ease-out_forwards]
                            bg-gradient-to-r
                            from-transparent
                            via-[#FF9000]
                            to-transparent
                            shadow-[0_0_28px_rgba(255,144,0,0.9)]
                        "
                    />

                    <div
                        className="
                            absolute
                            left-1/2
                            top-[52%]
                            h-px
                            w-[65vw]
                            -translate-x-1/2
                            rotate-[6deg]
                            animate-[eliteSlashSecondary_750ms_80ms_ease-out_forwards]
                            bg-gradient-to-r
                            from-transparent
                            via-orange-100/70
                            to-transparent
                        "
                    />
                </>

            ) : (

                // =================================
                // S — CLEANEST / LEAST FLASHY
                // =================================

                <>
                    {/* ELECTRIC AURA */}
                    <div
                        className="
                            absolute
                            left-1/2
                            top-1/2
                            h-[540px]
                            w-[540px]
                            -translate-x-1/2
                            -translate-y-1/2
                            animate-[eliteAura_1850ms_cubic-bezier(.16,1,.3,1)_forwards]
                            rounded-full
                            bg-cyan-300/15
                            blur-[110px]
                        "
                    />

                    {/* ELECTRIC SLASH */}
                    <div
                        className="
                            absolute
                            left-1/2
                            top-1/2
                            h-[2px]
                            w-[65vw]
                            -translate-x-1/2
                            -translate-y-1/2
                            -rotate-[7deg]
                            animate-[eliteSlash_650ms_ease-out_forwards]
                            bg-gradient-to-r
                            from-transparent
                            via-[#7df9ff]
                            to-transparent
                            shadow-[0_0_24px_rgba(125,249,255,0.85)]
                        "
                    />
                </>
            )}


            {/* ===================================== */}
            {/* CONTENT */}
            {/* ===================================== */}

            <div
                className="
                    relative
                    z-10
                    flex
                    flex-col
                    items-center
                "
            >

                {/* LABEL */}

                <p
                    className={`
                        legendary-rarity-label
                        mb-7
                        text-xs
                        font-black
                        uppercase
                        tracking-[0.5em]

                        ${
                        isUltra
                            ? "animate-[eliteLabel_2300ms_cubic-bezier(.16,1,.3,1)_forwards]"
                            : isSPlus
                                ? "animate-[eliteLabel_2050ms_cubic-bezier(.16,1,.3,1)_forwards]"
                                : "animate-[eliteLabel_1850ms_cubic-bezier(.16,1,.3,1)_forwards]"
                    }

                        ${labelStyle}
                    `}
                >
                    {revealLabel}
                </p>


                {/* ===================================== */}
                {/* CARD OUTER CHROME FRAME */}
                {/* ===================================== */}

                <div
                    className={`
                        relative
                        rounded-[2.15rem]

                        ${
                            isUltra
                                ? `
                                        p-[3px]
                                        bg-[conic-gradient(
                                            from_0deg,
                                            #ffffff,
                                            #67e8f9,
                                            #f0abfc,
                                            #fde047,
                                            #60a5fa,
                                            #ffffff
                                        )]
                                        animate-[ultraBorderSpin_1800ms_linear_infinite]
                                    `
                                : ""
                    }
                    `}
                >

                    {/* CARD */}
                    <div
                        className={
                            isUltra
                                ? "animate-[ultraRevealShell_2100ms_ease-out_forwards]"
                                : isSPlus
                                    ? "animate-[sPlusRevealShell_2050ms_ease-out_forwards]"
                                    : isS
                                        ? "animate-[sRevealShell_1850ms_ease-out_forwards]"
                                        : ""
                        }
                    >
                        <GradeEffectWrap
                            grade={pick.grade}
                            radius={revealRadius}
                            className="
                                legendary-reveal-shell
                                relative
                                aspect-[2/3]
                                w-[min(76vw,310px)]
                            "
                        >
                            <div
                                className={`
                                    legendary-reveal-card
                                    relative
                                    h-full
                                    w-full
                                    overflow-hidden
                                    rounded-[32px]
                                    bg-black
                            
                                    ${
                                        isSPlus
                                            ? "scale-[0.985]"
                                            : ""
                                    }

                                    ${
                                        isUltra || isSPlus || isS
                                            ? "border-0"
                                            : "border-2"
                                    }

                                    ${
                                        isUltra
                                                ? ""
                                                : isSPlus
                                                    ? "animate-[sPlusCard_2050ms_cubic-bezier(.16,1,.3,1)_forwards]"
                                                    : "animate-[eliteCard_1850ms_cubic-bezier(.16,1,.3,1)_forwards]"
                                    }

                                    ${cardShadow}
                                `}
                            >
                                <img
                                    src={
                                        pick.character
                                            .imageUrl
                                    }
                                    alt={
                                        pick.character.name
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


                                <div
                                    className="
                                        absolute
                                        inset-0
                                        bg-gradient-to-t
                                        from-black
                                        via-black/15
                                        to-black/5
                                    "
                                />


                                {/* ULTRA PRISM OVERLAY */}

                                {isUltra && (
                                    <div
                                        className="
                                            absolute
                                            inset-0
                                            animate-[ultraPrism_1700ms_linear_infinite]
                                            bg-[linear-gradient(
                                                115deg,
                                                transparent_10%,
                                                rgba(103,232,249,0.14)_28%,
                                                rgba(255,255,255,0.22)_40%,
                                                rgba(240,171,252,0.15)_52%,
                                                rgba(250,204,21,0.12)_65%,
                                                transparent_82%
                                            )]
                                            bg-[length:250%_100%]
                                            mix-blend-screen
                                        "
                                    />
                                )}


                                {/* SHINE */}

                                <div
                                    className={`
                                        absolute
                                        inset-y-0
                                        -left-1/2
                                        skew-x-[-18deg]
                                        bg-gradient-to-r
                                        from-transparent
                                        via-white/65
                                        to-transparent
        
                                        ${
                                        isUltra
                                            ? `
                                                    w-1/2
                                                    animate-[eliteShine_850ms_280ms_ease-out_forwards]
                                                `
                                            : isSPlus
                                                ? `
                                                        w-[40%]
                                                        animate-[eliteShine_750ms_320ms_ease-out_forwards]
                                                    `
                                                : `
                                                        w-1/3
                                                        animate-[eliteShine_650ms_350ms_ease-out_forwards]
                                                    `
                                    }
                                    `}
                                />


                                {/* LARGE BACKGROUND GRADE */}

                                <div
                                    className={`
                                        absolute
                                        right-2
                                        top-1/2
                                        -translate-y-1/2
                                        legendary-background-grade
                                        text-[9rem]
                                        font-black
                                        italic
                                        leading-none
                                        opacity-10
        
                                        ${
                                        isUltra
                                            ? "animate-[ultraGrade_2300ms_cubic-bezier(.16,1,.3,1)_forwards]"
                                            : isSPlus
                                                ? "animate-[eliteGrade_2050ms_cubic-bezier(.16,1,.3,1)_forwards]"
                                                : "animate-[eliteGrade_1850ms_cubic-bezier(.16,1,.3,1)_forwards]"
                                    }
        
                                        ${gradeStyle}
                                    `}
                                >
                                    {pick.grade}
                                </div>


                                {/* INFO */}

                                <div
                                    className="
                                        absolute
                                        bottom-0
                                        left-0
                                        right-0
                                        p-6
                                    "
                                >
                                    <p
                                        className={`
                                            text-xs
                                            font-black
                                            uppercase
                                            tracking-[0.3em]
        
                                            ${labelStyle}
                                        `}
                                    >
                                        {getPositionIcon(
                                            pick.position as AnyDraftPosition
                                        )}{" "}
                                        {pick.position}
                                    </p>


                                    <h2
                                        className="
                                            mt-2
                                            text-3xl
                                            font-black
                                            text-white
                                            drop-shadow-lg
                                            legendary-character-name
                                        "
                                    >
                                        {
                                            pick.character
                                                .name
                                        }
                                    </h2>


                                    <p
                                        className="
                                            mt-1
                                            text-sm
                                            font-semibold
                                            text-white/65
                                        "
                                    >
                                        {
                                            pick.character
                                                .anime
                                        }
                                    </p>


                                    <p
                                        className={`
                                            mt-4
                                            legendary-main-grade
                                            text-6xl
                                            font-black
                                            italic
                                            leading-none
        
                                            ${gradeStyle}
                                        `}
                                    >
                                        {pick.grade}
                                    </p>

                                </div>
                            </div>
                        </GradeEffectWrap>
                    </div>
                </div>
            </div>


            <style>{`

                /* ================================= */
                /* SHARED */
                /* ================================= */

                @keyframes eliteBackdrop {
                    0% {
                        opacity: 0;
                    }

                    10% {
                        opacity: 1;
                    }

                    84% {
                        opacity: 1;
                    }

                    100% {
                        opacity: 0;
                    }
                }


                @keyframes eliteAura {
                    0% {
                        opacity: 0;
                        transform:
                            translate(-50%, -50%)
                            scale(0.35);
                    }

                    22% {
                        opacity: 1;
                        transform:
                            translate(-50%, -50%)
                            scale(1);
                    }

                    76% {
                        opacity: 0.5;
                    }

                    100% {
                        opacity: 0;
                        transform:
                            translate(-50%, -50%)
                            scale(1.18);
                    }
                }


                @keyframes eliteCard {
                    0% {
                        opacity: 0;
                        transform:
                            translateY(38px)
                            scale(0.86);
                        filter:
                            blur(6px);
                    }
                
                    24% {
                        opacity: 1;
                        transform:
                            translateY(0)
                            scale(1);
                        filter:
                            blur(0);
                    }
                
                    82% {
                        opacity: 1;
                        transform:
                            translateY(0)
                            scale(1);
                    }
                
                    100% {
                        opacity: 1;
                        transform:
                            translateY(0)
                            scale(1);
                    }
                }


                @keyframes eliteLabel {
                    0%,
                    8% {
                        opacity: 0;
                        transform:
                            translateY(12px);
                        letter-spacing: 0.8em;
                    }

                    24% {
                        opacity: 1;
                        transform:
                            translateY(0);
                        letter-spacing: 0.5em;
                    }

                    84% {
                        opacity: 1;
                    }

                    100% {
                        opacity: 0;
                    }
                }


                @keyframes eliteGrade {
                    0%,
                    14% {
                        opacity: 0;
                        transform:
                            translateY(-50%)
                            translateX(30px)
                            scale(1.25);
                    }

                    30% {
                        opacity: 0.12;
                        transform:
                            translateY(-50%)
                            translateX(0)
                            scale(1);
                    }

                    84% {
                        opacity: 0.1;
                    }

                    100% {
                        opacity: 0;
                    }
                }


                @keyframes eliteShine {
                    0% {
                        left: -60%;
                        opacity: 0;
                    }

                    20% {
                        opacity: 1;
                    }

                    100% {
                        left: 140%;
                        opacity: 0;
                    }
                }


                @keyframes eliteSlash {
                    0% {
                        opacity: 0;
                        transform:
                            translateX(-50%)
                            scaleX(0);
                    }

                    28% {
                        opacity: 1;
                    }

                    100% {
                        opacity: 0;
                        transform:
                            translateX(-50%)
                            scaleX(1.15);
                    }
                }


                @keyframes eliteSlashSecondary {
                    0% {
                        opacity: 0;
                        transform:
                            translateX(-50%)
                            scaleX(0);
                    }

                    35% {
                        opacity: 0.7;
                    }

                    100% {
                        opacity: 0;
                        transform:
                            translateX(-50%)
                            scaleX(1);
                    }
                }


                /* ================================= */
                /* S+ */
                /* ================================= */

                @keyframes sPlusCard {
                    0% {
                        opacity: 0;
                        transform:
                            translateY(45px)
                            scale(0.82);
                        filter:
                            blur(9px)
                            brightness(2);
                    }
                
                    22% {
                        opacity: 1;
                        transform:
                            translateY(0)
                            scale(1);
                        filter:
                            blur(0)
                            brightness(1.35);
                    }
                
                    32% {
                        filter:
                            brightness(1);
                    }
                
                    82% {
                        opacity: 1;
                        transform:
                            translateY(0)
                            scale(1);
                    }
                
                    100% {
                        opacity: 1;
                        transform:
                            translateY(0)
                            scale(1);
                    }
                }


                @keyframes sPlusRing {
                    0% {
                        opacity: 0;
                        transform:
                            translate(-50%, -50%)
                            scale(0.35);
                    }

                    20% {
                        opacity: 1;
                    }

                    100% {
                        opacity: 0;
                        transform:
                            translate(-50%, -50%)
                            scale(1.8);
                    }
                }


                /* ================================= */
                /* ULTRA */
                /* ================================= */

                @keyframes ultraCard {
                    0% {
                        opacity: 0;
                        transform:
                            perspective(1200px)
                            translateY(65px)
                            scale(0.62)
                            rotateX(8deg);
                        filter:
                            blur(12px)
                            brightness(3);
                    }

                    17% {
                        opacity: 1;
                        transform:
                            perspective(1200px)
                            translateY(-10px)
                            scale(1.09)
                            rotateX(-1deg);
                        filter:
                            blur(0)
                            brightness(1.7);
                    }

                    29% {
                        transform:
                            perspective(1200px)
                            translateY(0)
                            scale(1)
                            rotateX(0);
                        filter:
                            brightness(1);
                    }

                    84% {
                        opacity: 1;
                    }

                    100% {
                        opacity: 0;
                        transform:
                            perspective(1200px)
                            translateY(-14px)
                            scale(1.03);
                    }
                }


                @keyframes ultraAura {
                    0% {
                        opacity: 0;
                        transform:
                            translate(-50%, -50%)
                            scale(0.2)
                            rotate(0deg);
                    }

                    20% {
                        opacity: 1;
                    }

                    80% {
                        opacity: 0.55;
                    }

                    100% {
                        opacity: 0;
                        transform:
                            translate(-50%, -50%)
                            scale(1.25)
                            rotate(90deg);
                    }
                }


                @keyframes ultraBurst {
                    0% {
                        opacity: 0;
                        transform:
                            translate(-50%, -50%)
                            scale(0.1);
                    }

                    20% {
                        opacity: 1;
                    }

                    100% {
                        opacity: 0;
                        transform:
                            translate(-50%, -50%)
                            scale(2.6);
                    }
                }


                @keyframes ultraRing {
                    0% {
                        opacity: 0;
                        transform:
                            translate(-50%, -50%)
                            scale(0.25)
                            rotate(0deg);
                    }

                    20% {
                        opacity: 1;
                    }

                    100% {
                        opacity: 0;
                        transform:
                            translate(-50%, -50%)
                            scale(1.8)
                            rotate(120deg);
                    }
                }


                @keyframes ultraSlash {
                    0% {
                        opacity: 0;
                        transform:
                            translateX(-50%)
                            scaleX(0);
                    }

                    24% {
                        opacity: 1;
                    }

                    100% {
                        opacity: 0;
                        transform:
                            translateX(-50%)
                            scaleX(1.15);
                    }
                }


                @keyframes ultraPrism {
                    from {
                        background-position:
                            150% center;
                    }

                    to {
                        background-position:
                            -100% center;
                    }
                }


                @keyframes ultraBorderSpin {
                    from {
                        filter:
                            hue-rotate(0deg);
                    }

                    to {
                        filter:
                            hue-rotate(360deg);
                    }
                }


                @keyframes ultraChromeText {
                    from {
                        background-position:
                            150% center;
                    }

                    to {
                        background-position:
                            -150% center;
                    }
                }


                @keyframes ultraGrade {
                    0%,
                    10% {
                        opacity: 0;
                        transform:
                            translateY(-50%)
                            translateX(45px)
                            scale(1.55);
                    }

                    26% {
                        opacity: 0.17;
                        transform:
                            translateY(-50%)
                            translateX(0)
                            scale(1);
                    }

                    84% {
                        opacity: 0.12;
                    }

                    100% {
                        opacity: 0;
                    }
                }
                
                /* ========================================= */
                /* MOBILE DRAFT HEIGHT FITTING */
                /* ========================================= */
                
                @media (max-width: 767px) {
                    .legendary-reveal-shell {
                        width: min(76vw, 290px);
                    }
                
                    .legendary-reveal-card {
                        width: 100%;
                        height: 100%;
                    }
                
                    .legendary-background-grade {
                        font-size: 7rem;
                    }
                
                    .legendary-main-grade {
                        font-size: 3.25rem;
                    }
                
                    .legendary-character-name {
                        font-size: 1.5rem;
                        line-height: 1.75rem;
                    }
                
                    .legendary-rarity-label {
                        margin-bottom: 1.5rem;
                        font-size: 0.65rem;
                    }
                }
                
                
                /* SHORTER PHONES */
                
                @media (max-width: 767px) and (max-height: 750px) {
                    .legendary-reveal-shell {
                        width: min(66vw, 245px);
                    }
                
                    .legendary-background-grade {
                        font-size: 6rem;
                    }
                
                    .legendary-main-grade {
                        font-size: 2.75rem;
                    }
                
                    .legendary-character-name {
                        font-size: 1.25rem;
                        line-height: 1.5rem;
                    }
                
                    .legendary-rarity-label {
                        margin-bottom: 1.15rem;
                    }
                }
                
                
                /* VERY SHORT PHONES */
                
                @media (max-width: 767px) and (max-height: 650px) {
                    .legendary-reveal-shell {
                        width: min(58vw, 215px);
                    }
                
                    .legendary-background-grade {
                        font-size: 5rem;
                    }
                
                    .legendary-main-grade {
                        font-size: 2.25rem;
                    }
                
                    .legendary-character-name {
                        font-size: 1.1rem;
                        line-height: 1.3rem;
                    }
                
                    .legendary-rarity-label {
                        margin-bottom: 0.85rem;
                    }
                }
                
                @media (
                    max-width: 767px
                ) and (
                    max-height: 800px
                ) {
                    .mobile-position-heading {
                        margin-top: 10px;
                        margin-bottom: 6px;
                    }
                
                    .mobile-position-grid {
                        gap: 6px;
                    }
                }
                
                
                @media (
                    max-width: 767px
                ) and (
                    max-height: 700px
                ) {
                    .mobile-position-heading {
                        margin-top: 8px;
                        margin-bottom: 4px;
                    }
                
                    .mobile-position-grid {
                        gap: 4px;
                    }
                }
                
                @media (
                    max-width: 767px
                ) and (
                    max-height: 700px
                ) {
                    .mobile-current-anime {
                        display: none;
                    }
                }
                
                /* ================================= */
                /* MOBILE LEGENDARY REVEAL */
                /* ================================= */
                
                @media (max-width: 767px) {
                    .legendary-reveal-card {
                        width: min(76vw, 290px);
                        border-radius: 1.5rem;
                    }
                
                    .legendary-background-grade {
                        font-size: 7rem;
                    }
                
                    .legendary-main-grade {
                        font-size: 3.25rem;
                    }
                
                    .legendary-character-name {
                        font-size: 1.5rem;
                        line-height: 1.75rem;
                    }
                
                    .legendary-rarity-label {
                        margin-bottom: 1.5rem;
                        font-size: 0.65rem;
                    }
                }
                
                
                /* SHORT PHONE */
                
                @media (max-width: 767px) and (max-height: 750px) {
                    .legendary-reveal-card {
                        width: min(66vw, 245px);
                    }
                
                    .legendary-background-grade {
                        font-size: 6rem;
                    }
                
                    .legendary-main-grade {
                        font-size: 2.75rem;
                    }
                
                    .legendary-character-name {
                        font-size: 1.25rem;
                        line-height: 1.5rem;
                    }
                
                    .legendary-rarity-label {
                        margin-bottom: 1.15rem;
                    }
                }
                
                
                /* VERY SHORT PHONE */
                
                @media (max-width: 767px) and (max-height: 650px) {
                    .legendary-reveal-card {
                        width: min(58vw, 215px);
                    }
                
                    .legendary-background-grade {
                        font-size: 5rem;
                    }
                
                    .legendary-main-grade {
                        font-size: 2.25rem;
                    }
                
                    .legendary-character-name {
                        font-size: 1.1rem;
                        line-height: 1.3rem;
                    }
                
                    .legendary-rarity-label {
                        margin-bottom: 0.85rem;
                    }
                }
                
                @media (max-width: 767px) {
                    .legendary-ultra-ring {
                        width: 340px;
                        height: 340px;
                    }
                }
                
                @media (max-width: 767px) and (max-height: 750px) {
                    .legendary-ultra-ring {
                        width: 285px;
                        height: 285px;
                    }
                }
                
                @media (max-width: 767px) and (max-height: 650px) {
                    .legendary-ultra-ring {
                        width: 245px;
                        height: 245px;
                    }
                }
                
                @keyframes legendaryWrapFade {
                    0% {
                        opacity: 0;
                    }
                
                    8% {
                        opacity: 1;
                    }
                
                    68% {
                        opacity: 1;
                    }
                
                    88% {
                        opacity: 0;
                    }
                
                    100% {
                        opacity: 0;
                    }
                }
                
                @keyframes ultraRevealShell {
                    0% {
                        opacity: 0;
                        filter:
                            brightness(2.2)
                            blur(6px);
                    }
                
                    12% {
                        opacity: 1;
                        filter:
                            brightness(1.45)
                            blur(0);
                    }
                
                    78% {
                        opacity: 1;
                        filter:
                            brightness(1);
                    }
                
                    92% {
                        opacity: 1;
                        filter:
                            brightness(1);
                    }
                
                    100% {
                        opacity: 0;
                        filter:
                            brightness(1);
                    }
                }
                
                @keyframes sRevealShell {
                    0% {
                        opacity: 0;
                    }
                
                    10% {
                        opacity: 1;
                    }
                
                    76% {
                        opacity: 1;
                    }
                
                    88% {
                        opacity: 0.65;
                    }
                
                    100% {
                        opacity: 0;
                    }
                }
                
                @keyframes sPlusRevealShell {
                    0% {
                        opacity: 0;
                    }
                
                    10% {
                        opacity: 1;
                    }
                
                    76% {
                        opacity: 1;
                    }
                
                    88% {
                        opacity: 0.65;
                    }
                
                    100% {
                        opacity: 0;
                    }
                }
                
                @keyframes ultraBackdrop {
                    0% {
                        opacity: 0;
                    }
                
                    8% {
                        opacity: 1;
                    }
                
                    68% {
                        opacity: 1;
                    }
                
                    82% {
                        opacity: 0.55;
                    }
                
                    100% {
                        opacity: 0;
                    }
                }

            `}</style>
        </div>
    );
}