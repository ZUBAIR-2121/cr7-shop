import { Link } from "react-router-dom";
import "./Navigation.css";

function Navbar() {
  return (
    <nav className="navbar">
      <h2><Link to="/ronaldo-edits">Ronaldo Edits</Link></h2>
      <h1>CR7 COLLECTION STORE</h1>
      <div>
        <h2><Link to="/">Home</Link>
        <Link to="/login">Login</Link>
        <Link to="/cart">Cart</Link></h2>
      </div>
    </nav>
  );
}

export default Navbar;
