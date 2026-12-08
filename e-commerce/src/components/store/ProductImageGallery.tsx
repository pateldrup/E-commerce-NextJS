"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function ProductImageGallery({
  images,
  productName,
}: {
  images: string[];
  productName: string;
}) {
  const safeImages = images.length > 0 ? images : ["/images/products/home.svg"];
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <div className="space-y-3">
      {/* Mobile swipeable gallery */}
      <div className="sm:hidden">
        <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2">
          {safeImages.map((img, idx) => (
            <div
              key={`${img}-mob-${idx}`}
              className="relative aspect-[4/5] w-full shrink-0 snap-center overflow-hidden border border-border bg-[#EAEAEA] dark:bg-secondary"
            >
              <Image
                src={img}
                alt={`${productName} image ${idx + 1}`}
                fill
                sizes="100vw"
                className="object-cover"
                preload={idx === 0}
              />
            </div>
          ))}
        </div>
        {safeImages.length > 1 && (
          <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
            {safeImages.map((img, idx) => (
              <button
                key={`${img}-mobthumb-${idx}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`View image ${idx + 1}`}
                className={cn(
                  "relative h-16 w-14 shrink-0 overflow-hidden border bg-[#EAEAEA] dark:bg-secondary",
                  idx === activeIndex ? "border-foreground" : "border-border opacity-70"
                )}
              >
                <Image
                  src={img}
                  alt={`${productName} thumbnail ${idx + 1}`}
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Desktop Studio Layout (Screenshot 2 Top-Right): Large Image Left + Vertical Thumbnails Right */}
      <div className="hidden gap-4 sm:flex sm:items-start">
        <div className="group relative aspect-[4/5] flex-1 overflow-hidden border border-border bg-[#EAEAEA] dark:bg-secondary">
          <Image
            src={safeImages[activeIndex] ?? safeImages[0]}
            alt={productName}
            fill
            sizes="(max-width: 1024px) 100vw, 48vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            preload
          />
        </div>

        <div className="flex w-18 shrink-0 flex-col gap-3 lg:w-20">
          {safeImages.slice(0, 5).map((img, idx) => {
            const selected = idx === activeIndex;
            return (
              <button
                key={`${img}-thumb-${idx}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`View image ${idx + 1}`}
                aria-pressed={selected}
                className={cn(
                  "relative aspect-[4/5] w-full cursor-pointer overflow-hidden border bg-[#EAEAEA] dark:bg-secondary transition",
                  selected
                    ? "border-foreground ring-1 ring-foreground"
                    : "border-border opacity-65 hover:opacity-100"
                )}
              >
                <Image
                  src={img}
                  alt={`${productName} thumbnail ${idx + 1}`}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
