
import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Package,
  Search,
  Pencil,
  Trash2,
  X,
  AlertTriangle,
  IndianRupee,
  Boxes,
  ArrowDownToLine,
ArrowUpFromLine,
History,
} from "lucide-react";
import toast from "react-hot-toast";

import PageHeader from "../components/common/PageHeader";

import {
  getAllInventory,
  createInventory,
  updateInventory,
  deleteInventory,
} from "../services/inventory.service";
import {
  stockIn,
  stockOut,
  adjustStock,
  getInventoryTransactions,
} from "../services/inventory-transaction.service";

const initialForm = {
  itemName: "",
  category: "fertilizer",
  brand: "",
  unit: "kg",
  currentStock: "",
  minimumStock: "",
  unitPurchasePrice: "0",
  supplierName: "",
  purchaseDate: "",
  expiryDate: "",
  notes: "",
};

const categories = [
  "seed",
  "fertilizer",
  "pesticide",
  "equipment",
  "tool",
  "other",
];

const units = [
  "kg",
  "g",
  "litre",
  "ml",
  "bag",
  "packet",
  "piece",
  "ton",
];

const formatLabel = (value = "") =>
  value.charAt(0).toUpperCase() + value.slice(1);

const getError = (error) =>
  error.response?.data?.message || "Something went wrong.";

export default function InventoryManagement() {
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const [form, setForm] = useState(initialForm);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
const [transactionItem, setTransactionItem] = useState(null);
const [transactionType, setTransactionType] = useState("");
const [transactionHistory, setTransactionHistory] = useState([]);

const [transactionLoading, setTransactionLoading] = useState(false);
const [transactionSaving, setTransactionSaving] = useState(false);

const [transactionForm, setTransactionForm] = useState({
  quantity: "",
  unitPrice: "0",
  purpose: "",
  notes: "",
  transactionDate: new Date().toISOString().slice(0, 10),
  newStock: "",
});
  const fetchInventory = async () => {
    try {
      setIsLoading(true);

      const data = await getAllInventory();
      setItems(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error(getError(error));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch =
        item.itemName?.toLowerCase().includes(search.toLowerCase()) ||
        item.brand?.toLowerCase().includes(search.toLowerCase()) ||
        item.supplierName?.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        categoryFilter === "all" ||
        item.category === categoryFilter;

      return matchesSearch && matchesCategory;
    });
  }, [items, search, categoryFilter]);

  const lowStockItems = items.filter(
    (item) => Number(item.currentStock) <= Number(item.minimumStock)
  );

  const totalValue = items.reduce(
    (total, item) =>
      total +
      Number(item.currentStock || 0) *
        Number(item.unitPurchasePrice || 0),
    0
  );

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const openAddForm = () => {
    setEditingItem(null);
    setForm(initialForm);
    setShowForm(true);
  };

  const openEditForm = (item) => {
    setEditingItem(item);

    setForm({
      itemName: item.itemName || "",
      category: item.category || "fertilizer",
      brand: item.brand || "",
      unit: item.unit || "kg",
      currentStock: String(item.currentStock ?? ""),
      minimumStock: String(item.minimumStock ?? ""),
      unitPurchasePrice: String(item.unitPurchasePrice ?? 0),
      supplierName: item.supplierName || "",
      purchaseDate: item.purchaseDate
        ? new Date(item.purchaseDate).toISOString().slice(0, 10)
        : "",
      expiryDate: item.expiryDate
        ? new Date(item.expiryDate).toISOString().slice(0, 10)
        : "",
      notes: item.notes || "",
    });

    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingItem(null);
    setForm(initialForm);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isSubmitting) return;

    const payload = {
      itemName: form.itemName.trim(),
      category: form.category,
      brand: form.brand.trim() || null,
      unit: form.unit,
      minimumStock: Number(form.minimumStock),
      unitPurchasePrice: Number(form.unitPurchasePrice),
      supplierName: form.supplierName.trim() || null,
      purchaseDate: form.purchaseDate || null,
      expiryDate: form.expiryDate || null,
      notes: form.notes.trim(),
    };


    if (!editingItem) {
      payload.currentStock = Number(form.currentStock);
    }

    try {
      setIsSubmitting(true);

      if (editingItem) {
        await updateInventory(editingItem._id, payload);
        toast.success("Inventory item updated successfully!");
      } else {
        await createInventory(payload);
        toast.success("Inventory item added successfully!");
      }

      closeForm();
      await fetchInventory();
    } catch (error) {
      toast.error(getError(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this inventory item?"
    );

    if (!confirmed) return;

    try {
      await deleteInventory(id);

      setItems((previous) =>
        previous.filter((item) => item._id !== id)
      );

      toast.success("Inventory item deleted successfully!");
    } catch (error) {
      toast.error(getError(error));
    }
  };


  const handleTransactionChange = (event) => {
    const { name, value } = event.target;

    setTransactionForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const openTransactionModal = async (item, type) => {
    setTransactionItem(item);
    setTransactionType(type);

    setTransactionForm({
      quantity: "",
      unitPrice: String(item.unitPurchasePrice ?? 0),
      purpose: "",
      notes: "",
      transactionDate: new Date().toISOString().slice(0, 10),
      newStock: String(item.currentStock ?? 0),
    });

    setTransactionHistory([]);

    if (type === "history") {
      try {
        setTransactionLoading(true);

        const data = await getInventoryTransactions(item._id);

        setTransactionHistory(Array.isArray(data) ? data : []);
      } catch (error) {
        toast.error(getError(error));
      } finally {
        setTransactionLoading(false);
      }
    }
  };

  const closeTransactionModal = () => {
    if (transactionSaving) return;

    setTransactionItem(null);
    setTransactionType("");
    setTransactionHistory([]);
    setTransactionForm({
      quantity: "",
      unitPrice: "0",
      purpose: "",
      notes: "",
      transactionDate: new Date().toISOString().slice(0, 10),
      newStock: "",
    });
  };

  const handleTransactionSubmit = async (event) => {
    event.preventDefault();

    if (transactionSaving || !transactionItem) return;

    const quantity = Number(transactionForm.quantity);
    const unitPrice = Number(transactionForm.unitPrice);
    const newStock = Number(transactionForm.newStock);

    if (
      transactionType === "stock_in" ||
      transactionType === "stock_out"
    ) {
      if (!Number.isFinite(quantity) || quantity <= 0) {
        toast.error("Please enter a valid quantity.");
        return;
      }

      if (
        transactionType === "stock_in" &&
        (!Number.isFinite(unitPrice) || unitPrice < 0)
      ) {
        toast.error("Please enter a valid unit price.");
        return;
      }
    }

    if (transactionType === "adjustment") {
      if (!Number.isFinite(newStock) || newStock < 0) {
        toast.error("Please enter a valid stock quantity.");
        return;
      }

      if (transactionForm.purpose.trim().length < 2) {
        toast.error("Please enter a valid adjustment reason.");
        return;
      }
    }

    const commonPayload = {
      purpose: transactionForm.purpose.trim(),
      notes: transactionForm.notes.trim(),
      transactionDate: transactionForm.transactionDate,
    };

    try {
      setTransactionSaving(true);

      if (transactionType === "stock_in") {
        await stockIn(transactionItem._id, {
          ...commonPayload,
          quantity,
          unitPrice,
        });

        toast.success("Stock added successfully!");
      } else if (transactionType === "stock_out") {
        await stockOut(transactionItem._id, {
          ...commonPayload,
          quantity,
        });

        toast.success("Stock deducted successfully!");
      } else if (transactionType === "adjustment") {
        await adjustStock(transactionItem._id, {
          ...commonPayload,
          newStock,
        });

        toast.success("Stock adjusted successfully!");
      }

      setTransactionItem(null);
      setTransactionType("");
      setTransactionHistory([]);

      await fetchInventory();
    } catch (error) {
      toast.error(getError(error));
    } finally {
      setTransactionSaving(false);
    }
  };


  const getStockStatus = (item) => {
    const stock = Number(item.currentStock);
    const minimum = Number(item.minimumStock);

    if (stock <= 0) {
      return { label: "Out of stock", className: "out" };
    }

    if (stock <= minimum) {
      return { label: "Low stock", className: "low" };
    }

    return { label: "In stock", className: "available" };
  };

  return (
    <>
      <PageHeader
        title="Inventory Management"
        description="Manage your seeds, fertilizers, pesticides and farm supplies."
        action={
          <button className="btn btn-primary" onClick={openAddForm}>
            <Plus size={17} /> Add inventory
          </button>
        }
      />

      {}
      <div className="inventory-stats">
        <div className="panel inventory-stat">
          <Package size={22} />
          <div>
            <small>Total items</small>
            <h2>{items.length}</h2>
          </div>
        </div>

        <div className="panel inventory-stat">
          <AlertTriangle size={22} />
          <div>
            <small>Low stock items</small>
            <h2>{lowStockItems.length}</h2>
          </div>
        </div>

        <div className="panel inventory-stat">
          <Boxes size={22} />
          <div>
            <small>Categories</small>
            <h2>
              {new Set(items.map((item) => item.category)).size}
            </h2>
          </div>
        </div>

        <div className="panel inventory-stat">
          <IndianRupee size={22} />
          <div>
            <small>Estimated stock value</small>
            <h2>
              ₹{totalValue.toLocaleString("en-IN", {
                maximumFractionDigits: 2,
              })}
            </h2>
          </div>
        </div>
      </div>

      {}
      <div className="panel inventory-toolbar">
        <div className="inventory-search">
          <Search size={18} />
          <input
            type="search"
            placeholder="Search item, brand or supplier..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(event) => setCategoryFilter(event.target.value)}
        >
          <option value="all">All categories</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {formatLabel(category)}
            </option>
          ))}
        </select>
      </div>

      {}
      <div className="panel inventory-list">
        <div className="inventory-list-heading">
          <div>
            <h3>Farm inventory</h3>
            <p>View and manage your available stock.</p>
          </div>

          <span>{filteredItems.length} items</span>
        </div>

        {isLoading ? (
          <p>Loading inventory...</p>
        ) : filteredItems.length === 0 ? (
          <div className="inventory-empty">
            <Package size={38} />
            <h3>No inventory items found</h3>
            <p>
              Add your first inventory item to start tracking your farm
              supplies.
            </p>
            <button className="btn btn-primary" onClick={openAddForm}>
              <Plus size={16} /> Add first item
            </button>
          </div>
        ) : (
          <div className="inventory-table-wrap">
            <table className="inventory-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Category</th>
                  <th>Available stock</th>
                  <th>Minimum stock</th>
                  <th>Price / unit</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredItems.map((item) => {
                  const status = getStockStatus(item);

                  return (
                    <tr key={item._id}>
                      <td>
                        <strong>{item.itemName}</strong>
                        <small>{item.brand || "No brand"}</small>
                      </td>

                      <td>{formatLabel(item.category)}</td>

                      <td>
                        <strong>
                          {item.currentStock} {item.unit}
                        </strong>
                      </td>

                      <td>
                        {item.minimumStock} {item.unit}
                      </td>

                      <td>
                        ₹{Number(item.unitPurchasePrice || 0).toLocaleString(
                          "en-IN"
                        )}
                      </td>

                      <td>
                        <span className={`inventory-status ${status.className}`}>
                          {status.label}
                        </span>
                      </td>

                      <td>
                        <div className="inventory-actions">
                          <button
                            type="button"
                            title="Edit item"
                            onClick={() => openEditForm(item)}
                          >
                            <Pencil size={16} />
                          </button>


<button
  type="button"
  title="Stock In"
  onClick={() => openTransactionModal(item, "stock_in")}
>
  <ArrowDownToLine size={16} />
</button>

<button
  type="button"
  title="Stock Out"
  onClick={() => openTransactionModal(item, "stock_out")}
>
  <ArrowUpFromLine size={16} />
</button>

<button
  type="button"
  title="Adjust Stock"
  onClick={() => openTransactionModal(item, "adjustment")}
>
  <Package size={16} />
</button>

<button
  type="button"
  title="Transaction History"
  onClick={() => openTransactionModal(item, "history")}
>
  <History size={16} />
</button>


                          <button
                            type="button"
                            title="Delete item"
                            onClick={() => handleDelete(item._id)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      { }
      {showForm && (
        <div className="inventory-modal-overlay">
          <div className="inventory-modal">
            <div className="inventory-modal-header">
              <div>
                <h2>{editingItem ? "Edit inventory item" : "Add inventory item"}</h2>
                <p>Enter your farm supply details.</p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                disabled={isSubmitting}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="inventory-form-grid">
                <label>
                  Item name *
                  <input
                    name="itemName"
                    value={form.itemName}
                    onChange={handleChange}
                    minLength={2}
                    maxLength={100}
                    required
                    placeholder="e.g. NPK Fertilizer"
                  />
                </label>

                <label>
                  Category *
                  <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    required
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {formatLabel(category)}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Brand
                  <input
                    name="brand"
                    value={form.brand}
                    onChange={handleChange}
                    maxLength={100}
                    placeholder="Brand name"
                  />
                </label>

                <label>
                  Unit *
                  <select
                    name="unit"
                    value={form.unit}
                    onChange={handleChange}
                    required
                  >
                    {units.map((unit) => (
                      <option key={unit} value={unit}>
                        {unit}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Current stock *
                  <input
                    type="number"
                    name="currentStock"
                    value={form.currentStock}
                    onChange={handleChange}
                    min="0"
                    max="100000000"
                    step="any"
                    required={!editingItem}
                    disabled={Boolean(editingItem)}
                    placeholder="Available quantity"
                  />
                  {editingItem && (
                    <small>
                      Stock adjustment is not supported by the current update API.
                    </small>
                  )}
                </label>

                <label>
                  Minimum stock *
                  <input
                    type="number"
                    name="minimumStock"
                    value={form.minimumStock}
                    onChange={handleChange}
                    min="0"
                    max="100000000"
                    step="any"
                    required
                  />
                </label>

                <label>
                  Purchase price per unit (₹)
                  <input
                    type="number"
                    name="unitPurchasePrice"
                    value={form.unitPurchasePrice}
                    onChange={handleChange}
                    min="0"
                    max="100000000"
                    step="any"
                  />
                </label>

                <label>
                  Supplier name
                  <input
                    name="supplierName"
                    value={form.supplierName}
                    onChange={handleChange}
                    maxLength={100}
                    placeholder="Supplier name"
                  />
                </label>

                <label>
                  Purchase date
                  <input
                    type="date"
                    name="purchaseDate"
                    value={form.purchaseDate}
                    onChange={handleChange}
                  />
                </label>

                <label>
                  Expiry date
                  <input
                    type="date"
                    name="expiryDate"
                    value={form.expiryDate}
                    onChange={handleChange}
                    min={form.purchaseDate || undefined}
                  />
                </label>

                <label className="inventory-full-field">
                  Notes
                  <textarea
                    name="notes"
                    value={form.notes}
                    onChange={handleChange}
                    maxLength={500}
                    rows={3}
                    placeholder="Additional information..."
                  />
                </label>
              </div>

              <div className="inventory-modal-actions">
                <button
                  type="button"
                  className="btn"
                  onClick={closeForm}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isSubmitting}
                >
                  {isSubmitting
                    ? "Saving..."
                    : editingItem
                      ? "Update item"
                      : "Save item"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}


      {transactionItem && (
        <div className="inventory-modal-overlay">
          <div className="inventory-modal">
            <div className="inventory-modal-header">
              <div>
                <h2>
                  {transactionType === "stock_in" && "Add Stock"}
                  {transactionType === "stock_out" && "Remove Stock"}
                  {transactionType === "adjustment" && "Adjust Stock"}
                  {transactionType === "history" && "Transaction History"}
                </h2>

                <p>
                  {transactionItem.itemName} · Current stock:{" "}
                  <strong>
                    {transactionItem.currentStock} {transactionItem.unit}
                  </strong>
                </p>
              </div>

              <button
                type="button"
                onClick={closeTransactionModal}
                disabled={transactionSaving}
              >
                <X size={20} />
              </button>
            </div>

            {transactionType === "history" ? (
              <div>
                {transactionLoading ? (
                  <p>Loading transaction history...</p>
                ) : transactionHistory.length === 0 ? (
                  <div className="inventory-empty">
                    <History size={32} />
                    <h3>No transactions yet</h3>
                    <p>
                      Stock In, Stock Out and adjustments will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="inventory-table-wrap">
                    <table className="inventory-table">
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Type</th>
                          <th>Quantity</th>
                          <th>Previous</th>
                          <th>New Stock</th>
                          <th>Purpose</th>
                        </tr>
                      </thead>

                      <tbody>
                        {transactionHistory.map((transaction) => (
                          <tr key={transaction._id}>
                            <td>
                              {new Date(
                                transaction.transactionDate
                              ).toLocaleDateString("en-IN")}
                            </td>

                            <td>
                              {formatLabel(
                                transaction.transactionType?.replaceAll(
                                  "_",
                                  " "
                                ) || ""
                              )}
                            </td>

                            <td>
                              {transaction.quantity?.value}{" "}
                              {transaction.quantity?.unit}
                            </td>

                            <td>{transaction.previousStock}</td>

                            <td>{transaction.newStock}</td>

                            <td>
                              {transaction.purpose || "—"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="inventory-modal-actions">
                  <button
                    type="button"
                    className="btn"
                    onClick={closeTransactionModal}
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleTransactionSubmit}>
                <div className="inventory-form-grid">
                  {transactionType === "adjustment" ? (
                    <>
                      <label>
                        Actual available stock ({transactionItem.unit}) *
                        <input
                          type="number"
                          name="newStock"
                          value={transactionForm.newStock}
                          onChange={handleTransactionChange}
                          min="0"
                          max="100000000"
                          step="any"
                          required
                        />
                      </label>

                      <label>
                        Adjustment reason *
                        <input
                          name="purpose"
                          value={transactionForm.purpose}
                          onChange={handleTransactionChange}
                          minLength={2}
                          maxLength={200}
                          required
                          placeholder="e.g. Physical stock verification"
                        />
                      </label>
                    </>
                  ) : (
                    <>
                      <label>
                        Quantity ({transactionItem.unit}) *
                        <input
                          type="number"
                          name="quantity"
                          value={transactionForm.quantity}
                          onChange={handleTransactionChange}
                          min="0.001"
                          max="100000000"
                          step="any"
                          required
                          placeholder="Enter quantity"
                        />
                      </label>

                      {transactionType === "stock_in" && (
                        <label>
                          Purchase price per unit (₹) *
                          <input
                            type="number"
                            name="unitPrice"
                            value={transactionForm.unitPrice}
                            onChange={handleTransactionChange}
                            min="0"
                            max="100000000"
                            step="any"
                            required
                          />
                        </label>
                      )}

                      <label>
                        Purpose
                        <input
                          name="purpose"
                          value={transactionForm.purpose}
                          onChange={handleTransactionChange}
                          maxLength={200}
                          placeholder={
                            transactionType === "stock_in"
                              ? "e.g. New fertilizer purchase"
                              : "e.g. Used for wheat crop"
                          }
                        />
                      </label>
                    </>
                  )}

                  <label>
                    Transaction date *
                    <input
                      type="date"
                      name="transactionDate"
                      value={transactionForm.transactionDate}
                      onChange={handleTransactionChange}
                      max={new Date().toISOString().slice(0, 10)}
                      required
                    />
                  </label>

                  <label className="inventory-full-field">
                    Notes
                    <textarea
                      name="notes"
                      value={transactionForm.notes}
                      onChange={handleTransactionChange}
                      maxLength={500}
                      rows={3}
                      placeholder="Additional details..."
                    />
                  </label>
                </div>

                {transactionType === "stock_out" && (
                  <p>
                    Available stock:{" "}
                    <strong>
                      {transactionItem.currentStock} {transactionItem.unit}
                    </strong>
                  </p>
                )}

                <div className="inventory-modal-actions">
                  <button
                    type="button"
                    className="btn"
                    onClick={closeTransactionModal}
                    disabled={transactionSaving}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={transactionSaving}
                  >
                    {transactionSaving
                      ? "Processing..."
                      : transactionType === "stock_in"
                        ? "Add Stock"
                        : transactionType === "stock_out"
                          ? "Remove Stock"
                          : "Save Adjustment"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

    </>
  );
}
