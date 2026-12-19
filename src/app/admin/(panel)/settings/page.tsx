import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { PageHeader } from "@/components/admin/StatusBadge";
import { PasswordForm, SettingsForm } from "@/components/admin/SettingsForm";

export default async function SettingsPage() {
  await requireAdmin();
  const settings = await getSettings();
  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader title="Settings" description="Store details, delivery charges and payment numbers." />
      <SettingsForm settings={settings} />
      <PasswordForm />
    </div>
  );
}
