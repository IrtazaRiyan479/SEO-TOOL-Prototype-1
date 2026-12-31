import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    question: "Does Orbit Rank invent search volume?",
    answer: "No. If a source did not return a figure, the screen says Not available.",
  },
  {
    question: "When does a page change?",
    answer: "Only after you approve a field-level fix. The old value is saved first, and Undo restores it.",
  },
  {
    question: "Is Google required?",
    answer: "No. Google Search Console is optional. The Bing workflow works without it.",
  },
  {
    question: "Who pays Bing, WordPress, and data fees?",
    answer: "Those stay in your accounts. This page has no checkout.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="py-24">
      <div className="container mx-auto max-w-3xl px-6">
        <h2 className="mb-8 text-center text-4xl font-bold">Questions</h2>
        <Accordion type="single" collapsible>
          {faqs.map((item) => (
            <AccordionItem key={item.question} value={item.question}>
              <AccordionTrigger>{item.question}</AccordionTrigger>
              <AccordionContent>{item.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
