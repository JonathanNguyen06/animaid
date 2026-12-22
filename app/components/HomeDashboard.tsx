"use client";

import {
    useEffect,
    useState,
} from "react";

import Image from "next/image";
import Link from "next/link";

import {
    doc,
    getDoc,
} from "firebase/firestore";

import {
    db,
    getDailyDraftProgress,
    getDraftHighScore,
    observeAuth,
    type DailyDraftProgress,
    type DraftHighScore,
} from "@/lib/firebase";

import {
    getDailyDraftDate,
} from "@/lib/dailyDraft";

import DraftChallengesPanel from "@/app/components/DraftChallengesPanel";
import DraftLineupGrid from "@/app/components/DraftLineupGrid";


type UserProfile = {
    uid: string;
    username?: string;
    displayName?: string;
    photoURL?: string;
    dailyStreak?: number;
};


type DashboardData = {
    profile: UserProfile;
    highScore: DraftHighScore | null;
    daily: DailyDraftProgress | null;
};


export default function HomeDashboard() {
    const [
        data,
        setData,
    ] = useState<DashboardData | null>(null);

    const [
        signedOut,
        setSignedOut,
    ] = useState(false);


    useEffect(() => {
        let cancelled = false;

        const unsubscribe =
            observeAuth(
                async (user) => {
                    if (!user) {
                        if (!cancelled) {
                            setSignedOut(true);
                            setData(null);
                        }

                        return;
                    }

                    if (!cancelled) {
                        setSignedOut(false);
                    }

                    try {
                        const [
                            profileSnap,
                            highScore,
                            daily,
                        ] = await Promise.all([
                            getDoc(doc(db, "users", user.uid)),
                            getDraftHighScore(user.uid).catch(() => null),
                            getDailyDraftProgress(user.uid, getDailyDraftDate()).catch(() => null),
                        ]);

                        if (cancelled) {
                            return;
                        }

                        setData({
                            profile: {
                                uid: user.uid,
                                ...(profileSnap.exists() ? profileSnap.data() : {}),
                            } as UserProfile,
                            highScore,
                            daily,
                        });
                    } catch (error) {
                        console.error("Failed to load home dashboard:", error);

                        if (!cancelled) {
                            setData({
                                profile: {
                                    uid: user.uid,
                                    displayName: user.displayName ?? undefined,
                                    photoURL: user.photoURL ?? undefined,
                                },
                                highScore: null,
                                daily: null,
                            });
                        }
                    }
                }
            );

        return () => {
            cancelled = true;
            unsubscribe();
        };
    }, []);


    if (signedOut) {
        return <GuestHero />;
    }

    if (!data) {
        return <DashboardSkeleton />;
    }

    return <Dashboard data={data} />;
}


// =============================================================
// SIGNED-IN DASHBOARD
// =============================================================

function Dashboard({
                       data,
                   }: {
    data: DashboardData;
}) {
    const {
        profile,
        highScore,
        daily,
    } = data;

    const streak = profile.dailyStreak ?? 0;

    const displayName =
        profile.displayName ||
        profile.username ||
        "AnimAid Player";

    const dailyDone =
        Boolean(daily?.completed);

    return (
        <div className="space-y-6">

            {/* ================================================= */}
            {/* PLAYER CARD */}
            {/* ================================================= */}

            <section
                className="
                    relative
                    overflow-hidden
                    rounded-[2rem]
                    border border-pink-500/20
                    bg-gradient-to-br
                    from-pink-500/[0.08]
                    via-black/55
                    to-purple-500/[0.08]
                    p-6
                    shadow-[0_0_40px_rgba(236,72,153,0.1)]
                    backdrop-blur-xl
                    sm:p-8
                "
            >
                <div className="pointer-events-none absolute -left-20 -top-24 h-64 w-64 rounded-full bg-pink-500/15 blur-[100px]" />

                {/* Daily streak fire rising from the bottom of the card */}
                <StreakFire streak={streak} />

                <div className="relative z-10 flex min-h-[150px] flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">

                    {/* IDENTITY */}
                    <div className="flex items-center gap-5">

                        <Avatar
                            name={displayName}
                            photoURL={profile.photoURL}
                        />

                        <div className="min-w-0">
                            <p className="text-[10px] font-black uppercase tracking-[0.35em] text-pink-300/50">
                                Welcome back
                            </p>

                            <h1 className="mt-2 truncate text-3xl font-black text-white sm:text-4xl">
                                {displayName}
                            </h1>
                        </div>

                    </div>


                    {/* STREAK LABEL (the big number sits behind the fire) */}
                    <div
                        className="shrink-0 sm:mr-[var(--streak-num-w)] sm:text-right"
                        style={{ ["--streak-num-w" as string]: `${String(streak).length * 115 + 70}px` }}
                    >
                        <p className="text-[10px] font-black uppercase tracking-[0.35em] text-orange-200/70">
                            Daily Streak
                        </p>

                        <p className="mt-1 text-sm font-bold text-white/70">
                            {streak > 0
                                ? dailyDone
                                    ? `🔥 ${streak} ${streak === 1 ? "day" : "days"} and counting`
                                    : `🔥 ${streak} ${streak === 1 ? "day" : "days"} — play today to keep it`
                                : "Win a Daily Draft to light it up"}
                        </p>
                    </div>

                </div>
            </section>


            {/* ================================================= */}
            {/* INCOMING CHALLENGES (renders nothing if none) */}
            {/* ================================================= */}

            <DraftChallengesPanel />


            {/* ================================================= */}
            {/* PLAY */}
            {/* ================================================= */}

            <section className="grid gap-4 md:grid-cols-3">

                <PlayCard
                    href="/games/draft/multiplayer"
                    eyebrow="Head To Head"
                    title="Multiplayer"
                    description="Find an opponent and battle position-by-position."
                    cta="Find Opponent"
                    icon="⚔️"
                    featured
                />

                <PlayCard
                    href="/games/draft"
                    eyebrow="Classic"
                    title="Solo Draft"
                    description={
                        highScore
                            ? `Beat your best of ${highScore.totalPower} power.`
                            : "Set your first high score."
                    }
                    cta="Start Draft"
                    icon="👤"
                />

                <DailyCard
                    done={dailyDone}
                    efficiency={daily?.efficiency}
                    streak={streak}
                />

            </section>


            {/* ================================================= */}
            {/* BEST LINEUP PREVIEW */}
            {/* ================================================= */}

            <section
                className="
                    rounded-[2rem]
                    border border-yellow-400/15
                    bg-gradient-to-br
                    from-yellow-500/[0.04]
                    via-black/45
                    to-purple-500/[0.05]
                    p-6
                    backdrop-blur-xl
                    sm:p-7
                "
            >
                <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.35em] text-yellow-200/45">
                        Personal Record
                    </p>

                    <h2 className="mt-2 text-2xl font-black text-white">
                        Your Best Lineup
                    </h2>
                </div>

                {/* SCORE STRIP — same layout as the Solo Draft final summary */}
                {highScore && (
                    <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
                        <ScoreTile
                            label="Grade"
                            value={highScore.grade}
                            valueClassName={
                                highScore.grade === "Legendary"
                                    ? "text-yellow-300 drop-shadow-[0_0_18px_rgba(250,204,21,.7)]"
                                    : highScore.grade === "S"
                                        ? "text-fuchsia-300 drop-shadow-[0_0_16px_rgba(217,70,239,.7)]"
                                        : "text-white"
                            }
                        />

                        <ScoreTile
                            label="Team Power"
                            value={highScore.totalPower}
                            highlight
                            valueClassName="text-yellow-300 drop-shadow-[0_0_12px_rgba(250,204,21,0.45)]"
                        />

                        <ScoreTile
                            label="Average"
                            value={highScore.averagePower}
                            valueClassName="text-white"
                        />
                    </div>
                )}

                {highScore?.lineup?.length ? (
                    <div className="mt-6">
                        <DraftLineupGrid picks={highScore.lineup} />
                    </div>
                ) : (
                    <div className="mt-5 flex flex-col items-start gap-4 rounded-2xl border border-dashed border-white/10 p-6 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-purple-100/50">
                            You haven&apos;t completed a Solo Draft yet. Your best lineup will show up here.
                        </p>

                        <Link
                            href="/games/draft"
                            className="shrink-0 rounded-xl border border-pink-400/25 bg-pink-500/10 px-4 py-2.5 text-xs font-black text-pink-100 transition hover:-translate-y-0.5 hover:border-pink-400/50"
                        >
                            Start a Draft →
                        </Link>
                    </div>
                )}
            </section>

        </div>
    );
}


// =============================================================
// SIGNED-OUT HERO
// =============================================================

function GuestHero() {
    return (
        <section className="mx-auto flex min-h-[520px] max-w-4xl flex-col items-center justify-center text-center">

            <p className="text-xs font-black uppercase tracking-[0.4em] text-pink-300/60">
                Competitive Anime Drafting
            </p>

            <h1 className="mt-6 text-5xl font-black tracking-tight text-white sm:text-6xl lg:text-7xl">
                Build. Draft.{" "}
                <span className="bg-gradient-to-r from-pink-400 via-fuchsia-400 to-purple-400 bg-clip-text text-transparent drop-shadow-[0_0_18px_rgba(236,72,153,0.3)]">
                    Battle.
                </span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-purple-100/60 sm:text-lg">
                Draft iconic anime characters, assign them to strategic roles,
                build synergies, and battle other players position-by-position.
            </p>

            <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row">
                <Link
                    href="/signup"
                    className="inline-flex min-w-[210px] items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-pink-600 via-fuchsia-600 to-purple-700 px-7 py-4 text-sm font-black uppercase tracking-wider text-white shadow-[0_0_30px_rgba(236,72,153,0.3)] transition hover:-translate-y-1 hover:shadow-[0_0_45px_rgba(236,72,153,0.45)]"
                >
                    Create Account →
                </Link>

                <Link
                    href="/login"
                    className="inline-flex min-w-[210px] items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/[0.04] px-7 py-4 text-sm font-black uppercase tracking-wider text-white/80 backdrop-blur-xl transition hover:-translate-y-1 hover:border-pink-400/40 hover:bg-pink-500/10 hover:text-pink-100"
                >
                    Log In
                </Link>
            </div>

            <Link
                href="/games/draft"
                className="mt-6 text-xs font-black uppercase tracking-[0.2em] text-white/35 transition hover:text-pink-200"
            >
                Or try a Solo Draft →
            </Link>

        </section>
    );
}


// =============================================================
// PIECES
// =============================================================

function Avatar({
                    name,
                    photoURL,
                }: {
    name: string;
    photoURL?: string;
}) {
    return (
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-[1.5rem] border border-pink-400/30 bg-black/50 shadow-[0_0_28px_rgba(236,72,153,0.18)] sm:h-24 sm:w-24">
            {photoURL ? (
                <Image
                    src={photoURL}
                    alt={name}
                    fill
                    className="object-cover"
                />
            ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-pink-500/10 to-purple-500/10 text-3xl font-black text-pink-300">
                    {name[0]?.toUpperCase() ?? "?"}
                </div>
            )}
        </div>
    );
}


/** One tile of the Grade / Team Power / Average strip (mirrors Solo Draft results). */
function ScoreTile({
                       label,
                       value,
                       valueClassName,
                       highlight = false,
                   }: {
    label: string;
    value: string | number;
    valueClassName: string;
    highlight?: boolean;
}) {
    // "Legendary" etc. get a smaller size so they stay inside the tile.
    const long = String(value).length > 5;

    return (
        <div
            className={`
                flex
                min-h-[64px]
                min-w-0
                flex-col
                items-center
                justify-center
                rounded-2xl
                border
                px-2
                py-3
                text-center
                sm:min-h-[84px]
                ${highlight ? "border-yellow-300/15 bg-yellow-300/[0.04]" : "border-white/10 bg-white/[0.04]"}
            `}
        >
            <p className="text-[8px] font-black uppercase tracking-[0.18em] text-white/35 sm:text-[10px]">
                {label}
            </p>

            <p
                className={`
                    mt-1
                    max-w-full
                    truncate
                    px-1
                    font-black
                    leading-tight
                    ${long ? "text-lg sm:text-3xl" : "text-2xl sm:text-4xl"}
                    ${valueClassName}
                `}
            >
                {value}
            </p>
        </div>
    );
}


/*
 * Fixed layout for the flame tongues and embers (no Math.random, so server
 * and client renders match). left = % across the card, size = px width; the
 * rest feed the CSS variables used by .streak-flame / .streak-ember in
 * globals.css.
 */
// 26 overlapping tongues every ~4% so the base reads as one wall of fire.
// Sizes / timings come from a fixed formula (no Math.random) so server and
// client renders match.
const FLAMES = Array.from({ length: 26 }, (_, i) => ({
    left: i * 4 - 1,
    size: 70 + ((i * 37) % 60),
    dur: 1.4 + ((i * 53) % 9) / 10,
    delay: ((i * 71) % 20) / 10,
    drift: ((i * 29) % 21) - 10,
}));

const EMBERS = [
    { left: 8, dur: 3.4, delay: 0.2, drift: 14 },
    { left: 19, dur: 4.1, delay: 1.9, drift: -10 },
    { left: 33, dur: 3.1, delay: 0.9, drift: 18 },
    { left: 45, dur: 3.8, delay: 2.6, drift: -16 },
    { left: 57, dur: 3.3, delay: 1.2, drift: 12 },
    { left: 68, dur: 4.4, delay: 0.4, drift: -20 },
    { left: 77, dur: 3.0, delay: 2.1, drift: 16 },
    { left: 85, dur: 3.7, delay: 0.7, drift: -12 },
    { left: 93, dur: 3.2, delay: 1.6, drift: 10 },
];


/**
 * Fire rising from the bottom edge of the player card, with the streak
 * number glowing behind it. Taller and hotter as the streak grows; only a
 * few embers at 0.
 */
function StreakFire({
                        streak,
                    }: {
    streak: number;
}) {
    // 0 → embers only; reaches full height around a 13-day streak.
    const heat = streak <= 0 ? 0 : Math.min(1, 0.35 + streak / 20);
    const rise = Math.round(45 + heat * 85);

    return (
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[2rem]">

            {/* BIG STREAK NUMBER (behind the flames) */}
            <div className="absolute inset-y-0 right-4 flex items-end sm:right-8">
                <span
                    className={`
                        select-none
                        pr-10
                        text-[150px]
                        font-black
                        italic
                        leading-[0.8]
                        tracking-tighter
                        sm:text-[200px]
                        ${
                            heat > 0
                                ? "bg-gradient-to-t from-orange-500/80 via-amber-300/45 to-yellow-100/10 bg-clip-text text-transparent"
                                : "text-white/[0.05]"
                        }
                    `}
                >
                    {streak}
                </span>
            </div>

            {/* BASE GLOW */}
            <div
                className="streak-glow absolute inset-x-0 bottom-0 bg-gradient-to-t from-orange-600/45 via-red-500/10 to-transparent"
                style={{ height: `${30 + heat * 45}%`, opacity: heat > 0 ? 1 : 0.25 }}
            />

            {/* FLAME TONGUES */}
            {heat > 0 &&
                FLAMES.map((flame, index) => (
                    <span
                        key={index}
                        className="streak-flame"
                        style={{
                            left: `${flame.left}%`,
                            width: flame.size * (0.7 + heat * 0.4),
                            height: flame.size * (1 + heat * 0.7),
                            ["--rise" as string]: `${rise}px`,
                            ["--drift" as string]: `${flame.drift}px`,
                            ["--dur" as string]: `${flame.dur}s`,
                            ["--delay" as string]: `-${flame.delay}s`,
                        }}
                    />
                ))}

            {/* EMBERS */}
            {EMBERS.slice(0, heat > 0 ? EMBERS.length : 4).map((ember, index) => (
                <span
                    key={index}
                    className="streak-ember"
                    style={{
                        left: `${ember.left}%`,
                        opacity: heat > 0 ? 1 : 0.5,
                        ["--rise" as string]: `${rise + 60}px`,
                        ["--drift" as string]: `${ember.drift}px`,
                        ["--dur" as string]: `${ember.dur}s`,
                        ["--delay" as string]: `-${ember.delay}s`,
                    }}
                />
            ))}
        </div>
    );
}


function PlayCard({
                      href,
                      eyebrow,
                      title,
                      description,
                      cta,
                      icon,
                      featured = false,
                  }: {
    href: string;
    eyebrow: string;
    title: string;
    description: string;
    cta: string;
    icon: string;
    featured?: boolean;
}) {
    const toneClasses = featured
        ? "border-purple-400/30 bg-gradient-to-br from-pink-600/20 via-fuchsia-600/10 to-purple-700/20 shadow-[0_0_35px_rgba(236,72,153,0.15)] hover:shadow-[0_0_45px_rgba(236,72,153,0.3)] hover:border-pink-400/50"
        : "border-pink-500/20 bg-black/40 hover:border-pink-400/45 hover:bg-pink-500/[0.06]";

    return (
        <Link
            href={href}
            className={`group relative flex flex-col overflow-hidden rounded-3xl border p-6 backdrop-blur-xl transition hover:-translate-y-1 ${toneClasses}`}
        >
            <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05] text-xl">
                    {icon}
                </span>

                {featured && (
                    <span className="rounded-full border border-pink-400/25 bg-pink-500/15 px-2.5 py-1 text-[8px] font-black uppercase tracking-widest text-pink-100">
                        Featured
                    </span>
                )}
            </div>

            <p className="mt-5 text-[10px] font-black uppercase tracking-[0.3em] text-white/40">
                {eyebrow}
            </p>

            <h3 className="mt-1 text-2xl font-black text-white">
                {title}
            </h3>

            <p className="mt-2 flex-1 text-sm leading-6 text-purple-100/55">
                {description}
            </p>

            <div className={`mt-5 flex items-center gap-2 text-sm font-black text-pink-200`}>
                {cta}
                <span className="transition-transform group-hover:translate-x-1">→</span>
            </div>
        </Link>
    );
}


/**
 * Daily Draft card. Until today is played it doubles as the daily reminder:
 * glowing gold border, pulsing "not played" status and a filled CTA. Once
 * done it settles into a quiet "completed" state.
 */
function DailyCard({
                       done,
                       efficiency,
                       streak,
                   }: {
    done: boolean;
    efficiency?: number;
    streak: number;
}) {
    if (done) {
        return (
            <Link
                href="/daily"
                className="group relative flex flex-col overflow-hidden rounded-3xl border border-emerald-400/15 bg-black/40 p-6 backdrop-blur-xl transition hover:-translate-y-1 hover:border-emerald-400/35"
            >
                <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-emerald-400/20 bg-emerald-500/10 text-xl">
                        ✅
                    </span>

                    <span className="rounded-full border border-emerald-400/20 bg-emerald-500/10 px-2.5 py-1 text-[8px] font-black uppercase tracking-widest text-emerald-200/80">
                        Done Today
                    </span>
                </div>

                <p className="mt-5 text-[10px] font-black uppercase tracking-[0.3em] text-white/40">
                    Daily Draft
                </p>

                <h3 className="mt-1 text-2xl font-black text-white/80">
                    {typeof efficiency === "number"
                        ? `${Math.round(efficiency)}% Optimal`
                        : "Completed"}
                </h3>

                <p className="mt-2 flex-1 text-sm leading-6 text-purple-100/45">
                    {streak > 0 ? `🔥 ${streak}-day streak. ` : ""}A new draft unlocks tomorrow.
                </p>

                <div className="mt-5 flex items-center gap-2 text-sm font-black text-emerald-200/70">
                    View Result
                    <span className="transition-transform group-hover:translate-x-1">→</span>
                </div>
            </Link>
        );
    }

    return (
        <Link
            href="/daily"
            className="
                group
                relative
                flex
                flex-col
                overflow-hidden
                rounded-3xl
                border-2
                border-yellow-300/50
                bg-gradient-to-br
                from-yellow-400/[0.14]
                via-amber-500/[0.06]
                to-pink-500/[0.08]
                p-6
                shadow-[0_0_35px_rgba(250,204,21,0.18)]
                backdrop-blur-xl
                transition
                hover:-translate-y-1
                hover:border-yellow-200/80
                hover:shadow-[0_0_50px_rgba(250,204,21,0.32)]
            "
        >
            <div className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 animate-pulse rounded-full bg-yellow-400/20 blur-3xl" />

            <div className="relative flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-yellow-300/30 bg-yellow-400/15 text-xl">
                    📅
                </span>

                <span className="flex items-center gap-1.5 rounded-full border border-yellow-300/40 bg-yellow-400/15 px-2.5 py-1 text-[8px] font-black uppercase tracking-widest text-yellow-100">
                    <span className="relative flex h-1.5 w-1.5">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-yellow-300 opacity-75" />
                        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-yellow-300" />
                    </span>
                    Not Played Yet
                </span>
            </div>

            <p className="relative mt-5 text-[10px] font-black uppercase tracking-[0.3em] text-yellow-200/70">
                Today&apos;s Draft Is Ready
            </p>

            <h3 className="relative mt-1 text-2xl font-black text-white">
                Daily Draft
            </h3>

            <p className="relative mt-2 flex-1 text-sm leading-6 text-yellow-50/70">
                Draft today&apos;s 8 characters and get as close to the optimal lineup as you can.
                {streak > 0 && (
                    <span className="mt-1 block font-bold text-orange-200">
                        🔥 Keep your {streak}-day streak alive!
                    </span>
                )}
            </p>

            <div className="relative mt-5 inline-flex w-fit items-center gap-2 rounded-xl bg-gradient-to-r from-yellow-300 to-amber-400 px-4 py-2 text-sm font-black text-purple-950 shadow-[0_0_18px_rgba(250,204,21,0.4)]">
                Play Daily
                <span className="transition-transform group-hover:translate-x-1">→</span>
            </div>
        </Link>
    );
}


function DashboardSkeleton() {
    return (
        <div className="space-y-6">
            <div className="rounded-[2rem] border border-pink-500/20 bg-black/40 p-8 backdrop-blur-xl">
                <div className="flex items-center gap-5">
                    <div className="h-24 w-24 animate-pulse rounded-[1.5rem] bg-pink-500/10" />
                    <div className="flex-1">
                        <div className="h-3 w-24 animate-pulse rounded-full bg-pink-500/10" />
                        <div className="mt-4 h-8 w-52 animate-pulse rounded-full bg-white/5" />
                    </div>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                {[0, 1, 2].map((i) => (
                    <div key={i} className="h-52 animate-pulse rounded-3xl border border-white/5 bg-white/[0.03]" />
                ))}
            </div>
        </div>
    );
}
