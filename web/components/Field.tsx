// web/components/Field.tsx
import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import styles from "./Field.module.css";

interface FieldProps {
  label: string;
  name: string;
  error?: string;
  hint?: string;
  wide?: boolean;
}
interface ControlAttributes {
  id: string;
  name: string;
  "aria-invalid": boolean;
  "aria-describedby": string | undefined;
}

function Field({ label, name, error, hint, wide, children }: FieldProps & { children: (attributes: ControlAttributes) => ReactNode }) {
  const id = useId();
  const note = error ?? hint;
  return (
    <div className={`${styles.field} ${wide ? styles.wide : ""}`}>
      <label htmlFor={id}>{label}</label>
      {children({ id, name, "aria-invalid": Boolean(error), "aria-describedby": note ? `${id}-note` : undefined })}
      {note && (
        <p id={`${id}-note`} className={error ? styles.error : styles.hint}>
          {note}
        </p>
      )}
    </div>
  );
}

const pickFieldProps = <T extends FieldProps>({ label, name, error, hint, wide, ...rest }: T) => ({ field: { label, name, error, hint, wide }, rest });

export function TextField(props: FieldProps & Omit<InputHTMLAttributes<HTMLInputElement>, "name">) {
  const { field, rest } = pickFieldProps(props);
  return <Field {...field}>{(attributes) => <input {...rest} {...attributes} />}</Field>;
}
export function TextArea(props: FieldProps & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "name">) {
  const { field, rest } = pickFieldProps(props);
  return <Field {...field}>{(attributes) => <textarea {...rest} {...attributes} />}</Field>;
}
export function SelectField({ options, ...props }: FieldProps & { options: Readonly<Record<string, string>> } & Omit<SelectHTMLAttributes<HTMLSelectElement>, "name">) {
  const { field, rest } = pickFieldProps(props);
  return (
    <Field {...field}>
      {(attributes) => (
        <select {...rest} {...attributes}>
          {Object.entries(options).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}
