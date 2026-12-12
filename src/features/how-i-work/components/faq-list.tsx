import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

interface FaqItem {
  question: string;
  answer: string;
}

interface FaqListProps {
  items: readonly FaqItem[];
}

/**
 * The FAQ disclosure list. Closed answers stay in the document
 * (`hiddenUntilFound`), so they are server-rendered and the browser's
 * find-in-page can open them.
 */
export function FaqList({ items }: FaqListProps) {
  return (
    <div className="border-y">
      <Accordion multiple hiddenUntilFound>
        {items.map((item) => (
          <AccordionItem key={item.question} value={item.question}>
            <AccordionTrigger size="lg" indicator="plus">
              {item.question}
            </AccordionTrigger>
            <AccordionContent size="lg">
              <p>{item.answer}</p>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
