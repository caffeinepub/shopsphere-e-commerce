import {
  ChevronDown,
  IndianRupee,
  Package,
  Pencil,
  Plus,
  ShoppingBag,
  Trash2,
  Users,
} from "lucide-react";
import type React from "react";
import { useEffect, useState } from "react";
import ShopBadge from "../components/shop/ShopBadge";
import ShopButton from "../components/shop/ShopButton";
import ShopInput from "../components/shop/ShopInput";
import ShopModal from "../components/shop/ShopModal";
import Spinner from "../components/shop/Spinner";
import { createActorWithConfig } from "../config";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import type { Order, Product, UserInfo } from "../types";

type Tab = "dashboard" | "products" | "orders";

interface ProductForm {
  name: string;
  price: string;
  description: string;
  imageUrl: string;
  category: string;
  stock: string;
}

const emptyForm: ProductForm = {
  name: "",
  price: "",
  description: "",
  imageUrl: "",
  category: "Electronics",
  stock: "",
};

const ADMIN_CATEGORIES = [
  "Electronics",
  "Fashion",
  "Accessories",
  "Home & Living",
];

function statusVariant(status: string): "green" | "yellow" | "red" | "gray" {
  if (status === "delivered") return "green";
  if (status === "processing") return "yellow";
  if (status === "cancelled") return "red";
  return "gray";
}

function formatDate(nanoseconds: bigint): string {
  const ms = Number(nanoseconds) / 1_000_000;
  return new Date(ms).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [tab, setTab] = useState<Tab>("dashboard");
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<UserInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [formLoading, setFormLoading] = useState(false);
  const [deleteId, setDeleteId] = useState<bigint | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  async function loadAll() {
    if (!user) return;
    setLoading(true);
    try {
      const actor = await createActorWithConfig();
      const [prods, ordersResult, usersResult] = await Promise.all([
        actor.getProducts(),
        actor.getAllOrders(user.email),
        actor.getAllUsers(user.email),
      ]);
      setProducts(prods);
      if (ordersResult.__kind__ === "ok") setOrders(ordersResult.ok);
      if (usersResult.__kind__ === "ok") setUsers(usersResult.ok);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  // biome-ignore lint/correctness/useExhaustiveDependencies: loadAll is stable
  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const openAddModal = () => {
    setEditProduct(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEditModal = (p: Product) => {
    setEditProduct(p);
    setForm({
      name: p.name,
      price: p.price.toString(),
      description: p.description,
      imageUrl: p.imageUrl,
      category: p.category,
      stock: p.stock.toString(),
    });
    setModalOpen(true);
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setFormLoading(true);
    try {
      const actor = await createActorWithConfig();
      const stock = BigInt(Number.parseInt(form.stock) || 0);
      const price = Number.parseFloat(form.price) || 0;
      let result:
        | { __kind__: "ok"; ok: bigint | string }
        | { __kind__: "err"; err: string };
      if (editProduct) {
        result = await actor.updateProduct(
          editProduct.id,
          form.name,
          price,
          form.description,
          form.imageUrl,
          form.category,
          stock,
          user.email,
        );
      } else {
        result = await actor.addProduct(
          form.name,
          price,
          form.description,
          form.imageUrl,
          form.category,
          stock,
          user.email,
        );
      }
      if (result.__kind__ === "ok") {
        showToast(
          editProduct ? "Product updated!" : "Product added!",
          "success",
        );
        setModalOpen(false);
        await loadAll();
      } else {
        showToast(result.err, "error");
      }
    } catch {
      showToast("Operation failed.", "error");
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!user || !deleteId) return;
    try {
      const actor = await createActorWithConfig();
      const result = await actor.deleteProduct(deleteId, user.email);
      if (result.__kind__ === "ok") {
        showToast("Product deleted.", "success");
        setDeleteConfirmOpen(false);
        setDeleteId(null);
        await loadAll();
      } else {
        showToast(result.err, "error");
      }
    } catch {
      showToast("Delete failed.", "error");
    }
  };

  const handleUpdateStatus = async (orderId: bigint, status: string) => {
    if (!user) return;
    try {
      const actor = await createActorWithConfig();
      const result = await actor.updateOrderStatus(orderId, status, user.email);
      if (result.__kind__ === "ok") {
        showToast("Order status updated!", "success");
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status } : o)),
        );
      } else {
        showToast(result.err, "error");
      }
    } catch {
      showToast("Update failed.", "error");
    }
  };

  const revenue = orders.reduce((s, o) => s + o.totalPrice, 0);
  const statCards = [
    {
      label: "Total Revenue",
      value: `₹${revenue.toLocaleString("en-IN")}`,
      icon: <IndianRupee className="h-5 w-5" />,
      color: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Total Orders",
      value: orders.length,
      icon: <ShoppingBag className="h-5 w-5" />,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Total Users",
      value: users.length,
      icon: <Users className="h-5 w-5" />,
      color: "bg-green-50 text-green-600",
    },
    {
      label: "Total Products",
      value: products.length,
      icon: <Package className="h-5 w-5" />,
      color: "bg-yellow-50 text-yellow-600",
    },
  ];

  const tabs: { key: Tab; label: string }[] = [
    { key: "dashboard", label: "Dashboard" },
    { key: "products", label: "Products" },
    { key: "orders", label: "Orders" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Panel</h1>
          <p className="text-gray-500 mt-1">Manage your store</p>
        </div>
        <ShopBadge variant="indigo">Admin</ShopBadge>
      </div>

      <div className="flex gap-1 mb-8 rounded-xl bg-gray-100 p-1 w-fit">
        {tabs.map((t) => (
          <button
            type="button"
            key={t.key}
            onClick={() => setTab(t.key)}
            data-ocid={`admin.${t.key}.tab`}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === t.key
                ? "bg-white text-indigo-700 shadow-sm"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div
          className="flex justify-center py-20"
          data-ocid="admin.loading_state"
        >
          <Spinner size="lg" />
        </div>
      ) : (
        <>
          {tab === "dashboard" && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {statCards.map((s) => (
                  <div
                    key={s.label}
                    className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
                  >
                    <div
                      className={`h-10 w-10 rounded-xl flex items-center justify-center mb-3 ${s.color}`}
                    >
                      {s.icon}
                    </div>
                    <p className="text-2xl font-bold text-gray-900">
                      {s.value}
                    </p>
                    <p className="text-sm text-gray-500">{s.label}</p>
                  </div>
                ))}
              </div>
              <div className="rounded-2xl border border-gray-100 bg-white shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100">
                  <h3 className="font-bold text-gray-900">Recent Orders</h3>
                </div>
                <div className="divide-y divide-gray-100">
                  {orders.slice(0, 5).map((o) => (
                    <div
                      key={o.id.toString()}
                      className="px-6 py-3 flex items-center justify-between gap-4 text-sm hover:bg-gray-50"
                    >
                      <span className="font-medium text-gray-900">
                        #{o.id.toString()}
                      </span>
                      <span className="text-gray-500 hidden sm:block">
                        {formatDate(o.createdAt)}
                      </span>
                      <span className="font-semibold">
                        ₹{o.totalPrice.toLocaleString("en-IN")}
                      </span>
                      <ShopBadge
                        variant={statusVariant(o.status)}
                        className="capitalize"
                      >
                        {o.status}
                      </ShopBadge>
                    </div>
                  ))}
                  {orders.length === 0 && (
                    <p className="px-6 py-4 text-gray-400 text-sm">
                      No orders yet.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {tab === "products" && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-900">
                  Products ({products.length})
                </h2>
                <ShopButton
                  onClick={openAddModal}
                  data-ocid="admin.product.open_modal_button"
                >
                  <Plus className="h-4 w-4" /> Add Product
                </ShopButton>
              </div>
              <div className="rounded-2xl border border-gray-100 bg-white shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table
                    className="w-full text-sm"
                    data-ocid="admin.products.table"
                  >
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left font-medium text-gray-500">
                          Product
                        </th>
                        <th className="px-4 py-3 text-left font-medium text-gray-500 hidden sm:table-cell">
                          Category
                        </th>
                        <th className="px-4 py-3 text-left font-medium text-gray-500">
                          Price
                        </th>
                        <th className="px-4 py-3 text-left font-medium text-gray-500 hidden md:table-cell">
                          Stock
                        </th>
                        <th className="px-4 py-3 text-right font-medium text-gray-500">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {products.map((p, index) => (
                        <tr
                          key={p.id.toString()}
                          data-ocid={`admin.products.row.${index + 1}`}
                          className="hover:bg-gray-50 transition-colors"
                        >
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <img
                                src={p.imageUrl}
                                alt={p.name}
                                className="h-10 w-10 rounded-lg object-contain bg-gray-50"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src =
                                    "https://placehold.co/40x40/e9e8ff/4f46e5?text=P";
                                }}
                              />
                              <span className="font-medium text-gray-900 truncate max-w-[150px]">
                                {p.name}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3 hidden sm:table-cell">
                            <ShopBadge variant="gray">{p.category}</ShopBadge>
                          </td>
                          <td className="px-4 py-3 font-semibold text-gray-900">
                            ₹{p.price.toLocaleString("en-IN")}
                          </td>
                          <td className="px-4 py-3 hidden md:table-cell">
                            <ShopBadge
                              variant={Number(p.stock) > 0 ? "green" : "red"}
                            >
                              {p.stock.toString()}
                            </ShopBadge>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => openEditModal(p)}
                                data-ocid={`admin.products.edit_button.${index + 1}`}
                                className="p-1.5 rounded-lg text-gray-400 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setDeleteId(p.id);
                                  setDeleteConfirmOpen(true);
                                }}
                                data-ocid={`admin.products.delete_button.${index + 1}`}
                                className="p-1.5 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === "orders" && (
            <div>
              <h2 className="text-lg font-bold text-gray-900 mb-4">
                All Orders ({orders.length})
              </h2>
              <div className="rounded-2xl border border-gray-100 bg-white shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table
                    className="w-full text-sm"
                    data-ocid="admin.orders.table"
                  >
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left font-medium text-gray-500">
                          Order ID
                        </th>
                        <th className="px-4 py-3 text-left font-medium text-gray-500 hidden md:table-cell">
                          Date
                        </th>
                        <th className="px-4 py-3 text-left font-medium text-gray-500 hidden sm:table-cell">
                          Items
                        </th>
                        <th className="px-4 py-3 text-left font-medium text-gray-500">
                          Total
                        </th>
                        <th className="px-4 py-3 text-left font-medium text-gray-500">
                          Status
                        </th>
                        <th className="px-4 py-3 text-right font-medium text-gray-500">
                          Update
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {orders.map((o, index) => (
                        <tr
                          key={o.id.toString()}
                          data-ocid={`admin.orders.row.${index + 1}`}
                          className="hover:bg-gray-50 transition-colors"
                        >
                          <td className="px-4 py-3 font-medium text-gray-900">
                            #{o.id.toString()}
                          </td>
                          <td className="px-4 py-3 text-gray-500 hidden md:table-cell">
                            {formatDate(o.createdAt)}
                          </td>
                          <td className="px-4 py-3 text-gray-500 hidden sm:table-cell">
                            {o.items.length} items
                          </td>
                          <td className="px-4 py-3 font-semibold text-gray-900">
                            ₹{o.totalPrice.toLocaleString("en-IN")}
                          </td>
                          <td className="px-4 py-3">
                            <ShopBadge
                              variant={statusVariant(o.status)}
                              className="capitalize"
                            >
                              {o.status}
                            </ShopBadge>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex justify-end">
                              <div className="relative">
                                <select
                                  value={o.status}
                                  onChange={(e) =>
                                    handleUpdateStatus(o.id, e.target.value)
                                  }
                                  data-ocid={`admin.orders.status.select.${index + 1}`}
                                  className="appearance-none rounded-lg border border-gray-200 bg-white py-1.5 pl-3 pr-7 text-xs text-gray-700 focus:border-indigo-400 focus:outline-none focus:ring-1 focus:ring-indigo-100"
                                >
                                  <option value="pending">Pending</option>
                                  <option value="processing">Processing</option>
                                  <option value="delivered">Delivered</option>
                                  <option value="cancelled">Cancelled</option>
                                </select>
                                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-3 w-3 text-gray-400 pointer-events-none" />
                              </div>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {orders.length === 0 && (
                        <tr>
                          <td
                            colSpan={6}
                            className="px-6 py-8 text-center text-gray-400"
                            data-ocid="admin.orders.empty_state"
                          >
                            No orders yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Product Modal */}
      <ShopModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editProduct ? "Edit Product" : "Add Product"}
      >
        <form
          onSubmit={handleProductSubmit}
          className="space-y-4"
          data-ocid="admin.product.modal"
        >
          <ShopInput
            label="Product Name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            required
            placeholder="Sony WH-1000XM5"
            data-ocid="admin.product.name.input"
          />
          <div className="grid grid-cols-2 gap-4">
            <ShopInput
              label="Price (₹)"
              type="number"
              step="0.01"
              value={form.price}
              onChange={(e) =>
                setForm((f) => ({ ...f, price: e.target.value }))
              }
              required
              placeholder="999"
              data-ocid="admin.product.price.input"
            />
            <ShopInput
              label="Stock"
              type="number"
              value={form.stock}
              onChange={(e) =>
                setForm((f) => ({ ...f, stock: e.target.value }))
              }
              required
              placeholder="100"
              data-ocid="admin.product.stock.input"
            />
          </div>
          <div className="space-y-1">
            <label
              htmlFor="admin-category"
              className="block text-sm font-medium text-gray-700"
            >
              Category
            </label>
            <select
              id="admin-category"
              value={form.category}
              onChange={(e) =>
                setForm((f) => ({ ...f, category: e.target.value }))
              }
              data-ocid="admin.product.category.select"
              className="w-full rounded-lg border border-gray-200 bg-white px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            >
              {ADMIN_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <ShopInput
            label="Image URL"
            value={form.imageUrl}
            onChange={(e) =>
              setForm((f) => ({ ...f, imageUrl: e.target.value }))
            }
            placeholder="https://placehold.co/400x400/e9e8ff/4f46e5?text=Product"
            data-ocid="admin.product.image.input"
          />
          <div className="space-y-1">
            <label
              htmlFor="admin-description"
              className="block text-sm font-medium text-gray-700"
            >
              Description
            </label>
            <textarea
              id="admin-description"
              value={form.description}
              onChange={(e) =>
                setForm((f) => ({ ...f, description: e.target.value }))
              }
              rows={3}
              data-ocid="admin.product.description.textarea"
              className="w-full rounded-lg border border-gray-200 bg-white px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 resize-none"
              placeholder="Product description..."
            />
          </div>
          <div className="flex gap-3 pt-2">
            <ShopButton
              type="button"
              variant="secondary"
              className="flex-1"
              onClick={() => setModalOpen(false)}
              data-ocid="admin.product.modal.cancel_button"
            >
              Cancel
            </ShopButton>
            <ShopButton
              type="submit"
              className="flex-1"
              isLoading={formLoading}
              data-ocid="admin.product.modal.submit_button"
            >
              {editProduct ? "Update" : "Add"} Product
            </ShopButton>
          </div>
        </form>
      </ShopModal>

      {/* Delete Confirm */}
      <ShopModal
        isOpen={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        title="Delete Product"
        maxWidth="max-w-sm"
      >
        <div data-ocid="admin.product.delete.dialog">
          <p className="text-gray-600 mb-6">
            Are you sure you want to delete this product? This action cannot be
            undone.
          </p>
          <div className="flex gap-3">
            <ShopButton
              variant="secondary"
              className="flex-1"
              onClick={() => setDeleteConfirmOpen(false)}
              data-ocid="admin.product.delete.cancel_button"
            >
              Cancel
            </ShopButton>
            <ShopButton
              variant="danger"
              className="flex-1"
              onClick={handleDelete}
              data-ocid="admin.product.delete.confirm_button"
            >
              Delete
            </ShopButton>
          </div>
        </div>
      </ShopModal>
    </div>
  );
}
