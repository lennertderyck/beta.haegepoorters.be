"use server";

import { defineAction } from "@/lib/auth/action";
import { requireCapability } from "@/lib/auth/guards";
import { LEADER_FUNCTION_TRANSFORMS } from "@/lib/constants/admin";
import { getGroups } from "@/lib/server/queries/groups";
import {
    GroepsadministratieMember,
    getActiveLeadersFromAdminQuery
} from "@/lib/server/queries/leaders";
import { CmsRole, getCmsRolesQuery } from "@/lib/server/queries/roles";
import { getAllActiveStaff } from "@/lib/server/queries/staff";
import { SANITY_CLIENT } from "@/lib/vendors/sanity/client";
import { z } from "zod";

/**
 * leader is the origal entry in the groepsadministratie.
 * staff is the corresponding staff entry in the CMS.
 */
const getStaffImportActionFromAspects = (aspects: {
  hasLeader: boolean;
  hasStaff: boolean;
}): "register" | "update" | "none" => {
  if (aspects.hasLeader && !aspects.hasStaff) {
    return "register";
  }
  if (aspects.hasLeader && aspects.hasStaff) {
    return "update";
  }
  return "none";
};

/** Not exported: every export of this "use server" file is a public endpoint */
const applyLeaderFunctionTransforms = (functions: string[]) => {
  return LEADER_FUNCTION_TRANSFORMS.reduce((result, { when, then }) => {
    const matches = when.every((groepsadministratieFunction) =>
      result.includes(groepsadministratieFunction)
    );
    if (!matches) return result;

    return Array.from(
      new Set([
        ...result.filter(
          (groepsadministratieFunction) =>
            !when.includes(groepsadministratieFunction)
        ),
        ...then
      ])
    );
  }, functions);
};

export interface StaffImportItem {
  groepsadministratieReference: string;
  leader: GroepsadministratieMember | null;
  staff: any | null;
  action: ReturnType<typeof getStaffImportActionFromAspects>;
  defaultImportRoles: Awaited<ReturnType<typeof getCmsRolesQuery>>;
  /** Unique functions of this leader in the groepsadministratie */
  groepsadministratieFunctions: string[];
  profile: {
    firstName: string;
    lastName: string;
  };
}

export const getStaffImportListQuery = async () => {
  await requireCapability("webmaster");

  const [activeLeadersResponse, staff, rolesResponse, groups] =
    await Promise.all([
      await getActiveLeadersFromAdminQuery(),
      await getAllActiveStaff(),
      await getCmsRolesQuery(),
      await getGroups()
    ]);

  const groupOrderById = new Map(
    groups.map((group) => [group._id, group.order])
  );

  /** Roles follow the order of their group, roles without a group (e.g. Groepsleiding) use their own order */
  const getRoleSortOrder = (role: CmsRole) =>
    (role.link ? groupOrderById.get(role.link._ref) : undefined) ?? role.order;

  const getImportItemSortOrder = (importItem: StaffImportItem) =>
    importItem.defaultImportRoles.length === 0
      ? Number.POSITIVE_INFINITY
      : Math.min(...importItem.defaultImportRoles.map(getRoleSortOrder));

  /**
   * Gets all unique groepsadministratie references from both active leaders and staff (cms),
   * merges them into a single list of unique references.
   */
  const uniqueGroepsadministratieReferences = Array.from(
    new Set([
      ...activeLeadersResponse.map(
        (leader) =>
          leader.waarden["be.vvksm.groepsadmin.model.column.LidNummerColumn"]
      ),
      ...staff
        .map((member) => member.groepsadministratieReference)
        .filter(
          (
            groepsadministratieReference
          ): groepsadministratieReference is string =>
            !!groepsadministratieReference
        )
    ])
  );

  /**
   * Maps each unique groepsadministratie reference to a StaffImportItem,
   * determining the import type based on the presence of matching leader and staff entries.
   */
  const importList = uniqueGroepsadministratieReferences.map<StaffImportItem>(
    (reference) => {
      /** Some leaders can appear multiple times in the active leaders list if they have certain functions */
      const matchingLeaders = activeLeadersResponse.filter(
        (leader) =>
          leader?.waarden[
            "be.vvksm.groepsadmin.model.column.LidNummerColumn"
          ] === reference
      );
      const matchingStaff = staff.find(
        (member) => member.groepsadministratieReference === reference
      );

      /** The functions column holds all functions of a member, e.g. "JGVL, Woudloperleiding" */
      const leaderRoles = applyLeaderFunctionTransforms(
        Array.from(
          new Set(
            matchingLeaders.flatMap((leader) =>
              (
                leader.waarden[
                  "be.vvksm.groepsadmin.model.column.VVKSMFunktiesColumn"
                ] ?? ""
              )
                .split(",")
                .map((groepsadministratieFunction) =>
                  groepsadministratieFunction.trim()
                )
                .filter(Boolean)
            )
          )
        )
      );

      const leader = matchingLeaders.length === 0 ? null : matchingLeaders[0];

      const firstName =
        leader?.waarden?.["be.vvksm.groepsadmin.model.column.VoornaamColumn"] ||
        matchingStaff?.firstName ||
        "NO_FIRSTNAME_AVAILABLE";
      const lastName =
        leader?.waarden?.[
          "be.vvksm.groepsadmin.model.column.AchternaamColumn"
        ] ||
        matchingStaff?.lastName ||
        "NO_LASTNAME_AVAILABLE";

      return {
        groepsadministratieReference: reference,
        leader,
        staff: matchingStaff,
        groepsadministratieFunctions: leaderRoles,
        profile: {
          firstName,
          lastName
        },
        action: getStaffImportActionFromAspects({
          hasLeader: matchingLeaders?.length > 0,
          hasStaff: Boolean(matchingStaff)
        }),
        defaultImportRoles: rolesResponse.filter((role) =>
          role.groepsadministratieReference?.some((ref) =>
            leaderRoles?.includes(ref.value)
          )
        )
      };
    }
  );

  /** Sort by the CMS group order, then by name */
  return importList.sort(
    (a, b) =>
      getImportItemSortOrder(a) - getImportItemSortOrder(b) ||
      a.profile.lastName.localeCompare(b.profile.lastName, "nl") ||
      a.profile.firstName.localeCompare(b.profile.firstName, "nl")
  );
};

const staffMutationBodySchema = z.object({
  id: z.string().min(1).nullable(),
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  groepsadministratieReference: z.string().min(1).max(50),
  roles: z.array(z.string().min(1))
});

const importStaffMutationSchema = z.object({
  importData: z.array(staffMutationBodySchema)
});

export type StaffMutationBody = z.infer<typeof staffMutationBodySchema>;
export type ImportStaffMutation = z.infer<typeof importStaffMutationSchema>;

/** Throws when one of the ids isn't a document of the given type */
const assertDocumentsOfType = async (type: string, ids: string[]) => {
  const uniqueIds = Array.from(new Set(ids));
  if (uniqueIds.length === 0) return;

  const count = await SANITY_CLIENT.fetch<number>(
    "count(*[_type == $type && _id in $ids])",
    { type, ids: uniqueIds }
  );
  if (count !== uniqueIds.length) {
    throw new Error(`Not all ids are ${type} documents`);
  }
};

export const importStaffMutation = defineAction(
  { capabilities: ["webmaster"], input: importStaffMutationSchema },
  async (mutations) => {
    await assertDocumentsOfType(
      "staff",
      mutations.importData.flatMap(({ id }) => (id ? [id] : []))
    );
    await assertDocumentsOfType(
      "role",
      mutations.importData.flatMap(({ roles }) => roles)
    );

    const tx = SANITY_CLIENT.transaction();

    mutations.importData.forEach(({ id, roles, ...mutation }) => {
      const isUpdating = !!id;

      if (roles.length === 0 && isUpdating) {
        tx.delete(id);
      } else {
        const rolesWithReferences = roles.map((roleId) => {
          return {
            _key: Math.random().toString(36).slice(2, 12),
            _ref: roleId,
            _type: "reference"
          };
        });

        if (isUpdating)
          tx.patch(id, {
            set: {
              ...mutation,
              roles: rolesWithReferences
            }
          });
        else {
          tx.create({
            _type: "staff",
            ...mutation,
            roles: rolesWithReferences
          });
        }
      }
    });

    return await tx.commit();
  }
);

export const clearAllStaffMutation = defineAction(
  { capabilities: ["webmaster"], input: z.void() },
  async () => {
    await SANITY_CLIENT.delete({ query: '*[_type == "staff"]' });
  }
);
