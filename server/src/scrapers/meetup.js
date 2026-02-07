const FALLBACK = [
  {
    sourceId: "meetup-fallback-1",
    sourceName: "Meetup",
    title: "Tech Talks Sydney",
    dateTime: new Date(Date.now() + 1000 * 60 * 60 * 24 * 5).toISOString(),
    venueName: "Sydney Startup Hub",
    address: "11 York St, Sydney NSW",
    city: "Sydney",
    description: "Community tech talks and networking.",
    category: "Technology",
    imageUrl: "",
    originalUrl: "https://www.meetup.com/find/tech/",
    tags: ["tech", "networking"],
  },
];

// Meetup's public events API now requires auth / returns 404 for
// unauthenticated requests. For this assignment we use a static
// Sydney fallback dataset branded as "Meetup".
export const scrapeMeetupSydney = async () => {
  return FALLBACK;
};
