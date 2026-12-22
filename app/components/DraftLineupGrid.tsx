"use client";

import type { ReactNode } from "react";

import DraftPickCard, {
    type DraftPickCardData,
} from "@/app/components/DraftPickCard";

import {
    draftPositions,
    getPositionIcon,
} from "@/data/draftLogic";


/**
 * The standard lineup slot used by every draft mode: a rounded box with the
 * position label on top and the character card underneath.
 */
export function DraftLineupSlot({
                                    position,
                                    children,
                                    filled = true,
                                }: {
    position: string;
    children?: ReactNode;
    filled?: boolean;
}) {
    return (
        <div
            className={`
                relative
                min-h-[325px]
                rounded-3xl
                border-2
                p-3
                ${
                    filled
                        ? "border-pink-500/30 bg-black/40 backdrop-blur-xl"
                        : "border-dashed border-pink-500/20 bg-black/20"
                }
            `}
        >
            <p className="text-sm font-bold uppercase tracking-widest text-pink-300/60">
                {getPositionIcon(position as (typeof draftPositions)[number])} {position}
            </p>

            {children}
        </div>
    );
}


/**
 * Read-only lineup in the same grid every draft mode uses
 * (2 columns on tablet, 4 on desktop, in position order).
 */
export default function DraftLineupGrid({
                                            picks,
                                            showEmptySlots = false,
                                        }: {
    picks: DraftPickCardData[];
    showEmptySlots?: boolean;
}) {
    return (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {draftPositions.map((position) => {
                const pick = picks.find((p) => p.position === position);

                if (!pick) {
                    return showEmptySlots ? (
                        <DraftLineupSlot key={position} position={position} filled={false}>
                            <div className="mt-8 text-center text-sm font-semibold text-pink-300/40">
                                Empty
                            </div>
                        </DraftLineupSlot>
                    ) : null;
                }

                return (
                    <DraftLineupSlot key={position} position={position}>
                        <DraftPickCard pick={pick} className="mt-3 h-[255px]" />
                    </DraftLineupSlot>
                );
            })}
        </div>
    );
}
