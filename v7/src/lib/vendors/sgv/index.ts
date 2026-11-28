import { SUPPPORTED_GROUP_IDS } from "@/lib/constants/admin";
import { GroepsadministratieMemberProfile } from "@/lib/server/queries/person";
import dayjs from "dayjs";

const GROEPSADMIN_API_URL =
  "https://groepsadmin.scoutsengidsenvlaanderen.be/groepsadmin/rest-ga";

const GROEPSADMIN_RETRIES = 2;
const GROEPSADMIN_RETRY_DELAY_MS = 500;

const requestGroepsadmin = async <T>(path: string, accessToken: string) => {
  const response = await fetch(GROEPSADMIN_API_URL + path, {
    headers: {
      accept: "application/json",
      Authorization: `Bearer ${accessToken}`
    },
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(`groepsadmin ${path} responded ${response.status}`);
  }

  return (await response.json()) as T;
};

/**
 * Groepsadmin sometimes fails the first requests right after a Keycloak
 * login, so a failed request is retried after a short delay. Returns `null`
 * when it still fails
 */
export const fetchGroepsadmin = async <T = any>(
  path: string,
  accessToken: string,
  retries = GROEPSADMIN_RETRIES
): Promise<T | null> => {
  try {
    return await requestGroepsadmin<T>(path, accessToken);
  } catch (error) {
    if (retries <= 0) {
      console.error("[auth]", error);
      return null;
    }

    await new Promise((resolve) =>
      setTimeout(resolve, GROEPSADMIN_RETRY_DELAY_MS)
    );
    return fetchGroepsadmin<T>(path, accessToken, retries - 1);
  }
};

export const compileGroepsadministratieMemberStatusFromProfile = (
  profile: GroepsadministratieMemberProfile
) => {
  const supportedFunctions = profile.functies.filter((functie: any) =>
    SUPPPORTED_GROUP_IDS.includes(functie.groep)
  );

  const isMember = supportedFunctions.length > 0;

  const isActive = supportedFunctions.some((functie: any) => !functie.einde);

  const activeFunctions = supportedFunctions.filter(
    (functie) => functie.einde === undefined
  );

  const firstJoined = profile.functies.length
    ? new Date(
        Math.min(...supportedFunctions.map((d) => new Date(d.begin).getTime()))
      )
    : null;

  const lastActiveDate = isActive
    ? new Date(
        Math.max(...activeFunctions.map((d) => new Date(d.begin).getTime()))
      )
    : dayjs().add(1, "year").month(7).endOf("month").toDate();

  return {
    isMember,
    isActive,
    activeFunctions,
    firstJoined,
    lastActiveDate
  };
};
