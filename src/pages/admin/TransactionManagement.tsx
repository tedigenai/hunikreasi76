import React from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const TransactionManagement = () => {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-grow container py-8">
        <Card className="w-full rounded-lg shadow-lg">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-primary">Manajemen Transaksi</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-lg text-muted-foreground">
              Di sini Anda dapat memantau semua transaksi dan komisi.
            </p>
            <Button asChild className="rounded-lg px-6 py-3 text-lg">
              <Link to="/admin-dashboard">Kembali ke Dashboard</Link>
            </Button>
            {/* Placeholder for transaction management table/form */}
            <div className="mt-8 p-4 border rounded-md bg-muted/20">
              <p className="text-muted-foreground">
                Tabel daftar transaksi akan ditampilkan di sini.
              </p>
            </div>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
};

export default TransactionManagement;