import Image from "next/image";
import portrait from "@/assets/commissioner.jpg";
import { commissioner } from "@/lib/site";

/** Official portrait of the Tour Commissioner, cropped to the 4:5 frame used for members. */
export function CommissionerPortrait({ className = "" }: { className?: string }) {
  return (
    <div className={`relative aspect-[4/5] overflow-hidden bg-surface-2 ${className}`}>
      <Image
        src={portrait}
        alt={`${commissioner.name}, ${commissioner.title}`}
        placeholder="blur"
        fill
        sizes="(min-width: 768px) 33vw, 100vw"
        // the subject sits left of centre in the landscape original
        className="object-cover object-[42%_center]"
      />
    </div>
  );
}
