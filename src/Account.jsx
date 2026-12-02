
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "./supabase";
import { User, Mail, Calendar, LogOut, ArrowLeft } from "lucide-react";

export default function Account() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;

    const loadAccount = async () => {
      const { data, error } = await supabase.auth.getUser();
      if (!active) return;
      if (error) {
        setOrdersError(error.message);
        setLoading(false);
        return;
      }

      setUser(data.user);
      setLoading(false);

      if (data.user) {
        setOrdersLoading(true);
        const { data: orderData, error: orderError } = await supabase
          .from("marketplace_orders")
          .select("id, status, total_paise, created_at, marketplace_order_items(product_name, quantity)")
          .eq("buyer_id", data.user.id)
          .order("created_at", { ascending: false });

        if (!active) return;
        if (orderError) {
          setOrdersError(orderError.message);
        } else {
          setOrders(orderData || []);
        }
        setOrdersLoading(false);
      }
    };

    loadAccount();
    return () => { active = false; };
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/auth");
  };

  if (loading) {
    return <p style={{ padding: 40 }}>Loading account...</p>;
  }

  if (!user) {
    return <Link to="/auth">Please sign in</Link>;
  }

  return (
    <div className="account-page">
      <Link to="/" className="account-back">
        <ArrowLeft size={18} /> Back to shop
      </Link>

      <div className="account-card">
        <div className="account-avatar">
          <User size={40} />
        </div>

        <h1>My Account</h1>
        <p>Welcome to artisan's corner.</p>

        <div className="account-info">
          <div>
            <User />
            <span>
              <small>Full Name</small>
              <strong>{user.user_metadata?.full_name || "Artisan Customer"}</strong>
            </span>
          </div>

          <div>
            <Mail />
            <span>
              <small>Email Address</small>
              <strong>{user.email}</strong>
            </span>
          </div>

          <div>
            <Calendar />
            <span>
              <small>Member Since</small>
              <strong>
                {new Date(user.created_at).toLocaleDateString("en-IN")}
              </strong>
            </span>
          </div>
        </div>

        <button className="account-logout" onClick={handleLogout}>
          <LogOut size={18} /> Logout
        </button>
      </div>

      <section className="account-orders">
        <div className="account-orders-heading">
          <h2>My Orders</h2>
          <span>Demo orders placed through Artisan's Corner</span>
        </div>
        {ordersLoading ? (
          <p className="account-orders-empty">Loading your orders...</p>
        ) : ordersError ? (
          <p className="account-orders-empty" role="alert">{ordersError}</p>
        ) : orders.length === 0 ? (
          <p className="account-orders-empty">You have not placed any orders yet.</p>
        ) : (
          <div className="account-order-list">
            {orders.map((order) => (
              <article className="account-order-card" key={order.id}>
                <div className="account-order-topline">
                  <strong>Order #{String(order.id).slice(0, 8).toUpperCase()}</strong>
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
                <strong className="account-order-total">
                  ₹{(Number(order.total_paise || 0) / 100).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </strong>
                <small className="account-order-demo">Simulated sandbox payment — no real charge.</small>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
