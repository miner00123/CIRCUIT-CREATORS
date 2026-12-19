
import React, { useState } from "react";

export default function App() {
    const [page, setPage] = useState("home");
    const [cart, setCart] = useState(0);

    const products = [
        {
            name: "Starter Electronics Kit",
            price: "₹499",
            description: "Start your electronics journey."
        },
        {
            name: "Arduino Explorer Kit",
            price: "₹999",
            description: "Build amazing Arduino projects."
        },
        {
            name: "Robotics Kit",
            price: "₹1499",
            description: "Design and build your own robot."
        }
    ];

    return (
        <div className="app">

            <header className="navbar">
                <div className="logo">
                    <span>◈</span> CIRCUIT CREATORS
                </div>

                <nav>
                    <button onClick={() => setPage("home")}>
                        Home
                    </button>

                    <button onClick={() => setPage("shop")}>
                        Shop
                    </button>

                    <button onClick={() => setPage("about")}>
                        About
                    </button>

                    <button onClick={() => setPage("cart")}>
                        Cart ({cart})
                    </button>

                    <button
                        className="admin-button"
                        onClick={() => setPage("admin")}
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
                            THINK IT.
                            <br />
                            BUILD IT.
                            <br />
                            <span>MAKE IT REAL.</span>
                        </h1>

                        <p className="hero-text">
                            Explore creative electronics and
                            robotics kits. Turn your ideas into reality.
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
                            {products.map((product, index) => (
                                <div className="product-card" key={index}>
                                    <div className="product-icon">
                                        ◈
                                    </div>

                                    <h2>{product.name}</h2>

                                    <p>{product.description}</p>

                                    <h3>{product.price}</h3>

                                    <button
                                        onClick={() =>
                                            setCart(cart + 1)
                                        }
                                    >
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

                        <p>Items in your cart: {cart}</p>

                        {cart > 0 ? (
                            <button
                                className="primary-button"
                                onClick={() => setPage("checkout")}
                            >
                                PROCEED TO CHECKOUT
                            </button>
                        ) : (
                            <p>Your cart is empty.</p>
                        )}
                    </section>
                )}

                {page === "checkout" && (
                    <section className="content">
                        <h1>CHECKOUT</h1>
                        <p>Your frontend checkout page is ready for backend integration.</p>
                        <p>Payment QR and order verification will be connected later.</p>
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

                {page === "admin" && (
                    <section className="content admin-panel">
                        <h1>ADMIN PORTAL</h1>

                        <p>
                            Welcome to the Circuit Creators
                            administration portal.
                        </p>

                        <input
                            type="text"
                            placeholder="Admin username"
                        />

                        <input
                            type="password"
                            placeholder="Admin password"
                        />

                        <button className="primary-button">
                            LOGIN
                        </button>

                        <p className="small-text">
                            Authentication will be connected
                            to the backend.
                        </p>
                    </section>
                )}

            </main>

            <footer>
                <h2>CIRCUIT CREATORS</h2>

                <p>DESIGN IT. BUILD IT. REPEAT IT!</p>

                <p>© 2026 Circuit Creators</p>
            </footer>

        </div>
    );
}
