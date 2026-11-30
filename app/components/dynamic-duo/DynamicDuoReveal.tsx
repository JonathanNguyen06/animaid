import {DynamicDuoTier} from "@/data/draftCharacters";
import styles from "./DynamicDuoReveal.module.css";

export type DynamicDuoRevealData = {
    imageUrl: string;
    tier: DynamicDuoTier;
    bonus: number;
    firstCharacterName: string;
    secondCharacterName: string;
};

type Props = {
    duo: DynamicDuoRevealData;
};

export default function DynamicDuoReveal({duo,}: Props) {

    const tierStyle =
        duo.tier === "Dynamic"
            ? {
                label:
                    "text-yellow-200",
                border:
                    "border-yellow-300/70",
                glow:
                    "shadow-[0_0_40px_rgba(250,204,21,0.45),0_0_90px_rgba(245,158,11,0.22)]",
                aura:
                    "bg-yellow-400/20",
            }
            : duo.tier === "Iconic"
                ? {
                    label:
                        "text-fuchsia-200",
                    border:
                        "border-fuchsia-300/70",
                    glow:
                        "shadow-[0_0_40px_rgba(217,70,239,0.40),0_0_90px_rgba(168,85,247,0.20)]",
                    aura:
                        "bg-fuchsia-500/20",
                }
                : {
                    label:
                        "text-cyan-200",
                    border:
                        "border-cyan-300/70",
                    glow:
                        "shadow-[0_0_40px_rgba(34,211,238,0.40),0_0_90px_rgba(6,182,212,0.20)]",
                    aura:
                        "bg-cyan-400/20",
                };

    return (
        <div
            className="
                pointer-events-none
                fixed
                inset-0
                z-[110]
                flex
                items-center
                justify-center
                overflow-hidden
            "
        >
            {/* BACKDROP */}

            <div
                className="
                    absolute
                    inset-0
                    ${styles.backdrop}
                    bg-black/90
                    backdrop-blur-md
                "
            />

            {/* LARGE AURA */}

            <div
                className={`
                    absolute
                    left-1/2
                    top-1/2
                    h-[650px]
                    w-[650px]
                    -translate-x-1/2
                    -translate-y-1/2
                    rounded-full
                    blur-[110px]
            
                    ${styles.aura}
                    ${tierStyle.aura}
                `}
            />

            {/* ENERGY LINES */}

            <div
                className={`
                    absolute
                    left-1/2
                    top-[47%]
                    h-[3px]
                    w-[90vw]
                    -translate-x-1/2
                    -rotate-[8deg]
                    bg-gradient-to-r
                    from-transparent
                    via-current
                    to-transparent
            
                    ${styles.slashPrimary}
                    ${tierStyle.label}
                `}
            />

            <div
                className={`
                    absolute
                    left-1/2
                    top-[52%]
                    h-[2px]
                    w-[75vw]
                    -translate-x-1/2
                    rotate-[6deg]
                    bg-gradient-to-r
                    from-transparent
                    via-current
                    to-transparent
            
                    ${styles.slashSecondary}
                    ${tierStyle.label}
                `}
            />

            {/* CONTENT */}

            <div
                className="
                    relative
                    z-10
                    flex
                    flex-col
                    items-center
                "
            >
                <p
                    className={`
                        mb-5
                        text-[10px]
                        font-black
                        uppercase
                        tracking-[0.55em]
                        sm:text-xs
                
                        ${styles.label}
                        ${tierStyle.label}
                    `}
                >
                    ⚡ {duo.tier} Duo
                </p>

                {/* DUO CARD */}

                <div
                    className={`
                        relative
                        inline-block
                        max-w-[92vw]
                        overflow-hidden
                        rounded-[2rem]
                        border-2
                        bg-black
                
                        ${styles.card}
                        ${tierStyle.border}
                        ${tierStyle.glow}
                    `}
                >
                    {/* MAIN ART */}

                    <img
                        src={duo.imageUrl}
                        alt={`${duo.firstCharacterName} and ${duo.secondCharacterName}`}
                        draggable={false}
                        className="
                            block
                            h-auto
                            max-h-[70vh]
                            max-w-[92vw]
                            w-auto
                        "
                    />

                    {/* DARK GRADIENT */}

                    <div
                        className="
                            pointer-events-none
                            absolute
                            inset-0
                            z-10
                            bg-gradient-to-t
                            from-black/95
                            via-transparent
                            to-transparent
                        "
                    />

                    {/* SHINE */}

                    <div
                        className={`
                            pointer-events-none
                            absolute
                            inset-y-0
                            -left-1/2
                            z-20
                            w-1/3
                            skew-x-[-18deg]
                            bg-gradient-to-r
                            from-transparent
                            via-white/50
                            to-transparent
                    
                            ${styles.shine}
                        `}
                    />

                    {/* INFO */}

                    <div
                        className="
                            absolute
                            bottom-0
                            left-0
                            right-0
                            z-30
                            p-5
                            text-center

                            sm:p-7
                        "
                    >
                        <h2
                            className="
                                text-xl
                                font-black
                                leading-tight
                                text-white
                                drop-shadow-[0_2px_12px_rgba(0,0,0,1)]

                                sm:text-4xl
                            "
                        >
                            {duo.firstCharacterName}

                            <span className="mx-2 text-white/40">
                                ×
                            </span>

                            {duo.secondCharacterName}
                        </h2>

                        <p
                            className={`
                                mt-2
                                text-lg
                                font-black
                                drop-shadow-[0_2px_8px_rgba(0,0,0,1)]
                
                                sm:text-2xl
                
                                ${tierStyle.label}
                            `}
                        >
                            +{duo.bonus} Power Each
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}