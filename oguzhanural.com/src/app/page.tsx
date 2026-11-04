import Hero from "@/components/home/Hero";
import Story from "@/components/home/Story";
import SelectedWork from "@/components/home/SelectedWork";
import Principles from "@/components/home/Principles";
import Currently from "@/components/home/Currently";
import AskInvitation from "@/components/home/AskInvitation";
import SiteAsProject from "@/components/home/SiteAsProject";
import Contact from "@/components/home/Contact";

export default function Home() {
  return (
    <>
      <Hero />
      <Story />
      <SelectedWork />
      <Principles />
      <Currently />
      <AskInvitation />
      <SiteAsProject />
      <Contact />
    </>
  );
}
