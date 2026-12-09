"use client";

import Icon, { IconName } from "@/components/basics/Icon/Icon";
import { cn } from "@/lib/utils/composers";
import { Select as BaseSelect } from "@base-ui/react/select";
import type { ComponentProps, FC } from "react";
import { createContext, use } from "react";

const SelectContext = createContext<{ multiple: boolean } | undefined>(
  undefined,
);

/**
 * @example
 * <Select>
 *   <SelectTrigger>
 *     <SelectValue /> // render value
 *      <SelectValue>{(selectedValue) => "Kies een groep" || selectedValue}</SelectValue> // default label for trigger
 *   </SelectTrigger>
 *   <SelectContent>
 *     <SelectItem value="option1">Option 1</SelectItem>
 *     <SelectItem value="option2">Option 2</SelectItem>
 *   </SelectContent>
 * </Select>
 */
export const Select = <Value, Multiple extends boolean | undefined = false>(
  props: BaseSelect.Root.Props<Value, Multiple>,
) => (
  <SelectContext value={{ multiple: !!props.multiple }}>
    <BaseSelect.Root {...props} />
  </SelectContext>
);

export const SelectLabel: FC<ComponentProps<typeof BaseSelect.Label>> = ({
  children,
  className,
  ...otherProps
}) => {
  return (
    <BaseSelect.Label
      className={(state) =>
        cn("flex", className instanceof Function ? className(state) : className)
      }
      {...otherProps}
    >
      {children}
    </BaseSelect.Label>
  );
};

export const SelectTrigger: FC<ComponentProps<typeof BaseSelect.Trigger>> = ({
  children,
  className,
  ...otherProps
}) => {
  return (
    <BaseSelect.Trigger
      className={(state) =>
        cn(
          "flex items-center justify-between border border-stone-200 px-3 py-2 w-full",
          className instanceof Function ? className(state) : className,
        )
      }
      {...otherProps}
    >
      {children}
      <div>
        <Icon name="arrow-down-s-line" />
      </div>
    </BaseSelect.Trigger>
  );
};

export const SelectValue: FC<ComponentProps<typeof BaseSelect.Value>> = ({
  children,
  className,
  ...otherProps
}) => {
  return (
    <BaseSelect.Value
      className={(state) =>
        cn(
          "text-nowrap",
          className instanceof Function ? className(state) : className,
        )
      }
      {...otherProps}
    >
      {children}
    </BaseSelect.Value>
  );
};

export const SelectContent: FC<ComponentProps<typeof BaseSelect.Popup>> = ({
  children,
  className,
  ...otherProps
}) => {
  return (
    <BaseSelect.Portal>
      <BaseSelect.Positioner sideOffset={4} alignItemWithTrigger={false}>
        <BaseSelect.Popup
          className={(state) =>
            cn(
              "bg-white border border-stone-200 shadow-xl w-(--anchor-width) origin-(--transform-origin)",
              className instanceof Function ? className(state) : className,
            )
          }
          {...otherProps}
        >
          {children}
        </BaseSelect.Popup>
      </BaseSelect.Positioner>
    </BaseSelect.Portal>
  );
};

export const SelectItem: FC<
  ComponentProps<typeof BaseSelect.Item> & {
    /** Shows a shimmer on this item while it's selected. */
    pending?: boolean;
  }
> = ({ children, className, pending = false, ...otherProps }) => {
  const context = use(SelectContext);
  const isMultiple = context?.multiple || false;

  const iconSelected = "check-line";
  const iconUnselected: IconName = isMultiple ? "add-line" : "subtract-line";

  return (
    <BaseSelect.Item
      className={(state) =>
        cn(
          "flex items-center gap-2 p-3 cursor-pointer aria-selected:bg-neutral-100 lg:data-highlighted:bg-neutral-50 transition-colors duration-100",
          {
            "relative overflow-hidden before:absolute before:inset-0 before:pointer-events-none before:bg-linear-to-r before:from-transparent before:via-white/80 before:to-transparent before:animate-shimmer motion-reduce:before:animate-none":
              pending,
          },
          className instanceof Function ? className(state) : className,
        )
      }
      {...otherProps}
    >
      <BaseSelect.ItemIndicator
        keepMounted
        render={(_props, state) => (
          <div aria-busy={pending ? true : undefined}>
            <Icon
              name={state.selected ? iconSelected : iconUnselected}
              className={cn({
                "text-stone-300": !state.selected,
              })}
            />
          </div>
        )}
      />
      <BaseSelect.ItemText className="text-left truncate">
        {children}
      </BaseSelect.ItemText>
    </BaseSelect.Item>
  );
};
