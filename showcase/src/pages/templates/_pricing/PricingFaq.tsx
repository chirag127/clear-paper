// Pricing FAQs in an Accordion. Hydrated with client:visible.
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { faqs } from './pricing-data';

export function PricingFaq() {
  return (
    <Accordion type="multiple" className="rounded-lg border bg-card px-4">
      {faqs.map((faq, index) => (
        <AccordionItem key={faq.question} value={`faq-${index}`}>
          <AccordionTrigger className="py-4 text-base">{faq.question}</AccordionTrigger>
          {/* h-auto: the answer must grow when the reader changes the text size. */}
          <AccordionContent className="h-auto max-w-prose pb-4 text-base">{faq.answer}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

export default PricingFaq;
