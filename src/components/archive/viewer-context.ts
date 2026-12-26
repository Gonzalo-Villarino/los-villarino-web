import { createContext, useContext } from "react";
import type { Artwork } from "@/data/types";

export const ViewerContext = createContext<{
  openImage: (key: string, slide?: Artwork) => void;
  openPerson: (key: string) => void;
}>({
  openImage: () => {},
  openPerson: () => {},
});
export const useViewer = () => useContext(ViewerContext);
