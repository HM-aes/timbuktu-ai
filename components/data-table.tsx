import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PORTFOLIO_PRODUCTS, type PortfolioLinks } from "@/lib/products";
import { statusLabel } from "@/components/portfolio/status";

const LINK_LABELS: { key: keyof PortfolioLinks; label: string }[] = [
  { key: "demo", label: "Demo" },
  { key: "caseStudy", label: "Case study" },
  { key: "github", label: "GitHub" },
];

export function DataTable() {
  return (
    <div className="overflow-hidden rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Stack</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Links</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {PORTFOLIO_PRODUCTS.map((product) => {
            const links = LINK_LABELS.filter((item) => product.links[item.key]);
            return (
              <TableRow key={product.id}>
                <TableCell className="font-medium">
                  <Link href={`/?product=${product.id}`} className="hover:underline">
                    {product.name}
                  </Link>
                </TableCell>
                <TableCell>{product.category}</TableCell>
                <TableCell className="text-muted-foreground">{product.stack.join(" · ")}</TableCell>
                <TableCell>
                  <Badge variant="outline">{statusLabel(product.status)}</Badge>
                </TableCell>
                <TableCell>
                  {links.length === 0 ? (
                    <span className="text-muted-foreground">—</span>
                  ) : (
                    <span className="flex flex-wrap gap-x-3 gap-y-1">
                      {links.map((item) => (
                        <a
                          key={item.key}
                          href={product.links[item.key]}
                          className="text-sm underline-offset-4 hover:underline"
                        >
                          {item.label}
                        </a>
                      ))}
                    </span>
                  )}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
