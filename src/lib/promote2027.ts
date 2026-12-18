import { NEXT_EDITIONS } from "@/data/nextEditions";

/**
 * Shows the 2027 edition on hubs and schedules for events whose 2027 dates are
 * known and whose 2026 edition has been played. The 2026 dates stay in the
 * source data; only the displayed record is advanced. Events still to be
 * played in 2026 (pending2026) keep their 2026 dates.
 */
type Venue = { course?: string; location?: string; unconfirmed?: boolean };

// 2027 venue as posted by the organizer, with its location. Events not listed
// keep their stored venue (same venue in 2027, or 2027 venue not announced).
const VENUES_2027: Record<string, Venue> = {
  "midam/usga-womens-mid-am": { course: "Country Club of Buffalo", location: "Williamsville, NY" },
  "midam/usga-mens-mid-am": { course: "Jupiter Hills Club (Hills and Village Courses)", location: "Tequesta, FL" },
  "midam/canadian-mens-mid-amateur": { course: "Belvedere Golf Club", location: "Charlottetown, P.E.I." },
  "midam/snedeker-memorial": { course: "The Lakewood Club (Dogwood Course)" },
  "midam/the-stocker-cup": { course: "Preserve Golf Club" },
  "midam/european-mens-mid-amateur": { course: "Golf de Chiberta", location: "France" },
  "junior/womens-western-junior": { course: "Park Ridge Country Club", location: "Park Ridge, IL" },
  "junior/rolex-girls-junior": { course: "The Loxahatchee Club", location: "Jupiter, FL" },
  "junior/southern-junior-championship": { course: "Texarkana Country Club", location: "Texarkana, AR" },
  "junior/western-junior": { course: "Windsong Farm Golf Club (South Course)", location: "Independence, MN" },
  "junior/wyndham-cup": { course: "Old Town Club", location: "Winston-Salem, NC" },
  "junior/us-girls-junior": { course: "Canterbury Golf Club", location: "Cleveland, OH" },
  "junior/us-junior-amateur": { course: "Chambers Bay", location: "University Place, WA" },
  "junior/boys-junior-pga": { course: "NCR Country Club", location: "Kettering, OH" },
  "junior/us-womens-amateur": { course: "Pinehurst Resort & C.C. (Course No. 2)", location: "Village of Pinehurst, NC" },
  "junior/us-amateur": { course: "Oak Hill Country Club (East and West Courses)", location: "Pittsford, NY" },
  "junior/ajga-ping-invitational": { unconfirmed: true },
  "senior/society-of-seniors-senior-masters": { course: "Indian Wells Golf Resort (Celebrity Course)" },
  "senior/trans-mississippi-senior-championship": { course: "Old Waverly Club (Old Waverly Course)", location: "West Point, MS" },
  "senior/ra-senior-amateur": { course: "Blairgowrie", location: "Scotland" },
  "senior/usga-mens-senior-amateur": { course: "Seattle Golf Club", location: "Seattle, WA" },
  "senior/us-senior-womens-amateur": { course: "Columbia Country Club", location: "Chevy Chase, MD" },
  "senior/california-senior-amateur": { course: "Virginia CC", location: "" },
  "senior/society-of-seniors-dale-morey": { course: "The Club at Quail Ridge (North Course)", location: "Boynton Beach, FL" },
  "senior/society-of-seniors-ralph-bogart": { course: "Hammock Beach Resort & Spa (Conservatory Course)", location: "Palm Coast, FL" },
  "senior/golfweek-senior-national-championship": { course: "Bermuda Run Golf & Country Club", location: "Bermuda Run, NC" },
};

const COURSE_DETAIL_KEYS = [
  "coursePar",
  "courseYardage",
  "courseRating",
  "courseSlope",
  "courseTeeName",
  "courseDesigner",
  "courseYear",
  "courseNotes",
] as const;

type Promotable = {
  name?: string;
  channel?: string;
  slug: string;
  startDate?: string;
  endDate?: string;
  dates2026?: string;
  month?: string | number;
  course?: string;
  location?: string;
  venueStatus?: "unconfirmed";
  [key: string]: unknown;
  liveStatus?: string;
};

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function promote2027<T extends object>(channel: "midam" | "junior" | "senior", input: T): T {
  const event = input as Promotable;
  const key = `${channel}/${event.slug}`;
  const next = NEXT_EDITIONS[key];
  if (!next || next.pending2026) return input;
  if (event.startDate && event.startDate >= next.startDate) return input;

  const out = { ...event } as Promotable;
  out.startDate = next.startDate;
  out.endDate = next.endDate;
  const monthNum = Number(next.startDate.slice(5, 7));
  if (typeof event.month === "number") out.month = monthNum;
  else if (typeof event.month === "string") out.month = `${MONTHS[monthNum - 1]} 2027`;
  if (event.dates2026 !== undefined) out.dates2026 = undefined;

  // A finished 2026 edition stays finished once its dates move to 2027.
  if (!out.liveStatus && event.endDate && event.endDate.startsWith("2026")) out.liveStatus = "completed";

  const venue = VENUES_2027[key];
  if (venue?.unconfirmed) {
    out.venueStatus = "unconfirmed";
  } else if (venue) {
    if (venue.course && venue.course !== event.course) {
      out.course = venue.course;
      for (const detail of COURSE_DETAIL_KEYS) {
        if (detail in out) out[detail] = undefined;
      }
    }
    if (venue.location !== undefined) out.location = venue.location || undefined;
  }
  return out as unknown as T;
}
