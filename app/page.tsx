import React from "react";
import AuthGate from "@/app/components/AuthGate";
import HomeDashboard from "@/app/components/HomeDashboard";

export default function Home() {
    return (
        <AuthGate>
            <main className="relative min-h-[calc(100vh-130px)] overflow-hidden text-white">

                {/* BACKGROUND */}
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    <div className="absolute -left-24 top-10 h-[500px] w-[500px] rounded-full bg-pink-500/10 blur-[150px]" />
                    <div className="absolute -right-24 top-40 h-[500px] w-[500px] rounded-full bg-purple-500/10 blur-[150px]" />
                    <div className="absolute bottom-0 left-1/2 h-[450px] w-[450px] -translate-x-1/2 rounded-full bg-fuchsia-500/[0.06] blur-[140px]" />
                </div>

                <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-10 pb-20">
                    <HomeDashboard />
                </div>

            </main>
        </AuthGate>
    );
}
