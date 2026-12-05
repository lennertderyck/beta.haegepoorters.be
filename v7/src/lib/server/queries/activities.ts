import "server-only";

import { ACTIVITY_TYPES } from "@/lib/constants/constants";
import dayjs from "dayjs";
import { z } from "zod";
import { SANITY_CLIENT } from "../../vendors/sanity/client";
import { CmsGroup } from "./groups";

export type ActivityTypes = (typeof ACTIVITY_TYPES)[number]["name"];

const dateSchema = z
  .string()
  .refine((value) => dayjs(value).isValid(), "Ongeldige datum");

/**
 * Validates activity input coming from the client before it is stored.
 * Single-day activities don't send an end date (the field is unmounted),
 * so it falls back to the start date.
 */
export const activityInputSchema = z
  .object({
    title: z.string().trim().min(1).max(200),
    startDate: dateSchema,
    endDate: z.preprocess(
      (value) => (value === "" ? undefined : value),
      dateSchema.optional()
    ),
    body: z.string().max(10_000),
    type: z.enum(
      ACTIVITY_TYPES.map((type) => type.name) as [
        ActivityTypes,
        ...ActivityTypes[]
      ]
    ),
    link: z.string().optional()
  })
  .refine((input) => input.type !== "linked" || input.link, {
    message: "Link is required when type is 'linked'",
    path: ["link"]
  })
  .transform((input) => ({
    ...input,
    endDate: input.endDate ?? input.startDate
  }));

export const getActivityGroups = async () => {
  return await SANITY_CLIENT.fetch<CmsGroup[]>(
    `(
    *[_type == "group"] {
      _id,
      _type,
      name,
      abbr,
      order,
      link
    }
    +
    *[_type == "entity" && _id == "cdefbfe0-1fc9-4b09-8857-443aafe5773e"] {
      _id,
      _type,
      name,
      "abbr": "grp",
      "order": 0
    }
  ) | order(order asc)`
  );
};

export const getActivityGroupByIdentifier = async (abbr: string) => {
  return await SANITY_CLIENT.fetch<CmsGroup>(
    `*[
      (_type == "group" && abbr == $abbr) ||
      (_type == "entity" && _id == select(
        $abbr == "grp" => "cdefbfe0-1fc9-4b09-8857-443aafe5773e",
        $abbr == "XYZ" => "another-entity-id"
      ))
    ][0]`,
    { abbr }
  );
};

/** Only matches activity documents, so client provided ids can't reach other types */
const activitySelection = (activityId: string) => ({
  query: `*[_type == "activity" && _id == $id]`,
  params: { id: activityId }
});
export interface Activity {
  _id: string;
  startDate: string;
  endDate: string;
  title: string;
  type: ActivityTypes;
  body: string;
  group: {
    _ref: string;
    _type: "ref";
  };
}

export const getActivityById = async (id: string) => {
  return await SANITY_CLIENT.fetch<Activity>(
    `*[_type == "activity" && _id == $id][0]`,
    {
      id
    }
  );
};

export const getActivitiesForDateRangeAndGroupByAbbr = async (
  range: {
    start: dayjs.ConfigType;
    end: dayjs.ConfigType;
  },
  groupId: string
) => {
  return await SANITY_CLIENT.fetch<{
    group: any;
    activities: Activity[];
    range: {
      startDate: string;
      endDate: string;
    };
  }>(
    `
    {
      "group": select(
        $groupAbbr == "grp" => *[_type == "entity" && _id == "cdefbfe0-1fc9-4b09-8857-443aafe5773e"][0]{ ..., "abbr": "grp" },
        *[_type == "group" && abbr == $groupAbbr] | order(order asc)[0]
      ),
    } {
      ...,
      "activities": *[
        _type == "activity" &&
        references(^.group._id) &&
        startDate >= $startDate &&
        startDate <= $endDate
      ] | order(startDate asc),
      "range": {
        "startDate": $startDate,
        "endDate": $endDate
      }
    }
    `,
    {
      startDate: range.start,
      endDate: range.end,
      groupAbbr: groupId
    }
  );
};

export const getActivitiesForDateRange = async (range: {
  start: dayjs.ConfigType;
  end: dayjs.ConfigType;
}) => {
  return await SANITY_CLIENT.fetch(
    `
    {
      "timelineForGroups": *[_type == "group"] | order(order asc){
        "group": @,
        "results": *[_type == "activity" && references(^._id) && startDate >= $startDate && startDate <= $endDate] | order(startDate asc)
      },
      "range": {
        "startDate": $startDate,
        "endDate": $endDate,
      }
    }
  `,
    {
      startDate: dayjs(range.start).startOf("month"),
      endDate: dayjs(range.end).endOf("month")
    }
  );
};

export const getActivitiesPreviewForNextWeek = async () => {
  return await SANITY_CLIENT.fetch<{
    activitiesByGroup: {
      group: any;
      activity: Activity;
    }[];
  }>(
    `
  {
    "activitiesByGroup": *[
      _type == "group" ||
      (_type == "entity" && _id == "cdefbfe0-1fc9-4b09-8857-443aafe5773e")
    ] | order(order asc){
      "group": select(
        _type == "entity" => @ { ..., "abbr": "grp" },
        @
      ),
      "activity": *[
        _type == "activity" &&
        references(^._id) &&
        startDate >= $startDate
      ] | order(startDate asc)[0]
    }
  }
  `,
    {
      startDate: dayjs().startOf("week")
    }
  );
};

export const getUpcomingActivitiesForGroupByAbbr = async (
  groupAbbr: string,
  limit = 3
) => {
  return await SANITY_CLIENT.fetch<Activity[]>(
    `
  *[
    _type == "activity" &&
    references(select(
      $groupAbbr == "grp" => "cdefbfe0-1fc9-4b09-8857-443aafe5773e",
      *[_type == "group" && abbr == $groupAbbr][0]._id
    )) &&
    startDate >= $startDate
  ] | order(startDate asc)[0...$limit]
  `,
    {
      groupAbbr,
      startDate: dayjs().startOf("week"),
      limit
    }
  );
};

export const getActivitiesPreviewForNextWeekGroupedByDate = async () => {
  const response = await getActivitiesPreviewForNextWeek();

  return response.activitiesByGroup
    .filter((group) => !!group.activity)
    .reduce(
      (acc, { group, activity }) => {
        const activityDate = dayjs(activity?.startDate).format("YYYY-MM-DD");
        const existingGroupIndex = acc.findIndex(
          (group) => group.dateGroup === activityDate
        );

        return existingGroupIndex === -1
          ? [...acc, { dateGroup: activityDate, items: [{ group, activity }] }]
          : acc.map((dateGroup, dateGroupIndex) =>
              dateGroupIndex === existingGroupIndex
                ? {
                    ...dateGroup,
                    items: [...dateGroup.items, { group, activity }]
                  }
                : dateGroup
            );
      },
      [] as {
        dateGroup: string;
        items: {
          group: (typeof response.activitiesByGroup)[number]["group"];
          activity: (typeof response.activitiesByGroup)[number]["activity"];
        }[];
      }[]
    )
    .sort((a, b) => a.dateGroup.localeCompare(b.dateGroup));
};

/**
 * General-group activities that other activities can link to.
 * Defaults to the start of this month up to the end of the month 3 months out.
 */
export const getGeneralGroupActivitiesForDateRangeQuery = async (range?: {
  start: string;
  end: string;
}) => {
  const start = range?.start ?? dayjs().startOf("month").toISOString();
  const end =
    range?.end ??
    dayjs().startOf("month").add(3, "month").endOf("month").toISOString();

  return await SANITY_CLIENT.fetch<Activity[]>(
    `
      *[_type == "activity" && group._ref == $groupId && startDate >= $startDate && startDate <= $endDate] | order(startDate asc)
    `,
    {
      groupId: "cdefbfe0-1fc9-4b09-8857-443aafe5773e",
      startDate: start,
      endDate: end
    }
  );
};

interface ActivityMutationInput {
  group: string;
  type: ActivityTypes;
  startDate: string;
  endDate: string;
  title: string;
  body: string;
}

export const createActivityMutation = async (
  activity: ActivityMutationInput
) => {
  return await SANITY_CLIENT.create({
    _type: "activity",
    title: activity.title,
    startDate: activity.startDate,
    endDate: activity.endDate,
    type: activity.type,
    body: activity.body,
    group: {
      _type: "reference",
      _ref: activity.group
    }
  });
};

export const updateActivityMutation = async (
  activityId: string,
  activity: Partial<ActivityMutationInput>
) => {
  return await SANITY_CLIENT.patch(activitySelection(activityId))
    .set({
      ...activity,
      group: activity.group
        ? { _type: "reference", _ref: activity.group }
        : undefined
    })
    .commit();
};

export const deleteActivityMutation = async (activityId: string) => {
  return await SANITY_CLIENT.delete(activitySelection(activityId));
};
