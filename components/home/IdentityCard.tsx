import Image from "next/image";

/**
 * Carte d'identité du centre : les deux logos et le nom.
 *
 * Elle apparaît dans le hero, puis voyage jusqu'à la section « Qui sommes-nous ? »
 * (voir CreddaIdentityScene). Le même composant sert aux deux endroits pour que
 * le passage de l'un à l'autre soit invisible.
 *
 * `data-focus` (« credda » | « ulpgl ») met en valeur l'un des deux logos.
 */
export default function IdentityCard({ className = "", ...rest }: React.ComponentPropsWithRef<"div">) {
  return (
    <div
      {...rest}
      className={`group/id flex items-center gap-3 rounded-md border border-border/60 bg-background/85 p-3 shadow-lg backdrop-blur-xl md:gap-4 md:p-4 ${className}`}
    >
      <div className="relative h-10 w-10 rounded-full transition-all duration-500 group-data-[focus=credda]/id:scale-110 group-data-[focus=credda]/id:ring-4 group-data-[focus=credda]/id:ring-primary/40 md:h-12 md:w-12">
        <Image src="/logocredda.png" alt="CREDDA" fill sizes="48px" className="object-contain" />
      </div>
      <div className="h-6 w-px bg-border md:h-8" />
      <div className="relative h-10 w-10 rounded-full transition-all duration-500 group-data-[focus=ulpgl]/id:scale-110 group-data-[focus=ulpgl]/id:ring-4 group-data-[focus=ulpgl]/id:ring-primary/40 md:h-12 md:w-12">
        <Image src="/logoulpgl.webp" alt="ULPGL" fill sizes="48px" className="object-contain" />
      </div>
      <div className="ml-1 flex flex-col md:ml-2">
        <span className="text-base font-bold leading-none tracking-tight text-foreground md:text-lg">CREDDA</span>
        <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">ULPGL GOMA</span>
      </div>
    </div>
  );
}
