import Nav from '@/components/Nav'
import Hero from '@/components/Hero'
import Problem from '@/components/Problem'
import HowItWorks from '@/components/HowItWorks'
import SocialProof from '@/components/SocialProof'
import FooterCta from '@/components/FooterCta'
import AnimatedSection from '@/components/AnimatedSection'

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <AnimatedSection delay={0.1}>
          <Problem />
        </AnimatedSection>
        <AnimatedSection delay={0.1}>
          <HowItWorks />
        </AnimatedSection>
        <AnimatedSection delay={0.1}>
          <SocialProof />
        </AnimatedSection>
      </main>
      <FooterCta />
    </>
  )
}
