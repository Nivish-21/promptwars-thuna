import { AppShell } from "../../components/AppShell";
import { EmergencyScreen } from "../../components/screens/EmergencyScreen";

export default function CrisisPage() {
  return (
    <AppShell>
      <EmergencyScreen crisis />
    </AppShell>
  );
}
