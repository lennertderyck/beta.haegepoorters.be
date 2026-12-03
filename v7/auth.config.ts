import {
    HEAD_LEADER_FUNCTION_CODE,
    LEADER_FUNCTION_CODE,
    SUPPPORTED_GROUP_IDS,
    WEBMASTER_FUNCTION_CODE,
    WEBMASTER_USER_ID
} from "@/lib/constants/admin";
import {
    compileGroepsadministratieMemberStatusFromProfile,
    fetchGroepsadmin
} from "@/lib/vendors/sgv";
import { DBFieldAttribute } from "better-auth";
import { GenericOAuthConfig } from "better-auth/plugins";

const AUTH_URL_ORIGIN = process.env.NEXT_PUBLIC_AUTH_URL;
const AUTHN_URL_PATHNAME = "/api/auth";
const LOCAL_AUTH_PROVIDER_CLIENT_ID =
  process.env.NEXT_PUBLIC_LOCAL_AUTH_PROVIDER_CLIENT_ID;
const LOCAL_AUTH_PROVIDER_CLIENT_SECRET =
  process.env.NEXT_PUBLIC_LOCAL_AUTH_PROVIDER_CLIENT_SECRET;

if (!AUTH_URL_ORIGIN) {
  throw new Error("Missing auth URL origin in environment variables");
}

if (!LOCAL_AUTH_PROVIDER_CLIENT_ID || !LOCAL_AUTH_PROVIDER_CLIENT_SECRET) {
  throw new Error(
    "Missing local auth provider client ID or client secret in environment variables"
  );
}

export const AUTH = {
  BASE_URL: AUTH_URL_ORIGIN,
  FALLBACK_PATH: "/"
};

export const OAUTH = {
  BASE_URL: AUTH.BASE_URL + AUTHN_URL_PATHNAME,
  API_PATH: AUTHN_URL_PATHNAME,
  CLIENT: {
    ID: LOCAL_AUTH_PROVIDER_CLIENT_ID,
    SECRET: LOCAL_AUTH_PROVIDER_CLIENT_SECRET
  }
};

export const OAUTH_PROVIDERS = [
  {
    info: {
      name: "Groepsadministratie",
      description: "Aangemeld met de Groepsadministratie"
    },
    config: {
      providerId: "keycloak",
      clientId: "groep-O1306G-Haegepoorters-Destelbergen",
      discoveryUrl:
        "https://login.scoutsengidsenvlaanderen.be/realms/scouts/.well-known/openid-configuration",
      scopes: ["openid", "email", "profile", "groepsadmin-full-access"],
      accessTokenExpiresIn: 300,
      // Recompute capabilities on every sign-in, not only at sign-up
      overrideUserInfo: true,
      getUserInfo: async (accessToken) => {
        if (!accessToken || !accessToken.accessToken) {
          return;
        }

        // Sequential on purpose: groepsadmin often fails the first requests
        // right after login, the profile call warms it up for the next one
        const personData = await fetchGroepsadmin(
          "/lid/profiel",
          accessToken.accessToken
        );

        // Without a profile we can't build the user: returning null makes
        // better-auth redirect with `error=unable_to_get_user_info`
        if (!personData) return null;

        const groupLeaderData = await fetchGroepsadmin(
          "/groep/leiding",
          accessToken.accessToken
        );

        console.log("Group leader data:", groupLeaderData);

        if (!groupLeaderData) {
          console.warn(
            "[auth] /groep/leiding unavailable, leader capability not granted",
            personData.id
          );
        }

        const memberStatus =
          compileGroepsadministratieMemberStatusFromProfile(personData);

        // Active functions are already limited to the supported group(s)
        const activeCodes = memberStatus.activeFunctions.map(
          (functie) => functie.code
        );
        const hasLeaderFunction = activeCodes.some((code) =>
          [...LEADER_FUNCTION_CODE, ...HEAD_LEADER_FUNCTION_CODE].includes(code)
        );

        // Fallback: groups the user is listed as leader of
        const isInLeaderGroup =
          groupLeaderData?.groepen?.some((groep: any) =>
            SUPPPORTED_GROUP_IDS.includes(groep.groepsnummer)
          ) ?? false;
        const isLeader = hasLeaderFunction || isInLeaderGroup;
        const isWebmaster =
          WEBMASTER_USER_ID.includes(personData.id) ||
          activeCodes.some((code) => WEBMASTER_FUNCTION_CODE.includes(code));

        const capabilities = [
          memberStatus.isMember && "registered",
          memberStatus.isActive && "active",
          isLeader && "leader",
          isWebmaster && "webmaster"
        ].filter(Boolean);

        if (process.env.NODE_ENV !== "production") {
          console.log({
            ...memberStatus,
            activeCodes,
            groupLeaderData,
            hasLeaderFunction,
            isInLeaderGroup,
            isLeader,
            isWebmaster,
            capabilities
          });
        }

        return {
          sub: personData.id, // or the Keycloak `sub` from the id_token
          name: `${personData.vgagegevens.voornaam} ${personData.vgagegevens.achternaam}`,
          email: personData.email,
          emailVerified: true,
          image: undefined,
          capabilities,
          profile: personData.vgagegevens,
          ...personData
        };
      },

      mapProfileToUser: async (profile) => {
        return {
          loginProvider: "keycloak",
          capabilities: profile.capabilities || []
        };
      }
    }
  },
  {
    info: { name: "Lokaal", description: "Aangemeld als lokale beheerder" },
    config: {
      providerId: "supabase",
      clientId: LOCAL_AUTH_PROVIDER_CLIENT_ID!,
      clientSecret: LOCAL_AUTH_PROVIDER_CLIENT_SECRET!,
      discoveryUrl:
        "https://ddgevazvjzypknifulwg.supabase.co/auth/v1/.well-known/openid-configuration",
      scopes: ["openid", "email", "profile"],
      accessTokenExpiresIn: 300,
      pkce: true,
      authentication: "basic",
      mapProfileToUser: async () => ({
        loginProvider: "supabase",
        capabilities: ["member", "leader", "webmaster"]
      })
    }
  }
] as const satisfies Array<{
  info: { name: string; description: string };
  config: GenericOAuthConfig<string>;
}>;

export const OAUTH_ADDITIONAL_FIELDS = {
  loginProvider: { type: "string", required: false },
  capabilities: { type: "string[]", required: false }
} satisfies Record<string, DBFieldAttribute>;
