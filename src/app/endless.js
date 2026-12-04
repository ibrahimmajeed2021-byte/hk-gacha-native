import { Infinity } from "lucide-react-native";
import Screen from "../components/Screen";
import { PageHeader, Panel, Txt } from "../components/ui";

export default function Page() {
  return <Screen>
    <PageHeader title="Endless Packs" icon={Infinity} description="Open unlimited packs in a separate collection." />
    <Panel><Txt secondary>This screen is being ported from the web app and arrives in a later stage.</Txt></Panel>
  </Screen>;
}
