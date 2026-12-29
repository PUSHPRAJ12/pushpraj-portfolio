import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Pushpraj Singour — MERN Stack Developer",
    short_name: "Pushpraj Singour",
    description: "Personal portfolio of Pushpraj Singour, Computer Science student and MERN Stack developer.",
    start_url: "/",
    display: "standalone",
    background_color: "#08090a",
    theme_color: "#08090a",
    icons: [{ src: "/images/pushpraj-singour.jpeg", sizes: "1254x1254", type: "image/jpeg" }],
  };
}
