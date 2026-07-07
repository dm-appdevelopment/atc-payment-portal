import { useState, useEffect } from 'react';
import { Download, FileSpreadsheet } from 'lucide-react';
import api from '../config/api';
import SearchBar from '../components/SearchBar';
import PaymentTable from '../components/PaymentTable';
import { SERVICE_CATEGORIES, PAYMENT_STATUS } from '../utils/constants';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || '/api';

export default function PaymentHistory() {
  const { isAdmin } = useAuth();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    service: '',
    telecaller: '',
    dateFrom: '',
    dateTo: '',
    minAmount: '',
    maxAmount: '',
  });

  const fetchPayments = () => {
    setLoading(true);
    const params = Object.fromEntries(
      Object.entries(filters).filter(([, v]) => v !== '')
    );
    api
      .get('/payments', { params })
      .then(({ data }) => setPayments(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const timer = setTimeout(fetchPayments, 300);
    return () => clearTimeout(timer);
  }, [filters]);

  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const exportFile = (type) => {
    const params = new URLSearchParams(
      Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== ''))
    );
    window.open(`${API_URL}/reports/export/${type}?${params}`, '_blank');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary">Payment History</h1>
          <p className="text-muted text-sm mt-1">{payments.length} records found</p>
        </div>
        {isAdmin && (
          <div className="flex gap-2">
            <button
              onClick={() => exportFile('excel')}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50"
            >
              <FileSpreadsheet size={16} />
              Excel
            </button>
            <button
              onClick={() => exportFile('pdf')}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50"
            >
              <Download size={16} />
              PDF
            </button>
          </div>
        )}
      </div>

      <SearchBar
        value={filters.search}
        onChange={(v) => updateFilter('search', v)}
        placeholder="Search by name, mobile, payment ID, transaction ID..."
      />

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <select
          value={filters.status}
          onChange={(e) => updateFilter('status', e.target.value)}
          className="px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
        >
          <option value="">All Status</option>
          {Object.values(PAYMENT_STATUS).map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <select
          value={filters.service}
          onChange={(e) => updateFilter('service', e.target.value)}
          className="px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
        >
          <option value="">All Services</option>
          {SERVICE_CATEGORIES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        {isAdmin && (
          <input
            type="text"
            placeholder="Telecaller"
            value={filters.telecaller}
            onChange={(e) => updateFilter('telecaller', e.target.value)}
            className="px-3 py-2 border border-slate-200 rounded-lg text-sm"
          />
        )}

        <input
          type="date"
          value={filters.dateFrom}
          onChange={(e) => updateFilter('dateFrom', e.target.value)}
          className="px-3 py-2 border border-slate-200 rounded-lg text-sm"
        />

        <input
          type="date"
          value={filters.dateTo}
          onChange={(e) => updateFilter('dateTo', e.target.value)}
          className="px-3 py-2 border border-slate-200 rounded-lg text-sm"
        />

        <input
          type="number"
          placeholder="Min Amount"
          value={filters.minAmount}
          onChange={(e) => updateFilter('minAmount', e.target.value)}
          className="px-3 py-2 border border-slate-200 rounded-lg text-sm"
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-32">
          <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <PaymentTable payments={payments} showTelecaller={isAdmin} />
      )}
    </div>
  );
}