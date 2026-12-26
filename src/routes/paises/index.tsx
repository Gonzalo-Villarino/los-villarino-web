import { createFileRoute } from "@tanstack/react-router";
import { Countries, Places } from "@/components/archive/Explore";
export const Route = createFileRoute("/paises/")({
  component: () => (
    <>
      <Countries full />
      <Places />
    </>
  ),
});
