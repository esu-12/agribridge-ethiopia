"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  Package,
  MapPin,
  Pencil,
  Trash2,
  X,
  RefreshCw,
  ShoppingBasket,
  Tag,
  AlertCircle,
  ShoppingCart,
  ClipboardList,
} from "lucide-react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { apiRequest, publicApiRequest } from "@/lib/api-client";
import type {
  MarketplaceProduct,
  ProductStatus,
  MarketplaceOrder,
  OrderStatus,
} from "@/types/marketplace";
import {
  createMarketplaceOrder,
  getMyPurchases,
  getMySales,
  updateMarketplaceOrderStatus,
} from "@/lib/services/marketplace.service";

type ProductForm = {
  name: string;
  description: string;
  category: string;
  quantity: string;
  unit: string;
  pricePerUnit: string;
  region: string;
  zone: string;
};

const emptyForm: ProductForm = {
  name: "",
  description: "",
  category: "",
  quantity: "",
  unit: "kg",
  pricePerUnit: "",
  region: "",
  zone: "",
};

const categories = [
  "All categories",
  "Grains",
  "Vegetables",
  "Fruits",
  "Pulses",
  "Oilseeds",
  "Coffee",
  "Livestock",
  "Dairy",
  "Other",
];

function formatMoney(value: string | number, currency = "ETB") {
  return `${currency} ${Number(value).toLocaleString("en-ET", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-ET", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

async function readError(response: Response) {
  try {
    const data = await response.json();
    return (
      data.message ||
      data.error ||
      `Request failed (${response.status})`
    );
  } catch {
    return `Request failed (${response.status})`;
  }
}

export default function MarketplacePage() {
  const [products, setProducts] = useState<MarketplaceProduct[]>([]);
  const [myProducts, setMyProducts] = useState<MarketplaceProduct[]>([]);
  const [activeTab, setActiveTab] = useState<
    "browse" | "mine" | "purchases" | "sales"
  >("browse");
  const [canBuy, setCanBuy] = useState(false);
  const [purchases, setPurchases] = useState<MarketplaceOrder[]>([]);
  const [sales, setSales] = useState<MarketplaceOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");
  const [orderSaving, setOrderSaving] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [orderingProduct, setOrderingProduct] =
    useState<MarketplaceProduct | null>(null);
  const [orderQuantity, setOrderQuantity] = useState("1");
  const [deliveryRegion, setDeliveryRegion] = useState("");
  const [deliveryZone, setDeliveryZone] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [orderNotes, setOrderNotes] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All categories");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [canSell, setCanSell] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] =
    useState<MarketplaceProduct | null>(null);
  const [form, setForm] = useState<ProductForm>(emptyForm);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await publicApiRequest("/marketplace/products");

      if (!response.ok) {
        throw new Error(await readError(response));
      }

      const data: MarketplaceProduct[] = await response.json();
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load marketplace products.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const loadMyProducts = useCallback(async () => {
    try {
      const response = await apiRequest("/marketplace/products/my");

      if (!response.ok) {
        throw new Error(await readError(response));
      }

      const data: MarketplaceProduct[] = await response.json();
      setMyProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load your listings.",
      );
    }
  }, []);

  useEffect(() => {
    try {
      const storedUser = sessionStorage.getItem("user");
      if (storedUser) {
        const user = JSON.parse(storedUser);
        const roles: string[] = Array.isArray(user.roles) ? user.roles : [];
        setCanSell(
          roles.some((role) => ["FARMER", "COOPERATIVE"].includes(role)),
        );
        setCanBuy(roles.includes("BUYER"));
      }
    } catch {
      setCanSell(false);
      setCanBuy(false);
    }

    void loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    if (activeTab === "mine" && canSell) {
      void loadMyProducts();
    }
  }, [activeTab, canSell, loadMyProducts]);

  const loadPurchases = useCallback(async () => {
    setOrdersLoading(true);
    setOrdersError("");
    try {
      const data = await getMyPurchases();
      setPurchases(Array.isArray(data) ? data : []);
    } catch (err) {
      setOrdersError(
        err instanceof Error ? err.message : "Unable to load your purchases.",
      );
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  const loadSales = useCallback(async () => {
    setOrdersLoading(true);
    setOrdersError("");
    try {
      const data = await getMySales();
      setSales(Array.isArray(data) ? data : []);
    } catch (err) {
      setOrdersError(
        err instanceof Error ? err.message : "Unable to load your sales.",
      );
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === "purchases" && canBuy) {
      void loadPurchases();
    }
    if (activeTab === "sales" && canSell) {
      void loadSales();
    }
  }, [activeTab, canBuy, canSell, loadPurchases, loadSales]);

  const displayedProducts = useMemo(() => {
    const source = activeTab === "mine" ? myProducts : products;
    const normalizedSearch = search.trim().toLowerCase();

    return source.filter((product) => {
      const matchesSearch =
        !normalizedSearch ||
        product.name.toLowerCase().includes(normalizedSearch) ||
        product.description.toLowerCase().includes(normalizedSearch) ||
        product.category.toLowerCase().includes(normalizedSearch) ||
        (product.region ?? "").toLowerCase().includes(normalizedSearch) ||
        (product.zone ?? "").toLowerCase().includes(normalizedSearch);

      const matchesCategory =
        category === "All categories" ||
        product.category.toLowerCase() === category.toLowerCase();

      return matchesSearch && matchesCategory;
    });
  }, [activeTab, category, myProducts, products, search]);

  function openCreateModal() {
    setEditingProduct(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
    setModalOpen(true);
  }

  function openEditModal(product: MarketplaceProduct) {
    setEditingProduct(product);
    setForm({
      name: product.name,
      description: product.description,
      category: product.category,
      quantity: String(product.quantity),
      unit: product.unit,
      pricePerUnit: String(product.pricePerUnit),
      region: product.region ?? "",
      zone: product.zone ?? "",
    });
    setError("");
    setSuccess("");
    setModalOpen(true);
  }

  function updateForm<K extends keyof ProductForm>(
    key: K,
    value: ProductForm[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    const quantity = Number(form.quantity);
    const pricePerUnit = Number(form.pricePerUnit);

    if (form.name.trim().length < 2) {
      setError("Product name must contain at least 2 characters.");
      return;
    }
    if (form.description.trim().length < 10) {
      setError("Description must contain at least 10 characters.");
      return;
    }
    if (form.category.trim().length < 2) {
      setError("Please enter a valid product category.");
      return;
    }
    if (!Number.isFinite(quantity) || quantity < 0.01) {
      setError("Quantity must be at least 0.01.");
      return;
    }
    if (!form.unit.trim() || form.unit.trim().length > 30) {
      setError("Please enter a valid measurement unit.");
      return;
    }
    if (!Number.isFinite(pricePerUnit) || pricePerUnit < 0.01) {
      setError("Price per unit must be at least ETB 0.01.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      category: form.category.trim(),
      quantity,
      unit: form.unit.trim(),
      pricePerUnit,
      ...(form.region.trim() && { region: form.region.trim() }),
      ...(form.zone.trim() && { zone: form.zone.trim() }),
    };

    setSaving(true);

    try {
      const response = editingProduct
        ? await apiRequest(
            `/marketplace/products/${editingProduct.id}`,
            {
              method: "PATCH",
              body: JSON.stringify(payload),
            },
          )
        : await apiRequest("/marketplace/products", {
            method: "POST",
            body: JSON.stringify(payload),
          });

      if (!response.ok) {
        throw new Error(await readError(response));
      }

      setSuccess(
        editingProduct
          ? "Your product listing has been updated."
          : "Your product has been listed successfully.",
      );
      setModalOpen(false);
      setForm(emptyForm);
      setEditingProduct(null);

      await Promise.all([loadProducts(), loadMyProducts()]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save product listing.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function changeStatus(
    product: MarketplaceProduct,
    status: ProductStatus,
  ) {
    setError("");
    setSuccess("");

    try {
      const response = await apiRequest(
        `/marketplace/products/${product.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ status }),
        },
      );

      if (!response.ok) {
        throw new Error(await readError(response));
      }

      setSuccess(`Listing status changed to ${status.toLowerCase()}.`);
      await Promise.all([loadProducts(), loadMyProducts()]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update listing status.",
      );
    }
  }

  async function deleteProduct(product: MarketplaceProduct) {
    const confirmed = window.confirm(
      `Delete "${product.name}"? This action cannot be undone.`,
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      const response = await apiRequest(
        `/marketplace/products/${product.id}`,
        { method: "DELETE" },
      );

      if (!response.ok) {
        throw new Error(await readError(response));
      }

      setSuccess("Product listing deleted successfully.");
      await Promise.all([loadProducts(), loadMyProducts()]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete product.",
      );
    }
  }

  function openOrderModal(product: MarketplaceProduct) {
    setOrderingProduct(product);
    setOrderQuantity("1");
    setDeliveryRegion("");
    setDeliveryZone("");
    setDeliveryAddress("");
    setOrderNotes("");
    setError("");
    setSuccess("");
  }

  async function handlePlaceOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!orderingProduct) return;

    setError("");
    setSuccess("");

    const quantity = Number(orderQuantity);
    const availableQuantity = Number(orderingProduct.quantity);

    if (
      !Number.isFinite(quantity) ||
      quantity < 0.01 ||
      quantity > availableQuantity ||
      Math.abs(quantity * 100 - Math.round(quantity * 100)) > 0.000001
    ) {
      setError("Enter a valid quantity available for this product (maximum 2 decimal places).");
      return;
    }

    if (deliveryRegion.trim().length < 2 || deliveryRegion.trim().length > 100) {
      setError("Delivery region must contain between 2 and 100 characters.");
      return;
    }
    if (deliveryZone.trim() && (deliveryZone.trim().length < 2 || deliveryZone.trim().length > 100)) {
      setError("Delivery zone must contain between 2 and 100 characters.");
      return;
    }
    if (deliveryAddress.trim() && (deliveryAddress.trim().length < 5 || deliveryAddress.trim().length > 1000)) {
      setError("Delivery address must contain between 5 and 1000 characters.");
      return;
    }
    if (orderNotes.trim() && (orderNotes.trim().length < 2 || orderNotes.trim().length > 2000)) {
      setError("Order notes must contain between 2 and 2000 characters.");
      return;
    }

    setOrderSaving(true);
    try {
      await createMarketplaceOrder({
        productId: orderingProduct.id,
        quantity,
        deliveryRegion: deliveryRegion.trim(),
        ...(deliveryZone.trim() && { deliveryZone: deliveryZone.trim() }),
        ...(deliveryAddress.trim() && { deliveryAddress: deliveryAddress.trim() }),
        ...(orderNotes.trim() && { notes: orderNotes.trim() }),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to place your order.");
      setOrderSaving(false);
      return;
    }

    setOrderingProduct(null);
    setSuccess("Your order has been placed successfully.");

    try {
      await Promise.all([loadProducts(), loadPurchases()]);
    } finally {
      setOrderSaving(false);
    }
  }

  async function handleOrderStatusChange(
    orderId: string,
    status: OrderStatus,
  ) {
    setError("");
    setSuccess("");
    setUpdatingOrderId(orderId);

    try {
      await updateMarketplaceOrderStatus(orderId, { status });
      setSuccess(`Order status updated to ${status.replaceAll("_", " ").toLowerCase()}.`);
      await Promise.all([loadSales(), loadProducts()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update order status.");
    } finally {
      setUpdatingOrderId(null);
    }
  }

  function allowedOrderActions(status: OrderStatus): OrderStatus[] {
    const transitions: Record<OrderStatus, OrderStatus[]> = {
      PENDING: ["CONFIRMED", "REJECTED"],
      CONFIRMED: ["PROCESSING", "CANCELLED"],
      PROCESSING: ["READY_FOR_DELIVERY", "CANCELLED"],
      READY_FOR_DELIVERY: ["COMPLETED"],
      COMPLETED: [],
      CANCELLED: [],
      REJECTED: [],
    };
    return transitions[status];
  }

  const availableCount = products.filter(
    (product) => product.status === "AVAILABLE",
  ).length;

  const displayedOrders =
    activeTab === "purchases" ? purchases : sales;

  function orderStatusLabel(status: OrderStatus) {
    return status.replaceAll("_", " ");
  }

  function orderStatusClass(status: OrderStatus) {
    if (status === "COMPLETED") return "bg-green-50 text-green-700";
    if (status === "REJECTED" || status === "CANCELLED") {
      return "bg-red-50 text-red-700";
    }
    if (status === "PENDING") return "bg-amber-50 text-amber-700";
    return "bg-blue-50 text-blue-700";
  }

  return (
    <DashboardLayout title="Marketplace">
      <div className="space-y-6">
        <section className="rounded-2xl bg-gradient-to-r from-green-800 to-green-600 p-6 text-white sm:p-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <p className="mb-2 text-sm font-medium text-green-100">
                AGRIBRIDGE MARKETPLACE
              </p>
              <h1 className="text-2xl font-bold sm:text-3xl">
                Connect farmers to markets
              </h1>
              <p className="mt-2 max-w-xl text-sm text-green-50">
                Discover agricultural products, explore local listings, and
                bring your harvest to more buyers.
              </p>
            </div>
            {canSell && (
              <button
                onClick={openCreateModal}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-green-800 transition hover:bg-green-50"
              >
                <Plus size={18} />
                List a product
              </button>
            )}
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Available products</p>
              <ShoppingBasket className="text-green-700" size={21} />
            </div>
            <p className="mt-3 text-2xl font-bold text-gray-900">
              {availableCount}
            </p>
          </div>
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Product categories</p>
              <Tag className="text-green-700" size={21} />
            </div>
            <p className="mt-3 text-2xl font-bold text-gray-900">
              {new Set(products.map((product) => product.category)).size}
            </p>
          </div>
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">My listings</p>
              <Package className="text-green-700" size={21} />
            </div>
            <p className="mt-3 text-2xl font-bold text-gray-900">
              {myProducts.length}
            </p>
          </div>
        </section>

        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Explore products
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Find agricultural products listed by farmers and cooperatives.
              </p>
            </div>
            <button
              onClick={() => {
                if (activeTab === "purchases") {
                  void loadPurchases();
                } else if (activeTab === "sales") {
                  void loadSales();
                } else {
                  void loadProducts();
                  if (canSell) void loadMyProducts();
                }
              }}
              disabled={loading || ordersLoading}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw
                size={15}
                className={loading || ordersLoading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          <div className="mb-5 flex flex-col gap-3 lg:flex-row">
            <div className="flex flex-1 flex-wrap gap-2">
              <button
                onClick={() => setActiveTab("browse")}
                className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                  activeTab === "browse"
                    ? "bg-green-700 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                Browse products
              </button>
              {canSell && (
                <button
                  onClick={() => setActiveTab("mine")}
                  className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                    activeTab === "mine"
                      ? "bg-green-700 text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  My listings
                </button>
              )}
              {canBuy && (
                <button
                  onClick={() => setActiveTab("purchases")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold ${
                    activeTab === "purchases"
                      ? "bg-green-700 text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  <ClipboardList size={15} />
                  My purchases
                </button>
              )}
              {canSell && (
                <button
                  onClick={() => setActiveTab("sales")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold ${
                    activeTab === "sales"
                      ? "bg-green-700 text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  <ShoppingCart size={15} />
                  Sales & orders
                </button>
              )}
            </div>

            {(activeTab === "browse" || activeTab === "mine") && (
              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search products..."
                    className="w-full rounded-lg border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100 sm:w-56"
                  />
                </div>
                <select
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-green-600"
                >
                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {error && !modalOpen && (
            <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle size={17} className="mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 rounded-xl border border-green-100 bg-green-50 p-3 text-sm text-green-700">
              {success}
            </div>
          )}

          {activeTab === "purchases" || activeTab === "sales" ? (
            ordersLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((item) => (
                  <div key={item} className="h-32 animate-pulse rounded-xl bg-gray-100" />
                ))}
              </div>
            ) : ordersError ? (
              <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
                {ordersError}
              </div>
            ) : displayedOrders.length === 0 ? (
              <div className="rounded-xl border border-dashed border-gray-200 py-14 text-center">
                <ClipboardList className="mx-auto text-gray-300" size={38} />
                <h3 className="mt-3 font-semibold text-gray-800">
                  {activeTab === "purchases" ? "No purchases yet" : "No customer orders yet"}
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  {activeTab === "purchases"
                    ? "Orders you place will appear here."
                    : "Orders placed for your products will appear here."}
                </p>
                {activeTab === "purchases" && (
                  <button
                    onClick={() => setActiveTab("browse")}
                    className="mt-4 rounded-lg bg-green-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-800"
                  >
                    Browse products
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {displayedOrders.map((order) => (
                  <article
                    key={order.id}
                    className="rounded-xl border border-gray-100 p-4 sm:p-5"
                  >
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                      <div>
                        <h3 className="font-bold text-gray-900">
                          {order.product?.name ?? "Marketplace product"}
                        </h3>
                        <p className="mt-1 text-xs text-gray-500">
                          Order #{order.id.slice(0, 8)} · {formatDate(order.createdAt)}
                        </p>
                      </div>
                      <span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${orderStatusClass(order.status)}`}>
                        {orderStatusLabel(order.status)}
                      </span>
                    </div>

                    <div className="mt-4 grid gap-3 sm:grid-cols-3">
                      <div>
                        <p className="text-xs text-gray-500">Quantity</p>
                        <p className="mt-1 text-sm font-semibold text-gray-800">
                          {Number(order.quantity).toLocaleString()} {order.product?.unit ?? ""}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Total amount</p>
                        <p className="mt-1 text-sm font-semibold text-green-800">
                          {formatMoney(order.totalPrice, order.product?.currency ?? "ETB")}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Delivery destination</p>
                        <p className="mt-1 text-sm font-semibold text-gray-800">
                          {[order.deliveryZone, order.deliveryRegion].filter(Boolean).join(", ")}
                        </p>
                      </div>
                    </div>

                    {order.deliveryAddress && (
                      <p className="mt-3 text-sm text-gray-600">
                        <span className="font-medium">Address:</span> {order.deliveryAddress}
                      </p>
                    )}
                    {order.notes && (
                      <p className="mt-2 text-sm text-gray-600">
                        <span className="font-medium">Notes:</span> {order.notes}
                      </p>
                    )}

                    {activeTab === "sales" && allowedOrderActions(order.status).length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-2 border-t border-gray-100 pt-4">
                        {allowedOrderActions(order.status).map((nextStatus) => (
                          <button
                            key={nextStatus}
                            disabled={updatingOrderId === order.id}
                            onClick={() => void handleOrderStatusChange(order.id, nextStatus)}
                            className={`rounded-lg px-3 py-2 text-xs font-semibold disabled:opacity-50 ${
                              nextStatus === "REJECTED" || nextStatus === "CANCELLED"
                                ? "bg-red-50 text-red-700 hover:bg-red-100"
                                : "bg-green-50 text-green-700 hover:bg-green-100"
                            }`}
                          >
                            {updatingOrderId === order.id
                              ? "Updating..."
                              : nextStatus === "READY_FOR_DELIVERY"
                                ? "Ready for delivery"
                                : nextStatus.charAt(0) + nextStatus.slice(1).toLowerCase()}
                          </button>
                        ))}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )
          ) : loading && activeTab === "browse" ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-64 animate-pulse rounded-xl bg-gray-100"
                />
              ))}
            </div>
          ) : displayedProducts.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-200 py-14 text-center">
              <Package className="mx-auto text-gray-300" size={38} />
              <h3 className="mt-3 font-semibold text-gray-800">
                {activeTab === "mine"
                  ? "You have no product listings yet"
                  : "No products found"}
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                {activeTab === "mine"
                  ? "List your agricultural products to reach potential buyers."
                  : "Try changing your search or category filter."}
              </p>
              {activeTab === "mine" && canSell && (
                <button
                  onClick={openCreateModal}
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-green-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-800"
                >
                  <Plus size={16} />
                  Create listing
                </button>
              )}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {displayedProducts.map((product) => (
                <article
                  key={product.id}
                  className="overflow-hidden rounded-xl border border-gray-100 bg-white transition hover:border-green-200 hover:shadow-md"
                >
                  <div className="flex h-28 items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100">
                    <Package size={42} className="text-green-700/60" />
                  </div>
                  <div className="p-4">
                    <div className="mb-2 flex items-start justify-between gap-2">
                      <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-800">
                        {product.category}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          product.status === "AVAILABLE"
                            ? "bg-green-50 text-green-700"
                            : product.status === "SOLD"
                              ? "bg-blue-50 text-blue-700"
                              : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {product.status.replace("_", " ")}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-gray-900">
                      {product.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 min-h-10 text-sm text-gray-500">
                      {product.description}
                    </p>

                    <div className="mt-4 flex items-end justify-between gap-2">
                      <div>
                        <p className="text-xs text-gray-500">Price per unit</p>
                        <p className="text-lg font-bold text-green-800">
                          {formatMoney(product.pricePerUnit, product.currency)}
                          <span className="ml-1 text-xs font-normal text-gray-500">
                            / {product.unit}
                          </span>
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-500">Quantity</p>
                        <p className="text-sm font-semibold text-gray-800">
                          {Number(product.quantity).toLocaleString()}{" "}
                          {product.unit}
                        </p>
                      </div>
                    </div>

                    {(product.region || product.zone) && (
                      <div className="mt-3 flex items-center gap-1.5 text-xs text-gray-500">
                        <MapPin size={14} />
                        {[product.zone, product.region]
                          .filter(Boolean)
                          .join(", ")}
                      </div>
                    )}

                    <div className="mt-3 border-t border-gray-100 pt-3 text-xs text-gray-400">
                      Listed {formatDate(product.createdAt)}
                    </div>

                    {activeTab === "browse" && canBuy && product.status === "AVAILABLE" && (
                      <button
                        onClick={() => openOrderModal(product)}
                        className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-green-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-800"
                      >
                        <ShoppingCart size={16} />
                        Order product
                      </button>
                    )}

                    {activeTab === "mine" && canSell && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          onClick={() => openEditModal(product)}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                        >
                          <Pencil size={14} />
                          Edit
                        </button>
                        {product.status !== "AVAILABLE" && (
                          <button
                            onClick={() =>
                              void changeStatus(product, "AVAILABLE")
                            }
                            className="rounded-lg bg-green-50 px-3 py-2 text-xs font-semibold text-green-700 hover:bg-green-100"
                          >
                            Activate
                          </button>
                        )}
                        {product.status === "AVAILABLE" && (
                          <button
                            onClick={() => void changeStatus(product, "INACTIVE")}
                            className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700 hover:bg-amber-100"
                          >
                            Deactivate
                          </button>
                        )}
                        <button
                          onClick={() => void deleteProduct(product)}
                          className="inline-flex items-center justify-center rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-100"
                          aria-label={`Delete ${product.name}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {orderingProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
            <div className="my-auto w-full max-w-xl rounded-2xl bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-gray-100 p-5">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">Place an order</h2>
                  <p className="mt-1 text-sm text-gray-500">{orderingProduct.name}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setOrderingProduct(null)}
                  className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                  aria-label="Close checkout"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handlePlaceOrder} className="space-y-4 p-5">
                {error && (
                  <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>
                )}

                <div className="rounded-lg bg-green-50 p-3 text-sm text-green-900">
                  <div className="flex justify-between gap-3">
                    <span>Price per {orderingProduct.unit}</span>
                    <strong>{formatMoney(orderingProduct.pricePerUnit, orderingProduct.currency)}</strong>
                  </div>
                  <div className="mt-1 flex justify-between gap-3">
                    <span>Available quantity</span>
                    <strong>{Number(orderingProduct.quantity).toLocaleString()} {orderingProduct.unit}</strong>
                  </div>
                  <div className="mt-1 flex justify-between gap-3">
                    <span>Estimated total</span>
                    <strong>
                      {formatMoney(
                        Number(orderQuantity || 0) * Number(orderingProduct.pricePerUnit),
                        orderingProduct.currency,
                      )}
                    </strong>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">Quantity *</label>
                  <input
                    required
                    type="number"
                    min="0.01"
                    max={Number(orderingProduct.quantity)}
                    step="0.01"
                    value={orderQuantity}
                    onChange={(event) => setOrderQuantity(event.target.value)}
                    className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-green-600"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700">Delivery region *</label>
                    <input
                      required
                      minLength={2}
                      maxLength={100}
                      value={deliveryRegion}
                      onChange={(event) => setDeliveryRegion(event.target.value)}
                      placeholder="e.g. Oromia"
                      className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-green-600"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700">Delivery zone</label>
                    <input
                      minLength={2}
                      maxLength={100}
                      value={deliveryZone}
                      onChange={(event) => setDeliveryZone(event.target.value)}
                      placeholder="e.g. East Shewa"
                      className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-green-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">Delivery address</label>
                  <textarea
                    minLength={5}
                    maxLength={1000}
                    rows={2}
                    value={deliveryAddress}
                    onChange={(event) => setDeliveryAddress(event.target.value)}
                    placeholder="Specific delivery location or directions"
                    className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-green-600"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">Order notes</label>
                  <textarea
                    minLength={2}
                    maxLength={2000}
                    rows={2}
                    value={orderNotes}
                    onChange={(event) => setOrderNotes(event.target.value)}
                    placeholder="Additional instructions (optional)"
                    className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-green-600"
                  />
                </div>

                <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-100 pt-4 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => setOrderingProduct(null)}
                    className="rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={orderSaving}
                    className="rounded-lg bg-green-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {orderSaving ? "Placing order..." : "Confirm order"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
            <div className="my-auto w-full max-w-2xl rounded-2xl bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-gray-100 p-5">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    {editingProduct ? "Edit product listing" : "List a product"}
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Provide accurate product and pricing information.
                  </p>
                </div>
                <button
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                  aria-label="Close form"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 p-5">
                {error && (
                  <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    {error}
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Product name *
                  </label>
                  <input
                    required
                    minLength={2}
                    maxLength={150}
                    value={form.name}
                    onChange={(event) => updateForm("name", event.target.value)}
                    placeholder="e.g. Red Teff"
                    className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-green-600"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Description *
                  </label>
                  <textarea
                    required
                    minLength={10}
                    maxLength={2000}
                    rows={3}
                    value={form.description}
                    onChange={(event) =>
                      updateForm("description", event.target.value)
                    }
                    placeholder="Describe the quality, harvest, and details of your product."
                    className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-green-600"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                      Category *
                    </label>
                    <input
                      required
                      minLength={2}
                      maxLength={100}
                      value={form.category}
                      onChange={(event) =>
                        updateForm("category", event.target.value)
                      }
                      placeholder="e.g. Grains"
                      className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-green-600"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                      Measurement unit *
                    </label>
                    <input
                      required
                      maxLength={30}
                      value={form.unit}
                      onChange={(event) => updateForm("unit", event.target.value)}
                      placeholder="kg, quintal, ton..."
                      className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-green-600"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                      Quantity available *
                    </label>
                    <input
                      required
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={form.quantity}
                      onChange={(event) =>
                        updateForm("quantity", event.target.value)
                      }
                      placeholder="100"
                      className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-green-600"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                      Price per unit (ETB) *
                    </label>
                    <input
                      required
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={form.pricePerUnit}
                      onChange={(event) =>
                        updateForm("pricePerUnit", event.target.value)
                      }
                      placeholder="85.50"
                      className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-green-600"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                      Region
                    </label>
                    <input
                      maxLength={100}
                      value={form.region}
                      onChange={(event) =>
                        updateForm("region", event.target.value)
                      }
                      placeholder="e.g. Oromia"
                      className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-green-600"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                      Zone
                    </label>
                    <input
                      maxLength={100}
                      value={form.zone}
                      onChange={(event) => updateForm("zone", event.target.value)}
                      placeholder="e.g. East Shewa"
                      className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-green-600"
                    />
                  </div>
                </div>

                <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-100 pt-4 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-lg bg-green-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving
                      ? "Saving..."
                      : editingProduct
                        ? "Save changes"
                        : "Publish listing"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
