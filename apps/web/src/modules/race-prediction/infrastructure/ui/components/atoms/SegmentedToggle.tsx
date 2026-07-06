interface SegmentedToggleProps {
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
}

export const SegmentedToggle = ({ options, value, onChange }: SegmentedToggleProps) => (
  <div className="grid grid-cols-2 gap-1.5 rounded-[13px] bg-[#f1ece4] p-1.5">
    {options.map((option) => {
      const active = option.value === value;
      return (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          className={`h-10 cursor-pointer rounded-[9px] text-[13px] font-semibold ${active ? "bg-ink text-white" : "bg-transparent text-[#6b6459]"}`}
        >
          {option.label}
        </button>
      );
    })}
  </div>
);
