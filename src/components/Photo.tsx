import type { CSSProperties, Ref } from "react";
import { preload as preloadImage } from "react-dom";
import type { Img } from "@/data/images";

type Props = {
  src: Img; alt: string; sizes: string; className?: string; position?: string;
  eager?: boolean; preload?: boolean; onLoad?: () => void; ref?: Ref<HTMLImageElement>; draggable?: boolean;
};

const url = (src: Img, w: number) => `/img/${src.id}-${w}.webp`;

/** Loads a photo ahead of time, at the width the page will need. */
export function warm(src: Img, sizes: string) {
  const i = new Image();
  i.sizes = sizes;
  i.srcset = src.widths.map((w) => `${url(src, w)} ${w}w`).join(", ");
}

/**
 * Serves the files made by scripts/images.mjs, already resized and compressed, straight from the CDN.
 * The browser picks a width from srcset, so Vercel Image Optimization is never called.
 */
export function Photo({ src, alt, sizes, className, position, eager, preload, onLoad, ref, draggable }: Props) {
  const srcSet = src.widths.map((w) => `${url(src, w)} ${w}w`).join(", ");
  const fallback = url(src, src.widths[Math.min(1, src.widths.length - 1)]);
  if (preload) preloadImage(fallback, { as: "image", imageSrcSet: srcSet, imageSizes: sizes, fetchPriority: "high" });
  const style: CSSProperties = { objectPosition: position };
  if (src.blur) Object.assign(style, { backgroundImage: `url("${src.blur}")`, backgroundSize: "cover", backgroundPosition: position ?? "center" });
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img ref={ref} src={fallback} srcSet={srcSet} sizes={sizes} width={src.width} height={src.height} alt={alt} draggable={draggable}
      loading={preload || eager ? "eager" : "lazy"} fetchPriority={preload ? "high" : undefined} decoding="async" onLoad={onLoad} className={className} style={style} />
  );
}
