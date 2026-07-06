export const PageHeader = () => (
  <header className="mb-5.5 flex flex-wrap items-center justify-between gap-4">
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange shadow-[0_5px_14px_rgba(250,70,22,0.32)]">
        <div className="h-3.75 w-3.75 rounded-full border-[3.5px] border-white" />
      </div>
      <div>
        <div className="font-display text-[21px] font-black tracking-[-0.02em] leading-none">
          PACER
        </div>
        <div className="mt-0.75 text-xs text-[#6b6459]">
          Prédicteur d'allures &amp; plan de course
        </div>
      </div>
    </div>
    <div className="rounded-full bg-[#eae5db] px-3.5 py-2 text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#8a8275]">
      Modèle de Riegel · zones VMA
    </div>
  </header>
);
