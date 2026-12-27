import { AdminQueryFactory } from "../factories";

export const getCurrentProfileQuery = AdminQueryFactory<{
  persoonsgegevens: {
    geslacht: string;
    gsm: string;
    rekeningnummer: string | null,
    rijksregisternummer: string;
  };
  vgagegevens: {
    voornaam: string;
    achternaam: string;
    geboortedatum: string;
    beperking: boolean;
    individueleSteekkaartDatumAangepast: string;
    verhoogdekinderbijslag: boolean;
    verminderdlidgeld: boolean;
  };
  verbondsgegevens: {
     lidnummer: string;
    klantnummer: string;
    lidgeldBetaald: boolean;
    lidkaartAfgedrukt: boolean;
  };
  adressen: any[];
  contacten: {
    id: string;
    adres: string;
    voornaam: string;
    achternaam: string;
    zelfdeAdres: boolean;
    gsm: string;
    email: string;
    rol: string;
    rijksregisternummeringevuld: boolean;
    lidtenlaste: boolean;
  }[];
  email: string;
}>('/lid/profiel')