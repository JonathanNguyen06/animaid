"use client";

import {
    useEffect,
    useRef,
    useState,
} from "react";

export function RollingPower({
                                 value,
                             }: {
    value: number;
}) {
    const [
        displayed,
        setDisplayed,
    ] = useState(value);

    const displayedRef =
        useRef(value);

    useEffect(() => {
        const from =
            displayedRef.current;

        if (from === value) {
            return;
        }

        const start =
            performance.now();

        const duration =
            650;

        let frame = 0;

        function animate(
            now: number
        ) {
            const progress =
                Math.min(
                    1,
                    (now - start) /
                    duration
                );

            const eased =
                1 -
                Math.pow(
                    1 - progress,
                    3
                );

            const nextValue =
                Math.round(
                    from +
                    (
                        value -
                        from
                    ) *
                    eased
                );

            displayedRef.current =
                nextValue;

            setDisplayed(
                nextValue
            );

            if (progress < 1) {
                frame =
                    requestAnimationFrame(
                        animate
                    );
            }
        }

        frame =
            requestAnimationFrame(
                animate
            );

        return () =>
            cancelAnimationFrame(
                frame
            );
    }, [
        value,
    ]);

    return (
        <span className="tabular-nums">
            {displayed}
        </span>
    );
}