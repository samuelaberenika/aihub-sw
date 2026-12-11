import type { AudienceId } from "@/lib/palette";

/**
 * What the Hub asks each kind of member at sign-up.
 *
 * These are the Hub's own questions, not ours. They come from the questionnaire
 * returned on 9 December, where the client set out a different intake form for each
 * kind of member and, for each question, what it is for and what would make it pass
 * on its own. Both of those are carried here: `why` is their reasoning, shown to the
 * member as the hint, and `rule` is their auto-pass rule, shown as what the Hub
 * checks.
 *
 * The reasoning for the shape is theirs, and it is worth keeping in view:
 *
 * - A paid business member is verified, because they are taking money through the
 *   platform and members have to be able to trust what they find.
 * - A free business member is not put through company checks. Their words: requiring
 *   that "will suppress signups". Instead the corporate domain is checked, and
 *   selling, bulk messaging and publishing are held back until the business is
 *   verified.
 * - A student is verified by their institution, with a document as the fallback for
 *   anyone who does not have an institutional address.
 * - A member of the public is asked almost nothing, because they are here to read.
 *
 * One point in their answer is deliberately still open: whether educators become a
 * separate provider type. That is flagged where it arises rather than decided here.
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
  | "checkboxes";

export type IntakeField = {
  id: string;
  label: string;
  /** their "why it matters" — shown as the hint under the question */
  why: string;
  /** their "auto-pass rule" — what the Hub checks, shown in small print */
  rule?: string;
  type: IntakeFieldType;
  options?: string[];
  required?: boolean;
  /** a field the Hub checks itself rather than asking, such as a registry lookup */
  checked?: boolean;
};

export type IntakeSection = {
  title: string;
  fields: IntakeField[];
};

export type IntakeForm = {
  title: string;
  intro: string;
  sections: IntakeSection[];
  /** what this member cannot do until the form is complete */
  limited: string[];
  /** shown when the form is complete */
  published: string;
};

const CONDUCT: IntakeField = {
  id: "conduct",
  label: "I accept the Hub's listing and conduct rules, and confirm that the content I upload is mine to upload.",
  why: "Creates a baseline the Hub can act on if something goes wrong.",
  type: "checkbox",
  required: true,
};

/**
 * A group of tick boxes.
 *
 * The client asked for these on 10 December, in every member's form: some questions
 * "are just tick box exercises, because then they become tags as well". They are
 * deliberately not gates — the rule says so out loud — because their purpose is to
 * tune what a member is shown, and to turn the free-text interests questions into
 * something the directory can act on.
 */
const TAGS = (id: string, label: string, options: string[]): IntakeField => ({
  id,
  label,
  why: "Each one you tick becomes a tag on your profile. Tags tune what the Hub puts in front of you.",
  rule: "Nothing to pass — tags shape what you are shown, they do not gate anything.",
  type: "checkboxes",
  options,
});

export const INTAKE: Record<AudienceId, IntakeForm> = {
  // ---------------------------------------------------------------- provider
  provider: {
    title: "Your listing details",
    intro:
      "You are joining as a business that sells AI services or products. This is what the Hub checks before your listing goes live, so members can trust what they find. Nothing here is published until it passes.",
    sections: [
      {
        title: "The legal entity",
        fields: [
          {
            id: "legalName",
            label: "What is your legal business name and company registration number?",
            why: "Confirms a real trading entity.",
            rule: "Registry lookup returns active, and the name matches.",
            type: "text",
            required: true,
          },
          {
            id: "tradingName",
            label: "Is your trading name different from your legal name? If so, what is it?",
            why: "Prevents obscured ownership.",
            rule: "Explanation present and consistent.",
            type: "text",
          },
          {
            id: "registeredAddress",
            label: "What is your registered address, and your operating address if different?",
            why: "Confirms location and legitimacy.",
            rule: "Address matches the registry or is explained.",
            type: "longtext",
            required: true,
          },
          {
            id: "vat",
            label: "What is your VAT or tax ID, if applicable?",
            why: "Supports payment and compliance checks.",
            rule: "Valid format, or declared as not registered.",
            type: "text",
          },
        ],
      },
      {
        title: "The people behind it",
        fields: [
          {
            id: "contact",
            label: "Who is the owner or authorised contact, and what is their role?",
            why: "Confirms authority to represent the business.",
            rule: "A named person, their role, and a business email or profile.",
            type: "text",
            required: true,
          },
          {
            id: "businessEmail",
            label: "What is your business email, phone number and website?",
            why: "Confirms a real trading presence.",
            rule: "A domain email matching the website domain.",
            type: "email",
            required: true,
          },
        ],
      },
      {
        title: "The offer",
        fields: [
          {
            id: "offer",
            label: "What do you sell, to whom, at what price, and in which areas?",
            why: "Confirms a fit with the Hub.",
            rule: "Category is allowed and the description is specific.",
            type: "longtext",
            required: true,
          },
          {
            id: "samples",
            label: "Upload your logo and two sample listings, products or case studies.",
            why: "Confirms the offer is real and presentable.",
            rule: "Both supplied, and the content meets the quality standard.",
            type: "text",
            required: true,
          },
          {
            id: "insurance",
            label: "Do you hold insurance, a licence or an accreditation required for your category?",
            why: "Protects members in regulated categories.",
            rule: "Document uploaded, or the category is not regulated.",
            type: "text",
          },
          TAGS("providerTags", "Which of these should the Hub put in front of you?", [
            "Enquiries from businesses",
            "Courses and training",
            "Local events",
            "Meeting other providers",
            "Publishing case studies",
            "Partnering on bids",
          ]),
          CONDUCT,
        ],
      },
    ],
    limited: [
      "Your listing stays out of the directory",
      "You cannot post events or sell through the Hub yet",
    ],
    published:
      "Once the registry check passes, your email matches your website, your category is allowed and your profile is complete, your listing goes live on its own and the Hub team is told. Anything that needs a person becomes an amber case, not a refusal.",
  },

  // ---------------------------------------------------------------- business
  business: {
    title: "About your organisation",
    intro:
      "You are here to find, buy or research AI. This is deliberately short: the Hub does not ask a free member for company registration, because that puts people off signing up. What it does check is that you are a real organisation rather than a duplicate or a seller in disguise.",
    sections: [
      {
        title: "Who you are",
        fields: [
          {
            id: "email",
            label: "What is your work email address?",
            why: "Separates genuine business users from casual or duplicate accounts.",
            rule: "A corporate domain, not a free mailbox.",
            type: "email",
            required: true,
          },
          {
            id: "company",
            label: "Are you a business? If so, what is your company name and website?",
            why: "Confirms the organisation exists.",
            rule: "The website resolves and the company name appears on it.",
            type: "text",
            required: true,
          },
          {
            id: "role",
            label: "What is your role and department?",
            why: "Shows relevant intent.",
            rule: "A role chosen from a defined list.",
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
        ],
      },
      {
        title: "The organisation",
        fields: [
          {
            id: "size",
            label: "How many people work there, and in which industry?",
            why: "Supports segmentation and matching.",
            rule: "Both completed.",
            type: "select",
            options: [
              "1–9 people",
              "10–49 people",
              "50–249 people",
              "250+ people",
              "Sole trader",
            ],
            required: true,
          },
          {
            id: "region",
            label: "Which country or region are you buying or operating in?",
            why: "Supports directory and event relevance.",
            rule: "A country selected.",
            type: "text",
            required: true,
          },
        ],
      },
      {
        title: "What you need",
        fields: [
          {
            id: "sourcing",
            label: "What are you looking to source, solve or research?",
            why: "Confirms you are a buyer-side member, not a seller in disguise.",
            rule: "At least one approved category selected.",
            type: "longtext",
            required: true,
          },
          {
            id: "timing",
            label: "Are you evaluating a purchase now, in the next six months, or researching?",
            why: "Distinguishes active demand from browsing.",
            rule: "One option selected.",
            type: "select",
            options: ["Evaluating now", "In the next six months", "Researching and browsing"],
            required: true,
          },
          TAGS("businessTags", "What would you like the Hub to send you?", [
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
            why: "Protects the community.",
            rule: "Accepted.",
            type: "checkbox",
            required: true,
          },
        ],
      },
    ],
    limited: [
      "You cannot sell or publish a listing until your organisation is verified",
      "You cannot message members in bulk",
    ],
    published:
      "Viewing is open from the moment your email domain and website check out. Selling, publishing and bulk messaging stay switched off until the organisation is verified — which keeps the directory trustworthy without making anyone wait to read.",
  },

  // ---------------------------------------------------------------- education
  education: {
    title: "Your student or educator details",
    intro:
      "Students are verified through their institution, which is the quickest reliable way to do it. If you do not have an institutional address, a student ID or enrolment letter does the same job a little more slowly.",
    sections: [
      {
        title: "You",
        fields: [
          {
            id: "name",
            label: "What is your full name and age band?",
            why: "Confirms eligibility and any safeguarding needs.",
            rule: "16 and over, or routed through a guardian process.",
            type: "select",
            options: ["Under 16", "16–17", "18–24", "25–39", "40+"],
            required: true,
          },
          {
            id: "institution",
            label: "Which institution are you studying at?",
            why: "Confirms student status.",
            rule: "Chosen from a list, or entered.",
            type: "text",
            required: true,
          },
          {
            id: "course",
            label: "What course and year are you in, and when do you expect to finish?",
            why: "Confirms current status.",
            rule: "All three completed.",
            type: "text",
            required: true,
          },
        ],
      },
      {
        title: "Proving it",
        fields: [
          {
            id: "institutionalEmail",
            label: "What is your institutional email address?",
            why: "The fastest reliable verification.",
            rule: "A .ac.uk, .edu or recognised institutional domain.",
            type: "email",
          },
          {
            id: "studentId",
            label:
              "If you do not have an institutional email, can you upload a student ID or an enrolment letter?",
            why: "Covers the legitimate exceptions.",
            rule: "A document uploaded, for manual or limited approval.",
            type: "text",
          },
        ],
      },
      {
        title: "What you are here for",
        fields: [
          {
            id: "lookingFor",
            label: "What are you looking for?",
            why: "Confirms intended use, and each one becomes a tag on your profile.",
            rule: "At least one selected.",
            type: "checkboxes",
            options: [
              "Resources and reading",
              "Courses and training",
              "Jobs and placements",
              "Mentoring",
              "Meeting people in the field",
            ],
            required: true,
          },
          {
            id: "topics",
            label: "Which topics or industries interest you?",
            why: "Supports matching and recommendations, and becomes tags you can be found by.",
            rule: "At least one selected.",
            type: "checkboxes",
            options: [
              "Retail and e-commerce",
              "Manufacturing",
              "Health and care",
              "Creative and media",
              "Construction and trades",
              "Food and farming",
              "Logistics",
              "Finance and professional services",
            ],
            required: true,
          },
          CONDUCT,
        ],
      },
    ],
    limited: ["Student areas stay locked until your institution or your document is confirmed"],
    published:
      "An institutional email verifies you on the spot. Without one, your profile goes live in a limited form while the Hub checks the document you upload — usually the same day, and never more than three working days.",
  },

  // ---------------------------------------------------------------- curious
  curious: {
    title: "A little about you, optionally",
    intro:
      "You are here to read and to look around, and the Hub is not going to get in the way of that. Everything below is optional except the two agreements at the end.",
    sections: [
      {
        title: "What brought you here",
        fields: [
          {
            id: "interests",
            label: "What are you interested in?",
            why: "Helps decide what to put in front of you.",
            rule: "Optional — it only shapes recommendations.",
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
            label: "Which part of the South West are you in?",
            why: "Supports local events and directory results.",
            rule: "Optional.",
            type: "text",
          },
        ],
      },
      {
        title: "The rules",
        fields: [CONDUCT],
      },
    ],
    limited: ["Nothing is held back for a public member — reading is always open"],
    published:
      "Public reading needs no approval at all. The two agreements are there so the community has something to hold to, not as a gate.",
  },
};

/** Convenience: every question for a path, flattened. */
export function allFields(id: AudienceId): IntakeField[] {
  return INTAKE[id].sections.flatMap((s) => s.fields);
}

/**
 * The three outcomes the client set out, applied to what we can actually judge here.
 *
 * Their scheme is green, amber and red. Green and amber are decided by what the
 * member has filled in. Red is not something a form can reach on its own — it comes
 * from a registry check, a sanctions match or a prohibited category — so this
 * returns green or amber only, and the page says plainly that the red checks are
 * the Hub's, not the form's.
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
  const missing = allFields(id).filter(
    (f) => f.required && !String(answers[f.id] ?? "").trim(),
  );
  return { level: missing.length === 0 ? "green" : "amber", missing, canPublish: missing.length === 0 };
}
