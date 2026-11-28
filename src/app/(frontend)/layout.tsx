import type { Metadata } from "next";
import {
  DM_Serif_Display,
  Source_Sans_3,
} from "next/font/google";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import {
  getCustomNavItems,
  getFooterContact,
  getHeaderTopBar,
  getNewsAndSupportVisibility,
} from "@/payload/queries";
import "./globals.css";

// DM Serif Display ships in one weight only (400)
const dmSerif = DM_Serif_Display({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-dm-serif",
});
const source = Source_Sans_3({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "900"],
  style: ["normal", "italic"],
  variable: "--font-source",
});

export const metadata: Metadata = {
  title: "Grace House Nor Cal",
  description: "To bring hope to the hopeless.",
  // Browser tab / home-screen icon (served from public/images/).
  icons: {
    icon: "/images/favicon1.png",
    apple: "/images/favicon1.png",
  },
  // Concept stage: keep it out of search results.
  robots: { index: false, follow: false },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [customNav, footerContact, headerTopBar, newsAndSupportVisibility] =
    await Promise.all([
      getCustomNavItems(),
      getFooterContact(),
      getHeaderTopBar(),
      getNewsAndSupportVisibility(),
    ]);

  return (
    <html lang="en" className={`${dmSerif.variable} ${source.variable}`}>
      <body className="flex min-h-screen flex-col">
        <Nav
          lifeLinks={customNav.lifeLinks}
          moreLinks={customNav.moreLinks}
          topBar={headerTopBar}
          showNewsAndSupport={newsAndSupportVisibility.isPageVisible}
        />
        {children}
        <Footer
          phone={footerContact.phone}
          phoneHref={footerContact.phoneHref}
          email={footerContact.email}
          address={footerContact.address}
          brandName={footerContact.brandName}
          brandTagline={footerContact.brandTagline}
          missionText={footerContact.missionText}
          memorialPhoto={footerContact.memorialPhoto}
          memorialPhotoAlt={footerContact.memorialPhotoAlt}
          memorialName={footerContact.memorialName}
          memorialDates={footerContact.memorialDates}
          getHelpLabel={footerContact.getHelpLabel}
          hoursText={footerContact.hoursText}
          intakesText={footerContact.intakesText}
        />
      </body>
    </html>
  );
}
