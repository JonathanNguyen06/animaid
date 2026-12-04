"use client";
import {useEffect, useMemo, useRef, useState,} from "react";
import {useParams, useRouter,} from "next/navigation";
import {onAuthStateChanged, type User,} from "firebase/auth";
import {auth,} from "@/lib/firebase";
import {
    ensureDraftPlayerState,
    listenToDraftMatch,
    listenToDraftPlayerState,
    selectDraftPowerPosition,
    ensureDraftRoundCharacter,
    submitMultiplayerDraftPick, advanceDraftRoundIfReady, rerollMultiplayerDraftCharacter, selectMultiplayerAscension,
    claimDraftForfeit, listenToDraftRoundReveal, lockDraftRoundCharacter,
    advanceDraftAscensionIfReady, selectMultiplayerDisruption, advanceAscensionToDisruptionIfReady,
    advanceDisruptionToRevealIfReady, getDraftPlayerState
} from "@/lib/multiplayerDraft";
import {
    type Ascension,
    ascensionInfo,
    type Disruption,
    disruptionInfo,
    draftPositions,
    getAscensionPreview, getDynamicDuoMatchForCharacter, getGradeStyle, getPositionIcon,
    powerPositionInfo,
} from "@/data/draftLogic";
import type {DraftMatch, MultiplayerDraftPlayerState,} from "@/types/multiplayerDraft";
import type {AnyDraftPosition, DraftPosition, PowerPosition,} from "@/data/draftCharacters";
import {draftCharacters,} from "@/data/draftCharacters";
import {listenToDraftPresence, registerDraftPresence,} from "@/lib/draftPresence";
import {DraftPick} from "@/types/draft";
import PositionBreakdownTooltip from "@/app/components/PositionBreakdownToolTip";
import DynamicDuoReveal, {DynamicDuoRevealData} from "@/app/components/dynamic-duo/DynamicDuoReveal";
import DynamicDuoRainbowAura from "@/app/components/dynamic-duo/DynamicDuoRainbowAura";
import {RollingPower} from "@/app/components/RollingPower";
import LegendaryPickReveal, {getLegendaryRevealDuration} from "@/app/components/LegendaryPickReveal";
import GradeEffectWrap from "@/app/components/GradeEffectWrap";

type DecisionTimerMode =
    | "power"
    | "roll"
    | "position"
    | "ascension"
    | "disruption"
    | null;


const DECISION_TIME_SECONDS =
    15;

function OpponentDraftOrderPreview({
                                       characterIds,
                                       opponentName,
                                   }: {
    characterIds: string[];
    opponentName: string;
}) {
    return (
        <div
            className="
                mt-4
                overflow-hidden
                rounded-3xl
                border border-purple-400/15
                bg-black/35
                p-3 sm:p-4
            "
        >
            <div className="text-center">
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-purple-300/45">
                    Opponent Draft
                </p>

                <h3 className="mt-1 text-xl font-black text-white">
                    {opponentName}&apos;s Draw Order
                </h3>

                <p className="mt-1 text-xs text-white/35">
                    Characters are shown in the exact order they were drafted.
                    Positions and ratings remain hidden.
                </p>
            </div>


            <div
                className="
                    mt-3
                    grid
                    grid-cols-3
                    gap-2

                    sm:mt-5
                    sm:grid-cols-5
                    sm:gap-3

                    xl:grid-cols-9
                "
            >
                {characterIds.map(
                    (
                        characterId,
                        index
                    ) => {
                        const character =
                            draftCharacters.find(
                                (character) =>
                                    character.id ===
                                    characterId
                            );

                        if (!character) {
                            return null;
                        }

                        return (
                            <div
                                key={`${characterId}-${index}`}
                                className="
                                    group
                                    relative
                                    h-[92px]
                                    sm:h-auto
                                    sm:aspect-[2/3]
                                    overflow-hidden
                                    rounded-xl
                                    sm:rounded-2xl
                                    border
                                    border-purple-400/20
                                    bg-black
                                    shadow-[0_0_18px_rgba(168,85,247,0.07)]
                                "
                            >
                                <img
                                    src={
                                        character.imageUrl
                                    }
                                    alt={
                                        character.name
                                    }
                                    draggable={
                                        false
                                    }
                                    className="
                                        absolute
                                        inset-0
                                        h-full
                                        w-full
                                        object-cover
                                        object-top
                                    "
                                />

                                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent" />


                                <div
                                    className="
                                        absolute
                                        left-2
                                        top-2
                                        flex
                                        h-7
                                        w-7
                                        items-center
                                        justify-center
                                        rounded-full
                                        border
                                        border-purple-300/25
                                        bg-black/75
                                        text-[10px]
                                        font-black
                                        text-purple-200
                                        backdrop-blur
                                    "
                                >
                                    {index + 1}
                                </div>


                                <div className="absolute bottom-0 left-0 right-0 p-2 text-left sm:p-3">

                                    <p className="hidden text-[8px] font-black uppercase tracking-widest text-purple-300/55 sm:block">
                                        Round {index + 1}
                                    </p>

                                    <p className="line-clamp-2 text-[9px] font-black leading-tight text-white sm:mt-1 sm:text-sm">
                                        {character.name}
                                    </p>

                                    <p className="mt-1 hidden truncate text-[9px] font-semibold text-white/40 sm:block">
                                        {character.anime}
                                    </p>

                                </div>
                            </div>
                        );
                    }
                )}
            </div>
        </div>
    );
}

export default function MultiplayerDraftPlayPage() {
    const router = useRouter();
    const params = useParams<{ code: string; }>();
    const code = params.code?.toUpperCase();
    const [user, setUser] = useState<User | null>(null);
    const [match, setMatch] = useState<DraftMatch | null>(null);
    const [playerState, setPlayerState,] = useState<MultiplayerDraftPlayerState | null>(null);
    const [loading, setLoading] = useState(true);
    const [selecting, setSelecting] = useState(false);
    const [hoveredPosition, setHoveredPosition,] = useState<AnyDraftPosition | null>(null);
    const [pendingPosition, setPendingPosition,] = useState<AnyDraftPosition | null>(null);

    const [isDraggingCard, setIsDraggingCard,] = useState(false);
    const [submittingPick, setSubmittingPick,] = useState(false);
    const advancingRoundRef = useRef(false);
    const pickSubmissionRef = useRef(false);
    const [rerolling, setRerolling,] = useState(false);
    const rerollingRef = useRef(false);
    const [selectingAscension, setSelectingAscension,] = useState(false);
    const [selectingDisruption, setSelectingDisruption,] = useState(false);
    const [opponentOnline, setOpponentOnline,] = useState<boolean | null>(null);
    const [disconnectSecondsRemaining, setDisconnectSecondsRemaining,] = useState<number | null>(null);
    const [processingForfeit, setProcessingForfeit,] = useState(false);
    const autoForfeitRef = useRef(false);
    const opponentOnlineRef = useRef<boolean | null>(null);
    const [opponentVisibleCharacterId, setOpponentVisibleCharacterId,] = useState<string | null>(null);
    const [lockingRoll, setLockingRoll,] = useState(false);
    const [hoveredAscension, setHoveredAscension,] = useState<Ascension | null>(null);
    const [decisionSecondsRemaining, setDecisionSecondsRemaining,] = useState<number | null>(null);
    const [decisionTimerMode, setDecisionTimerMode,] = useState<DecisionTimerMode>(null);
    const decisionTimerKeyRef = useRef<string | null>(null);
    const decisionDeadlineRef = useRef<number | null>(null);
    const autoDecisionRef = useRef(false);
    const firedDecisionKeyRef = useRef<string | null>(null);
    const latestMatchRef = useRef<DraftMatch | null>(null);
    const latestPlayerStateRef = useRef<MultiplayerDraftPlayerState | null>(null);
    const autoLockingRollRef = useRef(false);
    const [hoveredInfoPosition, setHoveredInfoPosition,] = useState<AnyDraftPosition | null>(null);
    const [pendingPowerPosition, setPendingPowerPosition,] = useState<PowerPosition | null>(null);
    const [pendingAscension, setPendingAscension,] = useState<Ascension | null>(null);
    const [pendingDisruption, setPendingDisruption,] = useState<Disruption | null>(null);
    const [dynamicDuoReveal, setDynamicDuoReveal,] = useState<DynamicDuoRevealData | null>(null);
    const [legendaryReveal, setLegendaryReveal,] = useState<DraftPick | null>(null);
    const legendaryRevealTimeoutRef = useRef<number | null>(null);
    const rarityCinematicActive =
        !!dynamicDuoReveal ||
        !!legendaryReveal;

    useEffect(() => {
        const unsubscribe =
            onAuthStateChanged(
                auth,
                (currentUser) => {
                    setUser(currentUser);
                }
            );

        return unsubscribe;
    }, []);

    useEffect(() => {
        if (!code) return;

        const unsubscribe =
            listenToDraftMatch(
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

        return unsubscribe;
    }, [
        code,
        router,
    ]);

    useEffect(() => {
        if (!user || !code || !match) {
            return;
        }

        const isPlayer =
            match.host.uid === user.uid ||
            match.guest?.uid === user.uid;

        if (!isPlayer) {
            router.replace(
                "/games/draft/multiplayer"
            );

            return;
        }

        let active = true;

        let unsubscribePlayerState:
            (() => void) | null =
            null;

        async function initialize() {
            try {
                /*
                 * IMPORTANT:
                 * Make sure the player document exists
                 * BEFORE subscribing to it.
                 */
                await ensureDraftPlayerState(
                    code!,
                    user!.uid
                );

                if (!active) {
                    return;
                }

                unsubscribePlayerState =
                    listenToDraftPlayerState(
                        code!,
                        user!.uid,
                        (updatedState) => {
                            if (!active) {
                                return;
                            }

                            setPlayerState(
                                updatedState
                            );

                            if (updatedState) {
                                setLoading(false);
                            }
                        }
                    );
            } catch (error) {
                console.error(
                    "Failed to initialize player state:",
                    error
                );

                if (active) {
                    setLoading(false);
                }
            }
        }

        void initialize();

        return () => {
            active = false;

            unsubscribePlayerState?.();
        };
    }, [
        user?.uid,
        code,
        match?.host.uid,
        match?.guest?.uid,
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

        const isPlayer =
            match.host.uid === user.uid ||
            match.guest?.uid === user.uid;

        if (!isPlayer) {
            return;
        }

        ensureDraftPlayerState(
            code,
            user.uid
        ).catch((error) => {
            console.error(
                "Failed to prepare Draft player state:",
                error
            );
        });
    }, [
        user?.uid,
        code,
        match?.host.uid,
        match?.guest?.uid,
    ]);

    useEffect(() => {
        opponentOnlineRef.current =
            opponentOnline;
    }, [
        opponentOnline,
    ]);

    useEffect(() => {
        if (
            !user ||
            !code ||
            !match ||
            !playerState
        ) {
            return;
        }

        if (match.status !== "drafting") {
            return;
        }

        if (playerState.currentCharacterId) {
            return;
        }

        ensureDraftRoundCharacter(
            code,
            user.uid
        ).catch((error) => {
            console.error(
                "Failed to generate round character:",
                error
            );
        });
    }, [
        user,
        code,
        match,
        playerState,
    ]);

    useEffect(() => {
        if (!user || !code || !match) {
            return;
        }

        if (match.status !== "drafting") {
            return;
        }

        // Only the host controls round advancement
        if (match.host.uid !== user.uid) {
            return;
        }

        // Both players must finish
        if (
            !match.hostSubmitted ||
            !match.guestSubmitted
        ) {
            return;
        }

        // Prevent multiple advance attempts
        if (advancingRoundRef.current) {
            return;
        }

        advancingRoundRef.current = true;

        advanceDraftRoundIfReady(
            code,
            user.uid
        )
            .catch((error) => {
                console.error(
                    "Failed to advance round:",
                    error
                );
            })
            .finally(() => {
                advancingRoundRef.current = false;
            });
    }, [
        user,
        code,
        match?.status,
        match?.round,
        match?.hostSubmitted,
        match?.guestSubmitted,
        match?.host.uid,
    ]);

    useEffect(() => {
        if (!code) {
            return;
        }

        if (
            match?.status !== "reveal" &&
            match?.status !== "complete"
        ) {
            return;
        }

        router.replace(
            `/games/draft/multiplayer/${code}/results`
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
            !match ||
            !match.guest
        ) {
            return;
        }

        const bothLocked =
            match.hostRollLocked &&
            match.guestRollLocked;

        if (!bothLocked) {
            setOpponentVisibleCharacterId(
                null
            );

            return;
        }

        const isHost =
            match.host.uid ===
            user.uid;

        const opponentUid =
            isHost
                ? match.guest.uid
                : match.host.uid;

        return listenToDraftRoundReveal(
            code,
            opponentUid,
            (reveal) => {
                /*
                 * Ignore a reveal document
                 * left over from the last round.
                 */
                if (
                    !reveal ||
                    reveal.round !==
                    match.round
                ) {
                    setOpponentVisibleCharacterId(
                        null
                    );

                    return;
                }

                setOpponentVisibleCharacterId(
                    reveal.characterId
                );
            }
        );
    }, [
        user,
        code,
        match?.round,
        match?.host.uid,
        match?.guest?.uid,
        match?.hostRollLocked,
        match?.guestRollLocked,
    ]);

    useEffect(() => {
        if (
            !user ||
            !code ||
            !match ||
            !match.guest
        ) {
            return;
        }

        const isHost =
            match.host.uid === user.uid;

        const opponentUid =
            isHost
                ? match.guest.uid
                : match.host.uid;

        /*
         * Tell Firebase that WE are online.
         */
        const unregisterPresence =
            registerDraftPresence(
                code,
                user.uid
            );

        /*
         * Listen to the opponent.
         */
        const unsubscribeOpponent =
            listenToDraftPresence(
                code,
                opponentUid,
                (state) => {
                    setOpponentOnline(
                        state === "online"
                    );
                }
            );

        return () => {
            unregisterPresence();
            unsubscribeOpponent();
        };
    }, [
        user,
        code,
        match?.host.uid,
        match?.guest?.uid,
    ]);

    useEffect(() => {
        if (
            !user ||
            !code ||
            !match ||
            !match.guest
        ) {
            return;
        }

        // Capture these AFTER the null checks.
        const currentUid = user.uid;
        const currentCode = code;

        if (opponentOnline !== false) {
            setDisconnectSecondsRemaining(null);
            setProcessingForfeit(false);

            autoForfeitRef.current = false;

            return;
        }

        const activeStatuses = [
            "power-selection",
            "drafting",
            "ascension",
            "disruption",
        ];

        if (!activeStatuses.includes(match.status)) {
            return;
        }

        const deadline =
            Date.now() + 30_000;

        autoForfeitRef.current = false;

        setProcessingForfeit(false);
        setDisconnectSecondsRemaining(30);

        async function updateCountdown() {
            const millisecondsRemaining =
                deadline - Date.now();

            const secondsRemaining =
                Math.max(
                    0,
                    Math.ceil(
                        millisecondsRemaining / 1000
                    )
                );

            setDisconnectSecondsRemaining(
                secondsRemaining
            );

            if (secondsRemaining > 0) {
                return;
            }

            if (
                opponentOnlineRef.current !==
                false
            ) {
                return;
            }

            if (autoForfeitRef.current) {
                return;
            }

            autoForfeitRef.current = true;

            setProcessingForfeit(true);

            try {
                await claimDraftForfeit(
                    currentCode,
                    currentUid
                );
            } catch (error) {
                console.error(
                    "Failed to automatically forfeit opponent:",
                    error
                );

                autoForfeitRef.current = false;

                setProcessingForfeit(false);
            }
        }

        updateCountdown();

        const interval =
            window.setInterval(
                updateCountdown,
                250
            );

        return () => {
            window.clearInterval(interval);
        };
    }, [
        user,
        code,
        opponentOnline,
        match?.status,
        match?.host.uid,
        match?.guest?.uid,
    ]);

    useEffect(() => {
        if (
            !user ||
            !code ||
            !match ||
            !playerState
        ) {
            return;
        }
        /*
         * Only relevant during actual
         * character drafting.
         */
        if (
            match.status !==
            "drafting"
        ) {
            return;
        }


        /*
         * Auto-lock mode only begins
         * once Fate Rewrite has been used.
         */
        if (
            !playerState.rerollUsed
        ) {
            return;
        }


        /*
         * Wait until this round has
         * generated a character.
         */
        if (
            !playerState.currentCharacterId
        ) {
            return;
        }


        /*
         * Don't touch a round that this
         * player already submitted.
         */
        if (
            playerState.lastSubmittedRound >=
            match.round
        ) {
            return;
        }


        const currentUid =
            user.uid;

        const currentCode =
            code;

        const isHost =
            match.host.uid ===
            currentUid;


        const alreadyLocked =
            isHost
                ? match.hostRollLocked
                : match.guestRollLocked;


        if (alreadyLocked) {
            return;
        }


        /*
         * Don't collide with Fate Rewrite
         * while it is still writing the
         * replacement character.
         */
        if (rerolling) {
            return;
        }


        if (
            autoLockingRollRef.current
        ) {
            return;
        }


        autoLockingRollRef.current =
            true;

        setLockingRoll(true);


        lockDraftRoundCharacter(
            currentCode,
            currentUid
        )
            .catch((error) => {
                console.error(
                    "Failed to automatically lock character:",
                    error
                );
            })
            .finally(() => {
                autoLockingRollRef.current =
                    false;

                setLockingRoll(false);
            });
    }, [
        user,
        code,

        match?.status,
        match?.round,
        match?.host.uid,
        match?.hostRollLocked,
        match?.guestRollLocked,

        playerState?.rerollUsed,
        playerState?.currentCharacterId,
        playerState?.lastSubmittedRound,

        rerolling,
    ]);

    useEffect(() => {
        if (
            dynamicDuoReveal ||
            legendaryReveal
        ) {
            setDecisionSecondsRemaining(null);
            setDecisionTimerMode(null);

            decisionTimerKeyRef.current = null;
            decisionDeadlineRef.current = null;
            autoDecisionRef.current = false;

            return;
        }

        if (
            !user ||
            !code ||
            !match ||
            !playerState
        ) {
            setDecisionSecondsRemaining(null);
            setDecisionTimerMode(null);

            decisionTimerKeyRef.current = null;
            decisionDeadlineRef.current = null;
            autoDecisionRef.current = false;

            return;
        }

        /*
         * Capture these after the null checks
         * so TypeScript doesn't lose the
         * narrowing inside tick().
         */
        const currentUid =
            user.uid;

        const currentCode =
            code;

        const currentMatch =
            match;

        const currentState =
            playerState;


        const isHost =
            currentMatch.host.uid ===
            currentUid;

        const myPowerAlreadySelected =
            isHost
                ? currentMatch.hostPowerSelected
                : currentMatch.guestPowerSelected;

        const myAscensionAlreadySelected =
            isHost
                ? currentMatch.hostAscensionSelected
                : currentMatch.guestAscensionSelected;

        const myRollLocked =
            isHost
                ? currentMatch.hostRollLocked
                : currentMatch.guestRollLocked;

        const myDisruptionSelected =
            isHost
                ? match.hostDisruptionSelected
                : match.guestDisruptionSelected;


        const opponentDisruptionSelected =
            isHost
                ? match.guestDisruptionSelected
                : match.hostDisruptionSelected;

        const mySubmitted =
            isHost
                ? currentMatch.hostSubmitted
                : currentMatch.guestSubmitted;

        const bothRollsLocked =
            currentMatch.hostRollLocked &&
            currentMatch.guestRollLocked;

        const gameNumber =
            currentMatch.gameNumber ??
            1;

        let nextMode:
            DecisionTimerMode =
            null;

        let nextKey:
            string | null =
            null;

        // =====================================================
        // POWER POSITION
        // =====================================================

        if (
            currentMatch.status ===
            "power-selection" &&
            !currentState.selectedPowerPosition &&
            !myPowerAlreadySelected
        ) {
            nextMode =
                "power";

            nextKey =
                `power-${gameNumber}`;
        }


            // =====================================================
            // DRAFT ROUND
        // =====================================================

        else if (
            currentMatch.status ===
            "drafting" &&
            !mySubmitted
        ) {
            if (
                currentState
                    .currentCharacterId &&
                !myRollLocked &&
                !currentState.rerollUsed
            ) {
                nextMode =
                    "roll";

                nextKey =
                    `roll-${gameNumber}-${currentMatch.round}`;
            }


            /*
             * Both characters revealed.
             *
             * Start a completely new 15-second
             * timer for placement.
             */
            else if (
                currentState
                    .currentCharacterId &&
                bothRollsLocked
            ) {
                nextMode =
                    "position";

                nextKey =
                    `position-${gameNumber}-${currentMatch.round}`;
            }
        }


            // =====================================================
            // ASCENSION
        // =====================================================

        else if (
            currentMatch.status ===
            "ascension" &&
            !currentState.selectedAscension &&
            !myAscensionAlreadySelected
        ) {
            nextMode =
                "ascension";

            nextKey =
                `ascension-${gameNumber}`;
        }

        else if (
            currentMatch.status ===
            "disruption" &&
            !currentState.selectedDisruption &&
            !myDisruptionSelected
        ) {
            nextMode =
                "disruption";

            nextKey =
                `disruption-${gameNumber}`;
        }


        // =====================================================
        // NO CURRENT DECISION
        // =====================================================

        if (
            !nextMode ||
            !nextKey
        ) {
            setDecisionSecondsRemaining(
                null
            );

            setDecisionTimerMode(
                null
            );

            decisionTimerKeyRef.current =
                null;

            decisionDeadlineRef.current =
                null;

            autoDecisionRef.current =
                false;

            return;
        }


        // =====================================================
        // START / RESET TIMER
        // =====================================================

        if (
            decisionTimerKeyRef.current !==
            nextKey
        ) {
            decisionTimerKeyRef.current =
                nextKey;

            decisionDeadlineRef.current =
                Date.now() +
                DECISION_TIME_SECONDS *
                1000;

            firedDecisionKeyRef.current =
                null;

            autoDecisionRef.current =
                false;

            setDecisionSecondsRemaining(
                DECISION_TIME_SECONDS
            );
        }


        setDecisionTimerMode(
            nextMode
        );


        const deadline =
            decisionDeadlineRef.current;

        if (deadline === null) {
            return;
        }

        /*
         * Capture the guaranteed number so
         * TypeScript preserves the narrowing
         * inside the nested async function.
         */
        const activeDeadline =
            deadline;


        async function tick() {
            const millisecondsLeft =
                activeDeadline -
                Date.now();

            const secondsLeft =
                Math.max(
                    0,
                    Math.ceil(
                        millisecondsLeft /
                        1000
                    )
                );

            setDecisionSecondsRemaining(
                secondsLeft
            );


            if (
                millisecondsLeft >
                0
            ) {
                return;
            }

            /*
             * This interval may belong to an older
             * render. If its decision is no longer
             * the active one, it must do nothing.
             */
            if (
                decisionTimerKeyRef.current !==
                nextKey
            ) {
                return;
            }


            /*
             * This exact timeout has already fired.
             */
            if (
                firedDecisionKeyRef.current ===
                nextKey
            ) {
                return;
            }

            /*
             * Don't trust the state captured when
             * this effect was created. Grab the
             * newest Firestore listener state.
             */
            const liveMatch =
                latestMatchRef.current;

            const liveState =
                latestPlayerStateRef.current;


            if (
                !liveMatch ||
                !liveState
            ) {
                return;
            }


            const liveIsHost =
                liveMatch.host.uid ===
                currentUid;


            const liveMyRollLocked =
                liveIsHost
                    ? liveMatch.hostRollLocked
                    : liveMatch.guestRollLocked;


            const liveMySubmitted =
                liveIsHost
                    ? liveMatch.hostSubmitted
                    : liveMatch.guestSubmitted;


            const liveMyPowerSelected =
                liveIsHost
                    ? liveMatch.hostPowerSelected
                    : liveMatch.guestPowerSelected;


            const liveMyAscensionSelected =
                liveIsHost
                    ? liveMatch.hostAscensionSelected
                    : liveMatch.guestAscensionSelected;

            const liveMyDisruptionSelected =
                liveIsHost
                    ? liveMatch.hostDisruptionSelected
                    : liveMatch.guestDisruptionSelected;

            let decisionStillValid =
                false;

            if (
                nextMode === "power"
            ) {
                decisionStillValid =
                    liveMatch.status ===
                    "power-selection" &&
                    !liveState
                        .selectedPowerPosition &&
                    !liveMyPowerSelected;
            }

            if (
                nextMode === "roll"
            ) {
                decisionStillValid =
                    liveMatch.status ===
                    "drafting" &&
                    !!liveState
                        .currentCharacterId &&
                    !liveMyRollLocked &&
                    !liveMySubmitted;
            }

            if (
                nextMode === "position"
            ) {
                decisionStillValid =
                    liveMatch.status ===
                    "drafting" &&
                    liveMatch.hostRollLocked &&
                    liveMatch.guestRollLocked &&
                    !liveMySubmitted;
            }

            if (
                nextMode === "ascension"
            ) {
                decisionStillValid =
                    liveMatch.status ===
                    "ascension" &&
                    !liveState
                        .selectedAscension &&
                    !liveMyAscensionSelected;
            }

            if (
                nextMode === "disruption"
            ) {
                decisionStillValid =
                    liveMatch.status ===
                    "disruption" &&

                    !liveState
                        .selectedDisruption &&

                    !liveMyDisruptionSelected;
            }

            if (!decisionStillValid) {
                /*
                 * This is an old timer. Mark it
                 * finished so it cannot try again.
                 */
                firedDecisionKeyRef.current =
                    nextKey;

                return;
            }

            if (
                autoDecisionRef.current
            ) {
                return;
            }

            // =============================================
            // DON'T COLLIDE WITH AN ACTION ALREADY RUNNING
            // =============================================

            if (
                nextMode === "power" &&
                selecting
            ) {
                return;
            }

            if (
                nextMode === "roll" &&
                (
                    lockingRoll ||
                    rerolling
                )
            ) {
                return;
            }

            if (
                nextMode === "position" &&
                (
                    submittingPick ||
                    pickSubmissionRef.current
                )
            ) {
                return;
            }

            if (
                nextMode === "ascension" &&
                selectingAscension
            ) {
                return;
            }

            if (
                nextMode ===
                "disruption" &&
                selectingDisruption
            ) {
                return;
            }

            /*
             * Claim this decision before performing
             * any async Firestore work.
             */
            firedDecisionKeyRef.current =
                nextKey;

            autoDecisionRef.current =
                true;

            try {

                // =================================================
                // AUTO POWER POSITION
                // =================================================

                if (
                    nextMode ===
                    "power"
                ) {
                    const choices =
                        currentState
                            .powerPositionChoices;


                    if (
                        choices.length ===
                        0
                    ) {
                        throw new Error(
                            "NO_POWER_POSITION_CHOICES"
                        );
                    }


                    const selectedChoice =
                        pendingPowerPosition &&
                        choices.includes(
                            pendingPowerPosition
                        )
                            ? pendingPowerPosition
                            : choices[
                                Math.floor(
                                    Math.random() *
                                    choices.length
                                )
                                ];


                    setSelecting(
                        true
                    );


                    await selectDraftPowerPosition(
                        currentCode,
                        currentUid,
                        selectedChoice
                    );


                    return;
                }


                // =================================================
                // AUTO LOCK CHARACTER
                // =================================================

                if (
                    nextMode ===
                    "roll"
                ) {
                    setLockingRoll(
                        true
                    );


                    await lockDraftRoundCharacter(
                        currentCode,
                        currentUid
                    );


                    return;
                }


                // =================================================
                // AUTO POSITION
                // =================================================

                if (
                    nextMode ===
                    "position"
                ) {
                    const selectedPowerPosition =
                        currentState
                            .selectedPowerPosition;


                    if (
                        !selectedPowerPosition
                    ) {
                        throw new Error(
                            "NO_POWER_POSITION"
                        );
                    }


                    const allPositions:
                        AnyDraftPosition[] = [
                        ...draftPositions,
                        selectedPowerPosition,
                    ];


                    const filledPositions =
                        new Set(
                            currentState.picks.map(
                                (pick) =>
                                    pick.position
                            )
                        );


                    const availablePositions =
                        allPositions.filter(
                            (position) =>
                                !filledPositions.has(
                                    position
                                )
                        );


                    if (
                        availablePositions.length ===
                        0
                    ) {
                        throw new Error(
                            "NO_AVAILABLE_POSITIONS"
                        );
                    }


                    /*
                     * If the player already dragged
                     * onto a slot but didn't confirm,
                     * preserve that decision.
                     *
                     * Otherwise choose randomly.
                     */
                    const selectedPosition =
                        pendingPosition &&
                        availablePositions.includes(
                            pendingPosition
                        )
                            ? pendingPosition
                            : availablePositions[
                                Math.floor(
                                    Math.random() *
                                    availablePositions.length
                                )
                                ];

                    if (pickSubmissionRef.current) {
                        return;
                    }

                    pickSubmissionRef.current = true;

                    setSubmittingPick(
                        true
                    );


                    await submitMultiplayerDraftPick(
                        currentCode,
                        currentUid,
                        selectedPosition
                    );


                    setPendingPosition(
                        null
                    );


                    return;
                }


                // =================================================
                // AUTO ASCENSION
                // =================================================

                if (
                    nextMode ===
                    "ascension"
                ) {
                    const choices =
                        currentState
                            .ascensionChoices;


                    if (
                        choices.length ===
                        0
                    ) {
                        throw new Error(
                            "NO_ASCENSION_CHOICES"
                        );
                    }


                    const selectedChoice =
                        pendingAscension &&
                        choices.includes(
                            pendingAscension
                        )
                            ? pendingAscension
                            : choices[
                                Math.floor(
                                    Math.random() *
                                    choices.length
                                )
                                ];

                    setSelectingAscension(
                        true
                    );

                    await selectMultiplayerAscension(
                        currentCode,
                        currentUid,
                        selectedChoice
                    );
                }

                // =================================================
                // AUTO DISRUPTION
                // =================================================

                if (
                    nextMode ===
                    "disruption"
                ) {
                    const choices =
                        currentState
                            .disruptionChoices;

                    if (
                        choices.length ===
                        0
                    ) {
                        throw new Error(
                            "NO_DISRUPTION_CHOICES"
                        );
                    }

                    const selectedChoice =
                        pendingDisruption &&
                        choices.includes(
                            pendingDisruption
                        )
                            ? pendingDisruption
                            : choices[
                                Math.floor(
                                    Math.random() *
                                    choices.length
                                )
                                ];

                    setSelectingDisruption(
                        true
                    );

                    await selectMultiplayerDisruption(
                        currentCode,
                        currentUid,
                        selectedChoice
                    );

                    return;
                }

            } catch (error) {
                console.error(
                    "Automatic Draft decision failed:",
                    error
                );

                pickSubmissionRef.current = false;

                autoDecisionRef.current =
                    false;

                /*
                 * If this is STILL the same active
                 * decision, allow another tick to retry.
                 *
                 * If the game already moved forward,
                 * leave the old key marked as fired.
                 */
                if (
                    decisionTimerKeyRef.current ===
                    nextKey
                ) {
                    firedDecisionKeyRef.current =
                        null;
                }

                setSelecting(false);
                setLockingRoll(false);
                setSubmittingPick(false);
                setSelectingAscension(false);
                setSelectingDisruption(false);
            }
        }


        tick();


        const interval =
            window.setInterval(
                tick,
                250
            );


        return () => {
            window.clearInterval(
                interval
            );
        };
    }, [
        user,
        code,
        match,
        playerState,

        pendingPosition,

        selecting,
        lockingRoll,
        rerolling,
        submittingPick,
        selectingAscension,
        selectingDisruption,
        pendingPowerPosition,
        pendingAscension,
        pendingDisruption,
        dynamicDuoReveal,
        legendaryReveal,
    ]);

    useEffect(() => {
        pickSubmissionRef.current = false;
        setSubmittingPick(false);
    }, [match?.round]);

    useEffect(() => {
        if (!match || !user) {
            return;
        }

        const isHost =
            match.host.uid ===
            user.uid;

        const locked =
            isHost
                ? match.hostRollLocked
                : match.guestRollLocked;


        if (locked) {
            setLockingRoll(
                false
            );
        }
    }, [
        user,
        match?.host.uid,
        match?.hostRollLocked,
        match?.guestRollLocked,
    ]);

    useEffect(() => {
        if (!match || !user) {
            return;
        }

        const isHost =
            match.host.uid ===
            user.uid;

        const submitted =
            isHost
                ? match.hostSubmitted
                : match.guestSubmitted;


        if (submitted) {
            setSubmittingPick(
                false
            );

            setPendingPosition(
                null
            );
        }
    }, [
        user,
        match?.host.uid,
        match?.hostSubmitted,
        match?.guestSubmitted,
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
            "ascension"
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
            !match
                .hostAscensionSelected ||

            !match
                .guestAscensionSelected
        ) {
            return;
        }

        advanceAscensionToDisruptionIfReady(
            code,
            user.uid
        ).catch(
            (error) => {
                console.error(
                    "Failed to advance to Disruption:",
                    error
                );
            }
        );
    }, [
        user,
        code,
        match?.status,
        match?.host.uid,
        match?.hostAscensionSelected,
        match?.guestAscensionSelected,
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
            "disruption"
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
            !match
                .hostDisruptionSelected ||

            !match
                .guestDisruptionSelected
        ) {
            return;
        }

        advanceDisruptionToRevealIfReady(
            code,
            user.uid
        ).catch(
            (error) => {
                console.error(
                    "Failed to advance to Reveal:",
                    error
                );
            }
        );
    }, [
        user,
        code,
        match?.status,
        match?.host.uid,
        match?.hostDisruptionSelected,
        match?.guestDisruptionSelected,
    ]);

    useEffect(() => {
        latestMatchRef.current =
            match;
    }, [match]);

    useEffect(() => {
        latestPlayerStateRef.current =
            playerState;
    }, [playerState]);

    useEffect(() => {
        return () => {
            if (
                legendaryRevealTimeoutRef.current !==
                null
            ) {
                window.clearTimeout(
                    legendaryRevealTimeoutRef.current
                );
            }
        };
    }, []);

    async function handleReroll() {
        if (rarityCinematicActive) {
            return;
        }

        if (
            !user ||
            !code ||
            !playerState ||
            !currentCharacter ||
            playerState.rerollUsed ||
            myRollLocked ||
            mySubmitted ||
            pendingPosition ||
            rerolling ||
            rerollingRef.current ||
            lockingRoll
        ) {
            return;
        }

        rerollingRef.current = true;
        setRerolling(true);

        try {
            await rerollMultiplayerDraftCharacter(
                code,
                user.uid
            );
        } catch (error) {
            console.error(
                "Failed to reroll character:",
                error
            );
        } finally {
            rerollingRef.current = false;
            setRerolling(false);
        }
    }

    function handleDragStart(
        event:
        React.DragEvent<HTMLDivElement>
    ) {
        if (rarityCinematicActive) {
            return;
        }

        if (
            !currentCharacter ||
            !bothRollsLocked ||
            pendingPosition ||
            mySubmitted
        ) {
            return;
        }

        event.dataTransfer.setData(
            "text/plain",
            currentCharacter.id
        );

        event.dataTransfer.effectAllowed =
            "move";

        setIsDraggingCard(true);
    }

    function handleDragEnd() {
        setIsDraggingCard(false);
        setHoveredPosition(null);
    }

    function handleDrop(
        event:
        React.DragEvent<HTMLDivElement>,

        position:
        AnyDraftPosition
    ) {
        if (rarityCinematicActive) {
            return;
        }

        event.preventDefault();

        if (
            !currentCharacter ||
            !bothRollsLocked ||
            mySubmitted ||
            filledPositions.includes(
                position
            )
        ) {
            return;
        }

        setPendingPosition(
            position
        );

        setHoveredPosition(null);

        setIsDraggingCard(false);
    }

    function cancelPendingPick() {
        setPendingPosition(null);
        setHoveredPosition(null);
        setIsDraggingCard(false);
    }

    function handleMobilePositionTap(
        position: AnyDraftPosition
    ) {
        if (rarityCinematicActive) {
            return;
        }

        if (
            !currentCharacter ||
            !bothRollsLocked ||
            mySubmitted ||
            submittingPick ||
            filledPositions.includes(position)
        ) {
            return;
        }

        /*
         * Second tap on the same position
         * confirms the placement.
         */
        if (
            pendingPosition ===
            position
        ) {
            void confirmPendingPick();
            return;
        }

        /*
         * First tap, or tapping a different
         * available position, moves the
         * pending selection.
         */
        setPendingPosition(
            position
        );

        setHoveredPosition(
            null
        );

        setIsDraggingCard(
            false
        );
    }

    function isMobileSelection() {
        return window.matchMedia(
            "(max-width: 639px)"
        ).matches;
    }

    async function handleSelectAscension(
        ascension: Ascension
    ) {
        if (
            !user ||
            !code ||
            !playerState ||
            selectingAscension ||
            playerState.selectedAscension
        ) {
            return;
        }

        /*
         * MOBILE:
         * first tap previews,
         * second tap confirms.
         */
        if (isMobileSelection()) {
            if (
                pendingAscension !==
                ascension
            ) {
                setPendingAscension(
                    ascension
                );

                setHoveredAscension(
                    ascension
                );

                return;
            }
        }

        /*
         * DESKTOP:
         * one click immediately confirms.
         */
        setSelectingAscension(
            true
        );

        try {
            await selectMultiplayerAscension(
                code,
                user.uid,
                ascension
            );
        } catch (error) {
            console.error(
                "Failed to select Ascension:",
                error
            );

            setSelectingAscension(
                false
            );
        }
    }

    async function handleSelectDisruption(
        disruption: Disruption
    ) {
        if (
            !user ||
            !code ||
            !match ||
            !playerState ||
            selectingDisruption ||
            playerState.selectedDisruption
        ) {
            return;
        }

        if (isMobileSelection()) {
            if (
                pendingDisruption !==
                disruption
            ) {
                setPendingDisruption(
                    disruption
                );

                return;
            }
        }

        setSelectingDisruption(
            true
        );

        try {
            await selectMultiplayerDisruption(
                code,
                user.uid,
                disruption
            );
        } catch (error) {
            console.error(
                "Failed to select Disruption:",
                error
            );
        } finally {
            setSelectingDisruption(
                false
            );
        }
    }

    async function confirmPendingPick() {
        if (
            !user ||
            !pendingPosition ||
            submittingPick ||
            pickSubmissionRef.current ||
            mySubmitted ||
            !currentCharacter
        ) {
            return;
        }

        pickSubmissionRef.current = true;

        /*
         * Snapshot these BEFORE Firestore updates.
         *
         * Once the pick is submitted, the player state can
         * immediately move to the next round and change the
         * current character.
         */
        const activatedDynamicDuo =
            currentDynamicDuo;

        const pickedCharacter =
            currentCharacter;

        const submittedPosition =
            pendingPosition;

        setSubmittingPick(true);

        try {
            await submitMultiplayerDraftPick(
                code,
                user.uid,
                pendingPosition
            );

            setPendingPosition(null);

            /*
             * Dynamic Duo always takes priority over
             * normal rarity reveals, matching Solo.
             */
            if (activatedDynamicDuo) {
                const partner =
                    draftCharacters.find(
                        (character) =>
                            character.id ===
                            activatedDynamicDuo.partnerId
                    );

                if (partner) {
                    const DUO_REVEAL_DURATION =
                        2400;

                    setDynamicDuoReveal({
                        imageUrl:
                        activatedDynamicDuo
                            .revealImageUrl,

                        tier:
                        activatedDynamicDuo.tier,

                        bonus:
                        activatedDynamicDuo.bonus,

                        firstCharacterName:
                        partner.name,

                        secondCharacterName:
                        pickedCharacter.name,
                    });

                    window.setTimeout(() => {
                        setDynamicDuoReveal(
                            null
                        );
                    }, DUO_REVEAL_DURATION);
                }
            } else {
                /*
                 * Read the authoritative Firestore pick.
                 *
                 * This is intentionally AFTER submission.
                 * We do not calculate the grade locally,
                 * because multiplayer synergy / Ultra
                 * handling belongs to the server-side
                 * transaction logic.
                 */
                try {
                    const updatedState =
                        await getDraftPlayerState(
                            code,
                            user.uid
                        );

                    const submittedPick =
                        updatedState?.picks.find(
                            (pick) =>
                                pick.position ===
                                submittedPosition &&
                                pick.characterId ===
                                pickedCharacter.id
                        );

                    if (submittedPick) {
                        const revealDuration =
                            getLegendaryRevealDuration(
                                submittedPick.grade
                            );

                        if (revealDuration > 0) {
                            const revealPick:
                                DraftPick = {
                                character:
                                pickedCharacter,

                                position:
                                submittedPick.position,

                                basePower:
                                submittedPick.basePower,

                                power:
                                submittedPick.power,

                                grade:
                                submittedPick.grade,

                                hasSynergy:
                                submittedPick.hasSynergy,

                                ascensionBonus:
                                    submittedPick
                                        .ascensionBonus ??
                                    0,

                                disruptionPenalty:
                                    submittedPick
                                        .disruptionPenalty ??
                                    0,
                            };

                            if (
                                legendaryRevealTimeoutRef
                                    .current !== null
                            ) {
                                window.clearTimeout(
                                    legendaryRevealTimeoutRef
                                        .current
                                );
                            }

                            setLegendaryReveal(
                                revealPick
                            );

                            legendaryRevealTimeoutRef.current =
                                window.setTimeout(
                                    () => {
                                        setLegendaryReveal(
                                            null
                                        );

                                        legendaryRevealTimeoutRef.current =
                                            null;
                                    },
                                    revealDuration
                                );
                        }
                    }
                } catch (revealError) {
                    /*
                     * Important:
                     *
                     * The actual pick already succeeded.
                     * A cosmetic reveal failure should
                     * NEVER make the match look like the
                     * submission itself failed.
                     */
                    console.error(
                        "Failed to prepare rarity reveal:",
                        revealError
                    );
                }
            }
        } catch (error) {
            pickSubmissionRef.current = false;
            setSubmittingPick(false);

            console.error(
                "Failed to submit multiplayer pick:",
                error
            );
        }
    }

    async function handleSelectPosition(
        position: PowerPosition
    ) {
        if (
            !user ||
            !code ||
            selecting ||
            playerState?.selectedPowerPosition
        ) {
            return;
        }

        if (isMobileSelection()) {
            if (
                pendingPowerPosition !==
                position
            ) {
                setPendingPowerPosition(
                    position
                );

                return;
            }
        }

        setSelecting(true);

        try {
            await selectDraftPowerPosition(
                code,
                user.uid,
                position
            );
        } catch (error) {
            console.error(
                "Failed to select Power Position:",
                error
            );

            setSelecting(false);
        }
    }

    if (
        loading ||
        !user ||
        !match ||
        !playerState
    ) {
        return (
            <main className="flex min-h-[calc(100vh-130px)] items-center justify-center">
                <div className="h-12 w-12 animate-spin rounded-full border-4 border-pink-500/20 border-t-pink-400" />
            </main>
        );
    }

    const currentCharacter =
        playerState.currentCharacterId
            ? draftCharacters.find(
            (character) =>
                character.id ===
                playerState.currentCharacterId
        ) ?? null
            : null;

    const currentDynamicDuo =
        currentCharacter
            ? getDynamicDuoMatchForCharacter(
                currentCharacter.id,
                playerState.picks.map(
                    (pick) =>
                        pick.characterId
                )
            )
            : null;

    const isHost =
        match.host.uid === user.uid;

    const myRollLocked =
        isHost
            ? match.hostRollLocked
            : match.guestRollLocked;

    const opponentRollLocked =
        isHost
            ? match.guestRollLocked
            : match.hostRollLocked;

    const bothRollsLocked =
        match.hostRollLocked &&
        match.guestRollLocked;

    const opponentCurrentCharacter =
        opponentVisibleCharacterId
            ? draftCharacters.find(
            (character) =>
                character.id ===
                opponentVisibleCharacterId
        ) ?? null
            : null;

    async function handleLockRoll() {
        if (rarityCinematicActive) {
            return;
        }

        if (
            !user ||
            !code ||
            !match ||
            !playerState ||
            !playerState.currentCharacterId ||
            lockingRoll
        ) {
            return;
        }

        const isHost =
            match.host.uid ===
            user.uid;

        const alreadyLocked =
            isHost
                ? match.hostRollLocked
                : match.guestRollLocked;

        if (alreadyLocked) {
            return;
        }

        setLockingRoll(true);

        try {
            await lockDraftRoundCharacter(
                code,
                user.uid
            );
        } catch (error) {
            console.error(
                "Failed to lock round character:",
                error
            );
        } finally {
            setLockingRoll(false);
        }
    }

    const opponentAscensionSelected =
        isHost
            ? match.guestAscensionSelected
            : match.hostAscensionSelected;

    const opponentDisruptionSelected =
        isHost
            ? match.guestDisruptionSelected
            : match.hostDisruptionSelected;

    const mySubmitted =
        isHost
            ? match.hostSubmitted
            : match.guestSubmitted;

    const multiplayerPicks =
        playerState.picks ?? [];

    const ascensionPreviewPicks: DraftPick[] =
        multiplayerPicks.flatMap(
            (pick) => {
                const character =
                    draftCharacters.find(
                        (character) =>
                            character.id ===
                            pick.characterId
                    );

                if (!character) {
                    return [];
                }

                return [
                    {
                        character,

                        position:
                        pick.position,

                        basePower:
                        pick.basePower,

                        power:
                        pick.power,

                        grade:
                        pick.grade,

                        hasSynergy:
                        pick.hasSynergy,

                        ascensionBonus:
                            pick.ascensionBonus ??
                            0,
                    },
                ];
            }
        );

    const ascensionPreviews =
        new Map<
            Ascension,
            ReturnType<
                typeof getAscensionPreview
            >
        >();

    for (
        const ascension of
        playerState.ascensionChoices
        ) {
        ascensionPreviews.set(
            ascension,

            getAscensionPreview(
                ascensionPreviewPicks,
                ascension,
                playerState.selectedPowerPosition
            )
        );
    }

    const previewedAscension =
        pendingAscension ??
        hoveredAscension;

    const hoveredPreview =
        previewedAscension
            ? ascensionPreviews.get(
            previewedAscension
        ) ?? []
            : [];

    const hoveredPreviewByPosition =
        new Map(
            hoveredPreview.map(
                (preview) => [
                    preview.position,
                    preview,
                ]
            )
        );

    const isPreviewingAscension =
        previewedAscension !== null;

    const ascensionTotalPower =
        multiplayerPicks.reduce(
            (total, pick) =>
                total + pick.power,
            0
        );

    const ascensionAveragePower =
        multiplayerPicks.length > 0
            ? Math.round(
                ascensionTotalPower /
                multiplayerPicks.length
            )
            : 0;

    const ascensionHighestPower =
        multiplayerPicks.length > 0
            ? Math.max(
                ...multiplayerPicks.map(
                    (pick) => pick.power
                )
            )
            : 0;

    const balancedFormationCount =
        multiplayerPicks.filter(
            (pick) =>
                Math.abs(
                    pick.power -
                    ascensionAveragePower
                ) <= 10
        ).length;


    const momentumCount =
        multiplayerPicks.filter(
            (pick) =>
                [
                    "A",
                    "A+",
                    "S",
                    "S+",
                    "U",
                ].includes(
                    pick.grade
                )
        ).length;

    const filledPositions =
        multiplayerPicks.map(
            (pick) => pick.position
        );

    const gridPositions:
        AnyDraftPosition[] =
        playerState.selectedPowerPosition
            ? [
                ...draftPositions.slice(
                    0,
                    4
                ),

                playerState
                    .selectedPowerPosition,

                ...draftPositions.slice(4),
            ]
            : [...draftPositions];

    const opponentPowerSelected =
        isHost
            ? match.guestPowerSelected
            : match.hostPowerSelected;

    const opponentName =
        isHost
            ? match.guest?.displayName ?? "Opponent"
            : match.host.displayName;

    const opponentDrawOrder =
        isHost
            ? match.guestDrawOrder ?? []
            : match.hostDrawOrder ?? [];

    return (
        <main className="mx-auto min-h-[calc(100vh-130px)] max-w-[1700px] px-2 py-2 sm:px-4 sm:py-4 md:py-6">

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

            {/* ========================================================= */}
            {/* BACKGROUND */}
            {/* ========================================================= */}

            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute left-0 top-0 h-[500px] w-[500px] rounded-full bg-pink-500/10 blur-[150px]" />

                <div className="absolute right-0 top-0 h-[500px] w-[500px] rounded-full bg-purple-500/10 blur-[150px]" />

                <div className="absolute bottom-0 left-1/2 h-[400px] w-[400px] -translate-x-1/2 rounded-full bg-fuchsia-500/10 blur-[120px]" />
            </div>

            {opponentOnline === false &&
                disconnectSecondsRemaining !== null && (
                    <div
                        className="
                            mb-3
                            overflow-hidden
                            rounded-2xl
                            border border-yellow-400/25
                            bg-yellow-500/10
                            px-3 py-2.5 sm:px-5 sm:py-4
                        "
                    >
                        <div className="flex items-center gap-3">

                            <div className="relative flex h-3 w-3 shrink-0">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-yellow-400 opacity-40" />

                                <span className="relative inline-flex h-3 w-3 rounded-full bg-yellow-400" />
                            </div>


                            <div className="flex-1">
                                <p className="text-sm font-black text-yellow-200">
                                    Opponent disconnected
                                </p>

                                {!processingForfeit ? (
                                    <p className="mt-0.5 text-xs text-white/45">
                                        Waiting for them to
                                        reconnect. The match will
                                        automatically end in{" "}

                                        <span className="font-black text-yellow-300">
                                {
                                    disconnectSecondsRemaining
                                }
                                            s
                            </span>
                                        .
                                    </p>
                                ) : (
                                    <p className="mt-0.5 text-xs font-semibold text-yellow-200/70">
                                        Opponent did not reconnect.
                                        Ending match...
                                    </p>
                                )}
                            </div>
                        </div>


                        {!processingForfeit && (
                            <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/10">

                                <div
                                    className="
                                        h-full
                                        rounded-full
                                        bg-yellow-400
                                        transition-[width]
                                        duration-300
                                        ease-linear
                                    "
                                    style={{
                                        width: `${
                                            ((30 -
                                                    disconnectSecondsRemaining) /
                                                30) *
                                            100
                                        }%`,
                                    }}
                                />
                            </div>
                        )}
                    </div>
                )}


            {/* ========================================================= */}
            {/* MAIN DRAFT PANEL */}
            {/* ========================================================= */}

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

                {/* ===================================================== */}
                {/* HEADER */}
                {/* ===================================================== */}

                <div className="flex flex-col gap-3 md:gap-4 lg:flex-row lg:items-start lg:justify-between">

                    <div>
                        <p className="text-[9px] font-black uppercase tracking-[0.25em] text-pink-300/50 md:text-xs md:tracking-[0.3em]">
                            Multiplayer Draft
                        </p>

                        <h1 className="mt-0.5 text-xl font-black text-white md:mt-2 md:text-4xl xl:text-5xl">
                            Blind Anime Character Draft
                        </h1>

                        <p className="mt-1 text-[9px] font-black uppercase tracking-[0.2em] text-pink-300/55 md:mt-2 md:text-xs md:tracking-[0.25em]">
                            {match.status === "drafting"
                                ? `Round ${match.round} / 9`
                                : match.status === "power-selection"
                                    ? "Power Position Selection"
                                    : match.status === "ascension"
                                        ? "Ascension Selection"
                                        : match.status === "disruption"
                                            ? "Disruption Selection"
                                            : "Final Reveal"}
                        </p>
                    </div>


                    {/* MATCH INFORMATION */}
                    <div className="grid shrink-0 grid-cols-2 gap-2 md:flex md:flex-wrap md:gap-3">

                        {/* DECISION TIMER */}
                        {decisionTimerMode &&
                            decisionSecondsRemaining !==
                            null && (
                                <div
                                    className={`
                                        col-span-2
                                        min-w-0
                                        rounded-xl
                                        border
                                        px-3
                                        py-2

                                        md:col-auto
                                        md:min-w-[170px]
                                        md:rounded-2xl
                                        md:px-4
                                        md:py-3

                                        ${
                                        decisionSecondsRemaining <=
                                        5
                                            ? `
                                                border-red-400/25
                                                bg-red-500/[0.07]
                                            `
                                            : `
                                                border-yellow-400/20
                                                bg-yellow-500/[0.05]
                                            `
                                        }
                                    `}
                                >

                                    <div className="flex items-center justify-between gap-4">
                                        <div>
                                            <p
                                                className={`
                                                    text-[9px]
                                                    font-black
                                                    uppercase
                                                    tracking-[0.2em]

                                                    ${
                                                    decisionSecondsRemaining <=
                                                    5
                                                        ? "text-red-300/55"
                                                        : "text-yellow-300/50"
                                                    }
                                                `}
                                            >
                                                Decision Timer
                                            </p>

                                            <p className="mt-1 text-[10px] font-bold text-white/45">

                                                {decisionTimerMode ===
                                                    "power" &&
                                                    "Choose Power Position"}

                                                {decisionTimerMode ===
                                                    "roll" &&
                                                    "Lock or Fate Rewrite"}

                                                {decisionTimerMode ===
                                                    "position" &&
                                                    "Choose Position"}

                                                {decisionTimerMode ===
                                                    "ascension" &&
                                                    "Choose Ascension"}

                                                {decisionTimerMode ===
                                                    "disruption" &&
                                                    "Choose Disruption"}
                                            </p>
                                        </div>

                                        <p
                                            className={`
                                                text-2xl
                                                font-black

                                                ${
                                                decisionSecondsRemaining <=
                                                5
                                                    ? "text-red-300"
                                                    : "text-yellow-300"
                                                }
                                            `}
                                        >
                                            {
                                                decisionSecondsRemaining
                                            }
                                        </p>
                                    </div>

                                    {/* TIMER BAR */}
                                    <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10">
                                        <div
                                            className={`
                                                h-full
                                                rounded-full
                                                transition-[width]
                                                duration-200
                                                ease-linear

                                                ${
                                                decisionSecondsRemaining <=
                                                5
                                                    ? "bg-red-400"
                                                    : "bg-yellow-300"
                                                }
                                            `}
                                            style={{
                                                width:
                                                    `${
                                                        (
                                                            decisionSecondsRemaining /
                                                            DECISION_TIME_SECONDS
                                                        ) *
                                                        100
                                                    }%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            )}

                        {/* OPPONENT */}
                        <div
                            className="
                                min-w-0
                                rounded-xl
                                border border-purple-400/20
                                bg-purple-500/5
                                px-3 py-2

                                md:min-w-[170px]
                                md:rounded-2xl
                                md:px-4 md:py-3
                            "
                        >
                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-purple-300/45">
                                Opponent
                            </p>

                            <div className="mt-1 flex items-center gap-2">
                                <span
                                    className={`
                                        h-2 w-2 rounded-full
                                        ${
                                        opponentOnline === false
                                            ? "bg-red-400 shadow-[0_0_8px_rgba(248,113,113,0.8)]"
                                            : opponentOnline === true
                                                ? "bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.8)]"
                                                : "bg-zinc-500"
                                        }
                                    `}
                                />

                                <p className="truncate text-sm font-black text-white">
                                    {opponentName}
                                </p>
                            </div>
                        </div>


                        {/* ROOM */}
                        <div
                            className="
                            min-w-0
                            rounded-xl
                            border border-pink-400/20
                            bg-pink-500/5
                            px-3 py-2
                            text-right

                            md:rounded-2xl
                            md:px-4 md:py-3
                        "
                        >
                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-pink-300/45">
                                Room
                            </p>

                            <p className="mt-1 font-black tracking-[0.18em] text-pink-200">
                                {code}
                            </p>
                        </div>
                    </div>
                </div>


                {/* ===================================================== */}
                {/* POWER POSITION PHASE */}
                {/* ===================================================== */}

                {match.status === "power-selection" && (
                    <div
                        className="
                            mt-4
                            rounded-2xl
                            border
                            border-yellow-400/20
                            bg-yellow-500/5
                            p-3

                            sm:mt-5
                            sm:rounded-3xl
                            sm:p-5
                        "
                    >

                        <div className="text-center">
                            <p className="text-xs font-black uppercase tracking-[0.3em] text-yellow-300/70">
                                Power Position
                            </p>

                            <h2 className="mt-1 text-xl font-black text-white sm:mt-2 sm:text-2xl">
                                Choose Your Power Position
                            </h2>

                            <p className="mt-1 text-xs text-white/45 sm:mt-2 sm:text-sm">
                                Choose one special position to add to your draft.
                                Your choice stays hidden from your opponent.
                            </p>
                        </div>


                        {/* NOT SELECTED YET */}
                        {!playerState.selectedPowerPosition ? (
                            <div className="mt-4 grid gap-2 sm:mt-6 sm:grid-cols-3 sm:gap-5">
                                {playerState.powerPositionChoices.map(
                                    (position) => {
                                        const info =
                                            powerPositionInfo[position];

                                        const isPending =
                                            pendingPowerPosition ===
                                            position;

                                        return (
                                            <button
                                                key={position}
                                                type="button"
                                                disabled={selecting}
                                                onClick={() =>
                                                    handleSelectPosition(
                                                        position
                                                    )
                                                }
                                                className={`
                                                    group
                                                    relative
                                                    overflow-hidden
                                                    rounded-2xl
                                                    border
                                                    bg-black/60
                                                    p-2.5
                                                    text-left
                                                    transition-all
                                                    duration-300
                                                
                                                    sm:rounded-3xl
                                                    sm:p-6
                                                
                                                    ${
                                                    isPending
                                                        ? `
                                                            border-yellow-200
                                                            bg-yellow-500/10
                                                            ring-2
                                                            ring-yellow-300/30
                                                            shadow-[0_0_30px_rgba(250,204,21,0.22)]
                                                        `
                                                        : `
                                                            border-yellow-400/25
                                                            hover:-translate-y-1
                                                            hover:border-yellow-300/70
                                                            hover:bg-yellow-500/10
                                                            hover:shadow-[0_0_30px_rgba(250,204,21,0.18)]
                                                        `
                                                    }

                                                    hover:cursor-pointer
                                                
                                                    disabled:pointer-events-none
                                                    disabled:opacity-50
                                                `}
                                            >
                                                <div className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-yellow-400/10 blur-3xl transition group-hover:bg-yellow-400/20" />

                                                <div className="relative z-10">
                                                    <p className="text-[8px] font-black uppercase tracking-[0.18em] text-yellow-300/60 sm:text-xs sm:tracking-[0.3em]">
                                                        ⚡ Power Position
                                                    </p>

                                                    <h3 className="mt-1 text-lg font-black text-white sm:mt-3 sm:text-2xl">
                                                        {position}
                                                    </h3>

                                                    <p className="mt-1 text-xs leading-5 text-white/50 sm:mt-3 sm:min-h-[60px] sm:text-sm sm:leading-6 sm:text-white/55">
                                                        {info.description}
                                                    </p>

                                                    <div className="mt-2 rounded-xl border border-white/10 bg-white/[0.03] p-2 sm:mt-5 sm:rounded-2xl sm:p-3">
                                                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/35">
                                                            Scoring
                                                        </p>

                                                        <p className="mt-1 text-xs font-bold text-yellow-200/80">
                                                            {info.scoring}
                                                        </p>
                                                    </div>

                                                    <div className="mt-2 text-center text-[9px] font-black uppercase tracking-[0.14em] text-yellow-300 sm:mt-5 sm:text-xs sm:tracking-[0.2em] sm:opacity-60 sm:transition sm:group-hover:opacity-100">
                                                        {selecting ? (
                                                            "Locking In..."
                                                        ) : isPending ? (
                                                                <span className="sm:hidden">
                                                                    Tap Again to Confirm
                                                                </span>
                                                        ) : (
                                                            <>
                                                                <span className="sm:hidden">
                                                                    Tap Once to Preview • Tap Again to Confirm
                                                                </span>

                                                                <span className="hidden sm:inline">
                                                                    Select Position
                                                                </span>
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
                                            </button>
                                        );
                                    }
                                )}
                            </div>
                        ) : (

                            /* ========================================= */
                            /* LOCKED IN */
                            /* ========================================= */

                            <div className="mx-auto mt-6 max-w-xl">

                                <div
                                    className="
                                    relative overflow-hidden
                                    rounded-3xl
                                    border border-yellow-300/30
                                    bg-black/60
                                    p-4
                                    sm:p-6
                                    text-center
                                    shadow-[0_0_30px_rgba(250,204,21,0.12)]
                                "
                                >
                                    <div className="absolute left-1/2 top-0 h-32 w-64 -translate-x-1/2 rounded-full bg-yellow-400/10 blur-[60px]" />

                                    <div className="relative z-10">
                                        <p className="text-xs font-black uppercase tracking-[0.3em] text-yellow-300/60">
                                            ⚡ Locked In
                                        </p>

                                        <h3 className="mt-3 text-2xl sm:text-3xl font-black text-yellow-200 drop-shadow-[0_0_15px_rgba(250,204,21,0.35)]">
                                            {
                                                playerState.selectedPowerPosition
                                            }
                                        </h3>

                                        <p className="mx-auto mt-3 max-w-md text-xs leading-5 sm:text-sm sm:leading-6 text-white/50">
                                            {
                                                powerPositionInfo[
                                                    playerState
                                                        .selectedPowerPosition
                                                    ].description
                                            }
                                        </p>


                                        <div className="mt-6 border-t border-white/10 pt-5">

                                            {opponentPowerSelected ? (
                                                <div className="flex items-center justify-center gap-2">
                                                    <span className="h-2 w-2 rounded-full bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.8)]" />

                                                    <p className="text-sm font-black text-green-300">
                                                        Opponent locked in
                                                    </p>
                                                </div>
                                            ) : (
                                                <div className="flex items-center justify-center gap-2">
                                                    <span className="h-2 w-2 animate-pulse rounded-full bg-pink-400 shadow-[0_0_8px_rgba(244,114,182,0.8)]" />

                                                    <p className="animate-pulse text-sm font-semibold text-white/40">
                                                        Waiting for opponent...
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}


                {/* ===================================================== */}
                {/* DRAFTING PHASE */}
                {/* ===================================================== */}

                {match.status === "drafting" && (
                    <div className="mt-3 grid gap-3 md:mt-5 md:gap-5 xl:grid-cols-[500px_1fr]">

                        {/* ================================================= */}
                        {/* LEFT SIDE */}
                        {/* CURRENT CHARACTER */}
                        {/* ================================================= */}

                        <div>

                            <div className="mb-2 sm:mb-3">
                                <h2 className="text-xl font-bold text-white">
                                    Round Matchup
                                </h2>
                            </div>

                            <div className="grid grid-cols-2 gap-2 sm:gap-4">

                                {/* YOUR CHARACTER */}
                                <div>
                                    <p className="mb-1.5 text-[9px] font-black uppercase tracking-[0.15em] text-pink-300/60 sm:mb-2 sm:text-xs sm:tracking-[0.2em]">
                                        Your Roll
                                    </p>

                                    {currentCharacter ? (
                                            <div className="relative">

                                                {currentDynamicDuo && (
                                                    <DynamicDuoRainbowAura />
                                                )}

                                                <div
                                                    draggable={
                                                        bothRollsLocked &&
                                                        !pendingPosition &&
                                                        !mySubmitted
                                                    }
                                                    onDragStart={
                                                        handleDragStart
                                                    }
                                                    onDragEnd={
                                                        handleDragEnd
                                                    }
                                                    className={`
                                                        relative
                                                        z-10
                                                        h-[210px]
                                                        sm:h-[320px]
                                                        xl:h-[350px]
                                                        overflow-hidden
                                                        rounded-3xl
                                                        border
                                                        border-pink-500/30
                                                        bg-black
                                                        shadow-[0_0_30px_rgba(236,72,153,0.18)]
                                                        transition
                                        
                                                        ${
                                                        mySubmitted
                                                            ? "cursor-not-allowed opacity-50"
                                                            : pendingPosition
                                                                ? "cursor-not-allowed opacity-40"
                                                                : isDraggingCard
                                                                    ? "cursor-grabbing scale-95 opacity-40"
                                                                    : "cursor-grab active:cursor-grabbing"
                                                        }
                                                    `}
                                                >
                                                <img
                                                    src={currentCharacter.imageUrl}
                                                    alt={currentCharacter.name}
                                                    draggable={false}
                                                    className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[50%_20%]"
                                                />

                                                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />


                                                {/* PRIVATE BADGE */}
                                                <div
                                                    className={`
                                                        absolute right-2 top-2 px-2 py-1 text-[7px]
                                                        sm:right-4 sm:top-4 sm:px-3 sm:py-1.5 sm:text-[10px]
                                                        rounded-full
                                                        border
                                                        px-3 py-1.5
                                                        text-[10px] font-black
                                                        uppercase tracking-[0.2em]
                                                        backdrop-blur-xl
    
                                                        ${
                                                        bothRollsLocked
                                                            ? `
                                                                border-green-400/25
                                                                bg-green-500/10
                                                                text-green-300
                                                            `
                                                            : `
                                                                border-purple-400/20
                                                                bg-purple-500/10
                                                                text-purple-200
                                                            `
                                                        }
                                                    `}
                                                >
                                                    {bothRollsLocked
                                                        ? "⚔ Revealed"
                                                        : "🔒 Private"}
                                                </div>


                                                <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-5">

                                                    <p className="text-[7px] font-bold uppercase tracking-[0.1em] text-purple-300 sm:text-xs sm:tracking-widest">
                                                        {bothRollsLocked
                                                            ? "Drag to Position"
                                                            : myRollLocked
                                                                ? "Waiting for Opponent"
                                                                : "Reroll or Lock"}
                                                    </p>
                                                    <h3 className="mt-1 truncate text-base font-black text-white drop-shadow sm:mt-2 sm:text-3xl">
                                                        {currentCharacter.name}
                                                    </h3>

                                                    <p className="truncate text-[9px] font-medium text-white/65 sm:text-base sm:text-white/75">
                                                        {currentCharacter.anime}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    ) : mySubmitted ? (
                                        <div className="flex h-[210px] flex-col items-center justify-center rounded-3xl border border-purple-400/20 bg-black/40 sm:h-[320px] xl:h-[350px]">

                                            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-purple-400/20 bg-purple-500/10 text-2xl">
                                                ✓
                                            </div>

                                            <p className="mt-4 text-sm font-black uppercase tracking-widest text-purple-200">
                                                Pick Locked
                                            </p>

                                            <p className="mt-2 animate-pulse text-xs font-semibold text-white/35">
                                                Waiting for {opponentName}...
                                            </p>

                                        </div>
                                    ) : (
                                        <div className="flex h-[210px] flex-col items-center justify-center rounded-3xl border border-pink-500/20 bg-black/40 sm:h-[320px] xl:h-[350px]">

                                            <div className="h-10 w-10 animate-spin rounded-full border-4 border-pink-500/20 border-t-pink-400" />

                                            <p className="mt-4 animate-pulse text-sm font-semibold text-pink-200/50">
                                                Drawing character...
                                            </p>

                                        </div>
                                    )}
                                </div>


                                {/* OPPONENT CHARACTER */}
                                <div>
                                    <p
                                        className="
                                            mb-1.5
                                            truncate
                                            text-[8px]
                                            font-black
                                            uppercase
                                            tracking-[0.1em]
                                            text-purple-300/60

                                            sm:mb-2
                                            sm:text-xs
                                            sm:tracking-[0.2em]
                                        "
                                    >
                                        {opponentName}
                                    </p>

                                    {opponentCurrentCharacter ? (
                                        <div
                                            className="
                                                relative
                                                h-[210px]
                                                sm:h-[320px]
                                                xl:h-[350px]
                                                overflow-hidden
                                                rounded-3xl
                                                border border-purple-500/30
                                                bg-black
                                                shadow-[0_0_30px_rgba(168,85,247,0.18)]
                                                transition
                                            "
                                        >
                                            <img
                                                src={opponentCurrentCharacter.imageUrl}
                                                alt={opponentCurrentCharacter.name}
                                                draggable={false}
                                                className="
                                                    pointer-events-none
                                                    absolute inset-0
                                                    h-full w-full
                                                    object-cover
                                                    object-[50%_20%]
                                                "
                                            />

                                            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />


                                            {/* OPPONENT BADGE */}
                                            <div
                                                className="
                                                    absolute
                                                    right-2
                                                    top-2
                                                    rounded-full
                                                    border
                                                    border-purple-400/25
                                                    bg-purple-500/10
                                                    px-2
                                                    py-1
                                                    text-[7px]
                                                    font-black
                                                    uppercase
                                                    tracking-[0.08em]
                                                    text-purple-200
                                                    backdrop-blur-xl

                                                    sm:right-4
                                                    sm:top-4
                                                    sm:px-3
                                                    sm:py-1.5
                                                    sm:text-[10px]
                                                    sm:tracking-[0.2em]
                                                "
                                            >
                                                ⚔ Revealed
                                            </div>


                                            {/* CHARACTER INFO */}
                                            <div
                                                className="
                                                    absolute
                                                    bottom-0
                                                    left-0
                                                    right-0
                                                    p-2.5

                                                    sm:p-5
                                                "
                                            >
                                                <p
                                                    className="
                                                        mb-0.5
                                                        truncate
                                                        text-[7px]
                                                        font-black
                                                        uppercase
                                                        tracking-[0.1em]
                                                        text-purple-300/55

                                                        sm:mb-2
                                                        sm:text-xs
                                                        sm:tracking-[0.2em]
                                                    "
                                                >
                                                    {opponentName}
                                                </p>

                                                <h3
                                                    className="
                                                        truncate
                                                        text-xs
                                                        font-black
                                                        leading-tight
                                                        text-white
                                                        drop-shadow

                                                        sm:mt-2
                                                        sm:text-3xl
                                                    "
                                                >
                                                    {opponentCurrentCharacter.name}
                                                </h3>

                                                <p
                                                    className="
                                                        mt-0.5
                                                        truncate
                                                        text-[8px]
                                                        font-medium
                                                        text-white/55

                                                        sm:text-base
                                                        sm:text-white/75
                                                    "
                                                >
                                                    {opponentCurrentCharacter.anime}
                                                </p>
                                            </div>
                                        </div>
                                    ) : (
                                        <div
                                            className="
                                                relative
                                                flex
                                                h-[210px]
                                                sm:h-[320px]
                                                xl:h-[350px]
                                                flex-col
                                                items-center
                                                justify-center
                                                overflow-hidden
                                                rounded-3xl
                                                border border-purple-500/20
                                                bg-black/40
                                            "
                                        >

                                            {/* HIDDEN ICON */}
                                            <div
                                                className="
                                                    flex h-14 w-14
                                                    items-center justify-center
                                                    rounded-full
                                                    border border-purple-400/20
                                                    bg-purple-500/10
                                                    text-2xl
                                                "
                                            >
                                                ?
                                            </div>

                                            <p className="mt-2 text-[9px] font-black uppercase tracking-[0.08em] text-purple-200 sm:mt-4 sm:text-sm sm:tracking-widest">
                                                Opponent Roll Hidden
                                            </p>

                                            <p className="mt-1 px-2 text-center text-[8px] font-semibold leading-4 text-white/35 sm:mt-2 sm:text-xs">
                                                {!myRollLocked
                                                    ? "Lock your character to reveal both rolls."
                                                    : !opponentRollLocked
                                                        ? `Waiting for ${opponentName}...`
                                                        : "Revealing character..."}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* ============================================= */}
                            {/* ROLL ACTIONS */}
                            {/* ============================================= */}

                            <div className="mt-2 grid grid-cols-2 gap-2 sm:mt-3 sm:gap-3">

                                {/* REROLL */}
                                <button
                                    type="button"
                                    onClick={handleReroll}
                                    disabled={
                                        playerState.rerollUsed ||
                                        mySubmitted ||
                                        !!pendingPosition ||
                                        rerolling ||
                                        !currentCharacter ||
                                        myRollLocked
                                    }
                                    className={`
                                        group relative
                                        overflow-hidden
                                        border
                                        px-2
                                        py-3
                                        rounded-xl
                                        
                                        sm:px-4
                                        sm:py-3
                                        sm:rounded-3xl
                                        transition-all duration-300

                                        ${
                                        playerState.rerollUsed
                                            ? `
                                                cursor-not-allowed
                                                border-zinc-300/20
                                                bg-zinc-500/10
                                                text-zinc-400
                                                opacity-70
                                            `
                                            : myRollLocked ||
                                            mySubmitted ||
                                            pendingPosition ||
                                            rerolling ||
                                            !currentCharacter
                                                ? `
                                                    cursor-not-allowed
                                                    border-yellow-400/20
                                                    bg-yellow-500/5
                                                    text-yellow-100/30
                                                    opacity-50
                                                `
                                                : `
                                                border-yellow-400
                                                bg-gradient-to-br
                                                from-yellow-300
                                                via-amber-300
                                                to-yellow-500
                                                text-purple-950
                                                shadow-[0_0_18px_rgba(250,204,21,0.45)]
                                                hover:-translate-y-1
                                                hover:cursor-pointer
                                                hover:shadow-[0_0_30px_rgba(250,204,21,0.75)]
                                            `
                                        }
                                    `}
                                >
                                    {!playerState.rerollUsed &&
                                        !myRollLocked &&
                                        !mySubmitted &&
                                        !pendingPosition && (
                                            <>
                                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent opacity-0 transition group-hover:opacity-100" />

                                                <div className="absolute -right-6 -top-6 h-16 w-16 rounded-full bg-white/20 blur-xl" />
                                            </>
                                        )}

                                    <div className="relative z-10 flex items-center justify-center gap-3">

                                        <span className="text-xl">
                                            {playerState.rerollUsed
                                                ? "✓"
                                                : rerolling
                                                    ? "⟳"
                                                    : "🎲"}
                                        </span>

                                        <div className="text-left">

                                            <p className="text-sm font-black uppercase tracking-widest">
                                                {playerState.rerollUsed
                                                    ? "Reroll Used"
                                                    : rerolling
                                                        ? "Rewriting Fate..."
                                                        : "Fate Rewrite"}
                                            </p>

                                            <p
                                                className={`text-xs hidden sm:block ${
                                                    playerState.rerollUsed
                                                        ? "text-zinc-500"
                                                        : myRollLocked
                                                            ? "text-yellow-100/30"
                                                            : "text-purple-950/70"
                                                }`}
                                            >
                                                {playerState.rerollUsed
                                                    ? "No rerolls remaining"
                                                    : myRollLocked
                                                        ? "Roll already locked"
                                                        : rerolling
                                                            ? "Drawing a new character"
                                                            : "One secret chance to redraw"}
                                            </p>

                                        </div>
                                    </div>
                                </button>

                                {/* LOCK ROLL */}
                                <button
                                    type="button"
                                    onClick={handleLockRoll}
                                    disabled={
                                        myRollLocked ||
                                        lockingRoll ||
                                        playerState.rerollUsed ||
                                        !currentCharacter
                                    }
                                    className={`
                                        relative
                                        overflow-hidden
                                        border
                                        px-2
                                        py-3
                                        rounded-xl
                                        
                                        sm:px-4
                                        sm:py-3
                                        sm:rounded-3xl
                                        font-black
                                        transition-all duration-300

                                        ${
                                        myRollLocked
                                            ? `
                                                cursor-not-allowed
                                                border-green-400/25
                                                bg-green-500/10
                                                text-green-300
                                            `
                                            : `
                                                border-pink-400/40
                                                bg-gradient-to-r
                                                from-pink-600
                                                via-fuchsia-600
                                                to-purple-700
                                                text-white
                                                shadow-[0_0_25px_rgba(236,72,153,0.25)]
                                            
                                                ${
                                                !lockingRoll &&
                                                !playerState.rerollUsed
                                                    ? "animate-[pulse_1.4s_ease-in-out_infinite]"
                                                    : ""
                                                }

                                                    hover:-translate-y-1
                                                    hover:cursor-pointer
                                                    hover:shadow-[0_0_35px_rgba(236,72,153,0.4)]
                                                `
                                        }
                                    `}
                                >
                                    <div className="flex items-center justify-center gap-3">

                                        <span className="text-xl">
                                            {myRollLocked
                                                ? "✓"
                                                : "🔒"}
                                        </span>

                                        <div className="text-left">
                                            <p className="text-sm font-black uppercase tracking-widest">
                                                {lockingRoll
                                                    ? playerState.rerollUsed
                                                        ? "Auto-Locking..."
                                                        : "Locking..."
                                                    : myRollLocked
                                                        ? opponentRollLocked
                                                            ? "Rolls Revealed"
                                                            : "Roll Locked"
                                                        : "Lock Roll"}
                                            </p>

                                            <p className="text-xs font-medium opacity-60 hidden sm:block">
                                                {lockingRoll &&
                                                playerState.rerollUsed
                                                    ? "Fate Rewrite used — locking automatically"
                                                    : myRollLocked
                                                        ? opponentRollLocked
                                                            ? "Choose where to draft your character"
                                                            : `Waiting for ${opponentName}...`
                                                        : playerState.rerollUsed
                                                            ? "Future rolls lock automatically"
                                                            : "Finalize your character for this round"}
                                            </p>
                                        </div>
                                    </div>
                                </button>
                            </div>
                        </div>


                        {/* ================================================= */}
                        {/* RIGHT SIDE */}
                        {/* TEAM POSITIONS */}
                        {/* ================================================= */}

                        <div>

                            <div className="mb-2 sm:mb-3">
                                <h2 className="text-xl font-bold text-white">
                                    Team Positions
                                </h2>
                            </div>

                            {/* ============================================= */}
                            {/* MOBILE TEAM POSITIONS */}
                            {/* ============================================= */}

                            <div
                                className="
                                    grid
                                    grid-cols-3
                                    gap-1.5
                                    md:hidden
                                "
                            >
                                {gridPositions.map(
                                    (position) => {
                                        const isPowerPosition =
                                            position ===
                                            playerState
                                                .selectedPowerPosition;

                                        const pick =
                                            multiplayerPicks.find(
                                                (pick) =>
                                                    pick.position ===
                                                    position
                                            );

                                        const pendingHere =
                                            pendingPosition ===
                                            position;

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
                                                    mySubmitted ||
                                                    !bothRollsLocked ||
                                                    submittingPick
                                                }

                                                aria-pressed={
                                                    pendingHere
                                                }

                                                className={`
                                                    relative
                                                    h-[64px]
                                                    min-w-0
                                                    overflow-hidden
                                                    rounded-2xl
                                                    border
                                                    px-2.5
                                                    py-2
                                                    text-left
                                                    transition-all
                                                    duration-200
                            
                                                    ${
                                                    pick
                                                        ? isPowerPosition
                                                            ? `
                                                                border-yellow-400/35
                                                                bg-yellow-500/[0.07]
                                                            `
                                                            : `
                                                                border-pink-400/25
                                                                bg-black/50
                                                            `
                                                        : pendingHere
                                                            ? `
                                                                border-yellow-300/80
                                                                bg-yellow-500/10
                                                                shadow-[0_0_18px_rgba(250,204,21,0.18)]
                                                                active:scale-[0.98]
                                                            `
                                                            : isPowerPosition
                                                                ? `
                                                                    border-yellow-400/30
                                                                    bg-yellow-500/[0.04]
                                                                    active:scale-[0.97]
                                                                `
                                                                : `
                                                                    border-pink-500/20
                                                                    bg-white/[0.025]
                                                                    active:scale-[0.97]
                                                                `
                                                    }
    
                                                    disabled:cursor-default
                                                    `}
                                            >
                                                {/* POSITION */}
                                                <p
                                                    className={`
                                                        truncate
                                                        text-[7px]
                                                        font-black
                                                        uppercase
                                                        tracking-[0.08em]
                            
                                                        ${
                                                        isPowerPosition
                                                            ? "text-yellow-300/70"
                                                            : pendingHere
                                                                ? "text-yellow-200"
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
                                                    !pendingHere && (
                                                        <p
                                                            className="
                                                                mt-2
                                                                truncate
                                                                text-[9px]
                                                                font-bold
                                                                text-white/25
                                                            "
                                                        >
                                                            {bothRollsLocked
                                                                ? "Tap to place"
                                                                : "Waiting..."}
                                                        </p>
                                                    )}


                                                {/* PENDING */}
                                                {!pick &&
                                                    pendingHere &&
                                                    currentCharacter && (
                                                        <div className="mt-1">
                                                            <p
                                                                className="
                                                                    truncate
                                                                    text-[10px]
                                                                    font-black
                                                                    text-white
                                                                "
                                                            >
                                                                {
                                                                    currentCharacter.name
                                                                }
                                                            </p>

                                                            <p
                                                                className="
                                                                    mt-0.5
                                                                    truncate
                                                                    text-[6px]
                                                                    font-black
                                                                    uppercase
                                                                    tracking-[0.06em]
                                                                    text-yellow-300/75
                                                                "
                                                            >
                                                                Tap again to lock
                                                            </p>
                                                        </div>
                                                    )}


                                                {/* LOCKED */}
                                                {pick && (
                                                    <div
                                                        className="
                                                            mt-0.5
                                                            flex
                                                            min-w-0
                                                            items-center
                                                            justify-between
                                                            gap-1
                                                        "
                                                    >
                                                        <p
                                                            className="
                                                                min-w-0
                                                                truncate
                                                                text-[10px]
                                                                font-black
                                                                text-white
                                                            "
                                                        >
                                                            {
                                                                draftCharacters.find(
                                                                    (character) =>
                                                                        character.id ===
                                                                        pick.characterId
                                                                )?.name ??
                                                                "Unknown"
                                                            }
                                                        </p>

                                                        <p
                                                            className={`
                                                                inline-block
                                                                shrink-0
                                                                px-0.5
                                                                pb-0.5
                                                                text-lg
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
                                                                mt-1
                                                                truncate
                                                                text-[6px]
                                                                font-black
                                                                uppercase
                                                                tracking-[0.06em]
                                                                text-yellow-200
                                                            "
                                                        >
                                                            ⚡ {pick.dynamicDuoTier} +{pick.dynamicDuoBonus}
                                                        </p>
                                                    )}

                                                {pick?.hasSynergy &&
                                                    !pick.hasDynamicDuo && (
                                                        <div
                                                            className="
                                                                absolute
                                                                bottom-0
                                                                left-0
                                                                right-0
                                                                h-[2px]
                                                                bg-pink-400
                                                                shadow-[0_0_8px_rgba(244,114,182,0.8)]
                                                            "
                                                        />
                                                    )}

                                                {pick?.hasDynamicDuo && (
                                                    <div
                                                        className="
                                                            absolute
                                                            bottom-0
                                                            left-0
                                                            right-0
                                                            h-[2px]
                                                            bg-yellow-300
                                                            shadow-[0_0_10px_rgba(250,204,21,0.9)]
                                                        "
                                                    />
                                                )}
                                            </button>
                                        );
                                    }
                                )}
                            </div>

                            <div className="hidden gap-3 md:grid md:grid-cols-2 xl:grid-cols-5 xl:gap-3">
                                {gridPositions.map(
                                    (position) => {
                                        const isPowerPosition =
                                            position ===
                                            playerState
                                                .selectedPowerPosition;

                                        const pick =
                                            multiplayerPicks.find(
                                                (pick) =>
                                                    pick.position ===
                                                    position
                                            );

                                        const pickedCharacter =
                                            pick
                                                ? draftCharacters.find(
                                                (character) =>
                                                    character.id ===
                                                    pick.characterId
                                            ) ?? null
                                                : null;

                                        const pendingHere =
                                            pendingPosition ===
                                            position;

                                        const isHovered =
                                            hoveredPosition ===
                                            position;

                                        return (
                                            <div
                                                key={position}

                                                onMouseEnter={() => {
                                                    setHoveredInfoPosition(
                                                        position
                                                    );
                                                }}

                                                onMouseLeave={() => {
                                                    setHoveredInfoPosition(
                                                        null
                                                    );
                                                }}

                                                onDragOver={(event) => {
                                                    event.preventDefault();

                                                    if (
                                                        bothRollsLocked &&
                                                        !pick &&
                                                        !pendingPosition &&
                                                        !mySubmitted
                                                    ) {
                                                        setHoveredPosition(
                                                            position
                                                        );
                                                    }
                                                }}

                                                onDragLeave={() =>
                                                    setHoveredPosition(
                                                        null
                                                    )
                                                }

                                                onDrop={(event) =>
                                                    handleDrop(
                                                        event,
                                                        position
                                                    )
                                                }

                                                className={`
                                                    relative
                                                    min-h-[225px]
                                                    xl:min-h-[290px]
                                                    2xl:min-h-[315px]
                                                    rounded-3xl
                                                    border-2
                                                    border-dashed
                                                    p-3 xl:p-4
                                                    transition
                                        
                                                    ${
                                                    isPowerPosition
                                                        ? "xl:col-start-5 xl:row-start-1 xl:row-span-2 xl:self-center"
                                                        : ""
                                                    }

                                                    ${
                                                    pick
                                                        ? "border-pink-500/30 bg-black/40 backdrop-blur-xl"
                                                        : pendingHere
                                                            ? "border-yellow-400 bg-yellow-500/10 shadow-[0_0_25px_rgba(250,204,21,0.25)]"
                                                            : isHovered
                                                                ? "border-pink-400 bg-pink-500/10 shadow-[0_0_25px_rgba(236,72,153,0.25)]"
                                                                : isPowerPosition
                                                                    ? "border-yellow-400/40 bg-yellow-500/5 shadow-[0_0_25px_rgba(250,204,21,0.1)]"
                                                                    : "border-pink-500/20 bg-black/20"
                                                    }
                                                `}
                                            >
                                                <PositionBreakdownTooltip
                                                    position={position}
                                                    visible={
                                                        hoveredInfoPosition ===
                                                        position
                                                    }
                                                />
                                                <p
                                                    className={`
                                                        text-sm
                                                        font-bold
                                                        uppercase
                                                        tracking-widest
                            
                                                        ${
                                                        isPowerPosition
                                                            ? "text-yellow-300"
                                                            : "text-pink-300/60"
                                                        }
                                                    `}
                                                >
                                                    {getPositionIcon(
                                                        position
                                                    )}{" "}
                                                    {position}
                                                </p>


                                                {/* EMPTY SLOT */}
                                                {!pick &&
                                                    !pendingHere && (
                                                        <div className="mt-6 text-center text-xs font-semibold text-pink-300/60">
                                                            {mySubmitted
                                                                ? "Waiting for next round"
                                                                : "Drop character here"}
                                                        </div>
                                                    )}


                                                {/* PENDING CONFIRMATION */}
                                                {!pick &&
                                                    pendingHere &&
                                                    currentCharacter && (
                                                        <div className="relative mt-2 h-[170px] xl:h-[235px] 2xl:h-[260px] overflow-hidden rounded-2xl border-2 border-yellow-300 bg-black shadow-[0_0_25px_rgba(250,204,21,0.2)]">

                                                            <img
                                                                src={
                                                                    currentCharacter.imageUrl
                                                                }
                                                                alt={
                                                                    currentCharacter.name
                                                                }
                                                                draggable={
                                                                    false
                                                                }
                                                                className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[50%_20%]"
                                                            />

                                                            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent" />

                                                            <div className="absolute bottom-0 left-0 right-0 p-3 text-left">

                                                                <p className="text-xs font-bold uppercase tracking-widest text-yellow-300">
                                                                    Confirm placement?
                                                                </p>

                                                                <h3 className="mt-1 text-base font-black text-white drop-shadow">
                                                                    {
                                                                        currentCharacter.name
                                                                    }
                                                                </h3>

                                                                <p className="truncate text-xs font-medium text-white/65">
                                                                    {
                                                                        currentCharacter.anime
                                                                    }
                                                                </p>

                                                                <div className="mt-2 flex flex-wrap gap-2">

                                                                    <button
                                                                        type="button"
                                                                        disabled={
                                                                            submittingPick
                                                                        }
                                                                        onClick={
                                                                            confirmPendingPick
                                                                        }
                                                                        className="
                                                                            rounded-xl
                                                                            bg-yellow-300
                                                                            px-4 py-2
                                                                            text-sm
                                                                            font-black
                                                                            text-purple-950
                                                                            transition
                                                                            hover:cursor-pointer
                                                                            hover:bg-yellow-200
                                                                            disabled:cursor-not-allowed
                                                                            disabled:opacity-50
                                                                        "
                                                                    >
                                                                        {submittingPick
                                                                            ? "Locking..."
                                                                            : "Confirm"}
                                                                    </button>

                                                                    <button
                                                                        type="button"
                                                                        disabled={
                                                                            submittingPick
                                                                        }
                                                                        onClick={
                                                                            cancelPendingPick
                                                                        }
                                                                        className="
                                                                            rounded-xl
                                                                            border border-white/30
                                                                            bg-white/10
                                                                            px-4 py-2
                                                                            text-sm
                                                                            font-bold
                                                                            text-white
                                                                            backdrop-blur
                                                                            transition
                                                                            hover:cursor-pointer
                                                                            hover:bg-white/20
                                                                            disabled:opacity-50
                                                                        "
                                                                    >
                                                                        Cancel
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )}


                                                {/* LOCKED PICK */}
                                                {pick &&
                                                    pickedCharacter && (
                                                        <GradeEffectWrap
                                                            grade={pick.grade}
                                                            radius={16}
                                                            className="
                                                                relative
                                                                mt-2
                                                                h-[170px]
                                                                xl:h-[235px]
                                                                2xl:h-[260px]
                                                                w-full
                                                            "
                                                        >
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
                                                                    pick.grade === "S" ||
                                                                    pick.grade === "S+" ||
                                                                    pick.grade === "U"
                                                                        ? "border-transparent !shadow-none !ring-0"
                                                                        : pick.hasDynamicDuo
                                                                            ? "border-yellow-300 shadow-[0_0_28px_rgba(250,204,21,0.5)]"
                                                                            : pick.hasSynergy
                                                                                ? "border-pink-300 shadow-[0_0_24px_rgba(244,114,182,0.55)]"
                                                                                : getGradeStyle(
                                                                                    pick.grade
                                                                                ).border
                                                                    }
                                                                `}
                                                            >
                                                                <img
                                                                    src={pickedCharacter.imageUrl}
                                                                    alt={pickedCharacter.name}
                                                                    draggable={false}
                                                                    className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[50%_20%]"
                                                                />

                                                                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

                                                                <div className="absolute bottom-0 left-0 right-0 p-3 text-left">
                                                                    {pick.hasSynergy &&
                                                                        !pick.hasDynamicDuo && (
                                                                            <p className="mb-1 text-[8px] font-black uppercase tracking-widest text-pink-300">
                                                                                Series Link
                                                                            </p>
                                                                        )}

                                                                    {pick.hasDynamicDuo &&
                                                                        pick.dynamicDuoTier &&
                                                                        (pick.dynamicDuoBonus ?? 0) > 0 && (
                                                                            <p className="mb-1 text-[8px] font-black uppercase tracking-widest text-yellow-200 drop-shadow-[0_0_8px_rgba(250,204,21,0.5)]">
                                                                                ⚡ {pick.dynamicDuoTier} Duo +{pick.dynamicDuoBonus}
                                                                            </p>
                                                                        )}

                                                                    <h3 className="truncate text-base font-black leading-tight text-white drop-shadow">
                                                                        {pickedCharacter.name}
                                                                    </h3>

                                                                    <p className="truncate text-[10px] font-medium text-white/55">
                                                                        {pickedCharacter.anime}
                                                                    </p>

                                                                    <div className="mt-1 flex items-end justify-between">
                                                                        <p
                                                                            className={`
                                                                                inline-block
                                                                                px-1
                                                                                pb-0.5
                                                                                text-2xl
                                                                                font-black
                                                                                italic
                                                                                leading-none
                                                                                ${getGradeStyle(
                                                                                    pick.grade
                                                                                ).grade}
                                                                            `}
                                                                        >
                                                                            {pick.grade}
                                                                        </p>

                                                                        <div className="text-right">
                                                                            <p className="text-lg font-black leading-none text-white">
                                                                                <RollingPower
                                                                                    value={pick.power}
                                                                                />
                                                                            </p>

                                                                            <p className="mt-0.5 text-[7px] font-black uppercase tracking-widest text-white/35">
                                                                                Power
                                                                            </p>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </GradeEffectWrap>
                                                    )}
                                            </div>
                                        );
                                    }
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {match.status === "ascension" && (
                    <div className="mt-4 rounded-2xl border border-yellow-400/20 bg-yellow-500/5 p-3 sm:mt-6 sm:rounded-3xl sm:p-5">

                        <div className="text-center">

                            <p className="text-xs font-black uppercase tracking-[0.3em] text-yellow-300/70">
                                Team Complete
                            </p>

                            <h2 className="mt-2 text-3xl font-black text-white">
                                Choose Your Ascension
                            </h2>

                            <p className="mt-2 text-sm text-white/50">
                                Choose one final bonus to empower your completed team.
                                Your choice remains hidden until the reveal.
                            </p>
                        </div>

                        {/* ===================================================== */}
                        {/* ASCENSION LINEUP PREVIEW */}
                        {/* ===================================================== */}

                        <div
                            className="
                                mt-4
                                overflow-hidden
                                rounded-2xl
                                border border-white/10
                                bg-black/35
                                p-3
                                shadow-[0_0_30px_rgba(0,0,0,0.18)]

                                sm:mt-5
                                sm:rounded-3xl
                                sm:p-4
                            "
                        >

                            {/* ================================================= */}
                            {/* TEAM SUMMARY */}
                            {/* ================================================= */}

                            <div>
                                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-pink-300/50">
                                    Your Completed Team
                                </p>

                                <h3 className="mt-1 text-2xl font-black text-white">
                                    Ascension Analysis
                                </h3>

                                <p className="mt-1 text-sm text-white/35">
                                    Review your lineup before locking in your final bonus.
                                </p>
                            </div>

                            {/* MOBILE ASCENSION LINEUP */}
                            <div
                                className="
                                    mt-4
                                    grid
                                    grid-cols-3
                                    gap-2
                                    sm:hidden
                                "
                            >
                                {multiplayerPicks.map(
                                    (pick) => {
                                        const character =
                                            draftCharacters.find(
                                                (character) =>
                                                    character.id ===
                                                    pick.characterId
                                            );

                                        if (!character) {
                                            return null;
                                        }

                                        const gradeStyle =
                                            getGradeStyle(
                                                pick.grade
                                            );

                                        const preview =
                                            hoveredPreviewByPosition.get(
                                                pick.position
                                            );

                                        const isAffected =
                                            preview?.affected ??
                                            false;

                                        return (
                                            <div
                                                key={
                                                    pick.position
                                                }
                                                className={`
                                                    relative
                                                    h-[72px]
                                                    min-w-0
                                                    overflow-hidden
                                                    rounded-xl
                                                    border
                                                    px-2
                                                    py-2
                                                
                                                    transition-all
                                                    duration-300
                                                
                                                    ${
                                                    !isPreviewingAscension
                                                        ? pick.hasSynergy
                                                            ? `
                                                                border-pink-300/50
                                                                bg-black/50
                                                                shadow-[0_0_12px_rgba(244,114,182,0.18)]
                                                            `
                                                            : `
                                                                border-white/10
                                                                bg-black/50
                                                            `
                                                        : isAffected
                                                            ? `
                                                                z-10
                                                                scale-[1.03]
                                                                border-yellow-300
                                                                bg-yellow-500/10
                                                                opacity-100
                                                                ring-2
                                                                ring-yellow-300/35
                                                                shadow-[0_0_22px_rgba(250,204,21,0.38)]
                                                            `
                                                            : `
                                                                scale-[0.97]
                                                                border-white/5
                                                                bg-black/40
                                                                opacity-25
                                                            `
                                                    }   
                                                `}
                                            >
                                                <p
                                                    className="
                                                        truncate
                                                        text-[6px]
                                                        font-black
                                                        uppercase
                                                        tracking-[0.08em]
                                                        text-pink-300/55
                                                    "
                                                >
                                                    {getPositionIcon(
                                                        pick.position
                                                    )}{" "}
                                                    {pick.position}
                                                </p>

                                                <p
                                                    className="
                                                        mt-1
                                                        truncate
                                                        text-[10px]
                                                        font-black
                                                        text-white
                                                    "
                                                >
                                                    {
                                                        character.name
                                                    }
                                                </p>

                                                {pick.hasDynamicDuo &&
                                                    pick.dynamicDuoTier &&
                                                    (pick.dynamicDuoBonus ?? 0) > 0 && (
                                                        <p
                                                            className="
                                                                mt-0.5
                                                                truncate
                                                                text-[6px]
                                                                font-black
                                                                uppercase
                                                                tracking-[0.05em]
                                                                text-yellow-200
                                                            "
                                                        >
                                                            ⚡ {pick.dynamicDuoTier} +{pick.dynamicDuoBonus}
                                                        </p>
                                                    )}

                                                <div
                                                    className="
                                                        mt-1
                                                        flex
                                                        items-end
                                                        justify-between
                                                        gap-1
                                                    "
                                                >
                                                    <p
                                                        className={`
                                                            text-base
                                                            font-black
                                                            italic
                                                            leading-none
                            
                                                            ${
                                                            gradeStyle.grade
                                                            }
                                                        `}
                                                    >
                                                        {pick.grade}
                                                    </p>

                                                    <p
                                                        className="
                                                            text-[10px]
                                                            font-black
                                                            text-white/60
                                                        "
                                                    >
                                                        <RollingPower
                                                            value={pick.power}
                                                        />
                                                    </p>
                                                </div>

                                                {pick.hasSynergy &&
                                                    !pick.hasDynamicDuo && (
                                                    <div
                                                        className="
                                                            absolute
                                                            bottom-0
                                                            left-0
                                                            right-0
                                                            h-[2px]
                                                            bg-pink-400
                                                        "
                                                    />
                                                )}
                                                {pick.hasDynamicDuo && (
                                                    <div
                                                        className="
                                                            absolute
                                                            bottom-0
                                                            left-0
                                                            right-0
                                                            h-[2px]
                                                            bg-yellow-300
                                                            shadow-[0_0_8px_rgba(250,204,21,0.8)]
                                                        "
                                                    />
                                                )}
                                            </div>
                                        );
                                    }
                                )}
                            </div>


                            {/* ================================================= */}
                            {/* LINEUP */}
                            {/* ================================================= */}

                            <div
                                className="
                                    mt-5
                                    hidden
                                    gap-3
                                    sm:grid
                                    sm:grid-cols-3
                                    lg:grid-cols-5
                                    2xl:grid-cols-9
                                "
                            >

                                {multiplayerPicks.map(
                                    (pick) => {
                                        const character =
                                            draftCharacters.find(
                                                (character) =>
                                                    character.id ===
                                                    pick.characterId
                                            );

                                        const preview =
                                            hoveredPreviewByPosition.get(
                                                pick.position
                                            );

                                        const isAffected =
                                            preview?.affected ??
                                            false;

                                        if (!character) {
                                            return null;
                                        }

                                        const gradeStyle =
                                            getGradeStyle(
                                                pick.grade
                                            );

                                        return (
                                            <div
                                                key={pick.position}
                                                className={`
                                                    group
                                                    relative
                                                    min-h-[250px]
                                                    overflow-hidden
                                                    rounded-2xl
                                                    border
                                                    bg-black
                                            
                                                    transition-all
                                                    duration-300

                                                    ${
                                                    !isPreviewingAscension
                                                        ? gradeStyle.border

                                                        : isAffected
                                                            ? `
                                                                z-10
                                                                scale-[1.035]
                                                                border-yellow-300
                                                                opacity-100
                                                                ring-2
                                                                ring-yellow-300/40
                                                                shadow-[0_0_35px_rgba(250,204,21,0.55)]
                                                            `

                                                            : `
                                                                scale-[0.98]
                                                                border-white/10
                                                                opacity-30
                                                                grayscale-[0.35]
                                                            `
                                                    }
                                                `}
                                            >

                                                {/* IMAGE */}

                                                <img
                                                    src={
                                                        character.imageUrl
                                                    }
                                                    alt={
                                                        character.name
                                                    }
                                                    draggable={
                                                        false
                                                    }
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


                                                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-black/5" />


                                                {/* POSITION */}

                                                <div
                                                    className="
                                                        absolute
                                                        left-2
                                                        top-2
                                                        rounded-full
                                                        border border-white/10
                                                        bg-black/65
                                                        px-2
                                                        py-1
                                                        backdrop-blur-md
                                                    "
                                                >
                                                    <p className="text-[8px] font-black uppercase tracking-wider text-white/70">
                                                        {getPositionIcon(
                                                            pick.position
                                                        )}{" "}
                                                        {
                                                            pick.position
                                                        }
                                                    </p>
                                                </div>


                                                {/* CHARACTER INFO */}

                                                <div className="absolute inset-x-0 bottom-0 p-3">
                                                    <h4 className="line-clamp-1 text-sm font-black text-white">
                                                        {
                                                            character.name
                                                        }
                                                    </h4>


                                                    <p className="mt-0.5 line-clamp-1 text-[9px] font-medium text-white/45">
                                                        {
                                                            character.anime
                                                        }
                                                    </p>


                                                    <div className="mt-2 flex items-end justify-between">

                                                        <p
                                                            className={`
                                                                text-2xl
                                                                font-black
                                                                italic
                                                                ${gradeStyle.grade}
                                                            `}
                                                        >
                                                            {
                                                                pick.grade
                                                            }
                                                        </p>


                                                        <div className="text-right">

                                                            <p className="text-lg font-black text-white">
                                                                <RollingPower
                                                                    value={pick.power}
                                                                />
                                                            </p>

                                                            <p className="text-[7px] font-black uppercase tracking-widest text-white/30">
                                                                Power
                                                            </p>

                                                        </div>

                                                    </div>


                                                    {pick.hasSynergy &&
                                                        !pick.hasDynamicDuo && (
                                                            <p className="mt-2 text-[8px] font-black uppercase tracking-widest text-pink-300">
                                                                ✦ Series Link
                                                            </p>
                                                        )}

                                                    {pick.hasDynamicDuo &&
                                                        pick.dynamicDuoTier &&
                                                        (pick.dynamicDuoBonus ?? 0) > 0 && (
                                                            <p
                                                                className="
                                                                    mt-1
                                                                    text-[8px]
                                                                    font-black
                                                                    uppercase
                                                                    tracking-widest
                                                                    text-yellow-200
                                                                "
                                                            >
                                                                ⚡ {pick.dynamicDuoTier} Duo +{pick.dynamicDuoBonus}
                                                            </p>
                                                        )}

                                                </div>

                                            </div>
                                        );
                                    }
                                )}

                            </div>

                        </div>


                        {!playerState.selectedAscension ? (

                            /* ============================================= */
                            /* ASCENSION CHOICES */
                            /* ============================================= */

                            <div className="mt-4 grid gap-2 sm:mt-6 md:grid-cols-3 sm:gap-4">

                                {playerState.ascensionChoices.map(
                                    (ascension) => {
                                        const info =
                                            ascensionInfo[
                                                ascension
                                                ];

                                        const isPending =
                                            pendingAscension ===
                                            ascension;

                                        return (
                                            <button
                                                key={ascension}
                                                type="button"

                                                disabled={
                                                    selectingAscension
                                                }

                                                onMouseEnter={() =>
                                                    setHoveredAscension(
                                                        ascension
                                                    )
                                                }

                                                onMouseLeave={() =>
                                                    setHoveredAscension(
                                                        null
                                                    )
                                                }

                                                onFocus={() =>
                                                    setHoveredAscension(
                                                        ascension
                                                    )
                                                }

                                                onBlur={() =>
                                                    setHoveredAscension(
                                                        null
                                                    )
                                                }

                                                onClick={() =>
                                                    handleSelectAscension(
                                                        ascension
                                                    )
                                                }

                                                className={`
                                                    group
                                                    relative
                                                    overflow-hidden
                                                    rounded-2xl
                                                    border
                                                    bg-black/60
                                                    p-3
                                                    text-left
                                                    transition-all
                                                    duration-300
                                                
                                                    sm:rounded-3xl
                                                    sm:p-5
                                                
                                                    ${
                                                    isPending
                                                        ? `
                                                            border-yellow-200
                                                            bg-yellow-500/10
                                                            ring-2
                                                            ring-yellow-300/30
                                                            shadow-[0_0_30px_rgba(250,204,21,0.22)]
                                                        `
                                                        : `
                                                            border-yellow-400/25
                                                            hover:-translate-y-1
                                                            hover:border-yellow-300/70
                                                            hover:bg-yellow-500/10
                                                            hover:shadow-[0_0_30px_rgba(250,204,21,0.18)]
                                                        `
                                                    }

                                                    hover:cursor-pointer
                                                
                                                    focus:outline-none
                                                
                                                    disabled:pointer-events-none
                                                    disabled:opacity-50
                                                `}
                                            >

                                                <div className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-yellow-400/10 blur-3xl transition group-hover:bg-yellow-400/20" />

                                                <div className="relative z-10">

                                                    <p className="text-xs font-black uppercase tracking-[0.25em] text-yellow-300/60">
                                                        Ascension
                                                    </p>

                                                    <h3 className="mt-1 text-base font-black text-white sm:mt-3 sm:text-xl">
                                                        {ascension}
                                                    </h3>

                                                    <p className="mt-1 text-xs leading-5 text-white/50 sm:mt-3 sm:min-h-[72px] sm:text-sm sm:leading-6">
                                                        {
                                                            info.description
                                                        }
                                                    </p>

                                                    <div className="mt-2 border-t border-white/[0.06] pt-2 sm:mt-5 sm:pt-4">

                                                        {(() => {
                                                            const preview =
                                                                ascensionPreviews.get(
                                                                    ascension
                                                                ) ?? [];

                                                            const affectedCount =
                                                                preview.filter(
                                                                    (item) =>
                                                                        item.affected
                                                                ).length;

                                                            return (
                                                                <div className="flex items-center justify-between gap-3">

                                                                    <p className="text-[10px] font-black uppercase tracking-widest text-white/30">
                                                                        {affectedCount === 0
                                                                            ? "No Current Targets"
                                                                            : `${affectedCount} Target${
                                                                                affectedCount === 1
                                                                                    ? ""
                                                                                    : "s"
                                                                            }`}
                                                                    </p>

                                                                    <p className="text-[10px] font-black uppercase tracking-widest text-yellow-300/50">
                                                                        {isPending
                                                                            ? "Selected"
                                                                            : "Preview"}
                                                                    </p>

                                                                </div>
                                                            );
                                                        })()}

                                                        <div className="mt-3 text-center text-xs font-black uppercase tracking-[0.2em] text-yellow-300 opacity-50 transition group-hover:opacity-100">
                                                            {selectingAscension ? (
                                                                "Locking In..."
                                                            ) : isPending ? (
                                                                <span className="sm:hidden">
                                                                    Tap Again to Confirm
                                                                </span>
                                                            ) : (
                                                                <>
                                                                    <span className="sm:hidden">
                                                                        Tap Once to Preview • Tap Again to Confirm
                                                                    </span>

                                                                    <span className="hidden sm:inline">
                                                                        Hover to Preview • Click to Confirm
                                                                    </span>
                                                                </>
                                                            )}
                                                        </div>

                                                    </div>
                                                </div>
                                            </button>
                                        );
                                    }
                                )}
                            </div>
                        ) : (

                            /* ============================================= */
                            /* LOCKED ASCENSION */
                            /* ============================================= */

                            <div className="mx-auto mt-8 max-w-xl">

                                <div
                                    className="
                                        relative overflow-hidden
                                        rounded-3xl
                                        border border-yellow-300/30
                                        bg-black/60
                                        p-4
                                        sm:p-7
                                        text-center
                                        shadow-[0_0_35px_rgba(250,204,21,0.15)]
                                    "
                                >

                                    <div className="absolute left-1/2 top-0 h-40 w-72 -translate-x-1/2 rounded-full bg-yellow-400/10 blur-[70px]" />

                                    <div className="relative z-10">

                                        <p className="text-xs font-black uppercase tracking-[0.3em] text-yellow-300/60">
                                            Ascension Locked
                                        </p>

                                        <h3 className="mt-3 text-2xl sm:text-3xl font-black text-yellow-200 drop-shadow-[0_0_18px_rgba(250,204,21,0.4)]">
                                            {
                                                playerState.selectedAscension
                                            }
                                        </h3>

                                        <p className="mx-auto mt-3 max-w-md text-xs leading-5 sm:text-sm sm:leading-6 text-white/50">
                                            {
                                                ascensionInfo[
                                                    playerState
                                                        .selectedAscension
                                                    ].description
                                            }
                                        </p>

                                        <div className="mt-6 border-t border-white/10 pt-5">

                                            {opponentAscensionSelected ? (
                                                <div className="flex items-center justify-center gap-2">

                                                    <span className="h-2 w-2 rounded-full bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.8)]" />

                                                    <p className="text-sm font-black text-green-300">
                                                        Opponent locked in
                                                    </p>
                                                </div>
                                            ) : (
                                                <div className="flex items-center justify-center gap-2">

                                                    <span className="h-2 w-2 animate-pulse rounded-full bg-pink-400 shadow-[0_0_8px_rgba(244,114,182,0.8)]" />

                                                    <p className="animate-pulse text-sm font-semibold text-white/40">
                                                        Waiting for {opponentName}...
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {match.status ===
                    "disruption" && (
                        <div
                            className="
                                mt-4
                                rounded-2xl
                                border border-red-400/20
                                bg-red-500/[0.04]
                                p-3
                                sm:mt-5
                                sm:rounded-3xl
                                sm:p-4
                                shadow-[0_0_30px_rgba(248,113,113,0.08)]
                            "
                        >
                            <div className="text-center">

                                <p className="text-xs font-black uppercase tracking-[0.35em] text-red-300/60">
                                    Disruption
                                </p>

                                <h2 className="mt-2 text-3xl font-black text-white">
                                    Choose Your Counter
                                </h2>

                                <p className="mx-auto mt-2 max-w-2xl text-sm text-white/45">
                                    Choose one effect to weaken your opponent&apos;s final lineup.
                                    Your choice remains hidden until the Final Showdown.
                                </p>

                            </div>

                            <OpponentDraftOrderPreview
                                characterIds={
                                    opponentDrawOrder
                                }
                                opponentName={
                                    opponentName
                                }
                            />


                            {!playerState.selectedDisruption ? (
                                <div className="mt-4 grid gap-2 sm:mt-7 md:grid-cols-3 sm:gap-4">

                                    {playerState
                                        .disruptionChoices
                                        .map(
                                            (disruption) => {
                                                const info =
                                                    disruptionInfo[
                                                        disruption
                                                        ];

                                                const isPending =
                                                    pendingDisruption ===
                                                    disruption;

                                                return (
                                                    <button
                                                        key={
                                                            disruption
                                                        }
                                                        type="button"

                                                        disabled={
                                                            selectingDisruption
                                                        }

                                                        onClick={() =>
                                                            handleSelectDisruption(
                                                                disruption
                                                            )
                                                        }

                                                        className={`
                                                            group
                                                            relative
                                                            overflow-hidden
                                                            rounded-2xl
                                                            border
                                                            bg-black/60
                                                            p-3
                                                            text-left
                                                            transition-all
                                                            duration-300
                                                        
                                                            sm:rounded-3xl
                                                            sm:p-5
                                                        
                                                            ${
                                                            isPending
                                                                ? `
                                                                    border-red-200
                                                                    bg-red-500/10
                                                                    ring-2
                                                                    ring-red-300/30
                                                                    shadow-[0_0_30px_rgba(248,113,113,0.24)]
                                                                `
                                                                : `
                                                                    border-red-400/25
                                                                    hover:-translate-y-1
                                                                    hover:border-red-300/70
                                                                    hover:bg-red-500/10
                                                                    hover:shadow-[0_0_30px_rgba(248,113,113,0.18)]
                                                                `
                                                            }

                                                            hover:cursor-pointer
                                                        
                                                            disabled:pointer-events-none
                                                            disabled:opacity-50
                                                        `}
                                                    >

                                                        <div className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-red-400/10 blur-3xl transition group-hover:bg-red-400/20" />

                                                        <div className="relative z-10">

                                                            <p className="text-[10px] font-black uppercase tracking-[0.25em] text-red-300/55">
                                                                Disruption
                                                            </p>

                                                            <h3 className="mt-1 text-base font-black text-white sm:mt-3 sm:text-xl">
                                                                {disruption}
                                                            </h3>

                                                            <p className="mt-1 text-xs leading-5 text-white/50 sm:mt-3 sm:min-h-[72px] sm:text-sm sm:leading-6 sm:text-white/55">
                                                                {info.description}
                                                            </p>

                                                            <div className="mt-2 border-t border-white/[0.06] pt-2 sm:mt-5 sm:pt-4">

                                                                <p className="text-center text-[9px] font-black uppercase tracking-[0.14em] text-red-300/60 sm:text-[10px] sm:tracking-[0.2em]">
                                                                    {selectingDisruption ? (
                                                                        "Deploying..."
                                                                    ) : isPending ? (
                                                                        <span className="sm:hidden">
                                                                            Tap Again to Deploy
                                                                        </span>
                                                                    ) : (
                                                                        <>
                                                                            <span className="sm:hidden">
                                                                                Tap Once to Select • Tap Again to Deploy
                                                                            </span>

                                                                            <span className="hidden sm:inline">
                                                                                Deploy Disruption
                                                                            </span>
                                                                        </>
                                                                    )}
                                                                </p>

                                                            </div>

                                                        </div>

                                                    </button>
                                                );
                                            }
                                        )}

                                </div>
                            ) : (
                                <div className="mx-auto mt-8 max-w-xl">

                                    <div
                                        className="
                                            relative
                                            overflow-hidden
                                            rounded-3xl
                                            border
                                            border-red-300/30
                                            bg-black/60
                                            p-4
                                            sm:p-7
                                            text-center
                                            shadow-[0_0_35px_rgba(248,113,113,0.15)]
                                        "
                                    >

                                        <div className="absolute left-1/2 top-0 h-40 w-72 -translate-x-1/2 rounded-full bg-red-400/10 blur-[70px]" />

                                        <div className="relative z-10">

                                            <p className="text-xs font-black uppercase tracking-[0.3em] text-red-300/60">
                                                Disruption Locked
                                            </p>

                                            <h3 className="mt-3 text-2xl sm:text-3xl font-black text-red-200 drop-shadow-[0_0_18px_rgba(248,113,113,0.4)]">
                                                {
                                                    playerState
                                                        .selectedDisruption
                                                }
                                            </h3>

                                            <p className="mx-auto mt-3 max-w-md text-xs leading-5 sm:text-sm sm:leading-6 text-white/50">
                                                {
                                                    disruptionInfo[
                                                        playerState
                                                            .selectedDisruption
                                                        ].description
                                                }
                                            </p>


                                            <div className="mt-6 border-t border-white/10 pt-5">

                                                {opponentDisruptionSelected ? (
                                                    <div className="flex items-center justify-center gap-2">

                                                        <span className="h-2 w-2 rounded-full bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.8)]" />

                                                        <p className="text-sm font-black text-green-300">
                                                            Opponent locked in
                                                        </p>

                                                    </div>
                                                ) : (
                                                    <div className="flex items-center justify-center gap-2">

                                                        <span className="h-2 w-2 animate-pulse rounded-full bg-red-400 shadow-[0_0_8px_rgba(248,113,113,0.8)]" />

                                                        <p className="animate-pulse text-sm font-semibold text-white/40">
                                                            Waiting for {opponentName}...
                                                        </p>

                                                    </div>
                                                )}

                                            </div>

                                        </div>

                                    </div>

                                </div>
                            )}
                        </div>
                    )}

                {match.status === "reveal" && (
                    <div className="mt-8 rounded-3xl border border-yellow-400/20 bg-black/50 p-12 text-center">

                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-yellow-300/30 bg-yellow-500/10 text-3xl shadow-[0_0_30px_rgba(250,204,21,0.15)]">
                            ⚔️
                        </div>

                        <p className="mt-5 text-xs font-black uppercase tracking-[0.3em] text-yellow-300/60">
                            Draft Complete
                        </p>

                        <h2 className="mt-2 text-3xl font-black text-white">
                            Both Teams Are Locked
                        </h2>

                        <p className="mt-3 animate-pulse text-sm text-white/40">
                            Preparing Draft Results...
                        </p>
                    </div>
                )}


                {/* ===================================================== */}
                {/* TEMPORARY FALLBACK */}
                {/* ===================================================== */}

                {match.status !== "power-selection" &&
                    match.status !== "drafting" &&
                    match.status !== "ascension" &&
                    match.status !== "reveal" && (
                        <div className="mt-8 rounded-3xl border border-pink-500/20 bg-black/40 p-10 text-center">

                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-pink-400/20 bg-pink-500/10 text-2xl">
                                ⚔️
                            </div>

                            <p className="mt-5 text-xs font-black uppercase tracking-[0.3em] text-pink-300/50">
                                Multiplayer Draft
                            </p>

                            <h2 className="mt-2 text-2xl font-black text-white">
                                Preparing Match
                            </h2>

                            <p className="mt-3 animate-pulse text-sm text-white/40">
                                Waiting for the next phase...
                            </p>
                        </div>
                    )}
            </section>
        </main>
    );
}