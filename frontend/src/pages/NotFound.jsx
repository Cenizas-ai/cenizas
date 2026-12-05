import { Button } from '../components/ui';
import ZenCharacter from '../components/ZenCharacter';
import { useSeo } from '../hooks/useSeo';

export default function NotFound() {
  useSeo({ title: 'Page not found', noindex: true });
  return (
    <section className="container-x grid min-h-[80vh] place-items-center pt-28 text-center">
      <div>
        <ZenCharacter variant="head" className="mx-auto h-40 w-40" />
        <p className="mt-6 font-display text-8xl font-bold text-gradient">404</p>
        <h1 className="mt-4 text-3xl font-semibold">This page took a different flight path.</h1>
        <p className="mx-auto mt-3 max-w-md text-muted">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
        <div className="mt-8 flex justify-center gap-3"><Button to="/" icon>Back to home</Button><Button to="/contact" variant="secondary">Contact us</Button></div>
      </div>
    </section>
  );
}
