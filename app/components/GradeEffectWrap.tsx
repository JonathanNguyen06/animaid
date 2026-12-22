"use client";

import type { ReactNode } from "react";
import SPlusFlame from "@/app/components/SPlusFlame";
import SGradeElectric from "@/app/components/SGradeElectric";
import UStarBorder from "@/app/components/UStarBorder";

type GradeEffectWrapProps = {
    grade: string;
    children: ReactNode;
    className?: string;
    radius?: number;
    /** Shorter flames for small cards whose effect is clipped to their slot. */
    compact?: boolean;
};

export default function GradeEffectWrap({
                                            grade,
                                            children,
                                            className = "relative h-full w-full",
                                            radius = 24,
                                            compact = false,
                                        }: GradeEffectWrapProps) {
    if (grade === "U") {
        return (
            <UStarBorder
                enabled
                radius={radius}
                className={className}
            >
                {children}
            </UStarBorder>
        );
    }

    if (grade === "S+") {
        return (
            <SPlusFlame
                enabled
                radius={radius}
                height={compact ? 26 : undefined}
                className={className}
            >
                {children}
            </SPlusFlame>
        );
    }

    if (grade === "S") {
        return (
            <SGradeElectric
                enabled
                radius={radius}
                className={className}
            >
                {children}
            </SGradeElectric>
        );
    }

    return (
        <div className={className}>
            {children}
        </div>
    );
}