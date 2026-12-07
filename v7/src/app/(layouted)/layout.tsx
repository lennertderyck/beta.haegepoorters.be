import { LOGO_HAEGEPOORTERS_WHITE } from "@/assets";
import Button from "@/components/basics/Button/Button";
import Card, {
    CardContent,
    CardFooter,
    CardHeader,
    CardSubtitle,
    CardTitle
} from "@/components/basics/Card/Card";
import Icon from "@/components/basics/Icon/Icon";
import Footer from "@/components/ui/Footer/Footer";
import RootNavigation from "@/components/ui/RootNavigation/RootNavigation";
import { RootNavigationItemProps } from "@/components/ui/RootNavigation/RootNavigation.types";
import RootNavigationAccountButton from "@/components/ui/RootNavigation/RootNavigationAccountButton";
import RootNavigationMenu from "@/components/ui/RootNavigation/RootNavigationMenu";
import { DISMISSED_NOTICES_COOKIE } from "@/lib/constants/constants";
import { createAuth } from "@/lib/modules/Auth";
import Feature from "@/lib/modules/Feature/Feature";
import { getNotices } from "@/lib/server/queries/notices";
import dayjs from "dayjs";
import { cookies } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import { FC } from "react";
import { OAUTH_PROVIDERS } from "../../../auth.config";

const MENU_START = [
  { name: "Startpagina", href: "/", icon: "home-5-line", exact: true },
  {
    name: "Haegeprekerke",
    href: "/haegeprekerke",
    icon: "book-3-line",
    exact: false
  },
  {
    name: "Nieuws & blog",
    href: "/blog",
    icon: "newspaper-line",
    exact: false
  },
  { name: "Leiding", href: "/leiding", icon: "team-line", exact: false },

  { name: "HP Rénove", href: "/vzw", icon: "hammer-line", exact: false },
  { name: "Contact", href: "/contact", icon: "chat-4-line", exact: false }
] satisfies RootNavigationItemProps[];

const MENU_END = [
  {
    name: "Digitale lidkaart",
    href: "/ga/lidkaart",
    icon: "qr-code-line",
    exact: false
  }
] satisfies RootNavigationItemProps[];

const Layout: FC<LayoutProps<"/">> = async ({ children }) => {
  const [
    isAuthenticationHeaderEnabled,
    isTrooperBannerEnabled,
    membershipCardFeature,
    auth
  ] = await Promise.all([
    Feature.get("authentication-header"),
    Feature.get("trooper-rootnavigation"),
    Feature.get("membership-card"),
    createAuth()
  ]);
  
  const cookieStore = await cookies();
  const dismissedNoticeIds = cookieStore.get(DISMISSED_NOTICES_COOKIE)?.value
  const notices = (await getNotices()).filter(
    (notice) => !dismissedNoticeIds?.includes(notice._id)
  );

  const isAuthenticated = auth.isAuthenticated;
  const session = auth.session;
  const provider = auth.provider;
  const capabilities = auth.capabilities;
  const isMember = capabilities.includes("active");
  const expiresAt = auth.session?.session.expiresAt;
  const oauthProvider = OAUTH_PROVIDERS.find(
    (provider) => provider.config.providerId === auth.provider
  );

  return (
    <body className="min-h-full flex flex-col h-full md:pl-(--rootnavigation-size-min)">
      <RootNavigation className="">
        <div className="flex">
          <div className="size-(--rootnavigation-size-min) bg-primary-500 p-2 grid place-items-center">
            <Image
              src={LOGO_HAEGEPOORTERS_WHITE}
              alt="Haegepoorters Logo"
              className="object-contain"
            />
          </div>
          <RootNavigationAccountButton
            isAuthenticated={isAuthenticated}
            session={session}
            loginProvider={provider}
          />
        </div>
        <div className="flex flex-1 flex-col justify-between">
          <RootNavigationMenu items={MENU_START} />
          <RootNavigationMenu
            items={[...(membershipCardFeature ? MENU_END : [])]}
          />
        </div>
        {isTrooperBannerEnabled && (
          <div className="p-4">
            <Card density="compact" className="bg-[#4fbbbd] *:text-white">
              <CardContent className="px-6">
                <CardHeader>
                  <img
                    src="https://www.trooper.be/images/trooper-logo.svg"
                    alt="Trooper logo"
                    className="h-10 w-auto mr-4"
                  />
                  <CardTitle>Trooper goal</CardTitle>
                  <CardSubtitle>
                    Zoveel haalden Haegepoorters al op
                  </CardSubtitle>
                </CardHeader>
              </CardContent>
            </Card>
          </div>
        )}
      </RootNavigation>
      {isAuthenticationHeaderEnabled && (
        <header className="px-5 py-3 bg-neutral-100 m-4">
          {!isAuthenticated && <p className="text-sm">Niet aangemeld</p>}
          {isAuthenticated && !isMember && (
            <p className="text-sm">
              Je bent aangemeld, maar geen lid van deze groep
            </p>
          )}
          {isMember && (
            <div className="flex items-center gap-4">
              <Icon name="checkbox-circle-line" className="inline-block" />
              <div>
                <p className="font-serif font-semibold text-xl align-middle">
                  {oauthProvider?.info.description}
                </p>
                <p className="text-sm">
                  opnieuw om{" "}
                  {expiresAt &&
                    dayjs(expiresAt).format("DD MMM [om] HH:mm:ss") +
                      " of " +
                      dayjs(expiresAt).fromNow()}{" "}
                  ({capabilities.join(", ")})
                </p>
              </div>
            </div>
          )}
        </header>
      )}
      {notices.length > 0 && (
        <div >
          {notices.map((notice) => (
            <Card key={notice._id} density="compact" className="mb-4">
              <CardContent className="p-8">
                <CardHeader>
                  <CardTitle>{notice.title}</CardTitle>
                  <CardSubtitle>{notice.description}</CardSubtitle>
                </CardHeader>
                {(notice.actions || [])?.length > 0 && <CardFooter>
                  {notice.actions?.map((action) => (
                    <Button key={action._key} asChild variant="tertiary">
                      <Link
                        href={`/api/notices/dismiss/${encodeURIComponent(notice._id)}?action=${encodeURIComponent(action._key)}`}
                        prefetch={false}
                      >
                        {action.label}
                      </Link>
                    </Button>
                  ))}
                </CardFooter>}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      {children}
      <Footer />
    </body>
  );
};

export default Layout;
