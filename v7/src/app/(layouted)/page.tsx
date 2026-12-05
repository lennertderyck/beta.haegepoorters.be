import Article, { ArticleContent } from "@/components/basics/Article/Article";
import {
    BoundaryBlock,
    BoundaryInline
} from "@/components/basics/Boundary/Boundary";
import Button from "@/components/basics/Button/Button";
import Card, {
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardsGroup,
    CardTitle
} from "@/components/basics/Card/Card";
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger
} from "@/components/basics/Collapsible/Collapsible";
import Icon from "@/components/basics/Icon/Icon";
import {
    Section,
    SectionHeader,
    SectionTitle
} from "@/components/basics/Section/Section";
import ActivitySchedule, {
    ActivityScheduleItem,
    ActivityScheduleItemLabel,
    ActivityScheduleItemTitle,
    ActivityScheduleList,
    ActivityScheduleTime
} from "@/components/elements/ActivitySchedule/ActivitySchedule";
import Notice from "@/components/basics/Notice/Notice";
import ActivitiesTimeline, {
    ActivitiesTimelineItem
} from "@/components/ui/ActivitiesTimeline/ActivitiesTimeline";
import StartpageGroupSelect from "@/components/ui/StartpageGroupSelect/StartpageGroupSelect";
import StartpageHero from "@/components/ui/StartpageHero/StartpageHero";
import TrooperProgressBanner from "@/components/ui/TrooperProgressBanner/TrooperProgressBanner";
import {
    ACTIVITY_TYPES,
    STARTPAGE_GROUP_COOKIE
} from "@/lib/constants/constants";
import { SEO, STARTPAGE_ADDITIONAL_INFO_CARDS } from "@/lib/constants/static";
import Feature from "@/lib/modules/Feature/Feature";
import {
    getActivitiesPreviewForNextWeekGroupedByDate,
    getActivityGroups,
    getUpcomingActivitiesForGroupByAbbr
} from "@/lib/server/queries/activities";
import { getStoryblokHighlightedPostsQuery } from "@/lib/server/queries/posts";
import { cn, composeActivityTitle } from "@/lib/utils/composers";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { FC } from "react";

export const metadata: Metadata = {
  alternates: { canonical: "/" }
};

const TEST = false;

const GROUP_TIMELINE_MAX_ITEMS = 3;

interface Props {}

const Page: FC<Props> = async () => {
  const cookieStore = await cookies();
  const activityGroups = await getActivityGroups();

  const selectedGroupCookie = cookieStore.get(STARTPAGE_GROUP_COOKIE)?.value;
  const selectedGroup =
    activityGroups.find((group) => group.abbr === selectedGroupCookie) ?? null;

  const activitiesGroupedByDate = selectedGroup
    ? []
    : await getActivitiesPreviewForNextWeekGroupedByDate();

  const activitiesForSelectedGroup = selectedGroup
    ? ((await getUpcomingActivitiesForGroupByAbbr(
        selectedGroup.abbr,
        GROUP_TIMELINE_MAX_ITEMS
      )) ?? [])
    : null;

  const postsResponse = await getStoryblokHighlightedPostsQuery();
  const posts = (await postsResponse.json())?.stories;

  const isTrooperBannerEnabled = await Feature.get("trooper-homepage");

  if (TEST)
    throw new Error(
      "KV STORE use https://www.cloudflare.com/products/kv/; Page transitions;"
    );

  return (
    <BoundaryBlock className="lg:py-12">
      <h1 className="sr-only">{SEO.name.official}</h1>
      <Article>
        <ArticleContent stretch>
          {isTrooperBannerEnabled && (
            <TrooperProgressBanner className="mb-10" />
          )}
          <div className="grid grid-cols-12 gap-y-12 lg:gap-12">
            <div className="col-span-12 lg:col-span-8">
              <Section>
                <SectionHeader className="flex flex-wrap items-center justify-between gap-3 lg:gap-4">
                  <SectionTitle asChild>
                    <Link
                      href={
                        selectedGroup
                          ? `/haegeprekerke/${selectedGroup.abbr}`
                          : "/haegeprekerke"
                      }
                    >
                      <h4>Aankomende activiteiten</h4>
                      <Icon name="arrow-right-line" />
                    </Link>
                  </SectionTitle>
                  <StartpageGroupSelect
                    groups={activityGroups}
                    selectedGroupAbbr={selectedGroup?.abbr ?? null}
                  />
                </SectionHeader>
                {activitiesForSelectedGroup?.length === 0 && (
                  <Notice>
                    Geen aankomende activiteiten gevonden voor deze tak.
                  </Notice>
                )}
                {activitiesForSelectedGroup &&
                  activitiesForSelectedGroup.length > 0 && (
                    <ActivitiesTimeline>
                      {activitiesForSelectedGroup.map((activity) => (
                        <ActivitiesTimelineItem
                          key={activity._id}
                          activity={activity}
                          descriptionClassName="max-lg:line-clamp-3"
                        />
                      ))}
                    </ActivitiesTimeline>
                  )}
                {!selectedGroup && (
                  <ul>
                    {activitiesGroupedByDate.map((dateGroup) => (
                      <li key={dateGroup.dateGroup}>
                        <ActivitySchedule>
                          <ActivityScheduleTime
                            dateTime={dateGroup.dateGroup}
                          />
                          <ActivityScheduleList>
                            {dateGroup.items.map((groupedActivity) => {
                              const activityTypeDescriptor =
                                ACTIVITY_TYPES.find(
                                  (type) =>
                                    type.name === groupedActivity.activity.type
                                )?.descriptor;

                              const activityTitle = String(
                                  groupedActivity.activity.title
                                ).trim(),
                                isActivityTitleEmpty =
                                  activityTitle.length === 0 &&
                                  activityTypeDescriptor === null;

                              const activityDescription = String(
                                  groupedActivity.activity.body
                                ).trim(),
                                isActivityDescriptionEmpty =
                                  activityDescription.length === 0;

                              return (
                                <Collapsible
                                  asChild
                                  key={groupedActivity.activity._id}
                                >
                                  <ActivityScheduleItem>
                                    <CollapsibleTrigger asChild>
                                      <button className="text-left cursor-pointer w-full">
                                        <ActivityScheduleItemLabel>
                                          {groupedActivity.group.name}
                                        </ActivityScheduleItemLabel>
                                        <ActivityScheduleItemTitle
                                          className={cn({
                                            ["text-neutral-400"]:
                                              activityTypeDescriptor === null &&
                                              isActivityTitleEmpty
                                          })}
                                        >
                                          {composeActivityTitle(
                                            groupedActivity.activity
                                          )}
                                        </ActivityScheduleItemTitle>
                                      </button>
                                    </CollapsibleTrigger>
                                    <CollapsibleContent duration="faster">
                                      {!isActivityDescriptionEmpty && (
                                        <p className="text-base mt-2">
                                          {activityDescription}
                                        </p>
                                      )}
                                      <Button
                                        variant="tertiary"
                                        className="mt-2"
                                        asChild
                                      >
                                        <Link
                                          href={{
                                            pathname: `/haegeprekerke/${groupedActivity.group.abbr}`,
                                            query: {
                                              datum: dateGroup.dateGroup
                                            }
                                          }}
                                        >
                                          Meer lezen
                                          <Icon name="arrow-right-line" />
                                        </Link>
                                      </Button>
                                    </CollapsibleContent>
                                  </ActivityScheduleItem>
                                </Collapsible>
                              );
                            })}
                          </ActivityScheduleList>
                        </ActivitySchedule>
                      </li>
                    ))}
                  </ul>
                )}
              </Section>
            </div>
            <div className="col-span-12 lg:col-span-4">
              <Section>
                <SectionHeader>
                  <SectionTitle asChild>
                    <Link href="/blog">
                      <h4>Nieuwtjes & blog</h4>
                      <Icon name="arrow-right-line" />
                    </Link>
                  </SectionTitle>
                </SectionHeader>
                <CardsGroup density="compact">
                  {posts.map((post) => (
                    <Card key={post.slug}>
                      <CardContent>
                        <CardHeader>
                          <CardTitle>{post.name}</CardTitle>
                        </CardHeader>
                        <CardDescription>
                          {post.content.descr_short}
                        </CardDescription>
                        <CardFooter>
                          <Button variant="tertiary" asChild>
                            <Link href={`/blog/${post.slug}`}>
                              Meer hierover <Icon name="arrow-right-line" />
                            </Link>
                          </Button>
                        </CardFooter>
                      </CardContent>
                    </Card>
                  ))}
                </CardsGroup>
              </Section>
            </div>
          </div>
        </ArticleContent>
        <BoundaryInline className="mt-12 px-0!">
          <StartpageHero />
        </BoundaryInline>
        <ArticleContent stretch className="mt-12">
          <Section>
            <SectionHeader>
              <SectionTitle>Komt ook van pas ...</SectionTitle>
            </SectionHeader>
            <CardsGroup density="compact">
              {STARTPAGE_ADDITIONAL_INFO_CARDS.map((cardInfo) => {
                return (
                  <Card>
                    <CardContent>
                      <CardHeader>
                        <CardTitle>{cardInfo.title}</CardTitle>
                      </CardHeader>
                      <CardDescription>{cardInfo.content}</CardDescription>
                      <CardFooter>
                        <Button variant="tertiary" asChild>
                          <Link href={cardInfo.buttonHref}>
                            {cardInfo.buttonLabel}{" "}
                            <Icon name="arrow-right-up-line" />
                          </Link>
                        </Button>
                      </CardFooter>
                    </CardContent>
                  </Card>
                );
              })}
            </CardsGroup>
          </Section>
        </ArticleContent>
      </Article>
    </BoundaryBlock>
  );
};

export default Page;
