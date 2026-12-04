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
};

export default function GradeEffectWrap({
                                            grade,
                                            children,
                                            className = "relative h-full w-full",
                                            radius = 24,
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