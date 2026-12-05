import { motion, useReducedMotion } from 'framer-motion';
import { Compass, MessageCircle, PhoneCall, ShieldCheck } from 'lucide-react';
import ZenCharacter from '../components/ZenCharacter';
import ZenChat from '../components/ZenChat';
import Particles from '../components/Particles';
import { Button, Reveal, Section, SectionHeading } from '../components/ui';
import { useSeo } from '../hooks/useSeo';

const CAPABILITIES = [
  { icon: Compass, title: 'Explore our solutions', text: 'Ask about our services, SaaS products and how they fit your business.' },
  { icon: MessageCircle, title: 'Get quick answers', text: 'Find information about CENIZAS, our projects and how we work.' },
  { icon: PhoneCall, title: 'Connect with the team', text: 'Zen points you to the right next step — contact, support or a demo.' },
  { icon: ShieldCheck, title: 'Accurate by design', text: 'Zen answers only from company-approved information and never guesses prices or details.' },
];

export default function MeetZen() {
  const reduce = useReducedMotion();
  useSeo({ title: 'Meet Zen — AI Assistant', description: 'Meet Zen, the AI-powered assistant of CENIZAS. Ask about our services, products, projects and how to connect with our team.' });
  return (
    <>
      <section className="dark relative isolate overflow-hidden bg-bg pb-20 pt-32 text-ink sm:pt-36">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_30%_40%,rgba(255,106,0,.28),transparent_60%)]" />
        <div className="absolute inset-0 -z-10 bg-grid opacity-50 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
        <Particles />
        <div className="container-x">
          {/* Realistic Zen, wings spread, rising out of a warm glow */}
          <div className="relative mx-auto max-w-6xl">
            <div className="pointer-events-none absolute left-1/2 top-[38%] -z-10 h-[140%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(255,138,54,.45),rgba(255,106,0,.12)_55%,transparent)] blur-2xl" />
            <div className="pointer-events-none absolute left-1/2 top-[30%] -z-10 aspect-square w-[34%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-brand/25 motion-safe:animate-[spin_40s_linear_infinite] [border-style:dashed]" />
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 40, scale: 0.94, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
              transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
              className="-mx-[32%] sm:-mx-[8%] lg:mx-0"
            >
              <motion.div animate={reduce ? undefined : { y: [0, -10, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}>
                <ZenCharacter variant="wings" className="w-full drop-shadow-[0_30px_60px_rgba(255,106,0,0.35)] [filter:saturate(1.08)_contrast(1.04)]" />
              </motion.div>
            </motion.div>
          </div>
          <motion.div initial={reduce ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.8 }} className="relative mx-auto -mt-4 max-w-3xl text-center sm:-mt-10">
            <p className="eyebrow mb-4 justify-center">Meet Zen</p>
            <h1 className="h-display text-4xl sm:text-6xl">Hi, I am Zen. <span className="text-gradient">You can ask me anything.</span></h1>
            <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-muted">He failed, learned and rose higher. Now he is your companion to explore CENIZAS, discover our solutions and get the information you need.</p>
          </motion.div>
        </div>
        <div className="container-x mt-14">
          <motion.div initial={reduce ? false : { opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 0.9 }} className="mx-auto max-w-4xl">
            <div className="card flex h-[620px] max-h-[80vh] flex-col overflow-hidden shadow-soft">
              <div className="flex items-center gap-3 border-b border-line px-5 py-4">
                <span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" /></span>
                <p className="text-sm font-medium">Zen is online</p>
                <p className="ml-auto text-xs text-muted">CENIZAS AI assistant</p>
              </div>
              <ZenChat className="flex-1" />
            </div>
          </motion.div>
        </div>
      </section>

      <Section>
        <div className="container-x">
          <SectionHeading eyebrow="What Zen can do" title="Intelligent assistance, grounded in facts." align="center" />
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CAPABILITIES.map(({ icon: I, title, text }, i) => (
              <Reveal key={title} delay={i * 0.07} className="card card-glow p-7">
                <I className="h-7 w-7 text-brand" aria-hidden="true" />
                <h3 className="mt-6 text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-16 flex flex-col items-center gap-4 text-center">
            <p className="text-lg text-muted">Prefer to talk to a person?</p>
            <div className="flex flex-col gap-3 sm:flex-row"><Button to="/contact" icon>Contact Our Team</Button><Button to="/book-a-demo" variant="secondary">Book a Demo</Button></div>
          </Reveal>
        </div>
      </Section>
    </>
  );
}
