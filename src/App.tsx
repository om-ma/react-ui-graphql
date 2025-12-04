import React from "react";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import SignInPage from "./pages/SignInPage";
import SignUpPage from "./pages/SignUpPage";
import CrudDashboard from "./crud-dashboard/CrudDashboard";
import DashboardLayout from "./crud-dashboard/components/DashboardLayout";
import EmployeeList from "./crud-dashboard/components/EmployeeList";
import EmployeeShow from "./crud-dashboard/components/EmployeeShow";
import EmployeeCreate from "./crud-dashboard/components/EmployeeCreate";
import EmployeeEdit from "./crud-dashboard/components/EmployeeEdit";
import { AuthProvider } from "./context/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { RootRedirect } from "./components/RootRedirect";

const theme = createTheme({
  palette: {
    primary: {
      main: "#1976d2",
    },
    secondary: {
      main: "#dc004e",
    },
  },
  components: {
    MuiDrawer: {
      styleOverrides: {
        paper: {
          width: 240,
        },
      },
    },
  },
});

function App() {
  return (
    <AuthProvider>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Router>
          <Routes>
            <Route path="/" element={<RootRedirect />} />
            <Route path="signin" element={<SignInPage />} />
            <Route path="signup" element={<SignUpPage />} />
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <CrudDashboard>
                  <DashboardLayout />
                </CrudDashboard>
              </ProtectedRoute>
            }>
              <Route index element={<EmployeeList />} />
              <Route path="employees" element={<EmployeeList />} />
              <Route path="employees/:employeeId" element={<EmployeeShow />} />
              <Route path="employees/new" element={<EmployeeCreate />} />
              <Route path="employees/:employeeId/edit" element={<EmployeeEdit />} />
            </Route>
          </Routes>
        </Router>
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;
