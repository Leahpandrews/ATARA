import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const EMPTY = "__none__";

// Reusable Radix Select wrapper that replaces native <select> elements.
// Handles empty-string values (Radix doesn't allow them) via a sentinel.
export default function SheetSelect({
  value,
  onChange,
  options,
  placeholder,
  triggerClassName,
}) {
  const handleChange = (v) => {
    onChange(v === EMPTY ? "" : v);
  };

  return (
    <Select value={value || EMPTY} onValueChange={handleChange}>
      <SelectTrigger className={`h-11 ${triggerClassName || ""}`}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value || EMPTY} value={o.value || EMPTY}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}