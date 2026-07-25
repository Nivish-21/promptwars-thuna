import { AppShell } from "../../components/AppShell";
import { EmergencyScreen } from "../../components/screens/EmergencyScreen";

export default function UnsafePage() {
  return (
    <AppShell>
      <EmergencyScreen unsafe />
    </AppShell>
  );
}
