"use client";

import { SectionTitle } from "@/components/basics/Section/Section";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/basics/Select/Select";
import { STARTPAGE_GROUP_COOKIE } from "@/lib/constants/constants";
import type { CmsGroup } from "@/lib/server/queries/groups";
import { cn } from "@/lib/utils/composers";
import type { SelectRootChangeEventDetails } from "@base-ui/react/select";
import { useDeleteCookie, useSetCookie } from "cookies-next/client";
import { useRouter } from "next/navigation";
import { type FC, useOptimistic, useRef, useState, useTransition } from "react";

const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;
const ALL_GROUPS_LABEL = "Alle takken";
// Keep the loading state up for at least one shimmer sweep, so it's clearly visible
const MIN_LOADING_MS = 2000;

interface Props {
  groups: Pick<CmsGroup, "_id" | "name" | "abbr">[];
  selectedGroupAbbr: string | null;
  className?: string;
}

const StartpageGroupSelect: FC<Props> = ({
  groups,
  selectedGroupAbbr,
  className,
}) => {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const keepOpenRef = useRef(false);
  const [open, setOpen] = useState(false);
  // While loading: the group whose label the trigger keeps showing. undefined when idle.
  const [settlingFromAbbr, setSettlingFromAbbr] = useState<
    string | null | undefined
  >(undefined);
  const setCookie = useSetCookie();
  const deleteCookie = useDeleteCookie();

  const [optimisticAbbr, setOptimisticAbbr] = useOptimistic(selectedGroupAbbr);

  const isLoading = isPending || settlingFromAbbr !== undefined;
  const labelAbbr =
    settlingFromAbbr !== undefined ? settlingFromAbbr : selectedGroupAbbr;

  const handleOpenChange = (
    nextOpen: boolean,
    details: SelectRootChangeEventDetails,
  ) => {
    // Base UI calls onValueChange before closing on item press
    if (!nextOpen && details.reason === "item-press" && keepOpenRef.current)
      return;
    setOpen(nextOpen);
  };

  const handleValueChange = (abbr: string | null) => {
    if (abbr === selectedGroupAbbr) return;

    keepOpenRef.current = true;
    // Keep the label of the group currently on screen, also on a reselect mid-load
    setSettlingFromAbbr((current) =>
      current !== undefined ? current : selectedGroupAbbr,
    );

    if (abbr) {
      setCookie(STARTPAGE_GROUP_COOKIE, abbr, {
        path: "/",
        maxAge: COOKIE_MAX_AGE,
        sameSite: "lax",
      });
    } else {
      deleteCookie(STARTPAGE_GROUP_COOKIE, { path: "/" });
    }

    startTransition(async () => {
      setOptimisticAbbr(abbr);
      await Promise.all([
        router.refresh(),
        new Promise<void>((resolve) => setTimeout(resolve, MIN_LOADING_MS)),
      ]);
      keepOpenRef.current = false;
      setSettlingFromAbbr(undefined);
      setOpen(false);
    });
  };

  return (
    <Select<string | null>
      value={selectedGroupAbbr}
      onValueChange={handleValueChange}
      open={open}
      onOpenChange={handleOpenChange}
      multiple={false}
    >
      <SectionTitle asChild>
        <SelectTrigger
          aria-label="Kies een tak"
          className={cn(
            // Mobile: default full-width select input
            "max-lg:min-h-11 max-lg:font-sans max-lg:text-base max-lg:text-current",
            // Desktop: section title look
            "lg:w-auto lg:justify-start lg:border-0 lg:p-0 cursor-pointer",
            { "opacity-60": isLoading },
            className,
          )}
        >
          {/* Not the optimistic value, so the label only changes once loading is over */}
          <SelectValue>
            {() =>
              groups.find((group) => group.abbr === labelAbbr)?.name ??
              ALL_GROUPS_LABEL
            }
          </SelectValue>
        </SelectTrigger>
      </SectionTitle>
      <SelectContent className="min-w-48">
        <SelectItem value={null} pending={isLoading && optimisticAbbr === null}>
          {ALL_GROUPS_LABEL}
        </SelectItem>
        {groups.map((group) => (
          <SelectItem
            key={group._id}
            value={group.abbr}
            pending={isLoading && optimisticAbbr === group.abbr}
          >
            {group.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default StartpageGroupSelect;
