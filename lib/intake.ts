import type { AudienceId } from "@/lib/palette";

/**
 * What the Hub asks each kind of member.
 *
 * Three rules run through all four forms, from the notes of 12 December 2026:
 *
 *   1. Offer a list wherever a list will do. Most people would rather pick than
 *      write, and every tick box becomes a tag, which is what the search and the
 *      recommendations can actually use. Free text is kept for the two or three
 *      questions where the answer is genuinely open.
 *   2. Ask for nothing the form cannot take. Where an answer is a document — a logo,
 *      examples of work, proof of enrolment — the field is a file field, not a
 *      sentence asking somebody to describe it.
 *   3. Write the note under each question the way a form has to write it: what the
 *      answer is for, whether it is required before publication, and how long it is
 *      kept. That is the register these are in now.
 *
 * The shape of the questions is still the client's, from the questionnaire returned
 * on 9 December: a registered entity and its people for a provider, almost nothing
 * for a free business member, the institution for a student, and the two agreements
 * for everybody.
 */

export type IntakeFieldType =
  | "text"
  | "email"
  | "tel"
  | "url"
  | "select"
  | "longtext"
  | "checkbox"
  /** a group of tick boxes, whose answers become tags on the profile */
  | "checkboxes"
  /** a document the member attaches; the names are held, the files upload on submission */
  | "file";

export type IntakeField = {
  id: string;
  label: string;
  /** what the answer is for, whether it is required, and how long it is kept */
  why: string;
  /** shown under the field when it is missing, so the message is the requirement */
  rule?: string;
  type: IntakeFieldType;
  options?: string[];
  required?: boolean;
  /** a field the Hub checks itself rather than asking, such as a registry lookup */
  checked?: boolean;
  /** file fields only */
  accept?: string;
  multiple?: boolean;
  maxFiles?: number;
};

export type IntakeSection = {
  title: string;
  fields: IntakeField[];
};

export type IntakeForm = {
  title: string;
  sections: IntakeSection[];
};

/**
 * The note every form carries. Purpose, retention and rights, in the words a data
 * notice uses rather than the words a product uses.
 */
export const DATA_NOTE =
  "AI Hub South West CIC holds these answers to check listings, to match members with each other, and to report to its funders in aggregate. Answers marked required are needed before publication. They are kept while the account is open and for six months after it closes. You can ask to see or delete them at any time.";

const CONDUCT: IntakeField = {
  id: "conduct",
  label: "I accept the listing and conduct rules, and confirm that the material I attach is mine to use.",
  why: "Purpose: gives the Hub a basis to act on if a listing is challenged. Required before publication.",
  rule: "Required before publication.",
  type: "checkbox",
  required: true,
};

/** Tick boxes that become tags. Never a gate — they tune what somebody is shown. */
const TAGS = (id: string, label: string, options: string[]): IntakeField => ({
  id,
  label,
  why: "Purpose: to tune what you are shown and to make you findable. Optional.",
  type: "checkboxes",
  options,
});

const SECTORS = [
  "Retail and e-commerce",
  "Manufacturing",
  "Health and care",
  "Creative and media",
  "Construction and trades",
  "Food and farming",
  "Logistics",
  "Finance and professional services",
  "Education",
  "Public sector",
];

const PLACES = [
  "Plymouth",
  "Exeter",
  "Truro",
  "Bristol",
  "Bath",
  "Torbay",
  "Cornwall, elsewhere",
  "Devon, elsewhere",
  "Somerset",
  "Dorset",
  "Gloucestershire",
  "Wiltshire",
  "Elsewhere in the South West",
];

const AGREEMENTS = (who: string): IntakeSection => ({
  title: "Agreements",
  fields: [
    {
      id: "accurate",
      label: `I confirm the information given here is accurate and that I am authorised to submit it for ${who}.`,
      why: "Purpose: the basis the Hub relies on when it publishes. Required before publication.",
      rule: "Required before publication.",
      type: "checkbox",
      required: true,
    },
    {
      id: "terms",
      label: "I accept the terms of use and the privacy notice.",
      why: "Purpose: records that the terms were shown before submission. Required before publication.",
      rule: "Required before publication.",
      type: "checkbox",
      required: true,
    },
    CONDUCT,
  ],
});

export const INTAKE: Record<AudienceId, IntakeForm> = {
  // ---------------------------------------------------------------- provider
  provider: {
    title: "Your listing details",
    sections: [
      {
        title: "The legal entity",
        fields: [
          {
            id: "orgKind",
            label: "How is the organisation set up?",
            why: "Purpose: identifies what is being listed and which register it is checked against. Required before publication.",
            rule: "Required before publication.",
            type: "select",
            options: [
              "Limited company",
              "Limited liability partnership",
              "Sole trader",
              "Charity",
              "Community interest company",
              "Partnership",
              "Other",
            ],
            required: true,
          },
          {
            id: "legalName",
            label: "Registered name",
            why: "Purpose: the name on the register, used for the company check. Required before publication.",
            rule: "Required before publication.",
            type: "text",
            required: true,
          },
          {
            id: "tradingName",
            label: "Trading name, if different",
            why: "Purpose: the name members see. Optional — leave blank if it is the same.",
            type: "text",
          },
          {
            id: "companyNumber",
            label: "Company or charity number",
            why: "Purpose: verifies the entity against the public register. Required before publication.",
            rule: "Required before publication.",
            type: "text",
            required: true,
          },
          {
            id: "vat",
            label: "VAT number",
            why: "Purpose: shown to members who ask for it before an invoice. Optional.",
            type: "text",
          },
          {
            id: "registeredAddress",
            label: "Registered address",
            why: "Purpose: the address of record. Only the town is shown publicly. Required before publication.",
            rule: "Required before publication.",
            type: "longtext",
            required: true,
          },
        ],
      },
      {
        title: "The people behind it",
        fields: [
          {
            id: "contact",
            label: "Who is the named contact?",
            why: "Purpose: the person the Hub deals with about this listing. Required before publication.",
            rule: "Required before publication.",
            type: "text",
            required: true,
          },
          {
            id: "contactRole",
            label: "Their role",
            why: "Purpose: establishes that the contact can act for the organisation. Required before publication.",
            rule: "Required before publication.",
            type: "select",
            options: ["Director", "Owner", "Partner", "Employee", "Agent or consultant"],
            required: true,
          },
          {
            id: "businessEmail",
            label: "Organisation email address",
            why: "Purpose: verifies the listing against the organisation's own domain, and is where enquiries arrive. Required before publication.",
            rule: "Required before publication.",
            type: "email",
            required: true,
          },
          {
            id: "phone",
            label: "Telephone",
            why: "Purpose: used by the Hub team only, and only if there is a problem with the listing. Not shown publicly. Optional.",
            type: "tel",
          },
          {
            id: "website",
            label: "Website",
            why: "Purpose: shown on the listing, and checked that it resolves. Optional.",
            type: "url",
          },
        ],
      },
      {
        title: "The offer",
        fields: [
          {
            id: "sectors",
            label: "Which sectors do you work in?",
            why: "Purpose: matching, and the sectors shown on your listing. Required before publication.",
            rule: "Select at least one sector.",
            type: "checkboxes",
            options: SECTORS,
            required: true,
          },
          {
            id: "services",
            label: "What do you do?",
            why: "Purpose: matching, and the services shown on your profile. Required before publication.",
            rule: "Select at least one service.",
            type: "checkboxes",
            options: [
              "Strategy and readiness",
              "Data engineering",
              "Machine learning models",
              "Custom software",
              "Off-the-shelf AI tools",
              "Automation and workflow",
              "Training and workshops",
              "Audit and assurance",
            ],
            required: true,
          },
          {
            id: "offer",
            label: "What do you sell, to whom, and in which areas?",
            why: "Purpose: the opening lines of your listing, and read by the person who checks it. Required before publication.",
            rule: "Required before publication.",
            type: "longtext",
            required: true,
          },
          {
            id: "pricing",
            label: "How is your work priced?",
            why: "Purpose: shown on the listing so members can judge fit before making contact. Optional.",
            type: "select",
            options: [
              "Fixed price",
              "Day rate",
              "Retainer",
              "Project-based estimate",
              "Not published",
            ],
          },
          {
            id: "logo",
            label: "Your logo",
            why: "Purpose: shown on your listing. Square or wide, 400 pixels or more. Optional.",
            type: "file",
            accept: ".png,.jpg,.jpeg,.svg",
            maxFiles: 1,
          },
          {
            id: "samples",
            label: "Two examples of work",
            why: "Purpose: evidence for the listing. Documents, images or links. Required before publication.",
            rule: "Attach two examples.",
            type: "file",
            accept: ".pdf,.doc,.docx,.png,.jpg,.jpeg,.txt",
            multiple: true,
            maxFiles: 2,
            required: true,
          },
          {
            id: "insurance",
            label: "Do you hold insurance, a licence or an accreditation for your category?",
            why: "Purpose: shown to members before they commission work in a regulated category. Required before publication.",
            rule: "Required before publication.",
            type: "select",
            options: ["Professional indemnity in place", "Public liability in place", "Arranged on engagement", "None held"],
            required: true,
          },
          {
            id: "insuranceDoc",
            label: "Certificate, if you have one",
            why: "Purpose: held on file with the listing. Optional.",
            type: "file",
            accept: ".pdf,.png,.jpg,.jpeg",
            maxFiles: 1,
          },
          TAGS("providerTags", "Which of these should we put in front of you?", [
            "Enquiries from businesses",
            "Courses and training",
            "Local events",
            "Meeting other providers",
            "Publishing case studies",
            "Partnering on bids",
          ]),
        ],
      },
      AGREEMENTS("this organisation"),
    ],
  },

  // ---------------------------------------------------------------- business
  business: {
    title: "About your organisation",
    sections: [
      {
        title: "The organisation",
        fields: [
          {
            id: "company",
            label: "Trading name",
            why: "Purpose: the name shown on your account and in introductions. Required.",
            rule: "Required before your account is complete.",
            type: "text",
            required: true,
          },
          {
            id: "sector",
            label: "Which sector are you in?",
            why: "Purpose: matching, and the sector shown on your account. Required.",
            rule: "Select at least one sector.",
            type: "checkboxes",
            options: SECTORS,
            required: true,
          },
          {
            id: "size",
            label: "How many people work there?",
            why: "Purpose: matching, and reporting to funders in aggregate. Optional.",
            type: "select",
            options: ["Just me", "2 to 9", "10 to 49", "50 to 249", "250 or more"],
          },
          {
            id: "region",
            label: "Where are you based?",
            why: "Purpose: matching by distance, and local events. Required.",
            rule: "Required before your account is complete.",
            type: "select",
            options: PLACES,
            required: true,
          },
          {
            id: "website",
            label: "Website",
            why: "Purpose: shown on your account, and checked that it resolves. Optional.",
            type: "url",
          },
        ],
      },
      {
        title: "The people behind it",
        fields: [
          {
            id: "contact",
            label: "Who is the named contact?",
            why: "Purpose: the person the Hub deals with about this account. Required.",
            rule: "Required before your account is complete.",
            type: "text",
            required: true,
          },
          {
            id: "role",
            label: "Their role",
            why: "Purpose: matching, and to establish that the contact can act for the organisation. Required.",
            rule: "Required before your account is complete.",
            type: "select",
            options: [
              "Owner or director",
              "Operations",
              "Marketing",
              "Product or technical",
              "Finance",
              "Research",
              "Other",
            ],
            required: true,
          },
          {
            id: "businessEmail",
            label: "Work email address",
            why: "Purpose: confirms the account belongs to the organisation. A work address is preferred; a free mailbox is accepted. Required.",
            rule: "Required before your account is complete.",
            type: "email",
            required: true,
          },
          {
            id: "phone",
            label: "Telephone",
            why: "Purpose: used by the Hub team only if there is a problem with the account. Not shown publicly. Optional.",
            type: "tel",
          },
        ],
      },
      {
        title: "What you need",
        fields: [
          {
            id: "sourcing",
            label: "What are you looking to source, solve or research?",
            why: "Purpose: the brief the Hub matches against. Required.",
            rule: "Required before your account is complete.",
            type: "longtext",
            required: true,
          },
          {
            id: "timing",
            label: "When do you need it?",
            why: "Purpose: matching, and the order results are shown in. Required.",
            rule: "Required before your account is complete.",
            type: "select",
            options: [
              "Evaluating now",
              "In the next six months",
              "Researching and browsing",
              "No date yet",
            ],
            required: true,
          },
          {
            id: "budget",
            label: "Indicative budget",
            why: "Purpose: matching, and it saves a first conversation. Shown as a band, never as a figure. Optional.",
            type: "select",
            options: [
              "Under £2,000",
              "£2,000 to £10,000",
              "£10,000 to £50,000",
              "Over £50,000",
              "Not yet decided",
            ],
          },
          TAGS("businessTags", "What would you like to be sent?", [
            "Courses and education",
            "Local events",
            "Meeting other businesses",
            "Connecting with AI providers",
            "Sharing my own products or services",
            "Case studies",
          ]),
          {
            id: "noScrape",
            label: "I agree not to scrape, resell or solicit members.",
            why: "Purpose: protects the community. Required.",
            rule: "Required before your account is complete.",
            type: "checkbox",
            required: true,
          },
        ],
      },
      AGREEMENTS("this organisation"),
    ],
  },

  // ---------------------------------------------------------------- education
  education: {
    title: "Your student or educator details",
    sections: [
      {
        title: "The institution",
        fields: [
          {
            id: "institution",
            label: "Name of the institution",
            why: "Purpose: identifies the institution and lets the account be checked against it. Required.",
            rule: "Required before the account is complete.",
            type: "text",
            required: true,
          },
          {
            id: "kind",
            label: "What kind of institution is it?",
            why: "Purpose: matching, and which parts of the Hub are relevant. Required.",
            rule: "Required before the account is complete.",
            type: "select",
            options: [
              "University",
              "Further education college",
              "School",
              "Sixth form",
              "Independent training provider",
              "Other",
            ],
            required: true,
          },
          {
            id: "region",
            label: "Where is it?",
            why: "Purpose: matching by distance, and local events. Required.",
            rule: "Required before the account is complete.",
            type: "select",
            options: PLACES,
            required: true,
          },
          {
            id: "course",
            label: "Course and year, if you are studying",
            why: "Purpose: matching against placements and projects. Optional.",
            type: "text",
          },
          {
            id: "website",
            label: "Website",
            why: "Purpose: shown on the account, and checked that it resolves. Optional.",
            type: "url",
          },
        ],
      },
      {
        title: "Proving it",
        fields: [
          {
            id: "institutionalEmail",
            label: "Institutional email address",
            why: "Purpose: the quickest reliable verification of student or staff status. Required unless a document is attached below.",
            rule: "Enter an institutional address, or attach proof below.",
            type: "email",
          },
          {
            id: "studentId",
            label: "Proof of enrolment or employment",
            why: "Purpose: used where there is no institutional address. A letter, a contract or a student card. Optional.",
            type: "file",
            accept: ".pdf,.doc,.docx,.png,.jpg,.jpeg",
            maxFiles: 1,
          },
        ],
      },
      {
        title: "What you are here for",
        fields: [
          {
            id: "lookingFor",
            label: "What are you looking for?",
            why: "Purpose: matching, and the tags on the account. Required.",
            rule: "Select at least one.",
            type: "checkboxes",
            options: [
              "Resources and reading",
              "Courses and training",
              "Jobs and placements",
              "Mentoring",
              "Meeting people in the field",
              "Projects with businesses",
            ],
            required: true,
          },
          {
            id: "topics",
            label: "Which subject areas are relevant?",
            why: "Purpose: matching, and the tags the institution can be found by. Required.",
            rule: "Select at least one.",
            type: "checkboxes",
            options: SECTORS,
            required: true,
          },
          {
            id: "notes",
            label: "Anything else the Hub should know",
            why: "Purpose: read by the team when a match is considered. Optional.",
            type: "longtext",
          },
        ],
      },
      AGREEMENTS("this institution"),
    ],
  },

  // ---------------------------------------------------------------- curious
  curious: {
    title: "A little about you, optionally",
    sections: [
      {
        title: "About you",
        fields: [
          {
            id: "interests",
            label: "What are you interested in?",
            why: "Purpose: to tune the guides, events and people you are shown. Optional.",
            type: "checkboxes",
            options: [
              "Courses and education",
              "Local events",
              "Meeting people",
              "Connecting with businesses",
              "Sharing my own products or services",
              "Reading the guides",
            ],
          },
          {
            id: "region",
            label: "Where are you based?",
            why: "Purpose: matches you to local events and courses. Optional.",
            type: "select",
            options: PLACES,
          },
          {
            id: "updates",
            label: "How would you like to hear from the Hub?",
            why: "Purpose: to send only what you have asked for. Optional.",
            type: "checkboxes",
            options: ["A monthly email", "Events near me", "New guides", "Nothing for now"],
          },
        ],
      },
      {
        title: "The rules",
        fields: [CONDUCT],
      },
    ],
  },
};

/** Convenience: every question for a path, flattened. */
export function allFields(id: AudienceId): IntakeField[] {
  return INTAKE[id].sections.flatMap((section) => section.fields);
}

/**
 * Green when every required answer is present, amber when it is not.
 *
 * The client's scheme has three outcomes. Red is deliberately absent here: red comes
 * from a check the Hub runs against a register, which is a person's decision and not
 * something a form can reach on its own.
 */
export type Outcome = {
  level: "green" | "amber";
  missing: IntakeField[];
  canPublish: boolean;
};

export function outcomeFor(
  id: AudienceId,
  answers: Record<string, string | boolean | string[]>,
): Outcome {
  const missing = allFields(id).filter((field) => {
    if (!field.required) return false;
    const value = answers[field.id];
    if (Array.isArray(value)) return value.length === 0;
    if (typeof value === "boolean") return !value;
    return !String(value ?? "").trim();
  });
  const canPublish = missing.length === 0;
  return { level: canPublish ? "green" : "amber", missing, canPublish };
}
