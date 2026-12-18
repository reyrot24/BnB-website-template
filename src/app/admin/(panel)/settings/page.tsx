import { ActionForm } from "@/components/admin/ActionForm";
import { AppearanceSettings } from "@/components/admin/AppearanceSettings";
import { Field } from "@/components/admin/Field";
import { PageHeader } from "@/components/admin/PageHeader";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { changeCredentials, resetDemoData, saveSettings } from "@/lib/actions/admin";
import { readDb } from "@/lib/db";

export default async function SettingsPage() {
  const db = await readDb();
  const s = db.settings;

  return (
    <>
      <PageHeader title="Settings" description="Business details, appearance and your login." />

      <div className="grid gap-8 xl:grid-cols-2">
        <div className="space-y-8">
          <section className="card p-6">
            <h2 className="mb-5 font-sans text-base font-semibold">Business details</h2>
            <ActionForm action={saveSettings}>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Business name" name="siteName" defaultValue={s.siteName} required />
                <Field label="Tagline" name="tagline" defaultValue={s.tagline} />
                <Field label="Contact email" name="email" type="email" defaultValue={s.email} />
                <Field label="Phone" name="phone" defaultValue={s.phone} />
              </div>
              <Field label="Address" name="address" defaultValue={s.address} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Check-in from" name="checkInTime" type="time" defaultValue={s.checkInTime} />
                <Field label="Check-out by" name="checkOutTime" type="time" defaultValue={s.checkOutTime} />
                <Field label="Instagram URL" name="instagram" defaultValue={s.socials.instagram} placeholder="https://instagram.com/…" />
                <Field label="Facebook URL" name="facebook" defaultValue={s.socials.facebook} placeholder="https://facebook.com/…" />
              </div>
            </ActionForm>
          </section>

          <section className="card p-6">
            <h2 className="font-sans text-base font-semibold">Account</h2>
            <p className="mt-1 mb-5 text-sm text-muted">Change the admin login. Leave the new password empty to keep the current one.</p>
            <ActionForm action={changeCredentials} submitLabel="Update login">
              <Field label="Login email" name="email" type="email" defaultValue={db.admin.email} required autoComplete="username" />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="New password" name="newPassword" type="password" autoComplete="new-password" minLength={8} />
                <Field label="Confirm new password" name="confirmPassword" type="password" autoComplete="new-password" />
              </div>
              <Field label="Current password" name="currentPassword" type="password" required autoComplete="current-password" hint="Required to make changes." />
            </ActionForm>
          </section>

          <section className="card border-red-200 p-6">
            <h2 className="font-sans text-base font-semibold text-red-700">Reset demo data</h2>
            <p className="mt-1 mb-4 text-sm text-muted">
              Replaces all rooms, reservations, prices, gallery, content and settings with the original demo content. Your login is kept.
              Uploaded files are not deleted.
            </p>
            <ConfirmButton action={resetDemoData} confirmLabel="Yes, erase everything" className="btn-outline border-red-300 text-red-700 hover:border-red-500 hover:text-red-700">
              Reset to demo data
            </ConfirmButton>
          </section>
        </div>

        <section className="card p-6">
          <h2 className="font-sans text-base font-semibold">Appearance</h2>
          <p className="mt-1 mb-5 text-sm text-muted">Colours, fonts and corner radius for the whole site. Changes preview live.</p>
          <AppearanceSettings saved={s.theme} showThemePanel={s.showThemePanel} />
        </section>
      </div>
    </>
  );
}
