import { Link } from "react-router-dom";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import SignIn from "./signIn";

export default function Pages() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Link to="/sign-in">SignIn</Link>}></Route>
        <Route path="/sign-in" element={<SignIn />}></Route>
      </Routes>
    </BrowserRouter>
  );
}
