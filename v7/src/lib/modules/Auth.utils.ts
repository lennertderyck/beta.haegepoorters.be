import "server-only";

import dayjs from "dayjs";
import { headers as nextHeaders } from "next/headers";
import { cache } from "react";
import { keycloakServerAuth } from "../vendors/better-auth/keycloak/server";

/** Cached per request, layouts and pages can call it without extra work */
export const getSessionServer = cache(async () => {
  try {
    const headers = await nextHeaders();
    return await keycloakServerAuth.api.getSession({
      headers,
    });
  } catch (error) {
    console.error("Failed to get session:", error);
    return null;
  }
});

/** Cached per request, may refresh the token at the provider */
export const getAccessTokenDetailsServer = cache(async () => {
  // No session means no token; skip the call so better-auth doesn't throw a 401
  if (!(await getSessionServer())) return null;

  try {
    const { accessToken, accessTokenExpiresAt } =
      await keycloakServerAuth.api.getAccessToken({
        body: { useAccountCookie: true },
        headers: await nextHeaders(),
      });
    return { accessToken, accessTokenExpiresAt };
  } catch (error) {
    console.error("Failed to get access token:", error);
    return null;
  }
});

/** Cached per request, may refresh the token at the provider */
export const getAccessTokenServer = cache(
  async () => (await getAccessTokenDetailsServer())?.accessToken ?? null,
);

/** Cached per request, the accounts (providers) linked to the signed in user */
export const getAccountsServer = cache(async () => {
  if (!(await getSessionServer())) return [];

  try {
    return await keycloakServerAuth.api.listUserAccounts({
      headers: await nextHeaders(),
    });
  } catch (error) {
    console.error("Failed to list accounts:", error);
    return [];
  }
});

export const getIsAuthenticatedServer = async () => {
  try {
    const session = await getSessionServer();
    return !!session && dayjs(session?.session.expiresAt).isAfter(dayjs());
  } catch (error) {
    console.error("Failed to get isAuthenticated:", error);
    return false;
  }
};
