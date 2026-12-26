/** Le temps du chargement : le champ et les lignes du registre, encore vides. */
export default function LibraryLoading() {
  return (
    <div aria-busy="true" className="mx-auto min-h-screen max-w-[1440px] px-5 pt-10 sm:px-8 lg:px-16 lg:pt-14">
      <div className="h-14 w-3/5 max-w-lg bg-muted motion-safe:animate-pulse lg:h-20" />
      <div className="mt-10 h-14 border-b-2 border-foreground/30" />
      <div className="mt-20">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="flex gap-6 border-t border-border py-7 dark:border-white/15">
            <div className="h-6 w-10 bg-muted" />
            <div className="h-6 flex-1 bg-muted" style={{ maxWidth: `${70 - (i % 3) * 14}%` }} />
          </div>
        ))}
      </div>
    </div>
  );
}
