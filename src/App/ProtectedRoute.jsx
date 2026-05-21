import { Navigate } from "react-router-dom";
import { isAuthed } from "../Utils/Auth";

export default function ProtectedRoute({ children }) {
  return isAuthed() ? children : <Navigate to="/login" replace />;
}
