import { Slot } from "@radix-ui/react-slot";
import type { ComponentProps, FC } from "react";
import { cn } from "@/lib/utils/composers";

/**
 * Section component for structuring content sections in a page.
 *
 * @example
 * <Section>
 *   <SectionContent>
 *     <SectionHeader>
 *       <SectionTitle>Title</SectionTitle>
 *     </SectionHeader>
 *     <SectionBody>
 *       <p>Content goes here.</p>
 *     </SectionBody>
 *   </SectionContent>
 * </Section>
 */
export const Section: FC<ComponentProps<"section">> = ({
  className,
  ...otherProps
}) => {
  return (
    <section
      data-slot="section"
      className={cn("", className)}
      {...otherProps}
    />
  );
};

export const SectionHeader: FC<ComponentProps<"header">> = ({
  className,
  ...otherProps
}) => {
  return (
    <header
      data-slot="section-header"
      className={cn("mb-5", className)}
      {...otherProps}
    />
  );
};

export const SectionTitle: FC<ComponentProps<"h2"> & { asChild?: boolean }> = ({
  className,
  asChild,
  ...otherProps
}) => {
  const Comp = asChild ? Slot : "h2";

  return (
    <Comp
      data-slot="section-title"
      className={cn(
        "flex items-center gap-4 font-serif text-2xl text-gray-600",
        className,
      )}
      {...otherProps}
    />
  );
};

export const SectionContent: FC<ComponentProps<"div">> = ({
  className,
  ...otherProps
}) => {
  return <div data-slot="section-content" {...otherProps} />;
};

export const SectionBody: FC<ComponentProps<"div">> = ({
  className,
  ...otherProps
}) => {
  return (
    <div
      data-slot="section-body"
      className={cn("mt-4", className)}
      {...otherProps}
    />
  );
};