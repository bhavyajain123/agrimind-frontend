
import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  ShoppingCart,
  IndianRupee,
  Clock,
  CheckCircle,
  Search,
  Eye,
  Trash2,
  X,
  CreditCard,
  History,
  Truck,
  Package,
} from "lucide-react";
import toast from "react-hot-toast";

import PageHeader from "../components/common/PageHeader";

import {
  getAllPurchases,
  getPurchaseById,
  createPurchase,
  deletePurchase,
  getPurchasePaymentSummary,
  getSupplierFinancialSummary,
  getMonthlyPurchaseAnalytics,
} from "../services/purchase.service";

import {
  createPurchasePayment,
  getPurchasePayments,
} from "../services/purchase-payment.service";

import { getAllSuppliers } from "../services/supplier.service";
import { getAllInventory } from "../services/inventory.service";

const initialItem = {
  inventory: "",
  quantity: "",
  unitPrice: "",
};

const initialForm = {
  supplier: "",
  invoiceNumber: "",
  items: [{ ...initialItem }],
  amountPaid: "0",
  paymentMethod: "cash",
  purchaseDate: new Date().toISOString().slice(0, 16),
  notes: "",
};

const paymentMethods = [
  "cash",
  "upi",
  "bank_transfer",
  "card",
  "other",
];

const money = (value = 0) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

const formatLabel = (value = "") =>
  value.charAt(0).toUpperCase() + value.slice(1);

const getError = (error) =>
  error.response?.data?.message || "Something went wrong.";

export default function PurchaseManagement() {
  const [purchases, setPurchases] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [inventory, setInventory] = useState([]);

  const [summary, setSummary] = useState({});
  const [supplierSummary, setSupplierSummary] = useState([]);
  const [monthlyAnalytics, setMonthlyAnalytics] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(initialForm);

  const [search, setSearch] = useState("");

  const [selectedPurchase, setSelectedPurchase] = useState(null);
  const [payments, setPayments] = useState([]);
  const [showPayments, setShowPayments] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(false);

  const [paymentForm, setPaymentForm] = useState({
    amount: "",
    paymentMethod: "cash",
    paymentDate: new Date().toISOString().slice(0, 16),
    referenceNumber: "",
    notes: "",
  });

  const fetchData = async () => {
    try {
      setIsLoading(true);

      const [
        purchaseData,
        supplierData,
        inventoryData,
        paymentSummary,
        financialSummary,
        analytics,
      ] = await Promise.all([
        getAllPurchases(),
        getAllSuppliers(),
        getAllInventory(),
        getPurchasePaymentSummary(),
        getSupplierFinancialSummary(),
        getMonthlyPurchaseAnalytics(),
      ]);

      setPurchases(Array.isArray(purchaseData) ? purchaseData : []);
      setSuppliers(Array.isArray(supplierData) ? supplierData : []);
      setInventory(Array.isArray(inventoryData) ? inventoryData : []);
      setSummary(paymentSummary || {});
      setSupplierSummary(
        Array.isArray(financialSummary) ? financialSummary : []
      );
      setMonthlyAnalytics(Array.isArray(analytics) ? analytics : []);
    } catch (error) {
      toast.error(getError(error));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredPurchases = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return purchases;

    return purchases.filter((purchase) => {
      const supplierName =
        purchase.supplier?.supplierName?.toLowerCase() || "";

      const invoice =
        purchase.invoiceNumber?.toLowerCase() || "";

      return (
        supplierName.includes(term) ||
        invoice.includes(term) ||
        purchase.paymentStatus?.toLowerCase().includes(term)
      );
    });
  }, [purchases, search]);

  const purchaseTotal = useMemo(() => {
    return form.items.reduce((sum, item) => {
      return (
        sum +
        Number(item.quantity || 0) *
          Number(item.unitPrice || 0)
      );
    }, 0);
  }, [form.items]);

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const updateItem = (index, field, value) => {
    setForm((previous) => ({
      ...previous,
      items: previous.items.map((item, itemIndex) =>
        itemIndex === index
          ? { ...item, [field]: value }
          : item
      ),
    }));
  };

  const addItem = () => {
    setForm((previous) => ({
      ...previous,
      items: [...previous.items, { ...initialItem }],
    }));
  };

  const removeItem = (index) => {
    setForm((previous) => ({
      ...previous,
      items: previous.items.filter(
        (_, itemIndex) => itemIndex !== index
      ),
    }));
  };

  const resetForm = () => {
    setForm({
      ...initialForm,
      items: [{ ...initialItem }],
      purchaseDate: new Date().toISOString().slice(0, 16),
    });
    setShowForm(false);
  };

  const handleCreatePurchase = async (event) => {
    event.preventDefault();

    if (!form.supplier) {
      toast.error("Please select a supplier.");
      return;
    }

    if (!form.items.length) {
      toast.error("Add at least one purchase item.");
      return;
    }

    const invalidItem = form.items.some(
      (item) =>
        !item.inventory ||
        !Number.isFinite(Number(item.quantity)) ||
        Number(item.quantity) <= 0 ||
        !Number.isFinite(Number(item.unitPrice)) ||
        Number(item.unitPrice) < 0
    );

    if (invalidItem) {
      toast.error("Please enter valid inventory, quantity and price.");
      return;
    }

    if (
      !Number.isFinite(Number(form.amountPaid)) ||
      Number(form.amountPaid) < 0 ||
      Number(form.amountPaid) > purchaseTotal
    ) {
      toast.error("Please enter a valid paid amount.");
      return;
    }

    try {
      setIsSubmitting(true);

      const payload = {
        supplier: form.supplier,
        invoiceNumber: form.invoiceNumber.trim(),
        items: form.items.map((item) => ({
          inventory: item.inventory,
          quantity: Number(item.quantity),
          unitPrice: Number(item.unitPrice),
        })),
        amountPaid: Number(form.amountPaid),
        paymentMethod: form.paymentMethod,
        purchaseDate: new Date(form.purchaseDate).toISOString(),
        notes: form.notes.trim(),
      };

      await createPurchase(payload);

      toast.success("Purchase created successfully!");
      resetForm();
      await fetchData();
    } catch (error) {
      toast.error(getError(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (purchaseId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this purchase?"
    );

    if (!confirmed) return;

    try {
      await deletePurchase(purchaseId);
      toast.success("Purchase deleted successfully.");
      await fetchData();
    } catch (error) {
      toast.error(getError(error));
    }
  };

  const openPayments = async (purchase) => {
    try {
      setSelectedPurchase(purchase);
      setShowPayments(true);
      setPaymentLoading(true);

      const data = await getPurchasePayments(purchase._id);
      setPayments(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error(getError(error));
    } finally {
      setPaymentLoading(false);
    }
  };

  const handlePaymentSubmit = async (event) => {
    event.preventDefault();

    if (!selectedPurchase) return;

    const amount = Number(paymentForm.amount);

    if (
      !Number.isFinite(amount) ||
      amount <= 0 ||
      amount > Number(selectedPurchase.balanceAmount)
    ) {
      toast.error("Enter a valid installment amount.");
      return;
    }

    try {
      setIsSubmitting(true);

      await createPurchasePayment(selectedPurchase._id, {
        amount,
        paymentMethod: paymentForm.paymentMethod,
        paymentDate: new Date(paymentForm.paymentDate).toISOString(),
        referenceNumber: paymentForm.referenceNumber.trim(),
        notes: paymentForm.notes.trim(),
      });

      toast.success("Payment recorded successfully!");

      setPaymentForm({
        amount: "",
        paymentMethod: "cash",
        paymentDate: new Date().toISOString().slice(0, 16),
        referenceNumber: "",
        notes: "",
      });

      await fetchData();

      const updatedPayments = await getPurchasePayments(
        selectedPurchase._id
      );

      setPayments(Array.isArray(updatedPayments) ? updatedPayments : []);

const updatedPurchase = await getPurchaseById(
  selectedPurchase._id
);

      setSelectedPurchase(updatedPurchase);
    } catch (error) {
      toast.error(getError(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const closePayments = () => {
    setShowPayments(false);
    setSelectedPurchase(null);
    setPayments([]);
  };

  const getStatusClass = (status) => {
    if (status === "paid") return "success";
    if (status === "partial") return "warning";
    return "danger";
  };

  if (isLoading) {
    return (
      <div className="inventory-empty">
        Loading purchase management...
      </div>
    );
  }

  return (
    <div className="purchase-page">
      <PageHeader
        title="Purchase Management"
        subtitle="Manage supplier purchases, inventory stock and payments."
      />

      <div className="inventory-stats">
        <div className="inventory-stat">
          <div className="inventory-stat-icon">
            <ShoppingCart />
          </div>
          <span>Total Purchases</span>
          <strong>{summary.totalPurchases || 0}</strong>
        </div>

        <div className="inventory-stat">
          <div className="inventory-stat-icon">
            <IndianRupee />
          </div>
          <span>Purchase Amount</span>
          <strong>{money(summary.totalPurchaseAmount)}</strong>
        </div>

        <div className="inventory-stat">
          <div className="inventory-stat-icon">
            <CheckCircle />
          </div>
          <span>Amount Paid</span>
          <strong>{money(summary.totalAmountPaid)}</strong>
        </div>

        <div className="inventory-stat">
          <div className="inventory-stat-icon">
            <Clock />
          </div>
          <span>Outstanding</span>
          <strong>{money(summary.totalOutstanding)}</strong>
        </div>
      </div>

      <div className="inventory-toolbar">
        <div className="inventory-search">
          <Search size={18} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search supplier, invoice or status..."
          />
        </div>

        <button
          className="primary-button"
          onClick={() => setShowForm(true)}
        >
          <Plus size={18} />
          Add Purchase
        </button>
      </div>

      <section className="inventory-list">
        <div className="inventory-section-header">
          <div>
            <h3>Purchase History</h3>
            <p>All your recorded purchases</p>
          </div>
        </div>

        {filteredPurchases.length === 0 ? (
          <div className="inventory-empty">
            <ShoppingCart size={36} />
            <h3>No purchases found</h3>
            <p>Create your first purchase to get started.</p>
          </div>
        ) : (
          <div className="inventory-table-wrapper">
            <table className="inventory-table">
              <thead>
                <tr>
                  <th>Supplier</th>
                  <th>Invoice</th>
                  <th>Date</th>
                  <th>Total</th>
                  <th>Paid</th>
                  <th>Balance</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredPurchases.map((purchase) => (
                  <tr key={purchase._id}>
                    <td>
                      <strong>
                        {purchase.supplier?.supplierName || "Supplier"}
                      </strong>
                      <small>
                        {purchase.supplier?.companyName || ""}
                      </small>
                    </td>

                    <td>{purchase.invoiceNumber || "—"}</td>

                    <td>
                      {new Date(purchase.purchaseDate).toLocaleDateString(
                        "en-IN"
                      )}
                    </td>

                    <td>{money(purchase.totalAmount)}</td>
                    <td>{money(purchase.amountPaid)}</td>
                    <td>{money(purchase.balanceAmount)}</td>

                    <td>
                      <span
                        className={`inventory-status ${getStatusClass(
                          purchase.paymentStatus
                        )}`}
                      >
                        {formatLabel(purchase.paymentStatus)}
                      </span>
                    </td>

                    <td>
                      <div className="inventory-actions">
                        <button
                          title="Payment history"
                          onClick={() => openPayments(purchase)}
                        >
                          <History size={16} />
                        </button>

                        {Number(purchase.balanceAmount) > 0 && (
                          <button
                            title="Record payment"
                            onClick={() => openPayments(purchase)}
                          >
                            <CreditCard size={16} />
                          </button>
                        )}

                        <button
                          title="Delete purchase"
                          onClick={() => handleDelete(purchase._id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="inventory-list">
        <div className="inventory-section-header">
          <div>
            <h3>Supplier Financial Summary</h3>
            <p>Outstanding payments grouped by supplier</p>
          </div>
        </div>

        {supplierSummary.length === 0 ? (
          <p className="inventory-empty">No supplier purchase records yet.</p>
        ) : (
          <div className="inventory-table-wrapper">
            <table className="inventory-table">
              <thead>
                <tr>
                  <th>Supplier</th>
                  <th>Purchases</th>
                  <th>Total Amount</th>
                  <th>Paid</th>
                  <th>Outstanding</th>
                </tr>
              </thead>

              <tbody>
                {supplierSummary.map((supplier) => (
                  <tr key={supplier.supplierId}>
                    <td>
                      <strong>{supplier.supplierName}</strong>
                      <small>{supplier.phone}</small>
                    </td>
                    <td>{supplier.totalPurchases}</td>
                    <td>{money(supplier.totalPurchaseAmount)}</td>
                    <td>{money(supplier.totalAmountPaid)}</td>
                    <td>{money(supplier.totalOutstanding)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="inventory-list">
        <div className="inventory-section-header">
          <div>
            <h3>Monthly Purchase Analytics</h3>
            <p>Purchase totals grouped by month</p>
          </div>
        </div>

        {monthlyAnalytics.length === 0 ? (
          <p className="inventory-empty">No monthly analytics available.</p>
        ) : (
          <div className="inventory-table-wrapper">
            <table className="inventory-table">
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Purchases</th>
                  <th>Total</th>
                  <th>Paid</th>
                  <th>Outstanding</th>
                </tr>
              </thead>

              <tbody>
                {monthlyAnalytics.map((month) => (
                  <tr key={month.month}>
                    <td>{month.month}</td>
                    <td>{month.totalPurchases}</td>
                    <td>{money(month.totalPurchaseAmount)}</td>
                    <td>{money(month.totalAmountPaid)}</td>
                    <td>{money(month.totalOutstanding)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {showForm && (
        <div className="inventory-modal-overlay">
          <div className="inventory-modal">
            <div className="inventory-modal-header">
              <div>
                <h2>Record New Purchase</h2>
                <p>Purchase will automatically update inventory stock.</p>
              </div>
              <button onClick={resetForm}>
                <X />
              </button>
            </div>

            <form onSubmit={handleCreatePurchase}>
              <div className="inventory-form-grid">
                <label>
                  Supplier *
                  <select
                    name="supplier"
                    value={form.supplier}
                    onChange={handleFormChange}
                    required
                  >
                    <option value="">Select supplier</option>
                    {suppliers.map((supplier) => (
                      <option key={supplier._id} value={supplier._id}>
                        {supplier.supplierName}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Invoice Number
                  <input
                    name="invoiceNumber"
                    value={form.invoiceNumber}
                    onChange={handleFormChange}
                    maxLength={50}
                  />
                </label>

                <label>
                  Purchase Date *
                  <input
                    type="datetime-local"
                    name="purchaseDate"
                    value={form.purchaseDate}
                    onChange={handleFormChange}
                    required
                  />
                </label>
              </div>

              <div className="purchase-items-heading">
                <h3>Purchase Items</h3>
                <button type="button" onClick={addItem}>
                  <Plus size={16} /> Add Item
                </button>
              </div>

              {form.items.map((item, index) => (
                <div className="purchase-item-row" key={index}>
                  <label>
                    Inventory Item *
                    <select
                      value={item.inventory}
                      onChange={(event) =>
                        updateItem(index, "inventory", event.target.value)
                      }
                      required
                    >
                      <option value="">Select item</option>
                      {inventory.map((product) => (
                        <option key={product._id} value={product._id}>
                          {product.itemName} ({product.currentStock} {product.unit})
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Quantity *
                    <input
                      type="number"
                      min="0.01"
                      step="any"
                      value={item.quantity}
                      onChange={(event) =>
                        updateItem(index, "quantity", event.target.value)
                      }
                      required
                    />
                  </label>

                  <label>
                    Unit Price (₹) *
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={item.unitPrice}
                      onChange={(event) =>
                        updateItem(index, "unitPrice", event.target.value)
                      }
                      required
                    />
                  </label>

                  <strong>
                    {money(
                      Number(item.quantity || 0) *
                        Number(item.unitPrice || 0)
                    )}
                  </strong>

                  {form.items.length > 1 && (
                    <button
                      type="button"
                      className="purchase-remove-item"
                      onClick={() => removeItem(index)}
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              ))}

              <div className="purchase-total">
                <span>Purchase Total</span>
                <strong>{money(purchaseTotal)}</strong>
              </div>

              <div className="inventory-form-grid">
                <label>
                  Amount Paid (₹)
                  <input
                    type="number"
                    min="0"
                    max={purchaseTotal}
                    step="any"
                    name="amountPaid"
                    value={form.amountPaid}
                    onChange={handleFormChange}
                  />
                </label>

                <label>
                  Payment Method
                  <select
                    name="paymentMethod"
                    value={form.paymentMethod}
                    onChange={handleFormChange}
                  >
                    {paymentMethods.map((method) => (
                      <option key={method} value={method}>
                        {formatLabel(method.replace("_", " "))}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="purchase-notes">
                Notes
                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleFormChange}
                  maxLength={500}
                  rows={3}
                />
              </label>

              <div className="inventory-modal-actions">
                <button type="button" onClick={resetForm}>
                  Cancel
                </button>
                <button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Saving..." : "Save Purchase"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showPayments && selectedPurchase && (
        <div className="inventory-modal-overlay">
          <div className="inventory-modal">
            <div className="inventory-modal-header">
              <div>
                <h2>Purchase Payments</h2>
                <p>
                  {selectedPurchase.supplier?.supplierName || "Supplier"}
                </p>
              </div>
              <button onClick={closePayments}>
                <X />
              </button>
            </div>

            <div className="purchase-payment-summary">
              <div>
                <span>Total</span>
                <strong>{money(selectedPurchase.totalAmount)}</strong>
              </div>
              <div>
                <span>Paid</span>
                <strong>{money(selectedPurchase.amountPaid)}</strong>
              </div>
              <div>
                <span>Outstanding</span>
                <strong>{money(selectedPurchase.balanceAmount)}</strong>
              </div>
            </div>

            {Number(selectedPurchase.balanceAmount) > 0 && (
              <form onSubmit={handlePaymentSubmit}>
                <h3>Record Installment</h3>

                <div className="inventory-form-grid">
                  <label>
                    Amount (₹) *
                    <input
                      type="number"
                      min="0.01"
                      max={selectedPurchase.balanceAmount}
                      step="any"
                      value={paymentForm.amount}
                      onChange={(event) =>
                        setPaymentForm((previous) => ({
                          ...previous,
                          amount: event.target.value,
                        }))
                      }
                      required
                    />
                  </label>

                  <label>
                    Payment Method *
                    <select
                      value={paymentForm.paymentMethod}
                      onChange={(event) =>
                        setPaymentForm((previous) => ({
                          ...previous,
                          paymentMethod: event.target.value,
                        }))
                      }
                    >
                      {paymentMethods.map((method) => (
                        <option key={method} value={method}>
                          {formatLabel(method.replace("_", " "))}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Payment Date *
                    <input
                      type="datetime-local"
                      value={paymentForm.paymentDate}
                      onChange={(event) =>
                        setPaymentForm((previous) => ({
                          ...previous,
                          paymentDate: event.target.value,
                        }))
                      }
                      required
                    />
                  </label>

                  <label>
                    Reference Number
                    <input
                      value={paymentForm.referenceNumber}
                      onChange={(event) =>
                        setPaymentForm((previous) => ({
                          ...previous,
                          referenceNumber: event.target.value,
                        }))
                      }
                      maxLength={100}
                    />
                  </label>
                </div>

                <label>
                  Notes
                  <textarea
                    rows={2}
                    maxLength={500}
                    value={paymentForm.notes}
                    onChange={(event) =>
                      setPaymentForm((previous) => ({
                        ...previous,
                        notes: event.target.value,
                      }))
                    }
                  />
                </label>

                <div className="inventory-modal-actions">
                  <button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Saving..." : "Record Payment"}
                  </button>
                </div>
              </form>
            )}

            <div className="purchase-payment-history">
              <h3>Payment History</h3>

              {paymentLoading ? (
                <p>Loading payment history...</p>
              ) : payments.length === 0 ? (
                <p>No payment records found.</p>
              ) : (
                <div className="inventory-table-wrapper">
                  <table className="inventory-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Amount</th>
                        <th>Method</th>
                        <th>Reference</th>
                      </tr>
                    </thead>
                    <tbody>
                      {payments.map((payment) => (
                        <tr key={payment._id}>
                          <td>
                            {new Date(payment.paymentDate).toLocaleDateString(
                              "en-IN"
                            )}
                          </td>
                          <td>{money(payment.amount)}</td>
                          <td>{formatLabel(payment.paymentMethod)}</td>
                          <td>{payment.referenceNumber || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
