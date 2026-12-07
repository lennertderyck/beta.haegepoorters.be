import { DISMISSED_NOTICES_COOKIE } from "@/lib/constants/constants";
import { getNoticeById } from "@/lib/server/queries/notices";
import { NextRequest, NextResponse } from "next/server";

const MAX_DISMISSED_NOTICES = 50;
const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365;

/**
 * Dismisses a notice by storing its id in a cookie, then forwards to the
 * notice action identified by the `action` search parameter (its `_key`).
 * The redirect target is always taken from Sanity, never from the request,
 * so this route can't be used as an open redirect.
 */
export const GET = async (
  request: NextRequest,
  { params }: RouteContext<"/api/notices/dismiss/[noticeId]">
) => {
  const { noticeId } = await params;
  const actionKey = request.nextUrl.searchParams.get("action");

  const notice = await getNoticeById(noticeId);

  if (!notice) {
    return NextResponse.redirect(new URL("/", request.url), 303);
  }

  const actionURL = actionKey
    ? notice.actions?.find((action) => action._key === actionKey)?.url
    : undefined;

  const targetURL = new URL(actionURL || "/", request.url);

  const dismissed = (request.cookies.get(DISMISSED_NOTICES_COOKIE)?.value ?? "")
    .split(",")
    .filter((id) => id && id !== notice._id);
  dismissed.push(notice._id);

  const response = NextResponse.redirect(targetURL, 303);
  response.cookies.set(
    DISMISSED_NOTICES_COOKIE,
    dismissed.slice(-MAX_DISMISSED_NOTICES).join(","),
    {
      path: "/",
      maxAge: ONE_YEAR_IN_SECONDS,
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production"
    }
  );

  return response;
};
