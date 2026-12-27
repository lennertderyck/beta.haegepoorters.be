import type { FC } from "react";
import Article, {
  ArticleContent,
  ArticleDescription,
  ArticleHeader,
  ArticleHeaderContent,
  ArticleTitle,
} from "@/components/basics/Article/Article";
import Button from "@/components/basics/Button/Button";
import Card, {
  CardContent,
  CardDescription,
  CardEyebrow,
  CardHeader,
  CardSubtitle,
  CardsGroup,
  CardTitle,
} from "@/components/basics/Card/Card";
import Field, { FieldGroup, FieldLabel } from "@/components/basics/Field/Field";
import Icon from "@/components/basics/Icon/Icon";
import Input from "@/components/basics/Input/Input";
import Notice from "@/components/basics/Notice/Notice";
import {
  Section,
  SectionBody,
  SectionContent,
  SectionTitle,
} from "@/components/basics/Section/Section";
import { createAuth } from "@/lib/modules/Auth";
import { getCurrentProfileQuery } from "@/lib/server/queries/profile";
import { OAUTH_PROVIDERS } from "../../../../../../auth.config";
import SignoutButton from "./SignoutButton";

const Page: FC<PageProps<"/ga/[...slug]">> = async () => {
  const auth = await createAuth();
  const currentProfileResponse = await getCurrentProfileQuery();
  const currentProfile = await currentProfileResponse.json();

  const oauthProvider = OAUTH_PROVIDERS.find(
    (provider) => provider.config.providerId === auth.provider,
  );

  const saveProfileChanges = async () => {
    "use server";

    console.log("SAVING PROFILES");
  };

  const communicationEmails = [
    currentProfile.email,
    ...currentProfile.contacten.map((contact) => contact.email),
  ].filter(Boolean);

  return (
    <Article>
      <ArticleHeaderContent>
        <ArticleHeader className="flex flex-wrap gap-8 justify-between">
          <div>
            <ArticleTitle>Profiel</ArticleTitle>
            <ArticleDescription>
              {oauthProvider?.info.description}
            </ArticleDescription>
          </div>
          <div className="mt-4">
            <SignoutButton>
              <Button variant="tertiary">
                Afmelden <Icon name="arrow-right-long-line" />
              </Button>
            </SignoutButton>
          </div>
        </ArticleHeader>
      </ArticleHeaderContent>
      <ArticleContent>
        <form action={saveProfileChanges} className="**:[section+section]:mt-7">
          <Notice className="mb-6">
            <p>
              Je kan je gegevens voorlopig enkel bekijken. Binnenkort zal het
              ook mogelijk zijn om deze aan te passen.
            </p>
          </Notice>
          <Section>
            <SectionContent>
              <SectionTitle>Persoonlijke gegevens</SectionTitle>
              <SectionBody>
                <FieldGroup>
                  <Field>
                    <FieldLabel>Voornaam</FieldLabel>
                    <Input
                      defaultValue={currentProfile.vgagegevens.voornaam}
                      readOnly
                    />
                  </Field>
                  <Field>
                    <FieldLabel>Achternaam</FieldLabel>
                    <Input
                      defaultValue={currentProfile.vgagegevens.achternaam}
                      readOnly
                    />
                  </Field>
                </FieldGroup>
                <FieldGroup>
                  <Field>
                    <FieldLabel>Email</FieldLabel>
                    <Input defaultValue={currentProfile.email} readOnly />
                    <p className="mt-1">
                      <small>
                        Dit is het primaire emailadres dat gebruikt wordt voor
                        communicatie.
                      </small>
                    </p>
                  </Field>
                </FieldGroup>
                <FieldGroup>
                  <Field>
                    <FieldLabel>GSM-nummer</FieldLabel>
                    <Input
                      defaultValue={currentProfile.persoonsgegevens.gsm}
                      readOnly
                    />
                  </Field>
                </FieldGroup>
                {false && (
                  <FieldGroup>
                    <Field>
                      <FieldLabel>Verbonden emailaddressen</FieldLabel>
                      <p>Communicatie zal gebeuren via dit emailadres.</p>
                      <ul className="list-disc list-inside">
                        <li>{currentProfile.email}</li>
                        {currentProfile.contacten.map((contact) => (
                          <li key={contact.id}>{contact.email}</li>
                        ))}
                      </ul>
                    </Field>
                  </FieldGroup>
                )}
              </SectionBody>
            </SectionContent>
          </Section>
          <Section>
            <SectionContent>
              <SectionTitle>Contacten</SectionTitle>
              <SectionBody>
                <CardsGroup>
                  {currentProfile.contacten.map((contact) => (
                    <Card key={contact.id} density="compact">
                      <CardContent>
                        <CardTitle>
                          {contact.voornaam}{" "}
                          <span className="font-normal">
                            {`(${contact.rol})`}
                          </span>
                        </CardTitle>
                        <CardDescription>{contact.email}</CardDescription>
                      </CardContent>
                    </Card>
                  ))}
                </CardsGroup>
              </SectionBody>
            </SectionContent>
          </Section>
          <Section className="relative block bg-neutral-100 p-8 mt-4">
            <SectionContent>
              <SectionTitle>Communicatie</SectionTitle>
              <p className="font-medium">
                Op deze emailadressen wordt communicatie uitgestuurd.
              </p>
              {communicationEmails.length > 0 && (
                <ul className="list-disc list-inside mt-4">
                  {communicationEmails.map((email) => (
                    <li key={email}>{email}</li>
                  ))}
                </ul>
              )}
            </SectionContent>
          </Section>
          {false && (
            <div className="sticky bottom-0 bg-white p-4 border-t border-neutral-200 flex justify-end mt-12">
              <Button type="submit">Opslaan</Button>
            </div>
          )}
        </form>
        {false && (
          <>
            <p>
              Communicatie audit: check of je op opgegeven emailadres
              communicatie ontvangt.
            </p>
            <Button>Controleer communicatie</Button>
          </>
        )}
        {false && (
          <Notice>
            Hier kan je binnenkort je gegevens bij Scouts en Gidsen Vlaanderen
            beheren.
          </Notice>
        )}
      </ArticleContent>
    </Article>
  );
};

export default Page;
