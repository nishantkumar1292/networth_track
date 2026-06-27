import { SectionHeading } from "./SectionHeading";
import type { Person } from "@/data/schema";

type Video = NonNullable<Person["profile"]>["videos"][number];

export function VideoWall({ videos }: { videos: Video[] }) {
  if (!videos.length) return null;
  return (
    <section>
      <SectionHeading eyebrow="Watch" title="In their own words" />
      <div className="grid gap-5 sm:grid-cols-2">
        {videos.slice(0, 4).map((v) => (
          <figure key={v.youtubeId} className="gilded overflow-hidden rounded-2xl">
            <div className="aspect-video w-full bg-black">
              <iframe
                className="h-full w-full"
                src={`https://www.youtube-nocookie.com/embed/${v.youtubeId}`}
                title={v.title ?? "Video"}
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
            {v.title && (
              <figcaption className="line-clamp-2 px-4 py-3 text-[13px] leading-snug text-champagne/85">{v.title}</figcaption>
            )}
          </figure>
        ))}
      </div>
    </section>
  );
}
