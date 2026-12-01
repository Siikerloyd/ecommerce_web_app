import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { LoginForm } from "./features/auth/pages/LoginForm";
import { RegisterForm } from "./features/auth/pages/RegisterForm";
import ProtectedRoute from "./features/auth/components/ProtectedRoute";
import RoleRoute from "./features/auth/components/RoleRoute";
import { HomePage } from "./features/home/pages/HomePage";
import Shop from "./features/catalog/pages/Shop";
import ProductDetail from "./features/products/pages/ProductDetail";
import Cart from "./features/cart/pages/Cart";
import Checkout from "./features/checkout/pages/Checkout";
import Account from "./features/account/pages/Account";
import Addresses from "./features/account/pages/Addresses";
import Orders from "./features/account/pages/Orders";
import OrderDetail from "./features/account/pages/OrderDetail";
import Wishlist from "./features/wishlist/pages/Wishlist";
import AdminDelivery from "./features/delivery/pages/AdminDelivery";
import DeliveryDashboard from "./features/delivery/pages/DeliveryDashboard";
import { CartProvider } from "./features/cart/context/CartContext.jsx";
import MiniCartDrawer from "./features/cart/components/MiniCartDrawer";
import RootLayout from "./features/navigation/RootLayout";

function App() {
    return (
        <BrowserRouter>
            <CartProvider>
                <Routes>
                    <Route element={<RootLayout />}>
                        <Route path="/" element={<Navigate to="/home" replace />} />
                        <Route path="/home" element={<HomePage />} />
                        <Route path="/shop" element={<Shop />} />
                        <Route path="/products/:id" element={<ProductDetail />} />
                        <Route path="/cart" element={<Cart />} />

                        <Route path="/login" element={<LoginForm BRAND="ZENTO" />} />
                        <Route path="/register" element={<RegisterForm BRAND="ZENTO" />} />

                        <Route element={<ProtectedRoute />}>
                            <Route path="/account" element={<Account />} />
                            <Route path="/account/orders" element={<Orders />} />
                            <Route path="/account/orders/:id" element={<OrderDetail />} />
                            <Route path="/account/addresses" element={<Addresses />} />
                            <Route path="/checkout" element={<Checkout />} />
                            <Route path="/wishlist" element={<Wishlist />} />
                        </Route>

                        {/* Admin-only: delivery management */}
                        <Route element={<RoleRoute allowedRoles={["ADMIN"]} />}>
                            <Route path="/admin/delivery" element={<AdminDelivery />} />
                        </Route>

                        {/* Delivery-only: delivery personnel dashboard */}
                        <Route element={<RoleRoute allowedRoles={["DELIVERY"]} />}>
                            <Route path="/delivery" element={<DeliveryDashboard />} />
                        </Route>

                        <Route path="*" element={<Navigate to="/home" replace />} />
                    </Route>
                </Routes>
                <MiniCartDrawer />
            </CartProvider>
        </BrowserRouter>
    );
}

export default App;
