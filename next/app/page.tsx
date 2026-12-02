import StarterApp from "./components/StarterApp";
import { readSources } from "./lib/sources";

export default async function HomePage() {
  return (
    <StarterApp
      sources={await readSources()}
      initialPathname="/"
    />
  );
}
