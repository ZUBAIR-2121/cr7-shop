// ============================================================
//  Cart.js  —  src/Pages/Cart.js
//  Now connected to real backend API (no more localStorage)
// ============================================================
 
import { useState, useEffect } from "react";
import "./Cart.css";
 
const API = "http://localhost:5000";
 
function Cart() {
  const [cart,    setCart]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");
 
  const token = localStorage.getItem("token");
 
  // ── Fetch cart from database ──
  useEffect(() => {
    if (!token) {
      setError("Please login to view your cart");
      setLoading(false);
      return;
    }
    fetchCart();
  }, []);
 
  const fetchCart = async () => {
    try {
      const res  = await fetch(`${API}/api/cart`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setCart(data);
    } catch (err) {
      setError(err.message || "Failed to load cart");
    } finally {
      setLoading(false);
    }
  };
 
  // ── Update quantity (+1 or -1) ──
  const updateQty = async (product_id, currentQty, change) => {
    const newQty = currentQty + change;
 
    try {
      const res = await fetch(`${API}/api/cart/${product_id}`, {
        method:  "PUT",
        headers: {
          "Content-Type":  "application/json",
          Authorization:   `Bearer ${token}`,
        },
        body: JSON.stringify({ qty: newQty }),
      });
      if (!res.ok) throw new Error("Update failed");
      fetchCart(); // refresh from DB
    } catch (err) {
      setError(err.message);
    }
  };
 
  // ── Remove item ──
  const removeItem = async (product_id) => {
    try {
      await fetch(`${API}/api/cart/${product_id}`, {
        method:  "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchCart();
    } catch {
      setError("Failed to remove item");
    }
  };
 
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
 
  // ── Render ──
  if (loading) return <div className="cart"><h2>Loading cart...</h2></div>;
  if (error)   return <div className="cart"><h2>{error}</h2></div>;
 
  return (
    <div className="cart">
      <h2>Your Cart</h2>
 
      {cart.length === 0 ? (
        <p style={{ textAlign: "center", color: "#fff", opacity: 0.6 }}>
          Your cart is empty
        </p>
      ) : (
        <>
          {cart.map((item) => (
            <div key={item.product_id} className="cart-item">
              <img src={item.image} alt={item.name} />
              <h4>{item.name}</h4>
              <button onClick={() => updateQty(item.product_id, item.qty, -1)}>−</button>
              <span>{item.qty}</span>
              <button onClick={() => updateQty(item.product_id, item.qty, +1)}>+</button>
            </div>
          ))}
          <h3>Total: ₹{total.toLocaleString()}</h3>
        </>
      )}
    </div>
  );
}
 
export default Cart;