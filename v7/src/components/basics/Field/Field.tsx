import { Slot } from "@radix-ui/react-slot";
import type { ComponentProps, FC } from "react";
import { cn } from "@/lib/utils/composers";

/**
 * Field component for wrapping form fields.
 */
const Field: FC<ComponentProps<"label"> & { asChild?: boolean }> = ({
  asChild,
  className,
  ...otherProps
}) => {
  const Component = asChild ? Slot : "label";

  return (
    <Component data-slot="field" className={cn(className)} {...otherProps} />
  );
};

/**
 * FieldLabel component for labeling fields within a form.
 */
export const FieldLabel: FC<ComponentProps<"h4"> & { asChild?: boolean }> = ({
  asChild,
  className,
  ...otherProps
}) => {
  const Component = asChild ? Slot : "h4";

  return (
    <Component
      data-slot="field-label"
      className={cn("mb-2 font-semibold", className)}
      {...otherProps}
    />
  );
};

/**
 * Horizontally grouped fields container.
 */
export const FieldGroup: FC<ComponentProps<"fieldset">> = ({
  className,
  ...otherProps
}) => {
  return (
    <fieldset
      data-slot="field-group"
      className={cn(
        "grid auto-cols-fr grid-flow-col gap-4 [&+fieldset]:mt-4",
        className,
      )}
      {...otherProps}
    />
  );
};

export default Field;
