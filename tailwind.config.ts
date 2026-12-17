import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";
import { colors as brandColors, hexToRgbChannels, photoOverlayOpacity } from "./lib/brand.ts";

// Every colour token becomes CSS variables on :root, and the Tailwind
// colour reads the variable, so changing lib/brand.ts recolours the site.
const brand = Object.fromEntries(
    Object.keys(brandColors).map((name) => [name, `rgb(var(--${name}-rgb) / <alpha-value>)`])
) as Record<keyof typeof brandColors, string>;

const brandVariables = plugin(({ addBase }) => {
    addBase({
        ":root": {
            ...Object.fromEntries(
                Object.entries(brandColors).flatMap(([name, hex]) => [
                    [`--${name}`, hex],
                    [`--${name}-rgb`, hexToRgbChannels(hex)],
                ])
            ),
            "--photo-overlay-opacity": String(photoOverlayOpacity),
        },
    });
});

const v = (name: keyof typeof brandColors) => `var(--${name})`;

const config: Config = {
    content: [
        "./pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./components/**/*.{js,ts,jsx,tsx,mdx}",
        "./app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                ...brand,
                primary: "var(--primary-color)",
                secondary: "var(--secondary-color)",
                background: "var(--background-color)",
                accent: "var(--accent-color)",
            },
            fontFamily: {
                display: ["var(--font-display)", "Marcellus", "Georgia", "serif"],
                sans: ["var(--font-sans)", "Manrope", "system-ui", "Arial", "sans-serif"],
            },
            fontSize: {
                display: ["56px", { lineHeight: "1.05" }],
                "heading-1": ["38px", { lineHeight: "1.1" }],
                "heading-2": ["26px", { lineHeight: "1.2" }],
                body: ["16px", { lineHeight: "1.5" }],
                small: ["14px", { lineHeight: "1.45" }],
                label: ["12px", { lineHeight: "1.3" }],
            },
            borderRadius: {
                sm: "6px",
                md: "12px",
                pill: "999px",
            },
            typography: {
                DEFAULT: {
                    css: {
                        "--tw-prose-body": v("forest"),
                        "--tw-prose-headings": v("forest"),
                        "--tw-prose-lead": v("ink-soft"),
                        "--tw-prose-links": v("forest"),
                        "--tw-prose-bold": v("forest"),
                        "--tw-prose-counters": v("label"),
                        "--tw-prose-bullets": v("sage"),
                        "--tw-prose-hr": v("line"),
                        "--tw-prose-quotes": v("forest"),
                        "--tw-prose-quote-borders": v("sage"),
                        "--tw-prose-captions": v("ink-soft"),
                        "--tw-prose-code": v("forest"),
                        "--tw-prose-th-borders": v("line"),
                        "--tw-prose-td-borders": v("line"),
                        fontSize: "16px",
                        lineHeight: "1.5",
                    },
                },
            },
        },
    },
    plugins: [
        require('@tailwindcss/typography'),
        brandVariables,
    ],
};
export default config;
