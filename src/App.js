import { BrowserRouter, Routes, Route } from "react-router-dom";
import Landingp from "./Pages/Landingp";
import Login from "./Pages/Login";
import Cart from "./Pages/Cart";
import Navigation from "./Components/Navigation";
import RonaldoEdits from "./Pages/RonaldoEdits";


function App() {
  return (
    <BrowserRouter>
      <Navigation/>
      <Routes>
        <Route path="/" element={<Landingp/>} />
        <Route path="/Login" element={<Login />} />
        <Route path="/Cart" element={<Cart />} />
        <Route path="/ronaldo-edits" element={<RonaldoEdits />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
