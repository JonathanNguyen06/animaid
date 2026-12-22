"use client";

import {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";

import {
    auth,
    db,
    observeAuth,
} from "@/lib/firebase";

import {
    collection,
    doc,
    getDoc,
    getDocs,
    limit,
    orderBy,
    query,
    where,
} from "firebase/firestore";

import Link from "next/link";
import Image from "next/image";

import AddFriendButton from "@/app/components/AddFriendButton";
import FriendRequestsPanel from "@/app/components/FriendRequestsPanel";
import SearchBar from "@/app/components/Searchbar";
import ChallengeFriendButton from "@/app/components/ChallengeFriendButton";
import DraftChallengesPanel from "@/app/components/DraftChallengesPanel";


type UserProfile = {
    uid: string;
    username?: string;
    displayName?: string;
    email?: string;
    photoURL?: string;
};

type Tab = "friends" | "requests" | "find";


export default function FriendsPage() {
    const [tab, setTab] = useState<Tab>("friends");

    // Friends list: loaded once (no live listener), reloaded after accepting a request.
    const [friends, setFriends] = useState<UserProfile[]>([]);
    const [friendsLoading, setFriendsLoading] = useState(true);
    const [friendFilter, setFriendFilter] = useState("");

    const [requestCount, setRequestCount] = useState(0);

    // Find Players: one-shot username search, only when the user presses Search.
    const [search, setSearch] = useState("");
    const [searchedTerm, setSearchedTerm] = useState("");
    const [users, setUsers] = useState<UserProfile[]>([]);
    const [searching, setSearching] = useState(false);
    const [searchError, setSearchError] = useState<string | null>(null);


    // =========================================================
    // LOAD FRIENDS + REQUEST COUNT (one-time reads)
    // =========================================================

    const loadFriends = useCallback(async (uid: string) => {
        setFriendsLoading(true);

        try {
            const snapshot = await getDocs(collection(db, "users", uid, "friends"));

            const data = await Promise.all(
                snapshot.docs.map(async (friendDoc) => {
                    try {
                        const profileSnap = await getDoc(doc(db, "users", friendDoc.id));

                        if (profileSnap.exists()) {
                            return { uid: friendDoc.id, ...profileSnap.data() } as UserProfile;
                        }
                    } catch (error) {
                        console.error("Failed to load friend profile:", error);
                    }

                    return { uid: friendDoc.id, ...friendDoc.data() } as UserProfile;
                })
            );

            data.sort((a, b) => displayNameOf(a).localeCompare(displayNameOf(b)));

            setFriends(data);
        } catch (error) {
            console.error("Failed to load friends:", error);
            setFriends([]);
        } finally {
            setFriendsLoading(false);
        }
    }, []);


    useEffect(() => {
        return observeAuth(async (user) => {
            if (!user) {
                setFriends([]);
                setFriendsLoading(false);
                setRequestCount(0);
                return;
            }

            loadFriends(user.uid);

            try {
                const pending = await getDocs(
                    query(
                        collection(db, "users", user.uid, "friendRequests"),
                        where("status", "==", "pending")
                    )
                );

                setRequestCount(pending.size);
            } catch (error) {
                console.error("Failed to load friend requests:", error);
                setRequestCount(0);
            }
        });
    }, [loadFriends]);


    const handleRequestAccepted = useCallback(() => {
        const uid = auth.currentUser?.uid;

        if (uid) {
            loadFriends(uid);
        }
    }, [loadFriends]);


    // =========================================================
    // FILTER FRIENDS (client-side, no database calls)
    // =========================================================

    const filteredFriends = useMemo(() => {
        const term = friendFilter.trim().toLowerCase();

        if (!term) {
            return friends;
        }

        return friends.filter((friend) =>
            [friend.displayName, friend.username]
                .some((value) => value?.toLowerCase().includes(term))
        );
    }, [friends, friendFilter]);


    // =========================================================
    // FIND PLAYERS (one-shot query on submit)
    // =========================================================

    async function handleSearch(event: React.FormEvent) {
        event.preventDefault();

        const term = search.trim().toLowerCase();

        if (!term) {
            return;
        }

        try {
            setSearching(true);
            setSearchError(null);

            const snapshot = await getDocs(
                query(
                    collection(db, "users"),
                    orderBy("username"),
                    where("username", ">=", term),
                    where("username", "<=", term + "\uf8ff"),
                    limit(10)
                )
            );

            const currentUserId = auth.currentUser?.uid;

            setUsers(
                snapshot.docs
                    .map((userDoc) => ({ uid: userDoc.id, ...userDoc.data() } as UserProfile))
                    .filter((user) => user.uid !== currentUserId)
            );

            setSearchedTerm(term);
        } catch (error) {
            setSearchError(error instanceof Error ? error.message : "Failed to search users");
            setUsers([]);
        } finally {
            setSearching(false);
        }
    }


    const friendIds = useMemo(
        () => new Set(friends.map((friend) => friend.uid)),
        [friends]
    );


    return (
        <main className="relative min-h-[calc(100vh-130px)] overflow-hidden px-4 py-10 text-white">

            {/* BACKGROUND */}
            <div className="pointer-events-none fixed inset-0">
                <div className="absolute -left-24 top-20 h-[500px] w-[500px] rounded-full bg-pink-500/10 blur-[150px]" />
                <div className="absolute -right-24 top-40 h-[500px] w-[500px] rounded-full bg-purple-500/10 blur-[150px]" />
                <div className="absolute bottom-0 left-1/2 h-[400px] w-[400px] -translate-x-1/2 rounded-full bg-fuchsia-500/[0.05] blur-[140px]" />
            </div>


            <div className="relative z-10 mx-auto max-w-5xl">

                {/* ================================================= */}
                {/* HEADER + TABS */}
                {/* ================================================= */}

                <section className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-xs font-black uppercase tracking-[0.35em] text-pink-300/55">
                            Social
                        </p>

                        <h1 className="mt-2 text-4xl font-black text-white sm:text-5xl">
                            Friends
                        </h1>
                    </div>

                    <div
                        role="tablist"
                        aria-label="Friends sections"
                        className="flex w-full gap-1 rounded-2xl border border-white/10 bg-black/40 p-1 backdrop-blur-xl sm:w-auto"
                    >
                        <TabButton active={tab === "friends"} onClick={() => setTab("friends")}>
                            Friends
                            {!friendsLoading && (
                                <span className="text-white/35">{friends.length}</span>
                            )}
                        </TabButton>

                        <TabButton active={tab === "requests"} onClick={() => setTab("requests")}>
                            Requests
                            {requestCount > 0 && (
                                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-pink-500 px-1.5 text-[10px] font-black text-white shadow-[0_0_12px_rgba(236,72,153,0.6)]">
                                    {requestCount > 99 ? "99+" : requestCount}
                                </span>
                            )}
                        </TabButton>

                        <TabButton active={tab === "find"} onClick={() => setTab("find")}>
                            Find Players
                        </TabButton>
                    </div>
                </section>


                {/* Incoming draft challenges (renders nothing when empty) */}
                <div className="mt-6">
                    <DraftChallengesPanel />
                </div>


                {/* ================================================= */}
                {/* FRIENDS TAB */}
                {/* ================================================= */}

                {tab === "friends" && (
                    <section className="mt-6">

                        <FilterInput
                            value={friendFilter}
                            onChange={setFriendFilter}
                            placeholder="Search your friends"
                        />

                        <div className="mt-5">
                            {friendsLoading ? (
                                <CenteredNote>
                                    <div className="mx-auto h-3 w-3 animate-pulse rounded-full bg-purple-400 shadow-[0_0_15px_rgba(192,132,252,0.8)]" />
                                    <p className="mt-4 text-sm font-semibold text-white/35">Loading friends...</p>
                                </CenteredNote>
                            ) : friends.length === 0 ? (
                                <CenteredNote>
                                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-purple-400/20 bg-purple-500/10 text-2xl">
                                        👥
                                    </div>
                                    <p className="mt-4 font-black text-white/55">Your squad is empty</p>
                                    <button
                                        type="button"
                                        onClick={() => setTab("find")}
                                        className="mt-4 cursor-pointer rounded-xl border border-pink-400/25 bg-pink-500/10 px-4 py-2.5 text-xs font-black text-pink-100 transition hover:-translate-y-0.5 hover:border-pink-400/50"
                                    >
                                        Find Players →
                                    </button>
                                </CenteredNote>
                            ) : filteredFriends.length === 0 ? (
                                <CenteredNote>
                                    <p className="text-sm text-white/40">
                                        No friends match &quot;{friendFilter}&quot;.
                                    </p>
                                </CenteredNote>
                            ) : (
                                <div className="grid gap-3 sm:grid-cols-2">
                                    {filteredFriends.map((friend) => (
                                        <div
                                            key={friend.uid}
                                            className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/40 p-3 backdrop-blur-xl transition hover:border-purple-400/30 hover:bg-purple-500/[0.05]"
                                        >
                                            <Link href={`/profile/${friend.uid}`} className="group min-w-0 flex-1">
                                                <PlayerIdentity user={friend} />
                                            </Link>

                                            <ChallengeFriendButton targetUser={friend} />
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                    </section>
                )}


                {/* ================================================= */}
                {/* REQUESTS TAB */}
                {/* ================================================= */}

                {tab === "requests" && (
                    <section className="mt-6">
                        <FriendRequestsPanel
                            onAccepted={handleRequestAccepted}
                            onCountChange={setRequestCount}
                        />
                    </section>
                )}


                {/* ================================================= */}
                {/* FIND PLAYERS TAB */}
                {/* ================================================= */}

                {tab === "find" && (
                    <section className="mt-6">

                        <SearchBar
                            query={search}
                            setQuery={setSearch}
                            onSubmit={handleSearch}
                            placeholder="Search players by username"
                            ariaLabel="Search players by username"
                            buttonText="Search"
                        />

                        {searching && (
                            <div className="mt-5 flex items-center gap-3 text-sm text-white/40">
                                <div className="h-2 w-2 animate-pulse rounded-full bg-pink-400 shadow-[0_0_10px_rgba(244,114,182,0.8)]" />
                                Searching players...
                            </div>
                        )}

                        {searchError && (
                            <div className="mt-5 rounded-2xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-200">
                                {searchError}
                            </div>
                        )}

                        {!searching && !searchError && searchedTerm && users.length === 0 && (
                            <p className="mt-5 text-sm text-white/35">
                                No players found matching &quot;{searchedTerm}&quot;.
                            </p>
                        )}

                        {users.length > 0 && (
                            <div className="mt-5 grid gap-3">
                                {users.map((user) => (
                                    <div
                                        key={user.uid}
                                        className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/40 p-3 backdrop-blur-xl transition hover:border-pink-400/30 hover:bg-pink-500/[0.05]"
                                    >
                                        <Link href={`/profile/${user.uid}`} className="group min-w-0 flex-1">
                                            <PlayerIdentity user={user} />
                                        </Link>

                                        {friendIds.has(user.uid) ? (
                                            <span className="shrink-0 rounded-xl border border-emerald-400/20 bg-emerald-500/10 px-3 py-2 text-xs font-black text-emerald-200/80">
                                                Friends
                                            </span>
                                        ) : (
                                            <AddFriendButton targetUser={user} />
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}

                    </section>
                )}

            </div>
        </main>
    );
}


// =============================================================
// PIECES
// =============================================================

function displayNameOf(user: UserProfile) {
    return user.displayName || user.username || "Unnamed Player";
}


function TabButton({
                       active,
                       onClick,
                       children,
                   }: {
    active: boolean;
    onClick: () => void;
    children: React.ReactNode;
}) {
    return (
        <button
            type="button"
            role="tab"
            aria-selected={active}
            onClick={onClick}
            className={`
                flex
                flex-1
                cursor-pointer
                items-center
                justify-center
                gap-2
                whitespace-nowrap
                rounded-xl
                px-4
                py-2.5
                text-sm
                font-black
                transition
                sm:flex-none
                ${
                    active
                        ? "bg-gradient-to-r from-pink-600 to-purple-600 text-white shadow-[0_0_18px_rgba(236,72,153,0.25)]"
                        : "text-white/55 hover:bg-white/[0.05] hover:text-white"
                }
            `}
        >
            {children}
        </button>
    );
}


function FilterInput({
                         value,
                         onChange,
                         placeholder,
                     }: {
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
}) {
    return (
        <div className="flex items-center gap-3 rounded-2xl border border-pink-500/20 bg-black/40 px-4 py-3 shadow-[0_0_20px_rgba(236,72,153,0.08)] backdrop-blur-xl transition focus-within:border-pink-500/50">
            <span aria-hidden className="text-white/35">🔎</span>

            <input
                type="search"
                value={value}
                onChange={(event) => onChange(event.target.value)}
                placeholder={placeholder}
                aria-label={placeholder}
                className="w-full bg-transparent text-sm font-semibold text-white outline-none placeholder:text-white/30"
            />

            {value && (
                <button
                    type="button"
                    onClick={() => onChange("")}
                    className="cursor-pointer text-xs font-black text-white/35 transition hover:text-white"
                >
                    Clear
                </button>
            )}
        </div>
    );
}


function CenteredNote({
                          children,
                      }: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex min-h-[190px] items-center justify-center rounded-3xl border border-dashed border-white/10 bg-black/20 text-center">
            <div>{children}</div>
        </div>
    );
}


function PlayerIdentity({
                            user,
                        }: {
    user: UserProfile;
}) {
    const displayName = displayNameOf(user);

    // Only show @username when it adds something beyond the display name.
    const showHandle =
        user.username &&
        user.username.toLowerCase() !== displayName.toLowerCase();

    return (
        <div className="flex min-w-0 items-center gap-3">
            <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-pink-400/25 bg-black/50">
                {user.photoURL ? (
                    <Image
                        src={user.photoURL}
                        alt={displayName}
                        fill
                        className="object-cover"
                    />
                ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-pink-500/10 to-purple-500/10 text-sm font-black text-pink-300">
                        {displayName[0]?.toUpperCase() ?? "?"}
                    </div>
                )}
            </div>

            <div className="min-w-0">
                <p className="truncate font-black text-white transition group-hover:text-pink-100">
                    {displayName}
                </p>

                {showHandle && (
                    <p className="mt-0.5 truncate text-xs font-semibold text-white/30">
                        @{user.username}
                    </p>
                )}
            </div>
        </div>
    );
}
