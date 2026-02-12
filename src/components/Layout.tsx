import { ReactNode } from "react";
import Header from "./Header";
import Footer from "./Footer";

type LayoutProps = {
  children?: ReactNode;
};

export default function Layout({ children }: LayoutProps) {
  return (
    <div className="flex flex-col min-h-screen font-sans">
      {/* HEADER FIXE */}
      <Header />

      {/* CONTENU PRINCIPAL - NO padding-top ici */}
      <main className="flex-1">
        {children}
      </main>

      {/* FOOTER */}
      <Footer />
    </div>
  );
}