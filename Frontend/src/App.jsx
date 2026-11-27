import { Routes, Route, Navigate } from "react-router-dom";
import RegisterForm from "./components/auth/RegisterForm";
import Home from "./components/Home/Home";
import Login from "./components/auth/Login";
import useAuth from "./Hooks/useAuth";
import Loading from "./components/Loading";

function PublicRoute({ user, children }) {
  return user ? <Navigate to="/" replace /> : children;
}

function ProtectedRoute({ user, children }) {
  return user ? children : <Navigate to="/login" replace />;
}

function App() {
  const { user, setUser, loading } = useAuth();

  if (loading) {
    return <Loading />;
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={
          <PublicRoute user={user}>
            <Login setUser={setUser} />
          </PublicRoute>
        }
      />

      <Route
        path="/register"
        element={
          <PublicRoute user={user}>
            <RegisterForm setUser={setUser} />
          </PublicRoute>
        }
      />

      <Route
        path="/"
        element={
          <ProtectedRoute user={user}>
            <Home setUser={setUser} user={user} />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;
