import "server-only";

import { SANITY_CLIENT } from "@/lib/vendors/sanity/client";

export interface CmsNotice {
  _id: string;
  title: string;
  description: string;
  atEarliest: string | null;
  atLatest: string | null;
  environments: string[];
  actions: {
    _key: string;
    label: string;
    url: string;
  }[]
}

export const getNotices = async () => {
  return await SANITY_CLIENT.fetch<CmsNotice[]>(`
  *[
    _type == "notice"
    && $domain in environments[].environment
    && (!defined(atEarliest) || atEarliest == "" || atEarliest <= $now)
    && (!defined(atLatest)   || atLatest   == "" || atLatest   >  $now)
  ] | order(coalesce(atEarliest, _updatedAt) desc) {
    ...,
    "environments": environments[].environment
  }
  `, {
    domain: "haegepoorters.be",
    now: new Date().toISOString()
  });
};

/**
 * Restricted to `_type == "notice"` so a client-supplied id can only ever match a notice
 */
export const getNoticeById = async (id: string) => {
  return await SANITY_CLIENT.fetch<Pick<CmsNotice, "_id" | "actions"> | null>(
    `*[_type == "notice" && _id == $id][0]{ _id, actions }`,
    { id }
  );
};