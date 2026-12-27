import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";
import Loader from "./components/common/Loader.jsx";
import CustomerLayout from "./features/customer/layout/CustomerLayout.jsx";
import RestaurantLayout from "./features/restaurant/layout/RestaurantLayout.jsx";
import RoleRoute from "./routes/RoleRoute.jsx";

const ForgotPassword = lazy(() => import("./features/auth/pages/ForgotPassword.jsx"));
const Login = lazy(() => import("./features/auth/pages/Login.jsx"));
const Register = lazy(() => import("./features/auth/pages/Register.jsx"));
const Cart = lazy(() => import("./features/customer/pages/Cart.jsx"));
const Checkout = lazy(() => import("./features/customer/pages/Checkout.jsx"));
const Contact = lazy(() => import("./features/customer/pages/Contact.jsx"));
const Home = lazy(() => import("./features/customer/pages/Home.jsx"));
const FoodMenu = lazy(() => import("./features/customer/pages/FoodMenu.jsx"));
const FoodDetails = lazy(() => import("./features/customer/pages/FoodDetails.jsx"));
const Orders = lazy(() => import("./features/customer/pages/Orders.jsx"));
const Profile = lazy(() => import("./features/customer/pages/Profile.jsx"));
const RestaurantDashboard = lazy(() =>
  import("./features/restaurant/pages/RestaurantDashboard.jsx"),
);
const ManageFoods = lazy(() => import("./features/restaurant/pages/ManageFoods.jsx"));
const RestaurantOrders = lazy(() =>
  import("./features/restaurant/pages/RestaurantOrders.jsx"),
);
const RestaurantSetup = lazy(() =>
  import("./features/restaurant/pages/RestaurantSetup.jsx"),
);

const App = () => {
  const { isAuthenticated, role, roleLoading, restaurantId } = useAuth();
  if (roleLoading) {
    return <Loader label="Checking your account..." />;
  }

  const homeForRole =
    role === "RESTAURANT"
      ? restaurantId
        ? "/restaurant/dashboard"
        : "/restaurant/setup"
      : "/";

  return (
    <Suspense fallback={<Loader label="Loading page..." />}>
      <Routes>
        <Route element={<CustomerLayout />}>
          <Route index element={<Home />} />
          <Route path="menu" element={<FoodMenu />} />
          <Route path="contact" element={<Contact />} />
          <Route path="food/:id" element={<FoodDetails />} />
          <Route path="explore" element={<Navigate to="/menu" replace />} />
        </Route>

        <Route
          path="/login"
          element={
            isAuthenticated ? (
              <Navigate to={homeForRole} replace />
            ) : (
              <Login />
            )
          }
        />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route
          path="/register"
          element={
            isAuthenticated ? (
              <Navigate to={homeForRole} replace />
            ) : (
              <Register />
            )
          }
        />

        <Route
          path="/restaurant/setup"
          element={
            <RoleRoute allowedRoles={["RESTAURANT"]}>
              <RestaurantSetup />
            </RoleRoute>
          }
        />

        <Route element={<RoleRoute allowedRoles={["USER"]}><CustomerLayout /></RoleRoute>}>
          <Route path="/cart" element={<Cart />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order" element={<Navigate to="/checkout" replace />} />
          <Route path="/myorders" element={<Navigate to="/orders" replace />} />
        </Route>

        <Route
          element={
            <RoleRoute allowedRoles={["RESTAURANT"]}>
              <RestaurantLayout />
            </RoleRoute>
          }
        >
          <Route path="/restaurant/dashboard" element={<RestaurantDashboard />} />
          <Route path="/restaurant/foods" element={<ManageFoods />} />
          <Route path="/restaurant/orders" element={<RestaurantOrders />} />
        </Route>

        <Route
          path="*"
          element={
            <Navigate to={homeForRole} replace />
          }
        />
      </Routes>
    </Suspense>
  );
};

export default App;
