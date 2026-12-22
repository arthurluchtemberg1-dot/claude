import type { ReactNode } from "react";
import { Casca } from "@/components/shell/Casca";

export default function LayoutSite({ children }: { children: ReactNode }) {
  return <Casca>{children}</Casca>;
}
