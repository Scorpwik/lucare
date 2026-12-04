import type { ReactNode } from "react";
import { WidgetSoftFail } from "@/components/hoy/widget-soft-fail";

/** Aísla un widget RSC: un throw no tumba toda la página Hoy. */
export async function IsolateWidget({
  name,
  render,
}: {
  name: string;
  render: () => Promise<ReactNode> | ReactNode;
}) {
  try {
    const node = await render();
    return node;
  } catch (err) {
    console.error(`[hoy:${name}]`, err);
    return <WidgetSoftFail name={name} />;
  }
}
