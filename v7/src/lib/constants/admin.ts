export const ADMIN_API_BASE_URL =
  "https://groepsadmin.scoutsengidsenvlaanderen.be/groepsadmin/rest-ga";

/** Hard coded webmaster user ID */
export const WEBMASTER_USER_ID = [
  "d5f75b320ef19609010ef2d4016001a6" // Lennert De Ryck
];
/** The groups that can login on the platform */
export const SUPPPORTED_GROUP_IDS = [
  "O1306G" // Supported group number for Haegepoorters
];
export const WEBMASTER_FUNCTION_CODE = ["WEB"];
export const HEAD_LEADER_FUNCTION_CODE = ["GRL", "AGRL"];
export const LEADER_FUNCTION_CODE = [
  "KPL",
  "AKPL",
  "WPL",
  "AWPL",
  "JGVL",
  "AJGVL",
  "GVL",
  "AGVL",
];

/**
 * Rewrites a leader's groepsadmin functions before they're matched to CMS roles.
 * When a leader has every function in `when`, those are replaced by `then`.
 */
export const LEADER_FUNCTION_TRANSFORMS: { when: string[]; then: string[] }[] =
  [
    { when: ["JGVL", "Woudloperleiding"], then: ["Woudloperleiding"] },
    { when: ["WPL", "Woudloperleiding"], then: ["Woudloperleiding"] },
    { when: ["AWPL", "Woudloperleiding"], then: ["Woudloperleiding"] }
  ];
export const MEMBER_WITHOUT_FUNCTION_CODE = ["LL"];
