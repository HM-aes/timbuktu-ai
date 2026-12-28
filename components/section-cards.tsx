import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PORTFOLIO_STATS } from "@/lib/products";

const STATS = [
  { label: "Products", value: String(PORTFOLIO_STATS.products) },
  { label: "RAG systems", value: String(PORTFOLIO_STATS.rag) },
  { label: "Production SaaS", value: String(PORTFOLIO_STATS.productionSaas) },
  { label: "Stack", value: PORTFOLIO_STATS.stack },
] as const;

export function SectionCards() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {STATS.map((stat) => (
        <Card key={stat.label} className="gap-2 py-5 shadow-none">
          <CardHeader className="gap-1 px-5">
            <CardDescription>{stat.label}</CardDescription>
            <CardTitle className="text-lg font-medium tracking-tight">{stat.value}</CardTitle>
          </CardHeader>
        </Card>
      ))}
    </div>
  );
}
