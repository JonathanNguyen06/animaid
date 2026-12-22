import type { ReactNode } from "react";
import { FlameWrap } from "@/app/components/canvasui/FlameWrap";

type SPlusFlameProps = {
    enabled: boolean;
    children: ReactNode;
    className?: string;
    radius?: number;
    height?: number;
};

export default function SPlusFlame({
                                       enabled,
                                       children,
                                       className = "relative h-full w-full",
                                       radius = 16,
                                       height = 68,
                                   }: SPlusFlameProps) {
    if (!enabled) {
        return <>{children}</>;
    }

    return (
        <FlameWrap
            className={className}
            intensity={0.5}
            height={height}
            smoke={0.45}
            speed={1.05}
            radius={radius}
            rim={2.5}
            melt={4.5}
            ember={2}
            scorch={0}
            sparks={0.45}
            sparkSize={1.4}
            sparkDensity={1}
            sparkSpeed={0.9}
            spread={8}
            scale={0.75}
            distortion={0}
            turbulence={0.5}
            turbulenceScale={0.5}
            turbulenceReach={25}
            color={[1, 0.565, 0]}
        >
            {children}
        </FlameWrap>
    );
}