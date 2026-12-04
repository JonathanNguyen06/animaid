"use client";

import type { ReactNode } from "react";
import StarBorder from "@/app/components/StarBorder";

type UStarBorderProps = {
    enabled: boolean;
    children: ReactNode;
    className?: string;
    radius?: number;
};

export default function UStarBorder({
                                        enabled,
                                        children,
                                        className = "relative h-full w-full",
                                        radius = 24,
                                    }: UStarBorderProps) {
    if (!enabled) {
        return <>{children}</>;
    }

    return (
        <div className={`relative ${className}`}>
            {/* ACTUAL CHARACTER CARD */}
            <div className="relative h-full w-full">
                {children}
            </div>

            {/* STAR BORDER OVERLAY */}
            <div
                className="
                    pointer-events-none
                    absolute
                    inset-0
                    z-50
                    overflow-visible
                "
            >
                <StarBorder
                    as="div"
                    className="
                        !absolute
                        !inset-0
                        !m-0
                        !h-full
                        !w-full
                        !p-0
                        !px-0
                        !py-0
                    "
                    style={{
                        position: "absolute",
                        inset: 0,
                        width: "100%",
                        height: "100%",
                        padding: 0,
                    }}
                    color="#ffffff"
                    trailColor="#ec4899"
                    duration={8}
                    direction="clockwise"
                    stars={4}
                    trailLength={0.8}
                    thickness={2.5}
                    radius={radius}
                    glow={0.9}
                    hover="brighten"
                    sparkle
                    clickPulse
                    theme="dark"
                    backgroundColor="transparent"
                    textColor="transparent"
                    borderColor="transparent"
                >
                    <div className="h-full w-full" />
                </StarBorder>
            </div>
        </div>
    );
}