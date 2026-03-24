import { IndustrySection } from "@/components/home/IndustrySection"
import { CategoryGrid } from "@/components/home/CategoryGrid"
import ContactBlock from "@/components/home/ContactBlock"

export default async function HomePage() {
  return (
    <>
      <IndustrySection />
      <CategoryGrid />
      <ContactBlock />
    </>
  )
}
