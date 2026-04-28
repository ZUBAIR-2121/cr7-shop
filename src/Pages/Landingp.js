// ============================================================
//  Landingp.js  —  src/Pages/Landingp.js
//  addToCart → ab database mein save hoga (localStorage nahi)
// ============================================================
 
import Product from "../data/Product";
import ProductCard from "../Components/ProductCard";
import "./Landingp.css";
 
function Landingp() {
 
  const addToCart = async (product) => {
    // ── Check karo login hai ya nahi ──
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Please login first to add items to cart! 🔐");
      return;
    }
 
    try {
      const res = await fetch("http://localhost:5000/api/cart", {
        method:  "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization:  `Bearer ${token}`,
        },
        body: JSON.stringify({
          product_id: product.id,
          qty:        1,
        }),
      });
 
      const data = await res.json();
 
      if (!res.ok) {
        alert("Error: " + data.error);
        return;
      }
 
      alert(`✅ ${product.name} added to cart!`);
 
    } catch (err) {
      alert("❌ Cannot connect to server. Is backend running?");
    }
  };
 
  return (
    <div className="Product">
      {Product.map(p => (
        <ProductCard key={p.id} product={p} addToCart={addToCart} />
      ))}
    </div>
  );
}
 
export default Landingp;