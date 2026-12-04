import { Field } from "./forms";

type PickerProps = Omit<Parameters<typeof Field>[0], "type">;
export function DatePicker(props: PickerProps) {
  return <Field {...props} type="date" />;
}
export function TimePicker(props: PickerProps) {
  return <Field {...props} type="time" />;
}
export function DateTimePicker(props: PickerProps) {
  return <Field {...props} type="datetime-local" />;
}
