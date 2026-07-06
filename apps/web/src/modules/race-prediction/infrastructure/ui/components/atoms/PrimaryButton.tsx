interface PrimaryButtonProps {
  label: string;
  onClick: () => void;
}

export const PrimaryButton = ({ label, onClick }: PrimaryButtonProps) => (
  <button
    type="button"
    onClick={onClick}
    className="mt-5 h-13 w-full cursor-pointer rounded-[14px] bg-orange font-display text-base font-extrabold text-white shadow-[0_7px_18px_rgba(250,70,22,0.30)] hover:bg-orange-strong"
  >
    {label}
  </button>
);
