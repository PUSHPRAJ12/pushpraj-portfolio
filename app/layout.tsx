import type { Metadata } from "next";
import { IBM_Plex_Mono, Instrument_Serif, Space_Grotesk } from "next/font/google";
import "./globals.scss";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "Pushpraj Singour — MERN Stack Developer & CS Student",
  description:
    "Portfolio of Pushpraj Singour, a motivated Computer Science student from Indore building web applications with MERN Stack, React.js, C, C++, and JavaScript.",
  keywords: [
    "Pushpraj Singour",
    "MERN Stack Developer",
    "Computer Science Student",
    "IPS Academy Indore",
    "React.js",
    "Node.js",
    "Data Structures and Algorithms",
  ],
  openGraph: {
    title: "Pushpraj Singour — MERN Stack Developer & CS Student",
    description:
      "Computer Science student skilled in MERN Stack, React.js, C, C++, JavaScript, and Data Structures & Algorithms.",
    type: "website",
    images: ["/images/pushpraj-singour.jpeg"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Pushpraj Singour — MERN Stack Developer & CS Student",
    description:
      "Building web applications with MERN Stack and solving problems with Data Structures & Algorithms.",
    images: ["/images/pushpraj-singour.jpeg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${instrumentSerif.variable} ${ibmPlexMono.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
