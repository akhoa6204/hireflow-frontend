import { Checkbox, Field } from "../../components/ui";
import type { Entry, Value } from "./settings-model";

export function SettingsField({
  row,
  value,
  onChange,
}: {
  row: Entry;
  value: Value;
  onChange: (value: Value) => void;
}) {
  return row.dataType === "boolean" ? (
    <label className="flex items-center gap-2 text-sm">
      <Checkbox
        checked={Boolean(value)}
        onChange={(event) => onChange(event.target.checked)}
      />{" "}
      {row.description}
    </label>
  ) : (
    <Field
      label={row.description}
      required={false}
      type={
        row.isSensitive
          ? "password"
          : row.dataType === "number"
            ? "number"
            : "text"
      }
      min={row.dataType === "number" ? 1 : undefined}
      max={row.dataType === "number" ? 65535 : undefined}
      autoComplete={row.isSensitive ? "new-password" : "off"}
      value={value as string | number}
      placeholder={
        row.isSensitive && row.configured
          ? "Đã lưu · để trống để giữ nguyên"
          : undefined
      }
      onChange={(value) =>
        onChange(row.dataType === "number" && value ? Number(value) : value)
      }
    />
  );
}
