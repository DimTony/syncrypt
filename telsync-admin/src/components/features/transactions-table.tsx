"use client";

import { useState } from "react";
import Icon from "@/components/ui/icon";
import Status from "@/components/ui/status";
import { transactions } from "@/data/transactions";

export default function TransactionsTable() {
  const [query, setQuery] = useState("");
  return (
    <>
      <div className="toolbar">
        <label className="search">
          <Icon name="search" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search transaction or customer"
          />
        </label>
        <select className="field-select">
          <option>All statuses</option>
          <option>Paid</option>
          <option>Processing</option>
          <option>Refunded</option>
        </select>
      </div>
      <section className="panel table-panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Transaction</th>
                <th>Customer</th>
                <th>Payment method</th>
                <th>Date</th>
                <th>Status</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {transactions
                .filter((t) => `${t.id} ${t.customer}`.toLowerCase().includes(query.toLowerCase()))
                .map((t) => (
                  <tr key={t.id}>
                    <td>
                      <strong>{t.id}</strong>
                    </td>
                    <td>{t.customer}</td>
                    <td>{t.method}</td>
                    <td>{t.date}</td>
                    <td>
                      <Status>{t.status}</Status>
                    </td>
                    <td>
                      <strong>{t.amount}</strong>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
