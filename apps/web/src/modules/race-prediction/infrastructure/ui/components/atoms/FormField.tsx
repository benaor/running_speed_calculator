interface FormFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  inputMode?: "decimal" | "numeric";
  mono?: boolean;
}

export const FormField = ({
  label,
  value,
  onChange,
  placeholder,
  error,
  inputMode = "decimal",
  mono = false,
}: FormFieldProps) => (
  <label className="mt-4 block">
    <span className="mb-1.5 block text-[12.5px] font-semibold text-[#3a352d]">{label}</span>
    <input
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      inputMode={inputMode}
      placeholder={placeholder}
      className={`h-11 w-full rounded-xl border border-[#ded8cd] bg-[#fbfaf8] px-3.5 text-[15px] text-ink outline-none focus:border-orange focus:bg-white ${mono ? "font-mono tracking-[0.02em]" : "font-sans"}`}
    />
    {error ? (
      <span className="mt-1.5 block text-xs font-medium text-[#c4361b]">{error}</span>
    ) : null}
  </label>
);
