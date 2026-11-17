import { CartProvider, CartDrawer } from "../components/cart";
import NavLinks from "../components/navLinks";
import PriceFill from "../components/priceFill";
import "../styles/globals.css";

export default function App({ Component, pageProps }) {
  return (
    <CartProvider>
      <Component {...pageProps} />
      <CartDrawer />
      <NavLinks />
      <PriceFill />
    </CartProvider>
  );
}
