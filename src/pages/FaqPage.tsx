import { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { PageHero } from '../components/PageHero';
import { Container, Section } from '../components/ui/LayoutPrimitives';
import { Button } from '../components/ui/Button';
import { ROUTES } from '../config/navigation';

const FAQ_ITEMS = [
  {
    category: 'System Sizing',
    question: 'How do I estimate the solar capacity I need?',
    answer:
      'Start with your average monthly electricity bill, local tariff, and unshaded roof area. Our interactive Solar Calculator provides a transparent preliminary kW estimate before a professional site survey.',
  },
  {
    category: 'System Types',
    question: 'What is the difference between on-grid, off-grid, and hybrid solar?',
    answer:
      'On-grid systems export/offset power with the utility grid and shut down during grid outages. Off-grid systems operate independently using batteries. Hybrid systems combine grid connectivity with battery backup for critical loads.',
  },
  {
    category: 'Savings & Costs',
    question: 'Are solar savings guaranteed?',
    answer:
      'No. Actual generation and bill savings depend on roof orientation, shading, weather patterns, maintenance, equipment degradation, utility rules, and future tariff changes. Calculator figures are illustrative estimates only.',
  },
  {
    category: 'Products',
    question: 'Can I compare different solar panels and inverters?',
    answer:
      'Yes. Open the Products catalogue to search, filter, and compare up to three items side by side using verified specifications once supplied.',
  },
  {
    category: 'Maintenance',
    question: 'How much maintenance does a solar system require?',
    answer:
      'Solar arrays have no moving parts in standard fixed-tilt setups. Periodic safe cleaning to remove dust and annual electrical/mounting inspections help maintain reliable generation.',
  },
  {
    category: 'Agricultural',
    question: 'Can solar power be used for farm irrigation and cold storage?',
    answer:
      'Yes. Ground-mounted solar arrays can supply daytime AC/DC irrigation pumps, dairy chillers, and cold storage loads, reducing reliance on variable diesel fuel.',
  },
  {
    category: 'Process',
    question: 'What happens after I submit a quotation request?',
    answer:
      'Once live enquiry delivery is active, our team reviews your electricity usage, property type, and location details to schedule a requirement discussion and prepare a formal tailored proposal.',
  },
] as const;

export function FaqPage() {
  const [query, setQuery] = useState('');
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return FAQ_ITEMS;
    return FAQ_ITEMS.filter(
      (item) =>
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div>
      <SeoHead
        title="Frequently Asked Questions | MSolutions Solar Energy"
        description="Straightforward answers about solar sizing, on-grid vs. hybrid systems, agricultural solar, maintenance, and quotation steps."
        path="/faq"
        schema={{
          '@type': 'FAQPage',
          mainEntity: FAQ_ITEMS.map((item) => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: { '@type': 'Answer', text: item.answer },
          })),
        }}
      />

      <PageHero
        eyebrow="Help & Answers"
        title="Frequently Asked Questions."
        description="Clear, honest answers covering solar sizing, system architectures, products, maintenance, and the quotation workflow."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'FAQ' }]}
      />

      <Section tone="background" spacing="md">
        <Container size="content">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search questions (e.g., hybrid, sizing, agricultural)..."
              aria-label="Search frequently asked questions"
              className="w-full rounded-xl border border-border bg-surface py-3 pl-11 pr-4 text-sm text-foreground outline-none transition focus:border-secondary focus:ring-2 focus:ring-secondary/20"
            />
          </div>

          <div className="mt-8 space-y-3">
            {filtered.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={item.question}
                  className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-secondary">
                        {item.category}
                      </span>
                      <p className="mt-0.5 font-display text-sm font-semibold text-primary sm:text-base">
                        {item.question}
                      </p>
                    </div>
                    <span className="font-mono text-lg text-secondary">{isOpen ? '−' : '+'}</span>
                  </button>
                  {isOpen && (
                    <div className="border-t border-border bg-muted/40 px-5 py-4 text-sm leading-relaxed text-muted-foreground">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
            {filtered.length === 0 && (
              <p className="rounded-xl border border-dashed border-border bg-surface p-6 text-center text-sm text-muted-foreground">
                No matching questions found. Try another term or contact our team directly.
              </p>
            )}
          </div>

          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Button
              to={ROUTES.calculator}
              variant="secondary"
              size="lg"
            >
              Open Solar Calculator
            </Button>
            <Button
              to={ROUTES.requestQuote}
              variant="primary"
              size="lg"
              rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
            >
              Ask Our Team
            </Button>
          </div>
        </Container>
      </Section>
    </div>
  );
}
export default FaqPage;
