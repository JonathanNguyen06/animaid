"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@/lib/firebase";

function StatCard({
                      label,
                      value,
                      description,
                  }: {
    label: string;
    value?: number;
    description: string;
}) {
    return (
        <div className="rounded-3xl border border-pink-500/20 bg-pink-500/10 p-6 shadow-[0_0_30px_rgba(236,72,153,0.08)]">
            <p className="text-xs font-black uppercase tracking-widest text-pink-300/60">
                {label}
            </p>

            <p className="mt-3 text-5xl font-black text-white">
                {value?.toLocaleString() ?? "—"}
            </p>

            <p className="mt-2 text-sm text-white/40">
                {description}
            </p>
        </div>
    );
}

export default function AdminPage() {
    type AdminStats = {
        userCount: number;
        newUsers24h: number;
        newUsers7d: number;
        verifiedUsers: number;
        disabledUsers: number;
    };

    const [stats, setStats] =
        useState<AdminStats | null>(null);

    const [loading, setLoading] =
        useState(true);

    const [forbidden, setForbidden] =
        useState(false);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(
            auth,
            async (user) => {
                if (!user) {
                    setForbidden(true);
                    setLoading(false);
                    return;
                }

                try {
                    const token =
                        await user.getIdToken();

                    const response = await fetch(
                        "/api/admin/user-count",
                        {
                            headers: {
                                Authorization:
                                    `Bearer ${token}`,
                            },
                        }
                    );

                    if (!response.ok) {
                        setForbidden(true);
                        return;
                    }

                    const data =
                        await response.json();

                    setStats(data);
                } catch (error) {
                    console.error(error);
                    setForbidden(true);
                } finally {
                    setLoading(false);
                }
            }
        );

        return unsubscribe;
    }, []);

    if (loading) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-black text-white">
                Loading...
            </main>
        );
    }

    if (forbidden) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-black">
                <p className="text-lg font-bold text-red-400">
                    Access denied.
                </p>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-black px-6 py-12 text-white">
            <div className="mx-auto max-w-6xl">
                <p className="text-xs font-black uppercase tracking-[0.3em] text-pink-400/60">
                    AnimAid
                </p>

                <h1 className="mt-2 text-4xl font-black">
                    Admin Dashboard
                </h1>

                <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <StatCard
                        label="Registered Users"
                        value={stats?.userCount}
                        description="Total Firebase accounts"
                    />

                    <StatCard
                        label="New Users"
                        value={stats?.newUsers24h}
                        description="Last 24 hours"
                    />

                    <StatCard
                        label="New This Week"
                        value={stats?.newUsers7d}
                        description="Last 7 days"
                    />
                </div>
            </div>
        </main>
    );
}