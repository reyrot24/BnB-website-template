import { Trash2 } from "lucide-react";
import { ActionForm } from "@/components/admin/ActionForm";
import { Field } from "@/components/admin/Field";
import { PageHeader } from "@/components/admin/PageHeader";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { deleteSeason, savePricingSettings, saveRoomPrices, saveSeason } from "@/lib/actions/admin";
import { formatDate, todayIso } from "@/lib/dates";
import { readDb } from "@/lib/db";

export default async function PricingPage() {
  const db = await readDb();
  const { pricing } = db;
  const rooms = [...db.rooms].sort((a, b) => a.order - b.order);
  const today = todayIso();

  return (
    <>
      <PageHeader title="Pricing" description="Nightly rates, seasonal adjustments, fees and booking rules." />

      <div className="space-y-8">
        <section className="card p-6">
          <h2 className="font-sans text-base font-semibold">Room rates</h2>
          <p className="mt-1 mb-5 text-sm text-muted">Weekend price applies to Friday & Saturday nights. Leave it empty to use the regular price.</p>
          <ActionForm action={saveRoomPrices} submitLabel="Save rates">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px] text-sm">
                <thead className="text-left text-xs tracking-wider text-muted uppercase">
                  <tr>
                    <th className="pb-2 font-medium">Room</th>
                    <th className="pb-2 font-medium">Per night ({pricing.currency})</th>
                    <th className="pb-2 font-medium">Weekend ({pricing.currency})</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {rooms.map((r) => (
                    <tr key={r.id}>
                      <td className="py-2 pr-4 font-medium">{r.name}</td>
                      <td className="py-2 pr-4">
                        <input type="number" name={`base_${r.id}`} min={0} step="0.01" defaultValue={r.basePrice} className="input max-w-36" required />
                      </td>
                      <td className="py-2">
                        <input type="number" name={`weekend_${r.id}`} min={0} step="0.01" defaultValue={r.weekendPrice ?? ""} placeholder="—" className="input max-w-36" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </ActionForm>
        </section>

        <section className="card p-6">
          <h2 className="font-sans text-base font-semibold">Seasonal rates</h2>
          <p className="mt-1 mb-5 text-sm text-muted">
            Raise or lower all room prices for a date range, e.g. +20% in summer or −15% in winter. When seasons overlap, the largest adjustment wins.
          </p>

          <div className="space-y-3">
            {pricing.seasonalRates.map((s) => (
              <div key={s.id} className="rounded-btn border border-border p-4">
                <ActionForm action={saveSeason} className="flex flex-wrap items-end gap-3" submitLabel="Update"
                  footer={
                    <ConfirmButton action={deleteSeason.bind(null, s.id)} confirmLabel="Delete?" className="btn-ghost p-2 text-red-600" title="Delete season">
                      <Trash2 className="size-4" />
                    </ConfirmButton>
                  }
                >
                  <input type="hidden" name="id" value={s.id} />
                  <Field label="Name" className="min-w-36 flex-1" name="name" defaultValue={s.name} required id={`n-${s.id}`} />
                  <Field label="From" className="min-w-36 flex-1" name="startDate" type="date" defaultValue={s.startDate} required id={`s-${s.id}`} />
                  <Field label="To" className="min-w-36 flex-1" name="endDate" type="date" defaultValue={s.endDate} required id={`e-${s.id}`} />
                  <Field label="Adjust %" className="min-w-36 flex-1" name="adjustment" type="number" step="1" defaultValue={s.adjustment} required id={`a-${s.id}`} />
                </ActionForm>
                <p className="mt-2 text-xs text-muted">
                  {formatDate(s.startDate)} – {formatDate(s.endDate)} · {s.adjustment > 0 ? "+" : ""}{s.adjustment}%
                  {s.endDate < today && " · (past)"}
                </p>
              </div>
            ))}
            {pricing.seasonalRates.length === 0 && <p className="text-sm text-muted">No seasonal rates yet.</p>}
          </div>

          <div className="mt-6 rounded-btn border border-dashed border-border bg-background p-4">
            <h3 className="mb-3 font-sans text-sm font-semibold">Add a season</h3>
            <ActionForm action={saveSeason} resetOnSuccess className="flex flex-wrap items-end gap-3" submitLabel="Add season">
              <Field label="Name" className="min-w-36 flex-1" name="name" placeholder="e.g. Christmas" required id="new-name" />
              <Field label="From" className="min-w-36 flex-1" name="startDate" type="date" required id="new-start" />
              <Field label="To" className="min-w-36 flex-1" name="endDate" type="date" required id="new-end" />
              <Field label="Adjust %" className="min-w-36 flex-1" name="adjustment" type="number" step="1" placeholder="20" required id="new-adj" />
            </ActionForm>
          </div>
        </section>

        <section className="card p-6">
          <h2 className="mb-5 font-sans text-base font-semibold">Fees & booking rules</h2>
          <ActionForm action={savePricingSettings} submitLabel="Save fees & rules">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Field label="Currency" name="currency" defaultValue={pricing.currency} maxLength={3} required hint="ISO code: USD, EUR, GBP…" />
              <Field label={`Cleaning fee (${pricing.currency})`} name="cleaningFee" type="number" min={0} step="0.01" defaultValue={pricing.cleaningFee} hint="Charged once per stay." />
              <Field label="Tax (%)" name="taxPercent" type="number" min={0} max={100} step="0.1" defaultValue={pricing.taxPercent} />
              <Field label="Minimum nights" name="minNights" type="number" min={1} defaultValue={pricing.minNights} />
            </div>
          </ActionForm>
        </section>
      </div>
    </>
  );
}
