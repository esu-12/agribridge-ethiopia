"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle,
  Clock,
  Loader2,
  MapPin,
  Package,
  Plus,
  Truck,
  X,
} from "lucide-react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { getStoredUser } from "@/lib/services/auth.service";
import {
  cancelDeliveryRequest,
  createDeliveryRequest,
  createTransportProvider,
  getAssignedDeliveryRequests,
  getAvailableDeliveryRequests,
  getAvailableTransportProviders,
  getMyDeliveryRequests,
  getMyTransportProvider,
  updateDeliveryRequestStatus,
  updateMyTransportProvider,
  updateTransportAvailability,
} from "@/lib/services/transport.service";
import type {
  CreateDeliveryRequestInput,
  CreateTransportProviderInput,
  DeliveryRequest,
  DeliveryRequestStatus,
  TransportProvider,
  VehicleType,
} from "@/types/transport";
import type { UserRole } from "@/types/auth";

const VEHICLES: { value: VehicleType; label: string }[] = [
  { value: "TRUCK", label: "Truck" },
  { value: "ISUZU", label: "Isuzu" },
  { value: "TRACTOR", label: "Tractor" },
  { value: "PICKUP", label: "Pickup" },
  { value: "REFRIGERATED_TRUCK", label: "Refrigerated truck" },
  { value: "OTHER", label: "Other" },
];

const MIN_PICKUP_DATETIME = (() => {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 16);
})();

const STATUS_STYLE: Record<DeliveryRequestStatus, string> = {
  REQUESTED: "bg-amber-100 text-amber-700",
  ACCEPTED: "bg-blue-100 text-blue-700",
  PICKED_UP: "bg-indigo-100 text-indigo-700",
  IN_TRANSIT: "bg-violet-100 text-violet-700",
  DELIVERED: "bg-green-100 text-green-700",
  REJECTED: "bg-red-100 text-red-700",
  CANCELLED: "bg-slate-100 text-slate-600",
};

const EMPTY_DELIVERY: CreateDeliveryRequestInput = {
  cargoDescription: "",
  quantityTons: 1,
  pickupRegion: "",
  pickupZone: "",
  pickupAddress: "",
  destinationRegion: "",
  destinationZone: "",
  destinationAddress: "",
  requestedPickupAt: "",
  notes: "",
};

const EMPTY_PROVIDER: CreateTransportProviderInput = {
  vehicleType: "TRUCK",
  vehicleRegistration: "",
  capacityTons: 5,
  serviceRegions: [],
};

function dateLabel(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : date.toLocaleString();
}

function money(value: number | string | null, currency = "ETB") {
  if (value === null || value === undefined) return "Not agreed";
  const amount = Number(value);
  return Number.isFinite(amount)
    ? `${currency} ${amount.toLocaleString()}`
    : "Not agreed";
}

function statusLabel(status: DeliveryRequestStatus) {
  return status.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function TransportPage() {
  const [roles, setRoles] = useState<UserRole[]>([]);
  const [myRequests, setMyRequests] = useState<DeliveryRequest[]>([]);
  const [availableRequests, setAvailableRequests] = useState<DeliveryRequest[]>([]);
  const [assignedRequests, setAssignedRequests] = useState<DeliveryRequest[]>([]);
  const [providers, setProviders] = useState<TransportProvider[]>([]);
  const [provider, setProvider] = useState<TransportProvider | null>(null);
  const [activeTab, setActiveTab] = useState("requests");
  const [showDeliveryForm, setShowDeliveryForm] = useState(false);
  const [showProviderForm, setShowProviderForm] = useState(false);
  const [deliveryForm, setDeliveryForm] = useState(EMPTY_DELIVERY);
  const [providerForm, setProviderForm] = useState(EMPTY_PROVIDER);
  const [serviceRegionsText, setServiceRegionsText] = useState("");
  const [priceInputs, setPriceInputs] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionId, setActionId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isFarmer = roles.includes("FARMER") || roles.includes("COOPERATIVE");
  const isProvider = roles.includes("TRANSPORT_PROVIDER");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const tasks: Promise<unknown>[] = [
        getAvailableTransportProviders().then(setProviders),
      ];

      if (isFarmer) {
        tasks.push(getMyDeliveryRequests().then(setMyRequests));
      }

      if (isProvider) {
        const results = await Promise.all([
          getMyTransportProvider().catch(() => null),
          getAvailableDeliveryRequests().catch(() => []),
          getAssignedDeliveryRequests().catch(() => []),
        ]);
        setProvider(results[0]);
        setAvailableRequests(results[1]);
        setAssignedRequests(results[2]);
      }

      await Promise.all(tasks);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load transport data.");
    } finally {
      setLoading(false);
    }
  }, [isFarmer, isProvider]);

  useEffect(() => {
    setRoles(getStoredUser()?.roles ?? []);
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    if (isProvider && !provider && !loading) {
      setShowProviderForm(true);
    }
  }, [isProvider, provider, loading]);

  const requestCounts = useMemo(() => ({
    requested: myRequests.length,
    active: myRequests.filter((item) =>
      ["ACCEPTED", "PICKED_UP", "IN_TRANSIT"].includes(item.status),
    ).length,
    delivered: myRequests.filter((item) => item.status === "DELIVERED").length,
  }), [myRequests]);

  async function submitDelivery(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await createDeliveryRequest({
        ...deliveryForm,
        cargoDescription: deliveryForm.cargoDescription.trim(),
        pickupRegion: deliveryForm.pickupRegion.trim(),
        destinationRegion: deliveryForm.destinationRegion.trim(),
        quantityTons: Number(deliveryForm.quantityTons),
        requestedPickupAt: new Date(deliveryForm.requestedPickupAt).toISOString(),
        pickupZone: deliveryForm.pickupZone?.trim() || undefined,
        pickupAddress: deliveryForm.pickupAddress?.trim() || undefined,
        destinationZone: deliveryForm.destinationZone?.trim() || undefined,
        destinationAddress: deliveryForm.destinationAddress?.trim() || undefined,
        notes: deliveryForm.notes?.trim() || undefined,
      });
      setSuccess("Delivery request submitted.");
      setShowDeliveryForm(false);
      setDeliveryForm(EMPTY_DELIVERY);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to submit delivery request.");
    } finally {
      setSaving(false);
    }
  }

  async function submitProvider(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    const serviceRegions = serviceRegionsText
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    if (serviceRegions.length < 1 || serviceRegions.length > 20) {
      setError("Enter between 1 and 20 service regions.");
      return;
    }

    if (serviceRegions.some((region) => region.length < 2 || region.length > 100)) {
      setError("Each service region must be between 2 and 100 characters.");
      return;
    }

    setSaving(true);

    const payload: CreateTransportProviderInput = {
      ...providerForm,
      vehicleRegistration: providerForm.vehicleRegistration.trim(),
      capacityTons: Number(providerForm.capacityTons),
      serviceRegions,
    };

    try {
      if (provider) {
        await updateMyTransportProvider(payload);
        setSuccess("Transport provider profile updated.");
      } else {
        await createTransportProvider(payload);
        setSuccess("Transport provider profile created.");
      }
      setShowProviderForm(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save provider profile.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleAvailability() {
    if (!provider) return;
    setActionId("availability");
    setError("");
    try {
      await updateTransportAvailability({ isAvailable: !provider.isAvailable });
      setSuccess(`Availability set to ${provider.isAvailable ? "unavailable" : "available"}.`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update availability.");
    } finally {
      setActionId("");
    }
  }

  async function updateStatus(item: DeliveryRequest, status: DeliveryRequestStatus) {
    setActionId(item.id);
    setError("");
    setSuccess("");
    const agreedPrice = priceInputs[item.id]?.trim();

    if (status === "ACCEPTED" && agreedPrice) {
      const amount = Number(agreedPrice);

      if (!Number.isFinite(amount) || amount < 0.01 || amount > 100000000) {
        setError("Agreed price must be between 0.01 and 100,000,000 ETB.");
        setActionId("");
        return;
      }
    }

    try {
      await updateDeliveryRequestStatus(item.id, {
        status,
        ...(status === "ACCEPTED" && agreedPrice
          ? { agreedPrice: Number(agreedPrice) }
          : {}),
      });
      setSuccess(`Delivery request updated to ${statusLabel(status)}.`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update delivery status.");
    } finally {
      setActionId("");
    }
  }

  async function cancelRequest(item: DeliveryRequest) {
    if (!window.confirm("Cancel this delivery request?")) return;
    setActionId(item.id);
    setError("");
    try {
      await cancelDeliveryRequest(item.id);
      setSuccess("Delivery request cancelled.");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to cancel request.");
    } finally {
      setActionId("");
    }
  }

  function renderRequest(item: DeliveryRequest, providerActions = false) {
    const working = actionId === item.id;
    return (
      <article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-bold text-slate-900">{item.cargoDescription}</h3>
            <p className="mt-1 text-xs text-slate-500">{Number(item.quantityTons).toLocaleString()} tons</p>
          </div>
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLE[item.status]}`}>
            {statusLabel(item.status)}
          </span>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Pickup</p>
            <p className="mt-1 text-sm font-medium text-slate-800">{[item.pickupZone, item.pickupRegion].filter(Boolean).join(", ")}</p>
            {item.pickupAddress && <p className="mt-1 text-xs text-slate-500">{item.pickupAddress}</p>}
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Destination</p>
            <p className="mt-1 text-sm font-medium text-slate-800">{[item.destinationZone, item.destinationRegion].filter(Boolean).join(", ")}</p>
            {item.destinationAddress && <p className="mt-1 text-xs text-slate-500">{item.destinationAddress}</p>}
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5"><Clock size={14} />Pickup: {dateLabel(item.requestedPickupAt)}</span>
          <span className="inline-flex items-center gap-1.5"><Package size={14} />Price: {money(item.agreedPrice, item.currency)}</span>
        </div>
        {item.notes && <p className="mt-3 text-sm text-slate-600">{item.notes}</p>}

        {providerActions && (
          <div className="mt-5 border-t border-slate-100 pt-4">
            {item.status === "REQUESTED" && (
              <>
                <label className="mb-1 block text-xs font-medium text-slate-600">Agreed price (ETB, optional)</label>
                <input type="number" min="0.01" max="100000000" step="0.01" value={priceInputs[item.id] ?? ""} onChange={(e) => setPriceInputs({ ...priceInputs, [item.id]: e.target.value })} placeholder="Enter price" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm sm:max-w-xs" />
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => void updateStatus(item, "ACCEPTED")} disabled={working} className="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50">Accept request</button>
                  <button onClick={() => void updateStatus(item, "REJECTED")} disabled={working} className="rounded-lg border border-red-200 px-4 py-2 text-xs font-semibold text-red-700 disabled:opacity-50">Reject</button>
                </div>
              </>
            )}
            {item.status === "ACCEPTED" && <button onClick={() => void updateStatus(item, "PICKED_UP")} disabled={working} className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50">Mark picked up</button>}
            {item.status === "PICKED_UP" && <button onClick={() => void updateStatus(item, "IN_TRANSIT")} disabled={working} className="rounded-lg bg-indigo-700 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50">Start transit</button>}
            {item.status === "IN_TRANSIT" && <button onClick={() => void updateStatus(item, "DELIVERED")} disabled={working} className="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50">Mark delivered</button>}
            {working && <Loader2 size={16} className="ml-2 inline animate-spin text-emerald-700" />}
          </div>
        )}
        {!providerActions && item.status === "REQUESTED" && (
          <div className="mt-4 border-t border-slate-100 pt-3">
            <button onClick={() => void cancelRequest(item)} disabled={working} className="text-xs font-semibold text-red-600 hover:underline disabled:opacity-50">Cancel request</button>
            {working && <Loader2 size={14} className="ml-2 inline animate-spin" />}
          </div>
        )}
      </article>
    );
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="rounded-2xl bg-gradient-to-r from-slate-800 to-emerald-800 p-6 text-white shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <div className="mb-3 flex items-center gap-2 text-emerald-100"><Truck size={20} /><span className="text-sm font-medium">AgriBridge Logistics</span></div>
              <h1 className="text-2xl font-bold sm:text-3xl">Transport and delivery</h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-100 sm:text-base">Connect agricultural producers with transport providers and coordinate reliable deliveries.</p>
            </div>
            {isFarmer && <button onClick={() => setShowDeliveryForm(true)} className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-emerald-800 hover:bg-emerald-50"><Plus size={18} />Request delivery</button>}
          </div>
        </section>

        {error && <div className="flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"><AlertCircle size={18} />{error}</div>}
        {success && <div className="flex gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700"><CheckCircle size={18} />{success}</div>}

        {isFarmer && (
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-4"><p className="text-xs text-slate-500">Total requests</p><p className="mt-1 text-2xl font-bold text-slate-900">{requestCounts.requested}</p></div>
            <div className="rounded-xl border border-slate-200 bg-white p-4"><p className="text-xs text-slate-500">Active deliveries</p><p className="mt-1 text-2xl font-bold text-blue-700">{requestCounts.active}</p></div>
            <div className="rounded-xl border border-slate-200 bg-white p-4"><p className="text-xs text-slate-500">Delivered</p><p className="mt-1 text-2xl font-bold text-emerald-700">{requestCounts.delivered}</p></div>
          </div>
        )}

        {isProvider && (
          <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-semibold text-slate-900">Transport provider status</h2>
              {provider ? <p className="mt-1 text-sm text-slate-500">{provider.vehicleType.replaceAll("_", " ")} · {provider.vehicleRegistration} · {provider.capacityTons} tons</p> : <p className="mt-1 text-sm text-slate-500">Complete your provider profile to receive delivery requests.</p>}
              {provider && <p className="mt-1 text-xs text-slate-500">Service regions: {provider.serviceRegions.join(", ")}</p>}
            </div>
            {provider && (
              <div className="flex flex-wrap items-center gap-3">
                <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${provider.isAvailable ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-600"}`}>{provider.isAvailable ? "Available" : "Unavailable"}</span>
                <button onClick={() => void toggleAvailability()} disabled={actionId === "availability"} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">{actionId === "availability" ? "Updating..." : "Change availability"}</button>
                <button onClick={() => { setProviderForm({ vehicleType: provider.vehicleType, vehicleRegistration: provider.vehicleRegistration, capacityTons: Number(provider.capacityTons), serviceRegions: provider.serviceRegions }); setServiceRegionsText(provider.serviceRegions.join(", ")); setShowProviderForm(true); }} className="rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800">Edit profile</button>
              </div>
            )}
          </section>
        )}

        <div className="flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-white p-2">
          {isFarmer && <button onClick={() => setActiveTab("requests")} className={`rounded-lg px-4 py-2 text-sm font-semibold ${activeTab === "requests" ? "bg-emerald-700 text-white" : "text-slate-600 hover:bg-slate-100"}`}>My delivery requests</button>}
          {isProvider && <button onClick={() => setActiveTab("available")} className={`rounded-lg px-4 py-2 text-sm font-semibold ${activeTab === "available" ? "bg-emerald-700 text-white" : "text-slate-600 hover:bg-slate-100"}`}>Available requests</button>}
          {isProvider && <button onClick={() => setActiveTab("assigned")} className={`rounded-lg px-4 py-2 text-sm font-semibold ${activeTab === "assigned" ? "bg-emerald-700 text-white" : "text-slate-600 hover:bg-slate-100"}`}>Assigned deliveries</button>}
          {!isProvider && <button onClick={() => setActiveTab("providers")} className={`rounded-lg px-4 py-2 text-sm font-semibold ${activeTab === "providers" ? "bg-emerald-700 text-white" : "text-slate-600 hover:bg-slate-100"}`}>Transport providers</button>}
        </div>

        {loading ? <div className="flex min-h-48 items-center justify-center"><Loader2 className="animate-spin text-emerald-700" size={30} /></div> : (
          <div className="space-y-4">
            {activeTab === "requests" && (myRequests.length ? myRequests.map((item) => renderRequest(item)) : <EmptyState text="You have not submitted any delivery requests." />)}
            {activeTab === "available" && (availableRequests.length ? availableRequests.map((item) => renderRequest(item, true)) : <EmptyState text="No delivery requests are currently available." />)}
            {activeTab === "assigned" && (assignedRequests.length ? assignedRequests.map((item) => renderRequest(item, true)) : <EmptyState text="You have no assigned deliveries." />)}
            {activeTab === "providers" && (providers.length ? <div className="grid gap-4 md:grid-cols-2">{providers.map((item) => <article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"><Truck size={22} /></div><span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">Available</span></div><h3 className="mt-4 font-bold text-slate-900">{item.vehicleType.replaceAll("_", " ")}</h3><p className="mt-1 text-sm text-slate-500">Vehicle: {item.vehicleRegistration}</p><p className="mt-1 text-sm text-slate-500">Capacity: {item.capacityTons} tons</p><div className="mt-3 flex items-start gap-2 text-sm text-slate-600"><MapPin size={16} className="mt-0.5 shrink-0" />{item.serviceRegions.join(", ")}</div></article>)}</div> : <EmptyState text="No transport providers are currently available." />)}
          </div>
        )}

        {isProvider && !provider && (
          <button onClick={() => setShowProviderForm(true)} className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white"><Plus size={17} />Register as a transport provider</button>
        )}
      </div>

      {showDeliveryForm && (
        <Modal title="Request agricultural delivery" onClose={() => setShowDeliveryForm(false)}>
          <form onSubmit={submitDelivery} className="grid gap-4 p-6 sm:grid-cols-2">
            <Field label="Cargo description *" wide><input required minLength={3} maxLength={180} value={deliveryForm.cargoDescription} onChange={(e) => setDeliveryForm({ ...deliveryForm, cargoDescription: e.target.value })} className={inputClass} placeholder="e.g. 50 bags of teff" /></Field>
            <Field label="Quantity (tons) *"><input required type="number" min="0.01" max="100000" step="0.01" value={deliveryForm.quantityTons} onChange={(e) => setDeliveryForm({ ...deliveryForm, quantityTons: Number(e.target.value) })} className={inputClass} /></Field>
            <Field label="Requested pickup date *"><input required type="datetime-local" min={MIN_PICKUP_DATETIME} value={deliveryForm.requestedPickupAt} onChange={(e) => setDeliveryForm({ ...deliveryForm, requestedPickupAt: e.target.value })} className={inputClass} /></Field>
            <Field label="Pickup region *"><input required value={deliveryForm.pickupRegion} onChange={(e) => setDeliveryForm({ ...deliveryForm, pickupRegion: e.target.value })} className={inputClass} /></Field>
            <Field label="Pickup zone"><input value={deliveryForm.pickupZone} onChange={(e) => setDeliveryForm({ ...deliveryForm, pickupZone: e.target.value })} className={inputClass} /></Field>
            <Field label="Pickup address"><input value={deliveryForm.pickupAddress} onChange={(e) => setDeliveryForm({ ...deliveryForm, pickupAddress: e.target.value })} className={inputClass} /></Field>
            <Field label="Destination region *"><input required value={deliveryForm.destinationRegion} onChange={(e) => setDeliveryForm({ ...deliveryForm, destinationRegion: e.target.value })} className={inputClass} /></Field>
            <Field label="Destination zone"><input value={deliveryForm.destinationZone} onChange={(e) => setDeliveryForm({ ...deliveryForm, destinationZone: e.target.value })} className={inputClass} /></Field>
            <Field label="Destination address"><input value={deliveryForm.destinationAddress} onChange={(e) => setDeliveryForm({ ...deliveryForm, destinationAddress: e.target.value })} className={inputClass} /></Field>
            <Field label="Additional notes" wide><textarea rows={3} value={deliveryForm.notes} onChange={(e) => setDeliveryForm({ ...deliveryForm, notes: e.target.value })} className={inputClass} /></Field>
            <ModalActions saving={saving} onCancel={() => setShowDeliveryForm(false)} submitLabel="Submit request" />
          </form>
        </Modal>
      )}

      {showProviderForm && (
        <Modal title={provider ? "Update transport profile" : "Register transport provider"} onClose={() => setShowProviderForm(false)}>
          <form onSubmit={submitProvider} className="grid gap-4 p-6 sm:grid-cols-2">
            <Field label="Vehicle type *"><select value={providerForm.vehicleType} onChange={(e) => setProviderForm({ ...providerForm, vehicleType: e.target.value as VehicleType })} className={inputClass}>{VEHICLES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></Field>
            <Field label="Vehicle registration *"><input required minLength={3} maxLength={100} value={providerForm.vehicleRegistration} onChange={(e) => setProviderForm({ ...providerForm, vehicleRegistration: e.target.value })} className={inputClass} /></Field>
            <Field label="Capacity (tons) *"><input required type="number" min="0.1" max="1000" step="0.01" value={providerForm.capacityTons} onChange={(e) => setProviderForm({ ...providerForm, capacityTons: Number(e.target.value) })} className={inputClass} /></Field>
            <Field label="Service regions *" wide><input required value={serviceRegionsText} onChange={(e) => setServiceRegionsText(e.target.value)} className={inputClass} placeholder="Oromia, Amhara, Addis Ababa (comma separated)" /><p className="mt-1 text-xs text-slate-500">Enter one or more regions separated by commas.</p></Field>
            <ModalActions saving={saving} onCancel={() => setShowProviderForm(false)} submitLabel={provider ? "Save profile" : "Register provider"} />
          </form>
        </Modal>
      )}
    </DashboardLayout>
  );
}

const inputClass = "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100";

function EmptyState({ text }: { text: string }) {
  return <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">{text}</div>;
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/50 p-4 sm:items-center"><div className="my-6 w-full max-w-2xl rounded-2xl bg-white shadow-2xl"><div className="flex items-center justify-between border-b border-slate-100 px-6 py-5"><h2 className="font-bold text-slate-900">{title}</h2><button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X size={20} /></button></div>{children}</div></div>;
}

function Field({ label, wide, children }: { label: string; wide?: boolean; children: React.ReactNode }) {
  return <div className={wide ? "sm:col-span-2" : ""}><label className="mb-1.5 block text-sm font-medium text-slate-700">{label}</label>{children}</div>;
}

function ModalActions({ saving, onCancel, submitLabel }: { saving: boolean; onCancel: () => void; submitLabel: string }) {
  return <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:col-span-2 sm:flex-row sm:justify-end"><button type="button" onClick={onCancel} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700">Cancel</button><button type="submit" disabled={saving} className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white disabled:opacity-60">{saving ? <Loader2 size={17} className="animate-spin" /> : <CheckCircle size={17} />}{saving ? "Saving..." : submitLabel}</button></div>;
}
