/**
 * Attente entre deux pages : un filet vert en haut de l'écran. Il ne cache
 * jamais le contenu, contrairement à l'ancien écran de chargement.
 */
export default function GlobalLoader() {
  return (
    <div role="status" aria-label="CREDDA" className="min-h-screen">
      <div className="fixed inset-x-0 top-0 z-[999] h-1 overflow-hidden bg-primary/15">
        <div className="page-loading-bar h-full w-2/5 bg-primary" />
      </div>
    </div>
  );
}
