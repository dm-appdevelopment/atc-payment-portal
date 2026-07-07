import { useState, useEffect } from 'react';
import {
  IndianRupee,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  TrendingUp,
  FileText,
  Trophy,
} from 'lucide-react';
import api from '../config/api';
import StatsCard from '../components/StatsCard';
import CollectionChart from '../components/CollectionChart';
import PaymentTable from '../components/PaymentTable';
import { formatCurrency } from '../utils/format';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user, isAdmin } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/dashboard/stats')
      .then(({ data }) => setStats(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-primary">
          {isAdmin ? 'Admin Dashboard' : 'My Dashboard'}
        </h1>
        <p className="text-muted text-sm mt-1">Welcome back, {user?.name}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Today's Collection"
          value={formatCurrency(stats?.todayCollection || 0)}
          icon={IndianRupee}
          color="success"
        />
        <StatsCard
          title="Today's Pending"
          value={formatCurrency(stats?.todayPending || 0)}
          icon={Clock}
          color="warning"
        />
        <StatsCard
          title="This Month"
          value={formatCurrency(stats?.monthCollection || 0)}
          icon={TrendingUp}
          color="accent"
        />
        <StatsCard
          title="Total Requests"
          value={stats?.totalRequests || 0}
          icon={FileText}
          color="primary"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Successful"
          value={stats?.successfulPayments || 0}
          icon={CheckCircle}
          color="success"
        />
        <StatsCard
          title="Failed"
          value={stats?.failedPayments || 0}
          icon={XCircle}
          color="danger"
        />
        <StatsCard
          title="Pending"
          value={stats?.pendingPayments || 0}
          icon={AlertCircle}
          color="warning"
        />
        {isAdmin && stats?.topTelecaller && (
          <StatsCard
            title="Top Telecaller"
            value={stats.topTelecaller.name}
            subtitle={formatCurrency(stats.topTelecaller.amount)}
            icon={Trophy}
            color="accent"
          />
        )}
        {!isAdmin && (
          <StatsCard
            title="Paid Requests"
            value={stats?.paidRequests || 0}
            icon={CheckCircle}
            color="success"
          />
        )}
      </div>

      {isAdmin && <CollectionChart data={stats?.collectionGraph} />}

      <div>
        <h2 className="text-lg font-semibold text-primary mb-3">Recent Transactions</h2>
        <PaymentTable payments={stats?.recentTransactions || []} showTelecaller={isAdmin} />
      </div>
    </div>
  );
}