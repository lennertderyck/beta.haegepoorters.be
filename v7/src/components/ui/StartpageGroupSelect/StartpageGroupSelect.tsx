"use client";

import { SectionTitle } from "@/components/basics/Section/Section";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/basics/Select/Select";
import { STARTPAGE_GROUP_COOKIE } from "@/lib/constants/constants";
import type { CmsGroup } from "@/lib/server/queries/groups";
import { cn } from "@/lib/utils/composers";
import { useDeleteCookie, useSetCookie } from "cookies-next/client";
import { useRouter } from "next/navigation";
import { FC, useTransition } from "react";

const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;
const ALL_GROUPS_LABEL = "Alle takken";

interface Props {
  groups: Pick<CmsGroup, "_id" | "name" | "abbr">[];
  selectedGroupAbbr: string | null;
  className?: string;
}

const StartpageGroupSelect: FC<Props> = ({
  groups,
  selectedGroupAbbr,
  className
}) => {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const setCookie = useSetCookie();
  const deleteCookie = useDeleteCookie();

  const handleValueChange = (abbr: string | null) => {
    if (abbr) {
      setCookie(STARTPAGE_GROUP_COOKIE, abbr, {
        path: "/",
        maxAge: COOKIE_MAX_AGE,
        sameSite: "lax"
      });
    } else {
      deleteCookie(STARTPAGE_GROUP_COOKIE, { path: "/" });
    }

    startTransition(() => {
      router.refresh();
    });
  };

  return (
    <Select<string | null>
      value={selectedGroupAbbr}
      onValueChange={handleValueChange}
    >
      <SectionTitle asChild>
        <SelectTrigger
          aria-label="Kies een tak"
          className={cn(
            // Mobile: default full-width select input
            "max-lg:min-h-11 max-lg:font-sans max-lg:text-base max-lg:text-current",
            // Desktop: section title look
            "lg:w-auto lg:justify-start lg:border-0 lg:p-0 cursor-pointer",
            { "opacity-60": isPending },
            className
          )}
        >
          <SelectValue>
            {(value: string | null) =>
              groups.find((group) => group.abbr === value)?.name ??
              ALL_GROUPS_LABEL
            }
          </SelectValue>
        </SelectTrigger>
      </SectionTitle>
      <SelectContent className="min-w-48">
        <SelectItem value={null}>{ALL_GROUPS_LABEL}</SelectItem>
        {groups.map((group) => (
          <SelectItem key={group._id} value={group.abbr}>
            {group.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default StartpageGroupSelect;
