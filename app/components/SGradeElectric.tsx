"use client";

import type { ReactNode } from "react";
import ElectricBorder from "@/app/components/ElectricBorder";

type SGradeElectricProps = {
    enabled: boolean;
    children: ReactNode;
    className?: string;
    radius?: number;
};

export default function SGradeElectric({
                                           enabled,
                                           children,
                                           className = "relative h-full w-full",
                                           radius = 24,
                                       }: SGradeElectricProps) {
    if (!enabled) {
        return <>{children}</>;
    }

    return (
        <ElectricBorder
            className={className}
            color="#7df9ff"
            speed={1.15}
            chaos={0.95}
            spread={0.65}
            strands={3}
            thickness={0.8}
            borderRadius={radius}
        >
            {children}
        </ElectricBorder>
    );
}