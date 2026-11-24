
import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Users,
  Phone,
  Mail,
  Building2,
  MapPin,
  Truck,
} from "lucide-react";
import toast from "react-hot-toast";

import PageHeader from "../components/common/PageHeader";
import {
  getAllSuppliers,
  createSupplier,
  updateSupplier,
  deleteSupplier,
} from "../services/supplier.service";

const categories = [
  "seed",
  "fertilizer",
  "pesticide",
  "equipment",
  "tool",
  "other",
];

const initialForm = {
  supplierName: "",
  companyName: "",
  phone: "",
  email: "",
  address: {
    village: "",
    district: "",
    state: "",
    pincode: "",
  },
  suppliedCategories: [],
  notes: "",
};

const formatLabel = (value = "") =>
  value.charAt(0).toUpperCase() + value.slice(1);

const getError = (error) =>
  error.response?.data?.message || "Something went wrong.";

export default function SupplierManagement() {
  const [suppliers, setSuppliers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);

  const [form, setForm] = useState(initialForm);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const fetchSuppliers = async () => {
    try {
      setIsLoading(true);

      const filters = {
        ...(search.trim() && { search: search.trim() }),
        ...(categoryFilter !== "all" && {
          category: categoryFilter,
        }),
      };

      const data = await getAllSuppliers(filters);
      setSuppliers(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error(getError(error));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, [search, categoryFilter]);

  const totalSuppliers = suppliers.length;

  const activeCategories = useMemo(() => {
    return new Set(
      suppliers.flatMap((supplier) => supplier.suppliedCategories || [])
    ).size;
  }, [suppliers]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleAddressChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      address: {
        ...previous.address,
        [name]: value,
      },
    }));
  };

  const handleCategoryChange = (category) => {
    setForm((previous) => {
      const selected = previous.suppliedCategories;

      return {
        ...previous,
        suppliedCategories: selected.includes(category)
          ? selected.filter((item) => item !== category)
          : [...selected, category],
      };
    });
  };

  const openAddForm = () => {
    setEditingSupplier(null);
    setForm(initialForm);
    setShowForm(true);
  };

  const openEditForm = (supplier) => {
    setEditingSupplier(supplier);

    setForm({
      supplierName: supplier.supplierName || "",
      companyName: supplier.companyName || "",
      phone: supplier.phone || "",
      email: supplier.email || "",
      address: {
        village: supplier.address?.village || "",
        district: supplier.address?.district || "",
        state: supplier.address?.state || "",
        pincode: supplier.address?.pincode || "",
      },
      suppliedCategories: supplier.suppliedCategories || [],
      notes: supplier.notes || "",
    });

    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingSupplier(null);
    setForm(initialForm);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isSubmitting) return;

    const payload = {
      supplierName: form.supplierName.trim(),
      companyName: form.companyName.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      address: {
        village: form.address.village.trim(),
        district: form.address.district.trim(),
        state: form.address.state.trim(),
        pincode: form.address.pincode.trim(),
      },
      suppliedCategories: form.suppliedCategories,
      notes: form.notes.trim(),
    };

    if (!/^[6-9]\d{9}$/.test(payload.phone)) {
      toast.error("Enter a valid 10-digit Indian mobile number.");
      return;
    }

    if (
      payload.address.pincode &&
      !/^\d{6}$/.test(payload.address.pincode)
    ) {
      toast.error("Pincode must contain exactly 6 digits.");
      return;
    }

    try {
      setIsSubmitting(true);

      if (editingSupplier) {
        await updateSupplier(editingSupplier._id, payload);
        toast.success("Supplier updated successfully!");
      } else {
        await createSupplier(payload);
        toast.success("Supplier added successfully!");
      }

      closeForm();
      await fetchSuppliers();
    } catch (error) {
      toast.error(getError(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (supplierId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this supplier?"
    );

    if (!confirmed) return;

    try {
      await deleteSupplier(supplierId);

      setSuppliers((previous) =>
        previous.filter((supplier) => supplier._id !== supplierId)
      );

      toast.success("Supplier deleted successfully!");
    } catch (error) {
      toast.error(getError(error));
    }
  };

  return (
    <>
      <PageHeader
        title="Supplier Management"
        description="Manage your agricultural suppliers, contact details and supplied products."
        action={
          <button className="btn btn-primary" onClick={openAddForm}>
            <Plus size={17} />
            Add supplier
          </button>
        }
      />

      <div className="inventory-stats">
        <div className="panel inventory-stat">
          <Users size={22} />
          <div>
            <small>Total suppliers</small>
            <h2>{totalSuppliers}</h2>
          </div>
        </div>

        <div className="panel inventory-stat">
          <Truck size={22} />
          <div>
            <small>Supplied categories</small>
            <h2>{activeCategories}</h2>
          </div>
        </div>

        <div className="panel inventory-stat">
          <Building2 size={22} />
          <div>
            <small>Companies</small>
            <h2>
              {
                new Set(
                  suppliers
                    .map((supplier) => supplier.companyName)
                    .filter(Boolean)
                ).size
              }
            </h2>
          </div>
        </div>

        <div className="panel inventory-stat">
          <Phone size={22} />
          <div>
            <small>Contact records</small>
            <h2>
              {suppliers.filter((supplier) => supplier.phone).length}
            </h2>
          </div>
        </div>
      </div>

      <div className="panel inventory-toolbar">
        <div className="inventory-search">
          <Search size={18} />
          <input
            type="search"
            placeholder="Search name, company, phone or email..."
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

      <div className="panel inventory-list">
        <div className="inventory-list-heading">
          <div>
            <h3>Registered suppliers</h3>
            <p>View and manage your supplier directory.</p>
          </div>
          <span>{suppliers.length} suppliers</span>
        </div>

        {isLoading ? (
          <p>Loading suppliers...</p>
        ) : suppliers.length === 0 ? (
          <div className="inventory-empty">
            <Users size={38} />
            <h3>No suppliers found</h3>
            <p>
              Add your first supplier to manage your farm purchases.
            </p>
            <button className="btn btn-primary" onClick={openAddForm}>
              <Plus size={16} />
              Add first supplier
            </button>
          </div>
        ) : (
          <div className="inventory-table-wrap">
            <table className="inventory-table supplier-table">
              <thead>
                <tr>
                  <th>Supplier</th>
                  <th>Contact</th>
                  <th>Location</th>
                  <th>Categories</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {suppliers.map((supplier) => (
                  <tr key={supplier._id}>
                    <td>
                      <strong>{supplier.supplierName}</strong>
                      <small>
                        {supplier.companyName || "Independent supplier"}
                      </small>
                    </td>

                    <td>
                      <div className="supplier-contact">
                        <span>
                          <Phone size={12} />
                          {supplier.phone}
                        </span>
                        {supplier.email && (
                          <span>
                            <Mail size={12} />
                            {supplier.email}
                          </span>
                        )}
                      </div>
                    </td>

                    <td>
                      <span className="supplier-location">
                        <MapPin size={13} />
                        {[
                          supplier.address?.district,
                          supplier.address?.state,
                        ]
                          .filter(Boolean)
                          .join(", ") || "Not provided"}
                      </span>
                    </td>

                    <td>
                      <div className="supplier-category-list">
                        {(supplier.suppliedCategories || []).length > 0
                          ? supplier.suppliedCategories.map((category) => (
                              <span
                                className="supplier-category"
                                key={category}
                              >
                                {formatLabel(category)}
                              </span>
                            ))
                          : "—"}
                      </div>
                    </td>

                    <td>
                      <div className="inventory-actions">
                        <button
                          type="button"
                          title="Edit supplier"
                          onClick={() => openEditForm(supplier)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          title="Delete supplier"
                          onClick={() => handleDelete(supplier._id)}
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
      </div>

      {showForm && (
        <div className="inventory-modal-overlay">
          <div className="inventory-modal">
            <div className="inventory-modal-header">
              <div>
                <h2>
                  {editingSupplier ? "Edit supplier" : "Add new supplier"}
                </h2>
                <p>Enter supplier contact and business information.</p>
              </div>

              <button type="button" onClick={closeForm} disabled={isSubmitting}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="inventory-form-grid">
                <label>
                  Supplier name *
                  <input
                    name="supplierName"
                    value={form.supplierName}
                    onChange={handleChange}
                    minLength={2}
                    maxLength={100}
                    required
                    placeholder="e.g. Rahul Agro Traders"
                  />
                </label>

                <label>
                  Company name
                  <input
                    name="companyName"
                    value={form.companyName}
                    onChange={handleChange}
                    maxLength={150}
                    placeholder="Business or company name"
                  />
                </label>

                <label>
                  Mobile number *
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    maxLength={10}
                    pattern="[6-9][0-9]{9}"
                    required
                    placeholder="10-digit mobile number"
                  />
                </label>

                <label>
                  Email address
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="supplier@example.com"
                  />
                </label>

                <label>
                  Village
                  <input
                    name="village"
                    value={form.address.village}
                    onChange={handleAddressChange}
                    maxLength={100}
                    placeholder="Village"
                  />
                </label>

                <label>
                  District
                  <input
                    name="district"
                    value={form.address.district}
                    onChange={handleAddressChange}
                    maxLength={100}
                    placeholder="District"
                  />
                </label>

                <label>
                  State
                  <input
                    name="state"
                    value={form.address.state}
                    onChange={handleAddressChange}
                    maxLength={100}
                    placeholder="State"
                  />
                </label>

                <label>
                  Pincode
                  <input
                    name="pincode"
                    value={form.address.pincode}
                    onChange={handleAddressChange}
                    maxLength={6}
                    pattern="[0-9]{6}"
                    placeholder="6-digit pincode"
                  />
                </label>

                <div className="supplier-category-field">
                  <span>Supplied categories</span>
                  <div className="supplier-category-options">
                    {categories.map((category) => (
                      <label key={category}>
                        <input
                          type="checkbox"
                          checked={form.suppliedCategories.includes(category)}
                          onChange={() => handleCategoryChange(category)}
                        />
                        {formatLabel(category)}
                      </label>
                    ))}
                  </div>
                </div>

                <label className="inventory-full-field">
                  Notes
                  <textarea
                    name="notes"
                    value={form.notes}
                    onChange={handleChange}
                    maxLength={500}
                    rows={3}
                    placeholder="Additional supplier information..."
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
                    : editingSupplier
                      ? "Update supplier"
                      : "Save supplier"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
