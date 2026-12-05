import { CTASection, PageHero, ProductCard } from '../components/blocks';
import { CardSkeletons, ErrorState, Section } from '../components/ui';
import { useFetch } from '../hooks/useFetch';
import { useSeo } from '../hooks/useSeo';

export default function Products() {
  const { data, loading, error, reload } = useFetch('/products', { params: { limit: 50 } });
  const items = data?.items || [];
  useSeo({ title: 'Products', description: 'SaaS products by CENIZAS: CENIVA cloud kitchen management, REP-STACK gym and fitness management, and Cenizas CRM.' });
  return (
    <>
      <PageHero
        eyebrow="Products"
        title={<>SaaS Products, <span className="text-gradient">Built by CENIZAS.</span></>}
        description="Independent software platforms designed, developed and operated by CENIZAS AI Technology Pvt. Ltd. — each focused on simplifying operations for a specific industry."
        compact
      />
      <Section>
        <div className="container-x grid gap-6 lg:grid-cols-3">
          {loading && !items.length && <CardSkeletons count={3} className="h-[34rem]" />}
          {error && <ErrorState error={error} onRetry={reload} className="lg:col-span-3" />}
          {items.map((p, i) => <ProductCard key={p._id} product={p} index={i} />)}
        </div>
      </Section>
      <CTASection title="Want to see a product in action?" description="Book a personalised demo and our team will walk you through the platform." primary={{ label: 'Book a Demo', to: '/book-a-demo' }} secondary={{ label: 'Contact Sales', to: '/contact' }} />
    </>
  );
}
