"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

type CrossfadeImageProps = Omit<ImageProps, "src" | "fill"> & { src: string };

const FADE_MS = 300;

/**
 * Fills its positioned parent. When `src` changes, the new image loads on top of the
 * old one and fades in, so swapping product colors never flashes blank.
 */
export default function CrossfadeImage({
  src,
  alt,
  ...imageProps
}: CrossfadeImageProps) {
  const [current, setCurrent] = useState(src);
  const [incoming, setIncoming] = useState<string | null>(null);
  const [incomingReady, setIncomingReady] = useState(false);

  // Derive state from the prop during render (React-supported pattern).
  if (src === current && incoming !== null) {
    setIncoming(null);
    setIncomingReady(false);
  } else if (src !== current && src !== incoming) {
    setIncoming(src);
    setIncomingReady(false);
  }

  const handleIncomingLoad = (loaded: string) => {
    setIncomingReady(true);
    window.setTimeout(() => {
      setCurrent(loaded);
      setIncoming((pending) => (pending === loaded ? null : pending));
      setIncomingReady(false);
    }, FADE_MS + 20);
  };

  return (
    <>
      <Image key={current} src={current} alt={alt} fill {...imageProps} />
      {incoming && (
        <div
          key={incoming}
          aria-hidden
          className={`absolute inset-0 transition-opacity ease-in-out ${
            incomingReady ? "opacity-100" : "opacity-0"
          }`}
          style={{ transitionDuration: `${FADE_MS}ms` }}
        >
          <Image
            src={incoming}
            alt=""
            fill
            {...imageProps}
            onLoad={() => handleIncomingLoad(incoming)}
          />
        </div>
      )}
    </>
  );
}
