"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";

export type SplitGalleryImage = {
  alt: string;
  src: string;
};

type SplitScrollGalleryImagesProps = {
  images: SplitGalleryImage[];
};

const easeEditorial = [0.22, 1, 0.36, 1] as const;

/** Row-major grid: stagger by row + slight column offset */
function revealDelay(index: number) {
  const row = Math.floor(index / 2);
  const column = index % 2;
  return row * 0.06 + column * 0.03;
}

export function SplitScrollGalleryImages({
  images,
}: SplitScrollGalleryImagesProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="grid w-full grid-cols-2 gap-0 overflow-hidden">
      {images.map((img, index) => (
        <motion.figure
          className="group relative aspect-4/5 min-h-[200px] isolate overflow-hidden bg-muted"
          initial={{
            opacity: prefersReducedMotion ? 1 : 0,
            y: prefersReducedMotion ? 0 : 24,
          }}
          key={`${img.src}-${index.toString()}`}
          transition={{
            delay: prefersReducedMotion ? 0 : revealDelay(index),
            duration: prefersReducedMotion ? 0 : 0.45,
            ease: easeEditorial,
          }}
          viewport={{ amount: 0.15, once: true }}
          whileInView={{ opacity: 1, y: 0 }}
        >
          <motion.div
            className="absolute inset-0 size-full scale-[1.02] will-change-transform"
            transition={{ duration: 0.55, ease: easeEditorial }}
            whileHover={
              prefersReducedMotion
                ? undefined
                : {
                    scale: 1.06,
                  }
            }
          >
            <Image
              alt={img.alt}
              className="object-cover grayscale transition-[filter] duration-[550ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:grayscale-0"
              fill
              sizes="33vw"
              src={img.src}
            />
          </motion.div>
        </motion.figure>
      ))}
    </div>
  );
}
