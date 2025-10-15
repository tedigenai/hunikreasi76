import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import AdminLayout from "@/components/layout/AdminLayout";

const TransactionManagement = () => {
  return (
    <AdminLayout title="Manajemen Transaksi">
      <Card className="w-full rounded-lg shadow-lg">
        <CardHeader>
          <CardTitle className="text-3xl font-bold text-primary">Manajemen Transaksi</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-lg text-muted-foreground">
            Di sini Anda dapat memantau semua transaksi dan komisi.
          </p>
          {/* Placeholder for transaction management table/form */}
          <div className="mt-8 p-4 border rounded-md bg-muted/20">
            <p className="text-muted-foreground">
              Tabel daftar transaksi akan ditampilkan di sini.
            </p>
          </div>
        </CardContent>
      </Card>
    </AdminLayout>
  );
};

export default TransactionManagement;