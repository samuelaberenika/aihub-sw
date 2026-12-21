
export type RegionalEvent = {
  id: string;
  title: string;
  city: string;
  category: string;
  venue: string;
  date: string;
  image: string;
};

// Demonstration events for testing the Regional Highlights rail.
// Replace with approved event data before production.

export const regionalEvents: RegionalEvent[] = [
  {
    id: "1",
    title: "The Future of Marine AI",
    city: "Plymouth",
    category: "Tech Workshop",
    venue: "The Hoe, Plymouth",
    date: "2024-10-24",
    image: "/events/marine-ai.jpg",
  },
  {
    id: "2",
    title: "Founders Coffee & Algorithms",
    city: "Exeter",
    category: "Networking",
    venue: "Exeter Science Park",
    date: "2024-11-02",
    image: "/events/founders-coffee.jpg",
  },
  {
    id: "3",
    title: "Community AI Workshop",
    city: "Truro",
    category: "Workshop",
    venue: "Venue to be confirmed",
    date: "2024-11-15",
    image: "/events/community-ai.jpg",
  },
  {
    id: "4",
    title: "AI for Small Businesses",
    city: "Bristol",
    category: "Business",
    venue: "Venue to be confirmed",
    date: "2024-11-22",
    image: "/events/ai-business.jpg",
  },
  {
    id: "5",
    title: "Responsible AI and Education",
    city: "Falmouth",
    category: "Education",
    venue: "Venue to be confirmed",
    date: "2024-12-03",
    image: "/events/ai-education.jpg",
  },
  {
    id: "6",
    title: "Regional AI Innovation Meetup",
    city: "Taunton",
    category: "Networking",
    venue: "Venue to be confirmed",
    date: "2024-12-12",
    image: "/events/innovation-meetup.jpg",
  },
];
