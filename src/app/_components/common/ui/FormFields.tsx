"use client";

import {
  NumberInput,
  PasswordInput,
  TextInput,
  type NumberInputProps,
  type PasswordInputProps,
  type TextInputProps,
} from "@mantine/core";
import {
  useController,
  type Control,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";

/**
 * Mantine inputs bound to React Hook Form: pass `control` and `name`; the
 * field's validation message (e.g. from a Zod resolver) shows as the error.
 * The form needs `defaultValues` so the inputs start controlled.
 */
type Binding<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPath<T>;
};

type Bound =
  "name" | "value" | "defaultValue" | "onChange" | "onBlur" | "error";

export function FormTextInput<T extends FieldValues>({
  control,
  name,
  ...props
}: Binding<T> & Omit<TextInputProps, Bound>) {
  const { field, fieldState } = useController({ control, name });
  return <TextInput {...props} {...field} error={fieldState.error?.message} />;
}

export function FormPasswordInput<T extends FieldValues>({
  control,
  name,
  ...props
}: Binding<T> & Omit<PasswordInputProps, Bound>) {
  const { field, fieldState } = useController({ control, name });
  return (
    <PasswordInput {...props} {...field} error={fieldState.error?.message} />
  );
}

export function FormNumberInput<T extends FieldValues>({
  control,
  name,
  ...props
}: Binding<T> & Omit<NumberInputProps, Bound>) {
  const { field, fieldState } = useController({ control, name });
  return (
    <NumberInput {...props} {...field} error={fieldState.error?.message} />
  );
}
