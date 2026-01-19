import React from "react";
import { Outlet, useLocation } from "react-router-dom";
import Header from "../container/header/Header";
import Footer from "../container/footer/Footer";
import websiteBg from "../assets/images/website_bg.jpg";

const MainLayout = () => {
  const location = useLocation();
  const isPolicyPage = [
    "/terms",
    "/privacy",
    "/cancellation-refund",
    "/shipping-delivery",
  ].includes(location.pathname);

  return (
    <div className="w-full flex flex-col min-h-screen bg-gray-50">
      <Header />
      <main
        className="grow"
        style={
          !isPolicyPage
            ? { background: `url(${websiteBg})`, backgroundSize: "contain" }
            : {}
        }
      >
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default MainLayout;
