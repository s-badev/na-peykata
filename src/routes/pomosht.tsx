import { createFileRoute } from "@tanstack/react-router";

import { AppShell } from "@/components/AppShell";
import { CrisisScreen } from "@/components/CrisisScreen";
import { HelpLine } from "@/components/HelpLine";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/pomosht")({
  head: () =>
    pageHead("Нужна ти е помощ?", "Телефони и места в България, където истински човек ще те изслуша сега."),
  component: Pomosht,
});

function Pomosht() {
  return (
    <AppShell header={false}>
      <CrisisScreen />
      <HelpLine className="mt-8" />
    </AppShell>
  );
}
