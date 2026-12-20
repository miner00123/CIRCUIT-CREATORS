
import React, { useState } from "react";

const THEMES = [
    "Default", "Christmas", "Diwali", "Holi", "Eid",
    "New Year", "Halloween", "Independence Day",
    "Ganesh Chaturthi", "Navratri", "Cyber Neon"
];

const DELIVERY_STATUSES = [
    "PROCESSING", "PACKED", "SHIPPED", "DELIVERED"
];

const INITIAL_KITS = [
    {
        id: 1,
        name: "Starter Electronics Kit",
        price: 499,
        description: "Start your electronics journey.",
        components: "LED, resistors, wires",
        active: true,
        codes: [{
            id: 101,
            title: "LED Blink",
            code: `void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(13, HIGH);
  delay(1000);
  digitalWrite(13, LOW);
  delay(1000);
}`,
            instructions: "Connect an LED to pin 13."
        }]
    },
    {
        id: 2,
        name: "Arduino Explorer Kit",
        price: 999,
        description: "Build amazing Arduino projects.",
        components: "Arduino, sensors, jumper wires",
        active: true,
        codes: [{
            id: 102,
            title: "LED Blink",
            code: `void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(13, HIGH);
  delay(1000);
  digitalWrite(13, LOW);
  delay(1000);
}`,
            instructions: "Connect an LED to pin 13."
        }]
    },
    {
        id: 3,
        name: "Robotics Kit",
        price: 1499,
        description: "Design and build your own robot.",
        components: "Motors, motor driver, Arduino",
        active: true,
        codes: [{
            id: 103,
            title: "Motor Test",
            code: "// Add your motor code here",
            instructions: "Connect the motor driver."
        }]
    }
];

const INITIAL_ORDERS = [
    {
        id: "CC1001",
        customer: "Demo Customer",
        items: ["Arduino Explorer Kit"],
        amount: 999,
        payment: "PAID",
        delivery: "DELIVERED"
    },
    {
        id: "CC1002",
        customer: "Demo Customer 2",
        items: ["Starter Electronics Kit"],
        amount: 499,
        payment: "UNPAID",
        delivery: "PROCESSING"
    }
];

const EMPTY_KIT = () => ({
    name: "",
    price: "",
    description: "",
    components: "",
    codes: [{ id: Date.now(), title: "", code: "", instructions: "" }]
});

export default function App() {
    const [page, setPage] = useState("home");

    // Customer store
    const [kits, setKits] = useState(INITIAL_KITS);
    const [cart, setCart] = useState([]);
    const [customerName, setCustomerName] = useState("Demo Customer");

    // Admin login
    const [admin, setAdmin] = useState(null);
    const [adminRole, setAdminRole] = useState("Admin 1");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [adminTab, setAdminTab] = useState("dashboard");

    // Kit manager
    const [newKit, setNewKit] = useState(EMPTY_KIT());
    const [editingKitId, setEditingKitId] = useState(null);

    // Orders
    const [orders, setOrders] = useState(INITIAL_ORDERS);

    // Themes
    const [theme, setTheme] = useState("Default");
    const [themeDays, setThemeDays] = useState(7);

    // Coupons and offers
    const [coupons, setCoupons] = useState([]);
    const [offers, setOffers] = useState([]);

    const [couponForm, setCouponForm] = useState({
        code: "",
        type: "percentage",
        value: "",
        minimum: "",
        expiry: "",
        maxUses: "",
        kit: "All kits"
    });

    const [offerForm, setOfferForm] = useState({
        name: "",
        type: "Buy 1 Get 1",
        description: ""
    });

    // Marketing
    const [advertisements, setAdvertisements] = useState([]);
    const [advertisement, setAdvertisement] = useState("");

    // Shared UPI QR
    const [qrPreview, setQrPreview] = useState("");

    const cartCount = cart.reduce(
        (sum, item) => sum + item.quantity, 0
    );

    const cartTotal = cart.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    // CUSTOMER FUNCTIONS

    function addToCart(kit) {
        setCart(previous => {
            const existing = previous.find(item => item.id === kit.id);

            if (existing) {
                return previous.map(item =>
                    item.id === kit.id
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
            }

            return [...previous, { ...kit, quantity: 1 }];
        });

        alert("Added to cart!");
    }

    function changeQuantity(id, amount) {
        setCart(previous =>
            previous
                .map(item =>
                    item.id === id
                        ? { ...item, quantity: item.quantity + amount }
                        : item
                )
                .filter(item => item.quantity > 0)
        );
    }

    // ADMIN LOGIN

    function loginAdmin(e) {
        e.preventDefault();

        if (!username.trim() || !password.trim()) {
            alert("Enter your login details.");
            return;
        }

        // Demonstration only. Real authentication must be backend-based.
        setAdmin(adminRole);
        setAdminTab("dashboard");
        setPage("adminDashboard");
    }

    function logoutAdmin() {
        setAdmin(null);
        setUsername("");
        setPassword("");
        setPage("home");
    }

    // ADMIN PERMISSIONS

    function canAccess(tab) {
        if (admin === "Admin 1") {
            return [
                "dashboard", "themes", "orders", "qr"
            ].includes(tab);
        }

        if (admin === "Admin 2") {
            return [
                "dashboard", "advertisements", "orders"
            ].includes(tab);
        }

        if (admin === "Admin 3") {
            return [
                "dashboard", "kits", "addKit", "coupons", "orders"
            ].includes(tab);
        }

        return false;
    }

    function changeTab(tab) {
        if (!canAccess(tab)) {
            alert("You do not have permission.");
            return;
        }

        setAdminTab(tab);
    }

    // KIT MANAGEMENT

    function resetKitForm() {
        setNewKit(EMPTY_KIT());
        setEditingKitId(null);
    }

    function updateKitField(field, value) {
        setNewKit(previous => ({
            ...previous,
            [field]: value
        }));
    }

    function updateCode(index, field, value) {
        setNewKit(previous => ({
            ...previous,
            codes: previous.codes.map((code, i) =>
                i === index
                    ? { ...code, [field]: value }
                    : code
            )
        }));
    }

    function addNewCode() {
        setNewKit(previous => ({
            ...previous,
            codes: [
                ...previous.codes,
                {
                    id: Date.now(),
                    title: "",
                    code: "",
                    instructions: ""
                }
            ]
        }));
    }

    function removeCode(index) {
        if (newKit.codes.length === 1) {
            alert("At least one Arduino code is mandatory.");
            return;
        }

        setNewKit(previous => ({
            ...previous,
            codes: previous.codes.filter((_, i) => i !== index)
        }));
    }

    function saveKit(e) {
        e.preventDefault();

        if (admin !== "Admin 3") {
            alert("Only Admin 3 can manage kits.");
            return;
        }

        if (
            !newKit.name.trim() ||
            !newKit.price ||
            Number(newKit.price) <= 0
        ) {
            alert("Enter a valid kit name and price.");
            return;
        }

        if (
            newKit.codes.length === 0 ||
            !newKit.codes.every(
                code => code.title.trim() && code.code.trim()
            )
        ) {
            alert("Every code needs a title and Arduino code text.");
            return;
        }

        if (editingKitId) {
            setKits(previous =>
                previous.map(kit =>
                    kit.id === editingKitId
                        ? {
                            ...kit,
                            ...newKit,
                            price: Number(newKit.price)
                        }
                        : kit
                )
            );

            alert("Kit updated successfully!");
        } else {
            setKits(previous => [
                ...previous,
                {
                    id: Date.now(),
                    ...newKit,
                    price: Number(newKit.price),
                    active: true
                }
            ]);

            alert("New kit added successfully!");
        }

        resetKitForm();
        setAdminTab("kits");
    }

    function editKit(kit) {
        if (admin !== "Admin 3") return;

        setNewKit({
            name: kit.name,
            price: String(kit.price),
            description: kit.description,
            components: kit.components,
            codes: kit.codes.map(code => ({ ...code }))
        });

        setEditingKitId(kit.id);
        setAdminTab("addKit");
    }

    function deleteKit(id) {
        if (admin !== "Admin 3") {
            alert("Only Admin 3 can delete kits.");
            return;
        }

        const kit = kits.find(item => item.id === id);

        if (!kit) return;

        if (!window.confirm(
            `Are you sure you want to delete ${kit.name}?`
        )) {
            return;
        }

        // Frontend demonstration. Backend should archive safely
        // when historical orders or customer entitlements exist.
        setKits(previous => previous.filter(item => item.id !== id));

        alert("Kit removed from the frontend store.");
    }

    // ORDER MANAGEMENT

    function updateOrder(id, field, value) {
        if (admin !== "Admin 3") {
            alert("Only Admin 3 can update order statuses.");
            return;
        }

        setOrders(previous =>
            previous.map(order =>
                order.id === id
                    ? { ...order, [field]: value }
                    : order
            )
        );
    }

    // THEME MANAGEMENT

    function activateTheme() {
        if (admin !== "Admin 1") return;

        if (!themeDays || Number(themeDays) < 1) {
            alert("Enter a valid theme duration.");
            return;
        }

        alert(
            `${theme} selected for ${themeDays} days. ` +
            "Automatic expiry requires backend scheduling."
        );
    }

    // COUPONS

    function saveCoupon(e) {
        e.preventDefault();

        if (admin !== "Admin 3") return;

        if (
            !couponForm.code.trim() ||
            !couponForm.value ||
            Number(couponForm.value) <= 0
        ) {
            alert("Enter a valid coupon and discount value.");
            return;
        }

        setCoupons(previous => [
            ...previous,
            {
                ...couponForm,
                id: Date.now(),
                active: true
            }
        ]);

        setCouponForm({
            code: "",
            type: "percentage",
            value: "",
            minimum: "",
            expiry: "",
            maxUses: "",
            kit: "All kits"
        });

        alert("Coupon created!");
    }

    function toggleCoupon(id) {
        setCoupons(previous =>
            previous.map(item =>
                item.id === id
                    ? { ...item, active: !item.active }
                    : item
            )
        );
    }

    function deleteCoupon(id) {
        setCoupons(previous =>
            previous.filter(item => item.id !== id)
        );
    }

    // OFFERS

    function saveOffer(e) {
        e.preventDefault();

        if (admin !== "Admin 3" || !offerForm.name.trim()) return;

        setOffers(previous => [
            ...previous,
            {
                ...offerForm,
                id: Date.now(),
                active: true
            }
        ]);

        setOfferForm({
            name: "",
            type: "Buy 1 Get 1",
            description: ""
        });
    }

    // ADVERTISEMENTS

    function addAdvertisement(e) {
        e.preventDefault();

        if (admin !== "Admin 2" || !advertisement.trim()) return;

        setAdvertisements(previous => [
            ...previous,
            {
                id: Date.now(),
                text: advertisement
            }
        ]);

        setAdvertisement("");
    }

    // QR CODE

    function handleQrChange(e) {
        const file = e.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("Please choose an image.");
            return;
        }

        setQrPreview(URL.createObjectURL(file));
    }

    // ADMIN NAVIGATION

    const adminTabs = [
        ["dashboard", "Dashboard"],
        ["themes", "Theme Manager"],
        ["advertisements", "Advertisements"],
        ["kits", "Manage Kits"],
        ["addKit", "Add New Kit"],
        ["coupons", "Coupons & Offers"],
        ["orders", "Orders"],
        ["qr", "UPI QR"]
    ];

    function renderAdminNavigation() {
        return (
            <div className="admin-navigation">
                {adminTabs
                    .filter(([tab]) => canAccess(tab))
                    .map(([tab, label]) => (
                        <button
                            key={tab}
                            className={adminTab === tab ? "active" : ""}
                            onClick={() => changeTab(tab)}
                        >
                            {label}
                        </button>
                    ))}
            </div>
        );
    }

    // ADMIN DASHBOARD SECTIONS

    function renderDashboard() {
        return (
            <section>
                <h2>WELCOME, {admin}</h2>

                <div className="product-grid">
                    <div className="admin-card">
                        <h3>Total Kits</h3>
                        <h2>{kits.length}</h2>
                    </div>

                    <div className="admin-card">
                        <h3>Total Orders</h3>
                        <h2>{orders.length}</h2>
                    </div>

                    <div className="admin-card">
                        <h3>Active Theme</h3>
                        <h2>{theme}</h2>
                    </div>
                </div>
            </section>
        );
    }

    function renderKits() {
        return (
            <section>
                <h2>MANAGE KITS</h2>

                <button onClick={() => {
                    resetKitForm();
                    setAdminTab("addKit");
                }}>
                    + ADD NEW KIT
                </button>

                {kits.map(kit => (
                    <div className="admin-card" key={kit.id}>
                        <h3>{kit.name}</h3>
                        <p>Price: ₹{kit.price}</p>
                        <p>{kit.description}</p>
                        <p>Arduino programs: {kit.codes.length}</p>

                        <button onClick={() => editKit(kit)}>
                            EDIT
                        </button>

                        <button onClick={() => deleteKit(kit.id)}>
                            DELETE PRODUCT
                        </button>
                    </div>
                ))}
            </section>
        );
    }

    function renderKitForm() {
        return (
            <section className="admin-form">
                <h2>{editingKitId ? "EDIT KIT" : "ADD NEW KIT"}</h2>

                <form onSubmit={saveKit}>
                    <label>Kit Name</label>
                    <input
                        required
                        value={newKit.name}
                        onChange={e => updateKitField("name", e.target.value)}
                        placeholder="Enter kit name"
                    />

                    <label>Price (₹)</label>
                    <input
                        required
                        type="number"
                        min="1"
                        value={newKit.price}
                        onChange={e => updateKitField("price", e.target.value)}
                        placeholder="Enter price"
                    />

                    <label>Description</label>
                    <textarea
                        value={newKit.description}
                        onChange={e =>
                            updateKitField("description", e.target.value)
                        }
                        placeholder="Describe the kit"
                    />

                    <label>Components</label>
                    <textarea
                        value={newKit.components}
                        onChange={e =>
                            updateKitField("components", e.target.value)
                        }
                        placeholder="List all components"
                    />

                    <h3>Arduino Codes</h3>
                    <p>
                        At least one complete Arduino code is compulsory.
                        Text only. No attachments.
                    </p>

                    {newKit.codes.map((code, index) => (
                        <div className="code-editor" key={code.id}>
                            <h3>Code {index + 1}</h3>

                            <label>Code Title</label>
                            <input
                                required
                                value={code.title}
                                onChange={e =>
                                    updateCode(index, "title", e.target.value)
                                }
                                placeholder="Example: LED Blink"
                            />

                            <label>Arduino Code</label>
                            <textarea
                                required
                                className="arduino-code"
                                value={code.code}
                                onChange={e =>
                                    updateCode(index, "code", e.target.value)
                                }
                                placeholder="Paste Arduino code here"
                            />

                            <label>Instructions</label>
                            <textarea
                                value={code.instructions}
                                onChange={e =>
                                    updateCode(
                                        index,
                                        "instructions",
                                        e.target.value
                                    )
                                }
                                placeholder="Explain how to use this code"
                            />

                            {newKit.codes.length > 1 && (
                                <button
                                    type="button"
                                    onClick={() => removeCode(index)}
                                >
                                    REMOVE CODE
                                </button>
                            )}
                        </div>
                    ))}

                    <button type="button" onClick={addNewCode}>
                        + NEW CODE
                    </button>

                    <button type="submit" className="primary-button">
                        {editingKitId ? "SAVE CHANGES" : "PUBLISH KIT"}
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            resetKitForm();
                            setAdminTab("kits");
                        }}
                    >
                        CANCEL
                    </button>
                </form>
            </section>
        );
    }

    function renderOrders() {
        return (
            <section>
                <h2>ORDER MANAGEMENT</h2>

                {orders.map(order => (
                    <div className="admin-card" key={order.id}>
                        <h3>Order {order.id}</h3>
                        <p>Customer: {order.customer}</p>
                        <p>Items: {order.items.join(", ")}</p>
                        <p>Amount: ₹{order.amount}</p>

                        <label>Payment Status</label>
                        <select
                            value={order.payment}
                            disabled={admin !== "Admin 3"}
                            onChange={e =>
                                updateOrder(order.id, "payment", e.target.value)
                            }
                        >
                            <option>UNPAID</option>
                            <option>PAID</option>
                        </select>

                        <label>Delivery Status</label>
                        <select
                            value={order.delivery}
                            disabled={admin !== "Admin 3"}
                            onChange={e =>
                                updateOrder(order.id, "delivery", e.target.value)
                            }
                        >
                            {DELIVERY_STATUSES.map(status => (
                                <option key={status}>{status}</option>
                            ))}
                        </select>
                    </div>
                ))}
            </section>
        );
    }

    function renderThemes() {
        return (
            <section>
                <h2>THEME MANAGER</h2>

                <label>Select Theme</label>
                <select
                    value={theme}
                    onChange={e => setTheme(e.target.value)}
                >
                    {THEMES.map(item => (
                        <option key={item}>{item}</option>
                    ))}
                </select>

                <label>Duration in Days</label>
                <input
                    type="number"
                    min="1"
                    value={themeDays}
                    onChange={e => setThemeDays(e.target.value)}
                />

                <button className="primary-button" onClick={activateTheme}>
                    ACTIVATE THEME
                </button>

                <p>Selected theme: {theme}</p>
            </section>
        );
    }

    function renderCoupons() {
        return (
            <section>
                <h2>COUPONS & OFFERS</h2>

                <h3>Create Coupon</h3>

                <form onSubmit={saveCoupon}>
                    <label>Coupon Code</label>
                    <input
                        required
                        value={couponForm.code}
                        onChange={e =>
                            setCouponForm({
                                ...couponForm,
                                code: e.target.value.toUpperCase()
                            })
                        }
                        placeholder="SAVE10"
                    />

                    <label>Discount Type</label>
                    <select
                        value={couponForm.type}
                        onChange={e =>
                            setCouponForm({
                                ...couponForm,
                                type: e.target.value
                            })
                        }
                    >
                        <option value="percentage">Percentage</option>
                        <option value="fixed">Fixed Amount</option>
                    </select>

                    <label>Discount Value</label>
                    <input
                        required
                        type="number"
                        min="1"
                        value={couponForm.value}
                        onChange={e =>
                            setCouponForm({
                                ...couponForm,
                                value: e.target.value
                            })
                        }
                    />

                    <label>Minimum Order Value</label>
                    <input
                        type="number"
                        min="0"
                        value={couponForm.minimum}
                        onChange={e =>
                            setCouponForm({
                                ...couponForm,
                                minimum: e.target.value
                            })
                        }
                    />

                    <label>Expiry Date</label>
                    <input
                        type="date"
                        value={couponForm.expiry}
                        onChange={e =>
                            setCouponForm({
                                ...couponForm,
                                expiry: e.target.value
                            })
                        }
                    />

                    <label>Maximum Uses</label>
                    <input
                        type="number"
                        min="1"
                        value={couponForm.maxUses}
                        onChange={e =>
                            setCouponForm({
                                ...couponForm,
                                maxUses: e.target.value
                            })
                        }
                    />

                    <label>Applicable Kits</label>
                    <select
                        value={couponForm.kit}
                        onChange={e =>
                            setCouponForm({
                                ...couponForm,
                                kit: e.target.value
                            })
                        }
                    >
                        <option>All kits</option>
                        {kits.map(kit => (
                            <option key={kit.id}>{kit.name}</option>
                        ))}
                    </select>

                    <button type="submit" className="primary-button">
                        CREATE COUPON
                    </button>
                </form>

                <h3>Existing Coupons</h3>

                {coupons.map(coupon => (
                    <div className="admin-card" key={coupon.id}>
                        <h3>{coupon.code}</h3>
                        <p>{coupon.type}: {coupon.value}</p>
                        <p>Applicable: {coupon.kit}</p>
                        <p>Status: {coupon.active ? "Active" : "Inactive"}</p>

                        <button onClick={() => toggleCoupon(coupon.id)}>
                            {coupon.active ? "DEACTIVATE" : "ACTIVATE"}
                        </button>

                        <button onClick={() => deleteCoupon(coupon.id)}>
                            DELETE
                        </button>
                    </div>
                ))}

                <h3>Create Special Offer</h3>

                <form onSubmit={saveOffer}>
                    <label>Offer Name</label>
                    <input
                        required
                        value={offerForm.name}
                        onChange={e =>
                            setOfferForm({
                                ...offerForm,
                                name: e.target.value
                            })
                        }
                    />

                    <label>Offer Type</label>
                    <select
                        value={offerForm.type}
                        onChange={e =>
                            setOfferForm({
                                ...offerForm,
                                type: e.target.value
                            })
                        }
                    >
                        <option>Buy 1 Get 1</option>
                        <option>Bundle Offer</option>
                        <option>Free Delivery</option>
                        <option>Free Gift</option>
                        <option>Limited-Time Offer</option>
                        <option>Combo Discount</option>
                    </select>

                    <label>Description</label>
                    <textarea
                        value={offerForm.description}
                        onChange={e =>
                            setOfferForm({
                                ...offerForm,
                                description: e.target.value
                            })
                        }
                    />

                    <button type="submit">ADD OFFER</button>
                </form>

                {offers.map(item => (
                    <div className="admin-card" key={item.id}>
                        <h3>{item.name}</h3>
                        <p>{item.type}</p>
                        <p>{item.description}</p>

                        <button
                            onClick={() =>
                                setOffers(previous =>
                                    previous.map(offer =>
                                        offer.id === item.id
                                            ? { ...offer, active: !offer.active }
                                            : offer
                                    )
                                )
                            }
                        >
                            {item.active ? "DEACTIVATE" : "ACTIVATE"}
                        </button>
                    </div>
                ))}
            </section>
        );
    }

    function renderAdvertisements() {
        return (
            <section>
                <h2>ADVERTISEMENT MANAGEMENT</h2>

                <form onSubmit={addAdvertisement}>
                    <label>Advertisement Text</label>
                    <textarea
                        value={advertisement}
                        onChange={e => setAdvertisement(e.target.value)}
                        placeholder="Enter promotional content"
                    />

                    <button type="submit">ADD ADVERTISEMENT</button>
                </form>

                {advertisements.map(ad => (
                    <div className="admin-card" key={ad.id}>
                        <p>{ad.text}</p>

                        <button
                            onClick={() =>
                                setAdvertisements(previous =>
                                    previous.filter(item => item.id !== ad.id)
                                )
                            }
                        >
                            DELETE
                        </button>
                    </div>
                ))}
            </section>
        );
    }

    function renderQrManager() {
        return (
            <section>
                <h2>SHARED CUSTOMER PAYMENT UPI QR</h2>

                <p>
                    Admin 1, Admin 2 and Admin 3 can manage the shared QR.
                </p>

                <label>Choose QR Image</label>
                <input
                    type="file"
                    accept="image/*"
                    onChange={handleQrChange}
                />

                {qrPreview && (
                    <div>
                        <h3>QR Preview</h3>
                        <img
                            src={qrPreview}
                            alt="UPI QR Preview"
                            style={{
                                width: 220,
                                maxWidth: "100%",
                                borderRadius: 12
                            }}
                        />

                        <button onClick={() => setQrPreview("")}>
                            REMOVE QR
                        </button>
                    </div>
                )}

                <p className="small-text">
                    This is only a local preview. Shared storage
                    requires backend integration.
                </p>
            </section>
        );
    }

    function renderAdminDashboard() {
        return (
            <section className="content">
                <div className="admin-heading">
                    <div>
                        <p className="tagline">CIRCUIT CREATORS</p>
                        <h1>{admin} DASHBOARD</h1>
                    </div>

                    <button onClick={logoutAdmin}>LOG OUT</button>
                </div>

                {renderAdminNavigation()}

                {adminTab === "dashboard" && renderDashboard()}
                {adminTab === "themes" && renderThemes()}
                {adminTab === "advertisements" && renderAdvertisements()}
                {adminTab === "kits" && renderKits()}
                {adminTab === "addKit" && renderKitForm()}
                {adminTab === "coupons" && renderCoupons()}
                {adminTab === "orders" && renderOrders()}
                {adminTab === "qr" && renderQrManager()}
            </section>
        );
    }

    // CUSTOMER CODE ACCESS DEMONSTRATION

    function renderCustomerCodes() {
        const deliveredOrders = orders.filter(
            order =>
                order.customer === customerName &&
                order.delivery === "DELIVERED"
        );

        const purchasedKitNames = deliveredOrders.flatMap(
            order => order.items
        );

        const purchasedKits = kits.filter(
            kit => purchasedKitNames.includes(kit.name)
        );

        return (
            <section className="content">
                <h1>MY ARDUINO CODES</h1>

                <p>
                    Codes for your delivered kits will appear here.
                </p>

                <label>Demo Customer Name</label>
                <input
                    value={customerName}
                    onChange={e => setCustomerName(e.target.value)}
                />

                {purchasedKits.length === 0 && (
                    <p>Your codes will unlock after delivery.</p>
                )}

                {purchasedKits.map(kit => (
                    <div className="admin-card" key={kit.id}>
                        <h2>{kit.name}</h2>

                        {kit.codes.map(code => (
                            <div key={code.id}>
                                <h3>{code.title}</h3>
                                <p>{code.instructions}</p>

                                <pre className="code-display">
                                    {code.code}
                                </pre>

                                <button
                                    onClick={() => {
                                        navigator.clipboard?.writeText(code.code);
                                        alert("Code copied!");
                                    }}
                                >
                                    COPY CODE
                                </button>
                            </div>
                        ))}
                    </div>
                ))}
            </section>
        );
    }

    // MAIN CUSTOMER INTERFACE

    return (
        <div className={`app theme-${theme.toLowerCase().replaceAll(" ", "-")}`}>
            <header className="navbar">
                <div className="logo">
                    <span>◈</span> CIRCUIT CREATORS
                </div>

                <nav>
                    <button onClick={() => setPage("home")}>Home</button>
                    <button onClick={() => setPage("shop")}>Shop</button>
                    <button onClick={() => setPage("about")}>About</button>

                    <button onClick={() => setPage("cart")}>
                        Cart ({cartCount})
                    </button>

                    <button onClick={() => setPage("myCodes")}>
                        My Codes
                    </button>

                    <button
                        className="admin-button"
                        onClick={() => setPage("adminLogin")}
                    >
                        Admin
                    </button>
                </nav>
            </header>

            <main>
                {page === "home" && (
                    <section className="hero">
                        <p className="tagline">
                            DESIGN IT. BUILD IT. REPEAT IT!
                        </p>

                        <h1>
                            THINK IT.<br />
                            BUILD IT.<br />
                            <span>MAKE IT REAL.</span>
                        </h1>

                        <p className="hero-text">
                            Explore creative electronics and robotics kits.
                            Turn your ideas into reality.
                        </p>

                        <button
                            className="primary-button"
                            onClick={() => setPage("shop")}
                        >
                            EXPLORE KITS →
                        </button>
                    </section>
                )}

                {page === "shop" && (
                    <section className="content">
                        <h1>OUR KITS</h1>
                        <p>Find your next great project.</p>

                        <div className="product-grid">
                            {kits.filter(kit => kit.active).map(kit => (
                                <div className="product-card" key={kit.id}>
                                    <div className="product-icon">◈</div>
                                    <h2>{kit.name}</h2>
                                    <p>{kit.description}</p>
                                    <h3>₹{kit.price}</h3>

                                    <button onClick={() => addToCart(kit)}>
                                        ADD TO CART
                                    </button>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {page === "cart" && (
                    <section className="content">
                        <h1>YOUR CART</h1>

                        {cart.length === 0 && <p>Your cart is empty.</p>}

                        {cart.map(item => (
                            <div className="admin-card" key={item.id}>
                                <h3>{item.name}</h3>
                                <p>₹{item.price}</p>
                                <p>Quantity: {item.quantity}</p>

                                <button
                                    onClick={() => changeQuantity(item.id, -1)}
                                >
                                    -
                                </button>

                                <button
                                    onClick={() => changeQuantity(item.id, 1)}
                                >
                                    +
                                </button>
                            </div>
                        ))}

                        {cart.length > 0 && (
                            <>
                                <h2>Total: ₹{cartTotal}</h2>

                                <button
                                    className="primary-button"
                                    onClick={() => setPage("checkout")}
                                >
                                    PROCEED TO CHECKOUT
                                </button>
                            </>
                        )}
                    </section>
                )}

                {page === "checkout" && (
                    <section className="content">
                        <h1>CHECKOUT</h1>
                        <h2>Total: ₹{cartTotal}</h2>

                        <p>
                            Payment, customer address and order placement
                            will be connected to the backend.
                        </p>
                    </section>
                )}

                {page === "about" && (
                    <section className="content">
                        <h1>ABOUT CIRCUIT CREATORS</h1>

                        <p>
                            We believe everyone can create something
                            amazing with technology.
                        </p>

                        <h2>DESIGN IT. BUILD IT. REPEAT IT!</h2>
                    </section>
                )}

                {page === "adminLogin" && (
                    <section className="content admin-panel">
                        <h1>ADMIN LOGIN</h1>

                        <form onSubmit={loginAdmin}>
                            <label>Admin Account</label>

                            <select
                                value={adminRole}
                                onChange={e => setAdminRole(e.target.value)}
                            >
                                <option>Admin 1</option>
                                <option>Admin 2</option>
                                <option>Admin 3</option>
                            </select>

                            <label>Username</label>
                            <input
                                required
                                value={username}
                                onChange={e => setUsername(e.target.value)}
                                placeholder="Admin username"
                            />

                            <label>Password</label>
                            <input
                                required
                                type="password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                placeholder="Admin password"
                            />

                            <button
                                className="primary-button"
                                type="submit"
                            >
                                LOGIN
                            </button>
                        </form>

                        <p className="small-text">
                            Demonstration login only. Secure authentication
                            must be connected to the backend.
                        </p>
                    </section>
                )}

                {page === "adminDashboard" && renderAdminDashboard()}

                {page === "myCodes" && renderCustomerCodes()}
            </main>

            <footer>
                <h2>CIRCUIT CREATORS</h2>
                <p>DESIGN IT. BUILD IT. REPEAT IT!</p>
                <p>© 2026 Circuit Creators</p>
            </footer>
        </div>
    );
}
