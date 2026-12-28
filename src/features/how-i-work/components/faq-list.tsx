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
 * The FAQ disclosure list. Answers are server-rendered, and once the island
 * hydrates closed ones stay in the document as `hidden="until-found"`
 * (`hiddenUntilFound`), so the browser's find-in-page can open them.
 */
export function FaqList({ items }: FaqListProps) {
  return (
    <div className="border-y">
      <Accordion multiple hiddenUntilFound>
        {items.map((item) => (
          <AccordionItem key={item.question} value={item.question}>
            <AccordionTrigger size="lg">{item.question}</AccordionTrigger>
            <AccordionContent size="lg">
              <p className="max-w-[60ch] text-base text-muted-foreground">{item.answer}</p>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
