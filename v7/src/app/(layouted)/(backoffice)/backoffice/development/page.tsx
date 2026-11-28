import Article, {
    ArticleContent,
    ArticleDescription,
    ArticleHeader,
    ArticleHeaderContent,
    ArticleTitle
} from "@/components/basics/Article/Article";
import Field, { FieldLabel } from "@/components/basics/Field/Field";
import Notice from "@/components/basics/Notice/Notice";
import { requireCapability } from "@/lib/auth/guards";
import { getAccessTokenDetailsServer } from "@/lib/modules/Auth.utils";
import { FC } from "react";
import AccessTokenField from "./AccessTokenField";

const Page: FC<PageProps<"/backoffice/development">> = async () => {
  await requireCapability("webmaster");
  const token = await getAccessTokenDetailsServer();

  return (
    <Article>
      <ArticleHeaderContent>
        <ArticleHeader>
          <ArticleTitle>Development tools</ArticleTitle>
          <ArticleDescription>Tools voor ontwikkelaars</ArticleDescription>
        </ArticleHeader>
      </ArticleHeaderContent>
      <ArticleContent className="flex flex-col gap-6">
        {token?.accessToken ? (
          <AccessTokenField
            value={token.accessToken}
            expiresAt={token.accessTokenExpiresAt}
          />
        ) : (
          <Field asChild>
            <div>
              <FieldLabel>Access token</FieldLabel>
              <Notice>Geen access token beschikbaar.</Notice>
            </div>
          </Field>
        )}
      </ArticleContent>
    </Article>
  );
};

export default Page;
