// One source of truth for contact info and hours. Later this becomes a Payload global.
export const site = {
  name: "Grace House",
  tagline: "NOR CAL",
  phone: "(916) 470-0408",
  phoneHref: "tel:+19164700408",
  email: "gracehouse6121@gmail.com",
  hours: {
    label: "Mon–Fri, 9am–5pm",
    days: [1, 2, 3, 4, 5], // 0 = Sunday
    open: 9,
    close: 17,
    timeZone: "America/Los_Angeles",
  },
  nav: [
    { label: "Home", href: "/" },
    {
      label: "About",
      children: [
        { label: "Our Mission", href: "/about/mission" },
        { label: "The Four Pillars", href: "/about/four-pillars" },
        { label: "Common Questions", href: "/common-questions" },
        { label: "Board Members", href: "/about/board" },
        { label: "Staff", href: "/about/staff" },
        { label: "News & Support", href: "/news-and-support" },
        { label: "Upcoming Events", href: "/events" },
      ],
    },
    { label: "Lives Changed", href: "/stories" },
    { label: "Feeding the Streets", href: "/feeding-the-streets" },
  ],
  facts: [
    "Private pay: no Medi-Cal or insurance",
    "Intakes on weekdays only",
    "Not a detox center. If you are still using or in withdrawal, seek medical care first.",
  ],
  // Donation details
  paypal: {
    email: "GraceHouseNorCal@comcast.net",
    donateHref:
      "https://www.paypal.com/donate/?business=GraceHouseNorCal%40comcast.net&no_recurring=0&currency_code=USD",
  },
  venmo: {
    username: "@Gracehouse-NorCal",
    profileHref: "https://account.venmo.com/u/Gracehouse-NorCal",
  },
  // Confirm these national numbers before launch.
  crisisLines: [
    { label: "Emergency or overdose", text: "Call 911", href: "tel:911" },
    {
      label: "Crisis or suicidal thoughts",
      text: "Call or text 988",
      href: "tel:988",
    },
    {
      label: "Find treatment, 24/7",
      text: "SAMHSA 1-800-662-4357",
      href: "tel:18006624357",
    },
  ],
};
