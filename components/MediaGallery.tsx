import { SectionHeading } from "./SectionHeading";
import { Img } from "./Img";
import type { ProfileImage } from "@/data/schema";

export function MediaGallery({ images }: { images: ProfileImage[] }) {
  if (!images.length) return null;
  return (
    <section>
      <SectionHeading eyebrow="Gallery" title="Through the years" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {images.map((im, i) => (
          <figure key={i} className="gilded group relative overflow-hidden rounded-2xl bg-white/[0.02]">
            <Img
              src={im.url}
              alt={im.alt ?? im.caption ?? ""}
              className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
            />
            {im.caption && (
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-3 py-2.5 text-[11px] leading-snug text-champagne/85">
                {im.caption}
              </figcaption>
            )}
          </figure>
        ))}
      </div>
    </section>
  );
}
