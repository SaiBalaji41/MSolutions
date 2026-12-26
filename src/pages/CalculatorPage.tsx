import { useSearchParams } from 'react-router-dom';
import { PageHero } from '../components/PageHero';
import { SeoHead } from '../components/SeoHead';
import { CalculatorWidget } from '../components/CalculatorWidget';

export function CalculatorPage() {
  const [params] = useSearchParams();
  const billParam = Number(params.get('bill'));
  const locationParam = params.get('location') || '';

  return (
    <>
      <SeoHead
        title="Solar Savings Calculator (Legacy Route) — MSolutions"
        description="Preliminary solar sizing calculator. Canonical version lives at /solar-calculator."
        path="/solar-calculator"
        noIndex={true}
      />

      <PageHero
        eyebrow="Interactive Planning Tool"
        title="Solar Savings & System Sizing Calculator."
        description={
          locationParam
            ? `Preliminary estimation workspace prefilled from your location input (${locationParam}). Adjust assumptions directly below.`
            : 'Estimate recommended capacity, monthly generation, savings, indicative cost, and payback period using transparent assumptions you can adjust directly.'
        }
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Savings Calculator' }]}
      />

      <section className="bg-warmwhite py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <CalculatorWidget
            key={Number.isFinite(billParam) && billParam > 0 ? billParam : 'default'}
            initialMonthlyBill={Number.isFinite(billParam) && billParam > 0 ? billParam : undefined}
          />
        </div>
      </section>
    </>
  );
}
