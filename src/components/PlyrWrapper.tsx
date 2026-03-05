"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import "plyr-react/plyr.css";

const Plyr = dynamic(() => import("plyr-react").then((mod) => mod.Plyr), { ssr: false }) as any;

const plyrOptions = {
    controls: [
        "play-large",
        "play",
        "progress",
        "current-time",
        "mute",
        "volume",
        "captions",
        "settings",
        "pip",
        "airplay",
        "fullscreen",
    ],
    settings: ["captions", "quality", "speed"],
    quality: { default: 1080, options: [1080, 720, 480, 360] },
};

export function PlyrWrapper({ url, poster }: { url: string; poster?: string }) {
    const videoSource = {
        type: "video" as const,
        sources: [
            {
                src: url,
                type: "video/mp4",
            }
        ],
        poster,
    };

    return (
        <div className="plyr-container" style={{ width: "100%", height: "100%" }}>
            <Plyr
                source={videoSource}
                options={{ ...plyrOptions, ratio: '16:9' }}
            />
        </div>
    );
}
