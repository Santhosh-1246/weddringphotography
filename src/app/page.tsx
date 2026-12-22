import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import {
  ClientStoriesSection,
  SelectedWorksSection,
} from "@/components/sections/Portfolio";
import Services from "@/components/sections/Services";
import WhyChooseUs from "@/components/sections/WhyChooseUs";
import Films from "@/components/sections/Films";
import Testimonials from "@/components/sections/Testimonials";
import InstagramStrip from "@/components/sections/InstagramStrip";
import Booking from "@/components/sections/Booking";
import { getSiteConfig } from "@/lib/siteConfig";

export const dynamic = "force-dynamic";

export default async function Home() {
  const siteConfig = await getSiteConfig();

  return (
    <>
      <Hero slides={siteConfig.heroSlides} />
      <About />
      <SelectedWorksSection selectedPhotos={siteConfig.selectedWorks} />
      <Services />
      <ClientStoriesSection />
      <WhyChooseUs />
      <Films films={siteConfig.films} />
      <Testimonials />
      <InstagramStrip />
      <Booking />
    </>
  );
}
