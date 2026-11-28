import "server-only";

import { AdminQueryFactory } from "../factories";

const leadersFilter = {
  links: [
    {
      rel: "self",
      href: "https://groepsadmin.scoutsengidsenvlaanderen.be/groepsadmin/rest-ga/ledenlijst/filter/huidige",
      method: "GET",
      secties: [],
    },
    {
      rel: "self",
      href: "https://groepsadmin.scoutsengidsenvlaanderen.be/groepsadmin/rest-ga/ledenlijst/filter/huidige",
      method: "PATCH",
      secties: [],
    },
  ],
  id: "huidige",
  type: "lid",
  groepen: [],
  kolommen: [
    "be.vvksm.groepsadmin.model.column.VoornaamColumn",
    "be.vvksm.groepsadmin.model.column.AchternaamColumn",
    "be.vvksm.groepsadmin.model.column.GeboorteDatumColumn",
    "be.vvksm.groepsadmin.model.column.AdresColumn",
    "be.vvksm.groepsadmin.model.column.TelefoonColumn",
    "be.vvksm.groepsadmin.model.column.GsmColumn",
    "be.vvksm.groepsadmin.model.column.LidNummerColumn",
    "be.vvksm.groepsadmin.model.column.VVKSMFunktiesColumn",
    "be.vvksm.groepsadmin.model.column.VVKSMGroepenColumn",
  ],
  criteria: {
    functies: [
      "d5f75b320b812440010b812556f703f0",
      "d5f75b320b812440010b8125568b03d1",
      "d5f75b320b812440010b81255582038e",
      "d5f75b320b812440010b812555620388",
      "d5f75b320b812440010b81255528037d",
      "d5f75b32106a36260110de691de91be6",
      "d5f75b320b812440010b812555540386",
      "d5f75e23276c19200127705bed7e0046",
      "d5f75b320b812440010b812554b30361",
      "d5f75b320b812440010b812554680350",
      "8a0080a39a930010019a965c459d0002",
      "d5f75e233b6f9d60013b89153f33007e",
      "d5f75b320b812440010b812556ec03ed",
      "d5f75b320b812440010b8125561003ae",
      "d5f75b320b812440010b812556d003e5",
      "8a0080a39b21d7f1019b374979c0001b",
      "d5f75e234dd16aa9014dd85208db0001",
      "d5f75b320b812440010b812556fa03f1",
      "d5f75b320b812440010b812555060376",
      "d5f75e23520c4d7001520c8260550000",
      "d5f75e233b6f9d60013b89153f27007c",
      "d5f75b320b812440010b812554a0035c",
      "39a96d0466bf3dca016778b29fdb0004",
      "d5f75b320b812440010b8125550b0377",
      "d5f75b320b812440010b812555ec03a5",
      "d5f75b320b812440010b81255574038b",
      "d5f75b320b812440010b812554820355",
      "d5f75e232de586e9012dfffc22e60678",
      "d5f75b320dade3af010db0b99b250002",
      "d5f75b320b812440010b812554db036d",
      "d5f75b320b812440010b8125556e038a",
      "d5f75b320b812440010b8125568f03d2",
      "d5f75b320b812440010b81255521037b",
      "d5f75b320b812440010b8125552e037e",
      "8a95af936cfc3bb7016d3a64bf1c000a",
      "d5f75b331f26f9a8011f26fa755d0006",
      "d5f75b320b812440010b812554970359",
      "d5f75b320b812440010b8125558e0391",
      "d5f75b320b812440010b8125565803c2",
      "d5f75b320b812440010b8125554a0383",
      "8a95af936cfc3bb7016d3a635e9a0009",
      "d5f75b320b812440010b812555e603a4",
      "d5f75e234fd17aae0150185cfd5f0006",
      "d5f75e2356ab1a450156b308a6e810d0",
      "d5f75b320b812440010b812554a3035d",
      "d5f75b320b812440010b812556e803ec",
      "d5f75e234dd16aa9014dd853f2c10004",
      "d5f75b320b812440010b812555d2039f",
      "d5f75e233b6f9d60013b89153eff007b",
      "d5f75b320b812440010b8125555b0387",
      "d5f75b320b812440010b812554320344",
      "d5f75b320b812440010b812555680389",
      "d5f75b320b812440010b812555160379",
      "d5f75b320dac3a40010dac3aa1470004",
      "8a0080a38d12eb3f018d641389c50001",
      "d5f75b320b812440010b81255456034c",
      "d5f75b320b812440010b812556f003ee",
      "d5f75b320b812440010b8125564503bd",
      "8a95af93720acb0d01721353278b0009",
      "d5f75e23322361730132b9b140d714b2",
      "d5f75b320b812440010b812554e6036f",
      "d5f75b320b812440010b812555cc039e",
      "d5f75b320b812440010b812554f20372",
      "d5f75b320b812440010b8125542c0343",
      "d5f75b320b812440010b812554750353",
      "d5f75b320b812440010b8125567403ca",
      "d5f75b37264871090126563a6bc40007",
      "d5f75b320b812440010b8125565e03c4",
      "8a95af93720acb0d0172121d4fed0008",
      "d5f75e234dd16aa9014dd85501ae0006",
      "d5f75b320b812440010b812555a90396",
      "d5f75b320b812440010b8125571e03f6",
      "d5f75e232c548eb9012c54b8b7b80001",
      "d5f75e233949838b01399a6b82625053",
      "d5f75b320b812440010b8125545a034d",
      "d5f75b320b812440010b812554930358",
      "d5f75b320b812440010b812555000375",
      "d5f75b320b812440010b812555e103a3",
      "d5f75b320b812440010b812554470349",
      "d5f75e233b6f9d60013b89153f390080",
      "8a0080a39a975986019ac4c1ee1b0075",
      "d5f75b320b812440010b812554f70373",
      "d5f75b320b812440010b812554c00365",
      "d5f75e233b6f9d60013b89153f30007d",
      "d5f75b320b812440010b812555100378",
      "d5f75b320dac3a40010dac3a9ea90001",
      "d5f75b320b812440010b812555510385",
      "d5f75b320b812440010b812554b60362",
      "d5f75e234dd16aa9014dd85343d60003",
      "d5f75b320b812440010b812554710352",
      "d5f75b320b812440010b812555c4039c",
      "d5f75b320b812440010b8125564803be",
      "d5f75b320b812440010b812553fc0338",
      "d5f75b320b812440010b812553d1032d",
      "d5f75b320b812440010b812555b50398",
      "d5f75b320b812440010b8125548f0357",
      "8a0080a38d12eb3f018d64128e790000",
      "d5f75b320b812440010b8125572403f7",
      "d5f75e234dd16aa9014dd84a41dd0000",
      "d5f75e234dd16aa9014dd8547aa30005",
      "d5f75b320b812440010b8125559d0394",
      "d5f75b320b812440010b8125549a035a",
      "d5f75e2332f1e4fe0132f88c5adc0106",
      "d5f75b320b812440010b8125546c0351",
      "d5f75b320b812440010b81255578038c",
      "d5f75b320b812440010b8125560703ac",
      "d5f75b320b812440010b8125569303d3",
      "d5f75b320b812440010b812556f303ef",
      "39a96d04657ba68701668745d418002d",
      "d5f75e234dd16aa9014dd85293760002",
      "d5f75b320b812440010b8125553d0381",
      "d5f75b320b812440010b8125565b03c3",
      "8a95af9385ad9b880185c035ee740010",
      "8a0080a38d12eb3f018d6414507d0002",
      "8a95af938836475e0188423bdcdd0000",
      "d5f75b320b812440010b8125548b0356",
      "d5f75e233b6f9d60013b89153f36007f",
      "d5f75b37246b97970124914f1d19063a",
      "d5f75b320b812440010b812555430382",
      "d5f75b320b812440010b8125557c038d",
      "8a95af938619c1c801862c99df190000",
    ],
    adresgeblokkeerd: false,
    emailgeblokkeerd: false,
    emailleeg: false,
    geenLidkaart: false,
    oudleden: false,
    verminderdLidgeld: false,
    geweigerdLid: false,
    geenLidTenLaste: false,
    groepen: ["O1306G"],
    geenRijksregisternummer: [],
    groepseigen: [],
  },
  sortering: ["be.vvksm.groepsadmin.model.column.VVKSMFunktiesColumn"],
  delen: false,
  gedeeldvanuit: [],
} as const;

export const updateLeadersFilterMutation = AdminQueryFactory(
  "/ledenlijst/filter/huidige",
  {},
  {
    method: "PATCH",
    body: JSON.stringify(leadersFilter),
    headers: {
      accept: "application/json",
      "accept-language": "nl,en-US;q=0.9,en;q=0.8",
      "cache-control": "no-cache",
      "content-type": "application/json",
      pragma: "no-cache",
      priority: "u=1, i",
      responsetype: "arraybuffer",
    },
  },
);

export interface GroepsadministratieMember {
  waarden: Record<(typeof leadersFilter.kolommen)[number], string>;
  [key: string]: any;
}

interface GroepsadministratieMemberPage {
  leden: GroepsadministratieMember[];
  totaal: number;
}

const getActiveLeadersPageFromAdminQuery = (offset: number) =>
  AdminQueryFactory<GroepsadministratieMemberPage>(
    "/ledenlijst/filter/stateless",
    { offset: String(offset) },
    {
      method: "POST",
      body: JSON.stringify(leadersFilter),
      headers: {
        accept: "application/json",
        "accept-language": "nl,en-US;q=0.9,en;q=0.8",
        "cache-control": "no-cache",
        "content-type": "application/json",
        pragma: "no-cache",
        priority: "u=1, i",
        responsetype: "arraybuffer",
      },
    },
  )();

/** The groepsadmin returns 50 members per page, so fetch pages recursively until we have them all */
export const getActiveLeadersFromAdminQuery = async (
  offset = 0,
): Promise<GroepsadministratieMember[]> => {
  const response = await getActiveLeadersPageFromAdminQuery(offset);
  if (!response.ok) {
    throw new Error(`Groepsadmin ledenlijst failed (${response.status})`);
  }

  const { leden = [], totaal } = await response.json();
  const next = offset + leden.length;

  if (!leden.length || next >= totaal) return leden;
  return [...leden, ...(await getActiveLeadersFromAdminQuery(next))];
};
