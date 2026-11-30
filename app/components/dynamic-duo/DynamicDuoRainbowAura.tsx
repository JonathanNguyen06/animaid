import styles from "./DynamicDuoRainbowAura.module.css"

export default function DynamicDuoRainbowAura() {
    return (
        <div
            className="
                pointer-events-none
                absolute
                -inset-[3px]
                z-0
                rounded-[1.65rem]
            "
        >
            <div
                className={`
                    absolute
                    inset-0
                    rounded-[1.65rem]
                    ${styles.rainbowBorder}
                `}
            />

            <div
                className={`
                    absolute
                    inset-0
                    rounded-[1.65rem]
                    ${styles.rainbowGlow}
                `}
            />
        </div>
    );
}