import React from "react";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Dashboard from "./pages";
import CoursesPage from "./pages/CoursesPage";
import SignInPage from "./pages/SignInPage";
import CrudDashboard from "./crud-dashboard/CrudDashboard";
import DashboardLayout from "./crud-dashboard/components/DashboardLayout";
import EmployeeList from "./crud-dashboard/components/EmployeeList";
import EmployeeShow from "./crud-dashboard/components/EmployeeShow";
import EmployeeCreate from "./crud-dashboard/components/EmployeeCreate";
import EmployeeEdit from "./crud-dashboard/components/EmployeeEdit";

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
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Routes>
          <Route path="signin" element={<SignInPage />} />
          <Route path="/dashboard" element={
            <CrudDashboard>
              <DashboardLayout />
            </CrudDashboard>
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
  );
}

export default App;
