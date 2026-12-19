import Image from "next/image";
import { Sparkles } from "lucide-react";

type Props = {
  src?: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
};

/** Square product image with a soft placeholder when no photo exists. */
export function ProductImage({ src, alt, sizes, priority, className = "" }: Props) {
  if (!src) {
    return (
      <div className={`flex h-full w-full items-center justify-center bg-blush text-rose/40 ${className}`} aria-label={alt} role="img">
        <Sparkles className="h-10 w-10" aria-hidden />
      </div>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      unoptimized={src.endsWith(".svg")}
      className={`object-cover ${className}`}
    />
  );
}
