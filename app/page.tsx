import { Suspense } from "react";
import BolhaMapaWithData from "./components/BolhaMapaWithData";

export default function Home() {
  return (
    <Suspense fallback={null}>
      <BolhaMapaWithData />
    </Suspense>
  );
}
