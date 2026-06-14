import Nav from '@/components/Nav'
import Hero from '@/components/Hero'
import Problem from '@/components/Problem'
import HowItWorks from '@/components/HowItWorks'
import SocialProof from '@/components/SocialProof'
import FooterCta from '@/components/FooterCta'

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Problem />
        <HowItWorks />
        <SocialProof />
      </main>
      <FooterCta />
    </>
  )
}
