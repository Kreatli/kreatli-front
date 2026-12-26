import { Select, Selection, SelectProps } from '@nextui-org/react';
import React from 'react';
import { FieldPath, FieldValues, useController, UseControllerProps } from 'react-hook-form';

type Props<TFieldValues extends FieldValues, TName extends FieldPath<TFieldValues>> =
  Pick<UseControllerProps<TFieldValues, TName>, 'control' | 'name' | 'rules'> &
  Pick<SelectProps, 'children' | 'className' | 'label' | 'placeholder' | 'size'> & {
    /** Lets people clear the field by choosing the selected option again. */
    isClearable?: boolean;
  };

/**
 * A form select with one choice. Don't use register() on Select: validation then reads the hidden <select>, which
 * still has the old value right after a choice, so "This field is required" stays on a filled field.
 */
export const SelectField = <TFieldValues extends FieldValues, TName extends FieldPath<TFieldValues>>({
  children,
  control,
  isClearable = false,
  name,
  rules,
  ...props
}: Props<TFieldValues, TName>) => {
  const { field, fieldState } = useController({ control, name, rules });

  const handleSelectionChange = (keys: Selection) => {
    field.onChange(Array.from(keys)[0] ?? '');
  };

  return (
    <Select
      {...props}
      ref={field.ref}
      name={field.name}
      disallowEmptySelection={!isClearable}
      selectedKeys={field.value ? [field.value] : []}
      isInvalid={!!fieldState.error}
      errorMessage={fieldState.error?.message}
      onBlur={field.onBlur}
      onSelectionChange={handleSelectionChange}
    >
      {children}
    </Select>
  );
};
