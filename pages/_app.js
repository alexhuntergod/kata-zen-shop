import { CartProvider, CartDrawer } from "../components/cart";
import NavLinks from "../components/navLinks";
import PriceFill from "../components/priceFill";
import WhatsAppButton from "../components/WhatsAppButton";
import HowToStatic from "../components/HowToStatic";
import FooterStoreName from "../components/FooterStoreName";
import ScrollTopOnNav from "../components/ScrollTopOnNav";
import Seo from "../components/Seo";
import PreviewBadge from "../components/PreviewBadge";
import HeaderLangSwitch from "../components/HeaderLangSwitch";
import "../styles/globals.css";

export default function App({ Component, pageProps }) {
  return (
    <CartProvider>
      <Seo />
      <Component {...pageProps} />
      <CartDrawer />
      <NavLinks />
      <PriceFill />
      <WhatsAppButton /><HowToStatic />
      <FooterStoreName />
      <ScrollTopOnNav />
      <PreviewBadge />
      <HeaderLangSwitch />
    </CartProvider>
  );
}
