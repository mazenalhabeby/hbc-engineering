/**
 * Decorative looping background video. It starts with preload="none" and is
 * loaded/played only while visible – see <BackgroundVideoController />.
 */
export default function BackgroundVideo({ src, poster }: { src: string; poster: string }) {
  return (
    <video
      src={src}
      poster={poster}
      data-bg=""
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
    />
  );
}
