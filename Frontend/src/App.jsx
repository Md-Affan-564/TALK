import { Routes, Route, Navigate } from "react-router-dom";
import RegisterForm from "./features/auth/components/RegisterForm";
import Home from "./features/chat/components/Home";
import Login from "./features/auth/components/Login";
import useAuth from "./Hooks/useAuth";
import Loading from "./components/Loading";
import SocketManager from "./services/SocketManager";

function PublicRoute({ user, children }) {
  return user ? <Navigate to="/" replace /> : children;
}

function ProtectedRoute({ user, children }) {
  return user ? children : <Navigate to="/login" replace />;
}

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return <Loading />;
  }

  return (
    <>
      {user && <SocketManager user={user} />}
      <Routes>
        <Route
          path="/login"
          element={
            <PublicRoute user={user}>
              <Login />
            </PublicRoute>
          }
        />

        <Route
          path="/register"
          element={
            <PublicRoute user={user}>
              <RegisterForm />
            </PublicRoute>
          }
        />

        <Route
          path="/"
          element={
            <ProtectedRoute user={user}>
              <Home user={user} />
            </ProtectedRoute>
          }
        />
      </Routes>
    </>
  );
}

export default App;
