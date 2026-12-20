
import React, { useEffect, useState } from "react";
import "./style.css";

const API = import.meta.env.VITE_API_URL || "/api";

const ROLES = {
  admin1: "Technology Head",
  admin2: "Marketing Head",
  admin3: "Kit Manager",
};

const THEMES = [
  "default", "christmas", "diwali", "holi", "eid",
  "new-year", "halloween", "independence-day",
  "ganesh-chaturthi", "navratri", "cyber-neon"
];

const PAYMENT_STATUSES = [
  "PENDING VERIFICATION", "PAID", "UNPAID"
];

const DELIVERY_STATUSES = [
  "PROCESSING", "PACKED", "SHIPPED", "DELIVERED"
];

async function api(path, options = {}) {
  const token = localStorage.getItem("cc_token");

  const headers = {
    ...(options.body instanceof FormData
      ? {}
      : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers
  };

  const response = await fetch(`${API}${path}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }

  return data;
}

function saveSession(data, setUser) {
  localStorage.setItem("cc_token", data.token);
  localStorage.setItem("cc_user", JSON.stringify(data.user));
  setUser(data.user);
}

function logout(setUser) {
  localStorage.removeItem("cc_token");
  localStorage.removeItem("cc_user");
  setUser(null);
}

function money(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN")}`;
}

function ErrorMessage({ message, clear }) {
  if (!message) return null;

  return (
    <div className="notice">
      {message}
      <button onClick={clear}>×</button>
    </div>
  );
}

function Field({ label, value, onChange, type = "text", required = false }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input
        type={type}
        value={value}
        required={required}
        onChange={e => onChange(e.target.value)}
      />
    </label>
  );
}

function SelectField({ label, value, onChange, options }) {
  return (
    <label className="field">
      <span>{label}</span>
      <select value={value} onChange={e => onChange(e.target.value)}>
        {options.map(option => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
    </label>
  );
}

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cc_user") || "null");
    } catch {
      return null;
    }
  });

  const [page, setPage] = useState("home");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [kits, setKits] = useState([]);
  const [links, setLinks] = useState([]);
  const [ads, setAds] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [offers, setOffers] = useState([]);
  const [qr, setQr] = useState(null);
  const [theme, setTheme] = useState("default");
  const [codes, setCodes] = useState([]);

  const [cart, setCart] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerDetails, setCustomerDetails] = useState(null);

  const [messages, setMessages] = useState([]);
  const [chatText, setChatText] = useState("");
  const [searchCustomer, setSearchCustomer] = useState("");

  const [transactionId, setTransactionId] = useState("");
  const [signup, setSignup] = useState({
    name: "", email: "", password: "", phone: "", address: ""
  });
  const [login, setLogin] = useState({
    email: "", password: "", admin: false
  });

  const [kitForm, setKitForm] = useState({
    name: "", description: "", price: "", stock: "",
    codes: [{ title: "", code_text: "", instructions: "" }]
  });

  const [linkForm, setLinkForm] = useState({ name: "", url: "" });

  const [couponForm, setCouponForm] = useState({
    code: "", discount_type: "percentage",
    discount_value: "", minimum_order: "",
    expiry_date: "", max_uses: ""
  });

  const [offerForm, setOfferForm] = useState({
    title: "", description: "", offer_type: "bundle",
    discount_value: "", start_date: "", end_date: ""
  });

  const [adForm, setAdForm] = useState({
    title: "", content: "", image_url: "", target_url: ""
  });

  const [selectedTheme, setSelectedTheme] = useState("default");
  const [themeExpiry, setThemeExpiry] = useState("");

  const isAdmin = user?.type === "admin";
  const role = user?.role;

  const canManageCustomers = isAdmin;
  const canManageKits = role === "admin3";
  const canManageMarketing = role === "admin2";
  const canManageTechnology = role === "admin1";

  function notify(message) {
    setError(message);
  }

  async function loadStore() {
    try {
      const [kitData, linkData, adData, qrData, themeData] =
        await Promise.all([
          api("/kits"),
          api("/attached-links"),
          api("/advertisements"),
          api("/upi-qr"),
          api("/themes/active")
        ]);

      setKits(kitData.kits || []);
      setLinks(linkData.links || []);
      setAds(adData.advertisements || []);
      setQr(qrData.qr || null);
      setTheme(themeData.theme || "default");
    } catch (err) {
      notify(err.message);
    }
  }

  async function loadOrders() {
    try {
      const data = await api(isAdmin ? "/admin/orders" : "/orders/my");
      setOrders(data.orders || []);
    } catch (err) {
      notify(err.message);
    }
  }

  async function loadAdminData() {
    if (!isAdmin) return;

    try {
      const data = await api("/admin/customers");
      setCustomers(data.customers || []);

      if (canManageKits) {
        const couponData = await api("/admin/coupons");
        const offerData = await api("/admin/offers");
        setCoupons(couponData.coupons || []);
        setOffers(offerData.offers || []);
      }
    } catch (err) {
      notify(err.message);
    }
  }

  useEffect(() => {
    loadStore();
  }, []);

  useEffect(() => {
    if (user) {
      loadOrders();
      loadAdminData();
    }
  }, [user]);

  function go(pageName) {
    setError("");
    setPage(pageName);
  }

  async function submitLogin(e) {
    e.preventDefault();
    setLoading(true);

    try {
      const endpoint = login.admin
        ? "/auth/admin/login"
        : "/auth/login";

      const data = await api(endpoint, {
        method: "POST",
        body: JSON.stringify({
          email: login.email,
          password: login.password
        })
      });

      saveSession(data, setUser);
      go(data.user.type === "admin" ? "dashboard" : "home");
    } catch (err) {
      notify(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function submitSignup(e) {
    e.preventDefault();
    setLoading(true);

    try {
      const data = await api("/auth/signup", {
        method: "POST",
        body: JSON.stringify(signup)
      });

      saveSession(data, setUser);
      go("home");
    } catch (err) {
      notify(err.message);
    } finally {
      setLoading(false);
    }
  }

  function addToCart(kit) {
    setCart(current => {
      const existing = current.find(item => item.id === kit.id);

      if (existing) {
        return current.map(item =>
          item.id === kit.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...current, { ...kit, quantity: 1 }];
    });

    notify(`${kit.name} added to cart.`);
  }

  function changeQuantity(id, quantity) {
    setCart(current =>
      current.map(item =>
        item.id === id
          ? { ...item, quantity: Math.max(1, quantity) }
          : item
      )
    );
  }

  const total = cart.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );

  async function checkout() {
    if (!user) {
      go("login");
      return;
    }

    if (!cart.length) return;

    try {
      const data = await api("/orders", {
        method: "POST",
        body: JSON.stringify({
          items: cart.map(item => ({
            kit_id: item.id,
            quantity: item.quantity
          }))
        })
      });

      setSelectedOrder(data.order);
      setCart([]);
      setTransactionId("");
      go("payment");
    } catch (err) {
      notify(err.message);
    }
  }

  async function submitTransaction(order) {
    if (!transactionId.trim()) {
      notify("Please enter your Transaction ID.");
      return;
    }

    try {
      await api(`/orders/${order.id}/submit-transaction`, {
        method: "POST",
        body: JSON.stringify({
          transaction_id: transactionId.trim()
        })
      });

      setTransactionId("");
      notify("Transaction ID submitted. Awaiting admin verification.");
      await loadOrders();
    } catch (err) {
      notify(err.message);
    }
  }

  async function loadMyCodes() {
    try {
      const data = await api("/customer/arduino-codes");
      setCodes(data.codes || []);
    } catch (err) {
      notify(err.message);
    }
  }

  async function openMyChat() {
    try {
      const data = await api("/customer/messages");
      setMessages(data.messages || []);
      go("my-chat");
    } catch (err) {
      notify(err.message);
    }
  }

  async function openCustomer(customer) {
    setSelectedCustomer(customer);
    setCustomerDetails(null);
    setMessages([]);

    try {
      const [profile, chat] = await Promise.all([
        api(`/admin/customers/${customer.id}`),
        api(`/admin/customers/${customer.id}/messages`)
      ]);

      setCustomerDetails(profile.customer || profile);
      setMessages(chat.messages || []);
      go("customer-detail");
    } catch (err) {
      notify(err.message);
    }
  }

  async function sendMessage() {
    if (!chatText.trim()) return;

    try {
      const endpoint = isAdmin
        ? `/admin/customers/${selectedCustomer.id}/messages`
        : "/customer/messages";

      const data = await api(endpoint, {
        method: "POST",
        body: JSON.stringify({ message: chatText.trim() })
      });

      setMessages(current => [...current, data.message]);
      setChatText("");
    } catch (err) {
      notify(err.message);
    }
  }

  async function updatePayment(orderId, status) {
    try {
      await api(`/admin/orders/${orderId}/payment`, {
        method: "PATCH",
        body: JSON.stringify({ status })
      });

      await loadOrders();
      notify("Payment status updated.");
    } catch (err) {
      notify(err.message);
    }
  }

  async function updateDelivery(orderId, status) {
    try {
      await api(`/admin/orders/${orderId}/delivery`, {
        method: "PATCH",
        body: JSON.stringify({ status })
      });

      await loadOrders();
      notify("Delivery status updated.");
    } catch (err) {
      notify(err.message);
    }
  }

  function updateKitCode(index, field, value) {
    setKitForm(current => ({
      ...current,
      codes: current.codes.map((code, i) =>
        i === index ? { ...code, [field]: value } : code
      )
    }));
  }

  async function createKit(e) {
    e.preventDefault();

    if (!kitForm.codes.length ||
        kitForm.codes.some(code => !code.title.trim() || !code.code_text.trim())) {
      notify("Every kit must contain at least one complete Arduino code.");
      return;
    }

    try {
      await api("/admin/kits", {
        method: "POST",
        body: JSON.stringify({
          ...kitForm,
          price: Number(kitForm.price),
          stock: Number(kitForm.stock)
        })
      });

      setKitForm({
        name: "", description: "", price: "", stock: "",
        codes: [{ title: "", code_text: "", instructions: "" }]
      });

      await loadStore();
      notify("Kit created successfully.");
    } catch (err) {
      notify(err.message);
    }
  }

  async function changeKitStatus(kitId, active) {
    try {
      await api(`/admin/kits/${kitId}`, {
        method: "PATCH",
        body: JSON.stringify({ active })
      });
      await loadStore();
    } catch (err) {
      notify(err.message);
    }
  }

  async function saveLink(e) {
    e.preventDefault();

    try {
      await api("/admin/attached-links", {
        method: "POST",
        body: JSON.stringify(linkForm)
      });

      setLinkForm({ name: "", url: "" });
      await loadStore();
      notify("Link added.");
    } catch (err) {
      notify(err.message);
    }
  }

  async function editLink(link) {
    const name = prompt("Enter link name:", link.name);
    if (name === null) return;

    const url = prompt("Enter URL:", link.url);
    if (url === null) return;

    try {
      await api(`/admin/attached-links/${link.id}`, {
        method: "PATCH",
        body: JSON.stringify({ name, url })
      });
      await loadStore();
    } catch (err) {
      notify(err.message);
    }
  }

  async function toggleLink(link) {
    try {
      await api(`/admin/attached-links/${link.id}`, {
        method: "PATCH",
        body: JSON.stringify({ is_active: !link.is_active })
      });
      await loadStore();
    } catch (err) {
      notify(err.message);
    }
  }

  async function deleteLink(id) {
    if (!confirm("Delete this link?")) return;

    try {
      await api(`/admin/attached-links/${id}`, { method: "DELETE" });
      await loadStore();
    } catch (err) {
      notify(err.message);
    }
  }

  async function saveCoupon(e) {
    e.preventDefault();

    try {
      await api("/admin/coupons", {
        method: "POST",
        body: JSON.stringify(couponForm)
      });

      setCouponForm({
        code: "", discount_type: "percentage",
        discount_value: "", minimum_order: "",
        expiry_date: "", max_uses: ""
      });

      await loadAdminData();
      notify("Coupon created.");
    } catch (err) {
      notify(err.message);
    }
  }

  async function toggleCoupon(coupon) {
    try {
      await api(`/admin/coupons/${coupon.id}`, {
        method: "PATCH",
        body: JSON.stringify({ is_active: !coupon.is_active })
      });
      await loadAdminData();
    } catch (err) {
      notify(err.message);
    }
  }

  async function saveOffer(e) {
    e.preventDefault();

    try {
      await api("/admin/offers", {
        method: "POST",
        body: JSON.stringify(offerForm)
      });

      setOfferForm({
        title: "", description: "", offer_type: "bundle",
        discount_value: "", start_date: "", end_date: ""
      });

      await loadAdminData();
      notify("Offer created.");
    } catch (err) {
      notify(err.message);
    }
  }

  async function saveAdvertisement(e) {
    e.preventDefault();

    try {
      await api("/admin/advertisements", {
        method: "POST",
        body: JSON.stringify(adForm)
      });

      setAdForm({ title: "", content: "", image_url: "", target_url: "" });
      await loadStore();
      notify("Advertisement saved.");
    } catch (err) {
      notify(err.message);
    }
  }

  async function saveTheme(e) {
    e.preventDefault();

    try {
      await api("/admin/themes", {
        method: "POST",
        body: JSON.stringify({
          theme: selectedTheme,
          expires_at: themeExpiry || null
        })
      });

      setTheme(selectedTheme);
      notify("Theme updated.");
    } catch (err) {
      notify(err.message);
    }
  }

  async function uploadQR(file) {
    if (!file) return;

    const form = new FormData();
    form.append("qr", file);

    try {
      const data = await api("/admin/upi-qr", {
        method: "POST",
        body: form
      });

      setQr(data.qr);
      notify("UPI QR updated.");
    } catch (err) {
      notify(err.message);
    }
  }

  async function removeQR() {
    if (!confirm("Remove the shared UPI QR?")) return;

    try {
      await api("/admin/upi-qr", { method: "DELETE" });
      setQr(null);
      notify("UPI QR removed.");
    } catch (err) {
      notify(err.message);
    }
  }

  const filteredCustomers = customers.filter(customer => {
    const search = searchCustomer.toLowerCase();

    return (
      String(customer.name || "").toLowerCase().includes(search) ||
      String(customer.email || "").toLowerCase().includes(search) ||
      String(customer.phone || "").toLowerCase().includes(search)
    );
  });

  return (
    <div className={`app theme-${theme}`}>
      <header className="navbar">
        <button className="brand" onClick={() => go("home")}>
          CIRCUIT CREATORS
          <small>DESIGN IT. BUILD IT. REPEAT IT!</small>
        </button>

        <nav>
          <button onClick={() => go("home")}>Home</button>
          <button onClick={() => go("store")}>Store</button>
          <button onClick={() => go("links")}>Links Attached</button>

          {user && !isAdmin && <>
            <button onClick={() => go("my-orders")}>My Orders</button>
            <button onClick={openMyChat}>Chat</button>
            <button onClick={() => {
              loadMyCodes();
              go("my-codes");
            }}>My Arduino Codes</button>
          </>}

          {isAdmin && <button onClick={() => go("dashboard")}>Dashboard</button>}

          <button onClick={() => go("cart")}>
            Cart ({cart.reduce((sum, item) => sum + item.quantity, 0)})
          </button>

          {user
            ? <button onClick={() => {
                logout(setUser);
                go("home");
              }}>Logout</button>
            : <button onClick={() => go("login")}>Login</button>}
        </nav>
      </header>

      <ErrorMessage message={error} clear={() => setError("")} />

      <main>
        {page === "home" && (
          <>
            <section className="hero">
              <p className="eyebrow">WELCOME TO CIRCUIT CREATORS</p>
              <h1>DESIGN IT. BUILD IT. REPEAT IT!</h1>
              <p>
                Discover electronics kits, explore Arduino projects
                and bring your creative ideas to life.
              </p>
              <button onClick={() => go("store")}>Explore Kits</button>
            </section>

            <section className="section">
              <h1>Featured Kits</h1>
              <ProductGrid kits={kits.slice(0, 3)} addToCart={addToCart} />
              <h2>Latest Offers</h2>
              <ProductOffers offers={offers} />
            </section>
          </>
        )}

        {page === "store" && (
          <section className="section">
            <h1>Our Kits</h1>
            <ProductGrid kits={kits} addToCart={addToCart} />
          </section>
        )}

        {page === "links" && (
          <section className="section">
            <h1>Links Attached</h1>
            <div className="link-list">
              {links.filter(link => link.is_active !== false).map(link => (
                <a key={link.id} href={link.url}
                  target="_blank" rel="noopener noreferrer">
                  {link.name} ↗
                </a>
              ))}
            </div>
          </section>
        )}

        {page === "login" && (
          <section className="form-panel">
            <h1>Login</h1>
            <form onSubmit={submitLogin}>
              <Field label="Email" type="email" required
                value={login.email}
                onChange={v => setLogin({ ...login, email: v })} />
              <Field label="Password" type="password" required
                value={login.password}
                onChange={v => setLogin({ ...login, password: v })} />
              <label>
                <input type="checkbox" checked={login.admin}
                  onChange={e => setLogin({ ...login, admin: e.target.checked })} />
                Admin Login
              </label>
              <button disabled={loading}>
                {loading ? "Please wait..." : "Login"}
              </button>
            </form>
            <button className="text-button" onClick={() => go("signup")}>
              Create Customer Account
            </button>
          </section>
        )}

        {page === "signup" && (
          <section className="form-panel">
            <h1>Create Account</h1>
            <form onSubmit={submitSignup}>
              <Field label="Full Name" required value={signup.name}
                onChange={v => setSignup({ ...signup, name: v })} />
              <Field label="Email" type="email" required value={signup.email}
                onChange={v => setSignup({ ...signup, email: v })} />
              <Field label="Phone" required value={signup.phone}
                onChange={v => setSignup({ ...signup, phone: v })} />
              <Field label="Delivery Address" required value={signup.address}
                onChange={v => setSignup({ ...signup, address: v })} />
              <Field label="Password" type="password" required value={signup.password}
                onChange={v => setSignup({ ...signup, password: v })} />
              <button disabled={loading}>Create Account</button>
            </form>
          </section>
        )}

        {page === "cart" && (
          <section className="section">
            <h1>Your Cart</h1>
            {!cart.length && <p>Your cart is empty.</p>}
            {cart.map(item => (
              <article className="cart-row" key={item.id}>
                <span>{item.name}</span>
                <input type="number" min="1" value={item.quantity}
                  onChange={e => changeQuantity(item.id, Number(e.target.value))} />
                <strong>{money(item.price * item.quantity)}</strong>
                <button onClick={() =>
                  setCart(current => current.filter(i => i.id !== item.id))
                }>Remove</button>
              </article>
            ))}
            <h2>Total: {money(total)}</h2>
            <button disabled={!cart.length} onClick={checkout}>
              Proceed to Checkout
            </button>
          </section>
        )}

        {page === "payment" && (
          <section className="form-panel">
            <h1>UPI Payment</h1>
            {selectedOrder && <>
              <p>Order: #{selectedOrder.id}</p>
              <p>Amount: {money(selectedOrder.total)}</p>
            </>}

            {qr?.image_url
              ? <img className="payment-qr" src={qr.image_url} alt="Payment QR" />
              : <p>Payment QR is currently unavailable.</p>}

            <p>Scan the QR using your UPI app and complete payment.</p>
            <Field label="UPI Transaction ID" required
              value={transactionId}
              onChange={setTransactionId} />

            <button disabled={!selectedOrder || !transactionId.trim()}
              onClick={() => submitTransaction(selectedOrder)}>
              Submit Transaction ID
            </button>
            <p>Your payment remains pending until an admin verifies it.</p>
          </section>
        )}

        {page === "my-orders" && (
          <section className="section">
            <h1>My Orders</h1>
            {orders.map(order => (
              <article className="data-card" key={order.id}>
                <h3>Order #{order.id}</h3>
                <p>Total: {money(order.total)}</p>
                <p>Payment: {order.payment_status}</p>
                <p>Delivery: {order.delivery_status}</p>
                <p>Transaction ID: {order.transaction_id || "Not submitted"}</p>
                {order.payment_status !== "PAID" && (
                  <>
                    <input placeholder="UPI Transaction ID"
                      value={selectedOrder?.id === order.id ? transactionId : ""}
                      onChange={e => {
                        setSelectedOrder(order);
                        setTransactionId(e.target.value);
                      }} />
                    <button onClick={() => submitTransaction(order)}>
                      Submit Transaction ID
                    </button>
                  </>
                )}
              </article>
            ))}
          </section>
        )}

        {page === "my-chat" && (
          <section className="section">
            <h1>Chat with Admin</h1>
            <ChatPanel messages={messages} text={chatText}
              setText={setChatText} send={sendMessage} />
          </section>
        )}

        {page === "my-codes" && (
          <section className="section">
            <h1>My Arduino Codes</h1>
            <p>Codes for your delivered kits appear here.</p>
            {codes.map(code => (
              <article className="data-card" key={code.id}>
                <h3>{code.title}</h3>
                <pre>{code.code_text}</pre>
                <p>{code.instructions}</p>
                <button onClick={() =>
                  navigator.clipboard.writeText(code.code_text)
                }>Copy Code</button>
              </article>
            ))}
          </section>
        )}

        {page === "dashboard" && isAdmin && (
          <section className="section">
            <h1>Admin Dashboard</h1>
            <p>Welcome, {user.name || ROLES[role]}</p>
            <h2>{ROLES[role] || "Administrator"}</h2>

            <div className="admin-grid">
              <button onClick={() => go("admin-orders")}>Orders</button>
              {canManageCustomers &&
                <button onClick={() => go("admin-customers")}>Customer Management</button>}
              {canManageKits && <>
                <button onClick={() => go("admin-kits")}>Kit Manager</button>
                <button onClick={() => go("admin-coupons")}>Coupons</button>
                <button onClick={() => go("admin-offers")}>Offers</button>
              </>}
              {canManageMarketing && <>
                <button onClick={() => go("admin-links")}>Link Manager</button>
                <button onClick={() => go("admin-ads")}>Advertisements</button>
              </>}
              {canManageTechnology &&
                <button onClick={() => go("admin-themes")}>Theme Manager</button>}
              <button onClick={() => go("admin-qr")}>Shared UPI QR</button>
            </div>
          </section>
        )}

        {page === "admin-orders" && isAdmin && (
          <section className="section">
            <h1>Order Management</h1>
            {orders.map(order => (
              <article className="data-card" key={order.id}>
                <h3>Order #{order.id}</h3>
                <p>Customer: {order.customer_name || order.customer_id}</p>
                <p>Transaction ID: {order.transaction_id || "Not submitted"}</p>
                <p>Total: {money(order.total)}</p>

                <SelectField label="Payment Status"
                  value={order.payment_status}
                  onChange={v => updatePayment(order.id, v)}
                  options={PAYMENT_STATUSES} />

                <SelectField label="Delivery Status"
                  value={order.delivery_status}
                  onChange={v => updateDelivery(order.id, v)}
                  options={DELIVERY_STATUSES} />
              </article>
            ))}
          </section>
        )}

        {page === "admin-customers" && isAdmin && (
          <section className="section">
            <h1>Customer Management</h1>
            <input placeholder="Search name, email or phone"
              value={searchCustomer}
              onChange={e => setSearchCustomer(e.target.value)} />

            {filteredCustomers.map(customer => (
              <article className="data-card" key={customer.id}>
                <h3>{customer.name}</h3>
                <p>{customer.email}</p>
                <p>{customer.phone}</p>
                <button onClick={() => openCustomer(customer)}>
                  View Full Profile & Chat
                </button>
              </article>
            ))}
          </section>
        )}

        {page === "customer-detail" && isAdmin && customerDetails && (
          <section className="section">
            <button onClick={() => go("admin-customers")}>← Back to Customers</button>
            <h1>{customerDetails.name}</h1>
            <article className="data-card">
              <h3>Customer Profile</h3>
              <p>Customer ID: {customerDetails.id}</p>
              <p>Email: {customerDetails.email}</p>
              <p>Phone: {customerDetails.phone}</p>
              <p>Address: {customerDetails.address}</p>
              <p>Registration: {customerDetails.created_at}</p>
            </article>

            <h2>Order History</h2>
            {(customerDetails.orders || []).map(order => (
              <article className="data-card" key={order.id}>
                <h3>Order #{order.id}</h3>
                <p>Total: {money(order.total)}</p>
                <p>Payment: {order.payment_status}</p>
                <p>Delivery: {order.delivery_status}</p>
                <p>Transaction ID: {order.transaction_id || "None"}</p>
              </article>
            ))}

            <h2>Private Customer Chat</h2>
            <ChatPanel messages={messages} text={chatText}
              setText={setChatText} send={sendMessage} />
          </section>
        )}

        {page === "admin-kits" && canManageKits && (
          <section className="section">
            <h1>Kit Manager</h1>
            <form className="form-panel" onSubmit={createKit}>
              <h2>Create Kit</h2>
              <Field label="Kit Name" required value={kitForm.name}
                onChange={v => setKitForm({ ...kitForm, name: v })} />
              <label className="field">
                <span>Description</span>
                <textarea value={kitForm.description}
                  onChange={e => setKitForm({
                    ...kitForm, description: e.target.value
                  })} />
              </label>
              <Field label="Price" type="number" required value={kitForm.price}
                onChange={v => setKitForm({ ...kitForm, price: v })} />
              <Field label="Stock" type="number" required value={kitForm.stock}
                onChange={v => setKitForm({ ...kitForm, stock: v })} />

              <h3>Arduino Codes — Mandatory</h3>
              {kitForm.codes.map((code, index) => (
                <div className="code-editor" key={index}>
                  <Field label="Code Title" required value={code.title}
                    onChange={v => updateKitCode(index, "title", v)} />
                  <label className="field">
                    <span>Arduino Code</span>
                    <textarea required value={code.code_text}
                      onChange={e => updateKitCode(index, "code_text", e.target.value)} />
                  </label>
                  <label className="field">
                    <span>Instructions / Components</span>
                    <textarea value={code.instructions}
                      onChange={e => updateKitCode(index, "instructions", e.target.value)} />
                  </label>
                  {kitForm.codes.length > 1 &&
                    <button type="button" onClick={() =>
                      setKitForm(current => ({
                        ...current,
                        codes: current.codes.filter((_, i) => i !== index)
                      }))
                    }>Remove Code</button>}
                </div>
              ))}

              <button type="button" onClick={() =>
                setKitForm(current => ({
                  ...current,
                  codes: [...current.codes, {
                    title: "", code_text: "", instructions: ""
                  }]
                }))
              }>+ NEW CODE</button>

              <button type="submit">Save Kit</button>
            </form>

            <h2>Existing Kits</h2>
            {kits.map(kit => (
              <article className="data-card" key={kit.id}>
                <h3>{kit.name}</h3>
                <p>{money(kit.price)}</p>
                <p>Stock: {kit.stock}</p>
                <button onClick={() => changeKitStatus(kit.id, !kit.active)}>
                  {kit.active ? "Deactivate" : "Activate"}
                </button>
              </article>
            ))}
          </section>
        )}

        {page === "admin-links" && canManageMarketing && (
          <section className="section">
            <form className="form-panel" onSubmit={saveLink}>
              <h1>Link Manager</h1>
              <Field label="Link Name" required value={linkForm.name}
                onChange={v => setLinkForm({ ...linkForm, name: v })} />
              <Field label="URL" type="url" required value={linkForm.url}
                onChange={v => setLinkForm({ ...linkForm, url: v })} />
              <button>Add Link</button>
            </form>

            <h2>Existing Links</h2>
            {links.map(link => (
              <article className="data-card" key={link.id}>
                <h3>{link.name}</h3>
                <p>{link.url}</p>
                <p>{link.is_active ? "Active" : "Inactive"}</p>
                <button onClick={() => editLink(link)}>Edit</button>
                <button onClick={() => toggleLink(link)}>
                  {link.is_active ? "Deactivate" : "Activate"}
                </button>
                <button onClick={() => deleteLink(link.id)}>Delete</button>
              </article>
            ))}
          </section>
        )}

        {page === "admin-ads" && canManageMarketing && (
          <section className="section">
            <form className="form-panel" onSubmit={saveAdvertisement}>
              <h1>Advertisement Manager</h1>
              <Field label="Title" required value={adForm.title}
                onChange={v => setAdForm({ ...adForm, title: v })} />
              <label className="field">
                <span>Content</span>
                <textarea value={adForm.content}
                  onChange={e => setAdForm({ ...adForm, content: e.target.value })} />
              </label>
              <Field label="Image URL" value={adForm.image_url}
                onChange={v => setAdForm({ ...adForm, image_url: v })} />
              <Field label="Target URL" value={adForm.target_url}
                onChange={v => setAdForm({ ...adForm, target_url: v })} />
              <button>Save Advertisement</button>
            </form>
            <h2>Current Advertisements</h2>
            {ads.map(ad => (
              <article className="data-card" key={ad.id}>
                <h3>{ad.title}</h3>
                <p>{ad.content}</p>
              </article>
            ))}
          </section>
        )}

        {page === "admin-coupons" && canManageKits && (
          <section className="section">
            <form className="form-panel" onSubmit={saveCoupon}>
              <h1>Coupon Manager</h1>
              <Field label="Coupon Code" required value={couponForm.code}
                onChange={v => setCouponForm({ ...couponForm, code: v })} />
              <SelectField label="Discount Type"
                value={couponForm.discount_type}
                onChange={v => setCouponForm({ ...couponForm, discount_type: v })}
                options={["percentage", "fixed"]} />
              <Field label="Discount Value" type="number" required
                value={couponForm.discount_value}
                onChange={v => setCouponForm({ ...couponForm, discount_value: v })} />
              <Field label="Minimum Order" type="number"
                value={couponForm.minimum_order}
                onChange={v => setCouponForm({ ...couponForm, minimum_order: v })} />
              <Field label="Expiry Date" type="date"
                value={couponForm.expiry_date}
                onChange={v => setCouponForm({ ...couponForm, expiry_date: v })} />
              <Field label="Maximum Uses" type="number"
                value={couponForm.max_uses}
                onChange={v => setCouponForm({ ...couponForm, max_uses: v })} />
              <button>Create Coupon</button>
            </form>

            {coupons.map(coupon => (
              <article className="data-card" key={coupon.id}>
                <h3>{coupon.code}</h3>
                <p>{coupon.discount_value} {coupon.discount_type}</p>
                <button onClick={() => toggleCoupon(coupon)}>
                  {coupon.is_active ? "Deactivate" : "Activate"}
                </button>
              </article>
            ))}
          </section>
        )}

        {page === "admin-offers" && canManageKits && (
          <section className="section">
            <form className="form-panel" onSubmit={saveOffer}>
              <h1>Offers Manager</h1>
              <Field label="Offer Title" required value={offerForm.title}
                onChange={v => setOfferForm({ ...offerForm, title: v })} />
              <label className="field">
                <span>Description</span>
                <textarea value={offerForm.description}
                  onChange={e => setOfferForm({
                    ...offerForm, description: e.target.value
                  })} />
              </label>
              <SelectField label="Offer Type"
                value={offerForm.offer_type}
                onChange={v => setOfferForm({ ...offerForm, offer_type: v })}
                options={["bundle", "buy-one-get-one", "free-delivery", "free-gift", "limited-time", "combo"]} />
              <Field label="Discount Value" value={offerForm.discount_value}
                onChange={v => setOfferForm({ ...offerForm, discount_value: v })} />
              <Field label="Start Date" type="date" value={offerForm.start_date}
                onChange={v => setOfferForm({ ...offerForm, start_date: v })} />
              <Field label="End Date" type="date" value={offerForm.end_date}
                onChange={v => setOfferForm({ ...offerForm, end_date: v })} />
              <button>Create Offer</button>
            </form>
          </section>
        )}

        {page === "admin-themes" && canManageTechnology && (
          <section className="form-panel">
            <h1>Theme Manager</h1>
            <form onSubmit={saveTheme}>
              <SelectField label="Select Theme" value={selectedTheme}
                onChange={setSelectedTheme} options={THEMES} />
              <Field label="Theme Expiry" type="datetime-local"
                value={themeExpiry} onChange={setThemeExpiry} />
              <button>Apply Theme</button>
            </form>
          </section>
        )}

        {page === "admin-qr" && isAdmin && (
          <section className="form-panel">
            <h1>Shared UPI QR Manager</h1>
            {qr?.image_url &&
              <img className="payment-qr" src={qr.image_url} alt="UPI QR" />}
            <input type="file" accept="image/*"
              onChange={e => uploadQR(e.target.files?.[0])} />
            <button onClick={removeQR}>Remove QR</button>
          </section>
        )}
      </main>

      <footer>
        <strong>CIRCUIT CREATORS</strong>
        <p>DESIGN IT. BUILD IT. REPEAT IT!</p>
      </footer>
    </div>
  );
}

function ProductGrid({ kits, addToCart }) {
  if (!kits.length) return <p>No kits available currently.</p>;

  return (
    <div className="product-grid">
      {kits.map(kit => (
        <article className="product-card" key={kit.id}>
          <h2>{kit.name}</h2>
          <p>{kit.description}</p>
          <h3>{money(kit.price)}</h3>
          <p>Stock: {kit.stock}</p>
          <button disabled={kit.active === false || Number(kit.stock) <= 0}
            onClick={() => addToCart(kit)}>
            Add to Cart
          </button>
        </article>
      ))}
    </div>
  );
}

function ProductOffers({ offers }) {
  return (
    <div className="product-grid">
      {offers.filter(offer => offer.is_active !== false).map(offer => (
        <article className="product-card" key={offer.id}>
          <h3>{offer.title}</h3>
          <p>{offer.description}</p>
          <p>{offer.offer_type}</p>
        </article>
      ))}
    </div>
  );
}

function ChatPanel({ messages, text, setText, send }) {
  return (
    <div className="chat-panel">
      <div className="chat-messages">
        {messages.map(message => (
          <div className="chat-message" key={message.id}>
            <strong>{message.sender_role || message.sender_name}</strong>
            <p>{message.message}</p>
            <small>{message.created_at}</small>
          </div>
        ))}
      </div>

      <div className="chat-input">
        <input placeholder="Write a message..."
          value={text} onChange={e => setText(e.target.value)}
          onKeyDown={e => {
            if (e.key === "Enter") send();
          }} />
        <button disabled={!text.trim()} onClick={send}>Send</button>
      </div>
    </div>
  );
}
