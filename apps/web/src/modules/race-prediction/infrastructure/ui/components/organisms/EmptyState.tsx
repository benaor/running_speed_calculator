export const EmptyState = () => (
  <div className="flex min-h-115 flex-col items-center justify-center rounded-[20px] border-[1.5px] border-dashed border-[#dbd4c7] bg-white px-7.5 py-10 text-center">
    <div className="h-20.5 w-20.5 -rotate-45 rounded-full border-[7px] border-[#ede7dc] border-t-orange" />
    <h3 className="mt-6.5 font-display text-[22px] font-extrabold tracking-[-0.01em]">
      Ton temps prédit apparaîtra ici
    </h3>
    <p className="mt-2.5 max-w-85 text-sm leading-[1.55] text-[#6b6459]">
      Renseigne une course récente et ta distance cible, puis lance le calcul pour obtenir tes
      allures et ton plan kilomètre par kilomètre.
    </p>
  </div>
);
