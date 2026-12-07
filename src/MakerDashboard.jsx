
import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Package,
  IndianRupee,
  Trash2,
  Edit3,
} from "lucide-react";
import { supabase } from "./supabase";

export default function MakerDashboard() {
  const [makerProducts, setMakerProducts] = useState([]);
  const [makerOrders, setMakerOrders] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    price: "",
    category: "Home & Living",
    description: "",
    image: "",
    stock_quantity: "10",
  });

  const categories = [
    "Home & Living",
    "Jewelry",
    "Art & Prints",
    "Accessories",
  ];

  // Convert Supabase product data into the format used by the app.
  const formatProduct = (item) => ({
    id: item.id,
    name: item.name,
    price: Number(item.price),
    category: item.category,
    description: item.description || "",
    image: item.image_url || "",
    stock_quantity: Number(item.stock_quantity ?? 0),
    seller: item.maker_name || "Handmade Maker",
    tag: "Handmade",
  });

  // Keep the existing homepage product integration working
  // in this browser while Supabase stores the actual records.
  const syncProducts = (products) => {
    setMakerProducts(products);

    localStorage.setItem(
      "artisan-maker-products",
      JSON.stringify(products)
    );

    window.dispatchEvent(
      new Event("artisan-products-updated")
    );
  };

  // Load products belonging to the logged-in maker.
  // Initial loading is already true; refresh actions set it before calling this function.
  const loadProducts = useCallback(async () => {
    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;

      if (!user) {
        throw new Error("Please sign in to access your Maker Dashboard.");
      }

      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("maker_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      syncProducts((data || []).map(formatProduct));

      const { data: orderData, error: orderError } = await supabase
        .from("marketplace_vendor_orders")
        .select("id, order_id, status, subtotal_paise, commission_paise, vendor_amount_paise, created_at, marketplace_order_items(product_name, quantity)")
        .eq("maker_id", user.id)
        .order("created_at", { ascending: false });

      if (orderError) {
        console.error("Unable to load maker orders:", orderError.message);
      } else {
        setMakerOrders(orderData || []);
      }
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Defer the initial fetch so the effect only schedules external work.
    let isActive = true;

    Promise.resolve().then(() => {
      if (isActive) {
        void loadProducts();
      }
    });

    return () => {
      isActive = false;
    };
  }, [loadProducts]);

  const resetForm = () => {
    setForm({
      name: "",
      price: "",
      category: "Home & Living",
      description: "",
      image: "",
      stock_quantity: "10",
    });

    setImagePreview("");
    setSelectedImage(null);
    setEditingId(null);
    setShowForm(false);
  };

  // Preview the selected image.
  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Image must be smaller than 2 MB.");
      return;
    }

    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  // Upload image to Supabase Storage.
  const uploadProductImage = async (file, userId) => {
    const extension = file.name.split(".").pop();

    const filePath =
      `${userId}/${Date.now()}-${crypto.randomUUID()}.${extension}`;

    const { error } = await supabase.storage
      .from("product-images")
      .upload(filePath, file, {
        contentType: file.type,
        upsert: false,
      });

    if (error) throw error;

    const { data } = supabase.storage
      .from("product-images")
      .getPublicUrl(filePath);

    return data.publicUrl;
  };

  // Add a new product or update an existing one.
  const handleSubmit = async (e) => {
    e.preventDefault();

    const stockQuantity = Number(form.stock_quantity);
    if (
      !form.name.trim() ||
      !form.price ||
      !Number.isFinite(Number(form.price)) ||
      Number(form.price) <= 0 ||
      !Number.isInteger(stockQuantity) ||
      stockQuantity < 0
    ) {
      alert("Enter a valid product name, positive price, and whole-number stock quantity.");
      return;
    }

    setSaving(true);

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;

      if (!user) {
        throw new Error("Please sign in again.");
      }

      let imageUrl = form.image;

      if (selectedImage) {
        imageUrl = await uploadProductImage(
          selectedImage,
          user.id
        );
      }

      const makerName =
        user.user_metadata?.full_name ||
        user.email?.split("@")[0] ||
        "Handmade Maker";

      const productData = {
        maker_id: user.id,
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        category: form.category,
        image_url: imageUrl || null,
        stock_quantity: stockQuantity,
        maker_name: makerName,
        is_published: true,
      };

      if (editingId) {
        const { error } = await supabase
          .from("products")
          .update(productData)
          .eq("id", editingId)
          .eq("maker_id", user.id);

        if (error) throw error;

        alert("Product updated successfully!");
      } else {
        const { error } = await supabase
          .from("products")
          .insert(productData);

        if (error) throw error;

        alert("Product published successfully!");
      }

      resetForm();
      setLoading(true);
      await loadProducts();
    } catch (error) {
      alert(error.message);
    } finally {
      setSaving(false);
    }
  };

  // Load product information into the editing form.
  const editProduct = (product) => {
    setForm({
      name: product.name,
      price: String(product.price),
      category: product.category,
      description: product.description,
      image: product.image,
      stock_quantity: String(product.stock_quantity ?? 0),
    });

    setImagePreview(product.image);
    setSelectedImage(null);
    setEditingId(product.id);
    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Delete a product from Supabase.
  const deleteProduct = async (id) => {
    if (!window.confirm("Delete this product permanently?")) {
      return;
    }

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;
      if (!user) throw new Error("Please sign in again.");

      const { error } = await supabase
        .from("products")
        .delete()
        .eq("id", id)
        .eq("maker_id", user.id);

      if (error) throw error;

      alert("Product deleted successfully!");
      setLoading(true);
      await loadProducts();
    } catch (error) {
      alert(error.message);
    }
  };

  const catalogValue = makerProducts.reduce(
    (sum, item) => sum + item.price,
    0
  );

  return (
    <section className="maker-dashboard">
      <div className="dashboard-heading">
        <div>
          <span className="eyebrow">YOUR CREATIVE SPACE</span>
          <h1>Maker Dashboard</h1>
          <p>Manage your handmade collection.</p>
        </div>

        <button
          className="dashboard-add-button"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
        >
          <Plus size={18} /> Add Product
        </button>
      </div>

      <div className="dashboard-stats">
        <div className="dashboard-stat">
          <Package />
          <span>Total Products</span>
          <strong>{makerProducts.length}</strong>
        </div>

        <div className="dashboard-stat">
          <IndianRupee />
          <span>Catalog Value</span>
          <strong>
            ₹{catalogValue.toLocaleString("en-IN")}
          </strong>
        </div>
      </div>

      {showForm && (
        <div className="dashboard-form-card">
          <h2>{editingId ? "Edit Product" : "Add New Product"}</h2>

          <form onSubmit={handleSubmit}>
            <label htmlFor="maker-product-name">Product Name</label>
            <input
              id="maker-product-name"
              name="name"
              required
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
              placeholder="e.g. Handmade Clay Vase"
            />

            <label htmlFor="maker-product-price">Price (₹)</label>
            <input
              id="maker-product-price"
              name="price"
              required
              type="number"
              min="1"
              value={form.price}
              onChange={(e) =>
                setForm({ ...form, price: e.target.value })
              }
              placeholder="Enter price"
            />

            <label htmlFor="maker-product-stock">Available Stock (units)</label>
            <input
              id="maker-product-stock"
              name="stock_quantity"
              required
              type="number"
              min="0"
              step="1"
              value={form.stock_quantity}
              onChange={(e) =>
                setForm({ ...form, stock_quantity: e.target.value })
              }
              placeholder="e.g. 10"
            />

            <label htmlFor="maker-product-category">Category</label>
            <select
              id="maker-product-category"
              name="category"
              value={form.category}
              onChange={(e) =>
                setForm({ ...form, category: e.target.value })
              }
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <label htmlFor="maker-product-description">Description</label>
            <textarea
              id="maker-product-description"
              name="description"
              required
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="Describe your handmade creation..."
            />

            <label htmlFor="maker-product-image">Upload Product Image (Max 2 MB)</label>
            <input
              id="maker-product-image"
              name="image"
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
            />

            {imagePreview && (
              <img
                className="dashboard-image-preview"
                src={imagePreview}
                alt="Product preview"
              />
            )}

            <div className="dashboard-form-actions">
              <button
                type="submit"
                className="dashboard-save-button"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Save Changes"
                    : "Publish Product"}
              </button>

              <button
                type="button"
                onClick={resetForm}
                disabled={saving}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <section className="dashboard-orders">
        <div className="dashboard-orders-heading">
          <div>
            <span className="eyebrow">SALES OVERVIEW</span>
            <h2>Orders & maker earnings</h2>
          </div>
          <p>5% marketplace commission is calculated per product line.</p>
        </div>
        {makerOrders.length === 0 ? (
          <div className="dashboard-empty dashboard-orders-empty">
            <Package size={28} />
            <p>No orders received yet.</p>
            <span>Paid demo orders will appear here.</span>
          </div>
        ) : (
          <div className="dashboard-order-list">
            {makerOrders.map((order) => (
              <article className="dashboard-order-card" key={order.id}>
                <div className="dashboard-order-topline">
                  <strong>Order #{String(order.order_id).slice(0, 8).toUpperCase()}</strong>
                  <span className={`order-status order-status-${order.status}`}>
                    {String(order.status).replaceAll("_", " ")}
                  </span>
                </div>
                <small>{new Date(order.created_at).toLocaleString("en-IN")}</small>
                <ul>
                  {(order.marketplace_order_items || []).map((item, index) => (
                    <li key={`${order.id}-${index}`}>{item.product_name} × {item.quantity}</li>
                  ))}
                </ul>
                <div className="dashboard-order-money">
                  <span>Sales: ₹{(Number(order.subtotal_paise) / 100).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
                  <span>Commission: ₹{(Number(order.commission_paise) / 100).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
                  <strong>Maker amount: ₹{(Number(order.vendor_amount_paise) / 100).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</strong>
                </div>
                <small className="dashboard-demo-note">Simulated coursework order; no real payout.</small>
              </article>
            ))}
          </div>
        )}
      </section>

      <div className="dashboard-products">
        <h2>Your Products ({makerProducts.length})</h2>

        {loading ? (
          <div className="dashboard-empty">
            <p>Loading your products...</p>
          </div>
        ) : makerProducts.length === 0 ? (
          <div className="dashboard-empty">
            <Package size={35} />
            <p>You haven't added any products yet.</p>
            <span>Your handmade journey starts here.</span>
          </div>
        ) : (
          <div className="dashboard-product-grid">
            {makerProducts.map((product) => (
              <article
                className="dashboard-product-card"
                key={product.id}
              >
                <img
                  src={product.image}
                  alt={product.name}
                />

                <div>
                  <span>{product.category}</span>
                  <h3>{product.name}</h3>

                  <strong>
                    ₹{product.price.toLocaleString("en-IN")}
                  </strong>
                  <p className="dashboard-stock">Stock: {product.stock_quantity}</p>

                  <div className="dashboard-product-actions">
                    <button onClick={() => editProduct(product)}>
                      <Edit3 size={15} /> Edit
                    </button>

                    <button onClick={() => deleteProduct(product.id)}>
                      <Trash2 size={15} /> Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
