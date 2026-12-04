"use client";

export default function GlobalError({
  error,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  console.error(error.digest ?? error);
  return (
    <html lang="es-EC">
      <body className="min-h-dvh flex items-center justify-center p-4 bg-[#E8E2D8] text-zinc-900">
        <div className="max-w-md text-center space-y-4">
          <p className="text-xs tracking-[0.2em] uppercase">error</p>
          <h1 className="text-4xl font-black">Algo falló</h1>
          <p className="text-sm text-zinc-600">
            El layout de la app se detuvo. Reintentar recarga Hoy.
          </p>
          <button
            type="button"
            className="rounded-full bg-red-700 text-white px-4 py-2 text-sm"
            onClick={() => {
              // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- recarga dura tras error de layout
              window.location.assign("/hoy");
            }}
          >
            Reintentar
          </button>
        </div>
      </body>
    </html>
  );
}
