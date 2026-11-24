
import { useEffect, useState } from "react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

import PageHeader from "../components/common/PageHeader";
import { getAnalyticsDashboard } from "../services/analytics.service";

const formatINR = (amount = 0) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

const formatMonth = (month) => {
  const [year, monthNumber] = month.split("-");
  return new Date(Number(year), Number(monthNumber) - 1).toLocaleDateString(
    "en-IN",
    { month: "short" }
  );
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;

  return (
    <div className="panel" style={{ padding: "12px" }}>
      <strong>{label}</strong>
      {payload.map((item) => (
        <p key={item.dataKey} style={{ fontSize: "11px", margin: "7px 0 0" }}>
          {item.name}: {formatINR(item.value)}
        </p>
      ))}
    </div>
  );
};

export default function Analytics() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getAnalyticsDashboard();
        setAnalytics(result);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load analytics. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <>
        <PageHeader
          title="Farm analytics"
          description="Track farm performance and understand trends over time."
        />
        <div className="panel" style={{ padding: "35px", textAlign: "center" }}>
          Loading your farm analytics...
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <PageHeader
          title="Farm analytics"
          description="Track farm performance and understand trends over time."
        />
        <div className="panel" style={{ padding: "25px" }}>
          <p style={{ color: "#c44d4d" }}>{error}</p>
          <button
            className="btn btn-primary"
            onClick={() => window.location.reload()}
          >
            Retry
          </button>
        </div>
      </>
    );
  }

  const summary = analytics?.summary || {};
  const purchases = analytics?.purchaseSummary || {};
  const monthlyTrend = (analytics?.monthlyTrend || []).map((item) => ({
    ...item,
    month: formatMonth(item.month),
  }));

  const activityBreakdown = analytics?.expenseBreakdown?.activities || [];
  const otherExpenseBreakdown =
    analytics?.expenseBreakdown?.otherExpenses || [];

  return (
    <>
      <PageHeader
        title="Farm analytics"
        description="Track farm performance and understand trends over time."
      />

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-top">Total Revenue</div>
          <div className="stat-value">
            {formatINR(summary.totalRevenue)}
          </div>
          <div className="stat-bottom">
            {summary.totalSales || 0} recorded sales
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-top">Recorded Costs</div>
          <div className="stat-value">
            {formatINR(summary.totalRecordedCosts)}
          </div>
          <div className="stat-bottom">
            Activity and other expenses
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-top">Estimated Operating Result</div>
          <div className="stat-value">
            {formatINR(summary.estimatedOperatingResult)}
          </div>
          <div className="stat-bottom">
            Revenue minus recorded costs
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-top">Farm Portfolio</div>
          <div className="stat-value">
            {summary.totalFarms || 0}
            <small> farms</small>
          </div>
          <div className="stat-bottom">
            {summary.totalCrops || 0} active crops
          </div>
        </div>
      </div>

      <section className="panel chart-panel">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">FINANCIAL OVERVIEW</span>
            <h3>Monthly Revenue vs Costs</h3>
          </div>
          <span className="ai-pill">LIVE DATA</span>
        </div>

        {monthlyTrend.length > 0 ? (
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlyTrend}
                margin={{ top: 10, right: 10, left: 10, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e9eee6"
                />

                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value) =>
                    value >= 1000
                      ? `₹${(value / 1000).toFixed(0)}k`
                      : `₹${value}`
                  }
                />

                <Tooltip content={<CustomTooltip />} />
                <Legend />

                <Bar
                  dataKey="revenue"
                  name="Revenue"
                  fill="#4d8b52"
                  radius={[7, 7, 0, 0]}
                />

                <Bar
                  dataKey="totalRecordedCosts"
                  name="Recorded Costs"
                  fill="#e2ad55"
                  radius={[7, 7, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="muted">No monthly data available.</p>
        )}
      </section>

      <div className="dashboard-grid" style={{ marginTop: "18px" }}>
        <section className="panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">COST ANALYSIS</span>
              <h3>Activity Expenses</h3>
            </div>
          </div>

          {activityBreakdown.length > 0 ? (
            <div className="activity-list">
              {activityBreakdown.map((item) => (
                <div className="activity-row" key={item.category}>
                  <div className="activity-icon">₹</div>
                  <div className="activity-copy">
                    <b>
                      {item.category.charAt(0).toUpperCase() +
                        item.category.slice(1)}
                    </b>
                    <small>{item.count} recorded activities</small>
                  </div>
                  <strong>{formatINR(item.amount)}</strong>
                </div>
              ))}
            </div>
          ) : (
            <p className="muted">No activity expenses recorded yet.</p>
          )}
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">PURCHASE OVERVIEW</span>
              <h3>Purchase Summary</h3>
            </div>
          </div>

          <div className="activity-list">
            <div className="activity-row">
              <div className="activity-copy">
                <b>Total Purchase Value</b>
              </div>
              <strong>{formatINR(purchases.totalPurchaseValue)}</strong>
            </div>

            <div className="activity-row">
              <div className="activity-copy">
                <b>Amount Paid</b>
              </div>
              <strong>{formatINR(purchases.totalAmountPaid)}</strong>
            </div>

            <div className="activity-row">
              <div className="activity-copy">
                <b>Outstanding Balance</b>
              </div>
              <strong>{formatINR(purchases.totalOutstanding)}</strong>
            </div>

            <div className="activity-row">
              <div className="activity-copy">
                <b>Total Purchases</b>
              </div>
              <strong>{purchases.totalPurchases || 0}</strong>
            </div>
          </div>
        </section>
      </div>

      <section className="panel chart-panel">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">OTHER EXPENSES</span>
            <h3>Expense Breakdown</h3>
          </div>
        </div>

        {otherExpenseBreakdown.length > 0 ? (
          <div className="activity-list">
            {otherExpenseBreakdown.map((item) => (
              <div className="activity-row" key={item.category}>
                <div className="activity-icon">₹</div>
                <div className="activity-copy">
                  <b>
                    {item.category.charAt(0).toUpperCase() +
                      item.category.slice(1)}
                  </b>
                  <small>{item.count} expense records</small>
                </div>
                <strong>{formatINR(item.amount)}</strong>
              </div>
            ))}
          </div>
        ) : (
          <p className="muted">No other expenses recorded yet.</p>
        )}
      </section>

      <p className="dashboard-footer-note">
        Note: Estimated operating result is based on recorded sales, activity
        costs and other expenses. Purchases are displayed separately and are
        not included in this calculation.
      </p>
    </>
  );
}
