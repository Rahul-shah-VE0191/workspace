import React from 'react';
import { Link } from 'react-router-dom';
import { FiFileText, FiUsers, FiCreditCard, FiDollarSign, FiPlus, FiArrowRight } from 'react-icons/fi';
import { Card } from '@components/common/Card';
import { Button } from '@components/common/Button';
import { mockDashboardStats, mockRecentActivity, mockInvoices, mockCustomers } from '@/data/mockData';
import { ROUTES } from '@config/routes.config';
import { appConfig } from '@config/app.config';
import styles from './Dashboard.module.css';

interface StatCardProps {
  title: string;
  value: string;
  change: string;
  changeType: 'positive' | 'negative';
  icon: React.ReactNode;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, change, changeType, icon }) => (
  <Card className={styles.statCard}>
    <div className={styles.statIcon}>{icon}</div>
    <div className={styles.statContent}>
      <p className={styles.statTitle}>{title}</p>
      <p className={styles.statValue}>{value}</p>
      <p className={`${styles.statChange} ${styles[changeType]}`}>{change}</p>
    </div>
  </Card>
);

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};

const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const Dashboard: React.FC = () => {
  const stats = [
    {
      title: 'Total Revenue',
      value: formatCurrency(mockDashboardStats.totalRevenue),
      change: `${mockDashboardStats.revenueChange > 0 ? '+' : ''}${mockDashboardStats.revenueChange}% from last month`,
      changeType: mockDashboardStats.revenueChange >= 0 ? 'positive' as const : 'negative' as const,
      icon: <FiDollarSign size={24} />,
    },
    {
      title: 'Invoices',
      value: mockDashboardStats.totalInvoices.toLocaleString(),
      change: `${mockDashboardStats.invoicesChange > 0 ? '+' : ''}${mockDashboardStats.invoicesChange}% from last month`,
      changeType: mockDashboardStats.invoicesChange >= 0 ? 'positive' as const : 'negative' as const,
      icon: <FiFileText size={24} />,
    },
    {
      title: 'Customers',
      value: mockDashboardStats.totalCustomers.toLocaleString(),
      change: `${mockDashboardStats.customersChange > 0 ? '+' : ''}${mockDashboardStats.customersChange}% from last month`,
      changeType: mockDashboardStats.customersChange >= 0 ? 'positive' as const : 'negative' as const,
      icon: <FiUsers size={24} />,
    },
    {
      title: 'Pending Payments',
      value: formatCurrency(mockDashboardStats.pendingPayments),
      change: `${mockDashboardStats.pendingChange > 0 ? '+' : ''}${mockDashboardStats.pendingChange}% from last month`,
      changeType: mockDashboardStats.pendingChange >= 0 ? 'positive' as const : 'negative' as const,
      icon: <FiCreditCard size={24} />,
    },
  ];

  // Get recent invoices and customers for display
  const recentInvoices = mockInvoices.slice(0, 3);
  const recentCustomers = mockCustomers.filter(c => c.isActive).slice(0, 3);

  return (
    <div className={styles.dashboard}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Dashboard</h1>
          <p className={styles.subtitle}>Welcome back! Here's what's happening with your billing.</p>
          {appConfig.useMockData && (
            <span className={styles.mockBadge}>🔧 Demo Mode - Using Static Data</span>
          )}
        </div>
      </div>

      <div className={styles.statsGrid}>
        {stats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </div>

      {/* Demo Images Section */}
      <div className={styles.demoSection}>
        <h2 className={styles.sectionTitle}>How V-Billing Works</h2>
        <div className={styles.demoGrid}>
          <Card className={styles.demoCard}>
            <img src="/assets/images/demo/invoice-demo.svg" alt="Invoice Management" className={styles.demoImage} />
          </Card>
          <Card className={styles.demoCard}>
            <img src="/assets/images/demo/customers-demo.svg" alt="Customer Management" className={styles.demoImage} />
          </Card>
          <Card className={styles.demoCard}>
            <img src="/assets/images/demo/payments-demo.svg" alt="Payment Tracking" className={styles.demoImage} />
          </Card>
        </div>
      </div>

      <div className={styles.contentGrid}>
        {/* Recent Activity */}
        <Card className={styles.recentActivity}>
          <div className={styles.cardHeader}>
            <h2 className={styles.sectionTitle}>Recent Activity</h2>
          </div>
          <div className={styles.activityList}>
            {mockRecentActivity.map((activity) => (
              <div key={activity.id} className={styles.activityItem}>
                <div className={`${styles.activityIcon} ${styles[activity.type]}`}>
                  {activity.type === 'payment' && <FiCreditCard size={16} />}
                  {activity.type === 'invoice' && <FiFileText size={16} />}
                  {activity.type === 'customer' && <FiUsers size={16} />}
                </div>
                <div className={styles.activityContent}>
                  <p className={styles.activityTitle}>{activity.title}</p>
                  <p className={styles.activityDesc}>{activity.description}</p>
                  <span className={styles.activityTime}>{formatDate(activity.timestamp)}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Quick Actions */}
        <Card className={styles.quickActions}>
          <h2 className={styles.sectionTitle}>Quick Actions</h2>
          <div className={styles.actionButtons}>
            <Link to={ROUTES.INVOICE_CREATE}>
              <Button variant="primary" fullWidth>
                <FiPlus /> Create Invoice
              </Button>
            </Link>
            <Link to={ROUTES.CUSTOMER_CREATE}>
              <Button variant="outline" fullWidth>
                <FiPlus /> Add Customer
              </Button>
            </Link>
            <Link to={ROUTES.PAYMENT_CREATE}>
              <Button variant="outline" fullWidth>
                <FiPlus /> Record Payment
              </Button>
            </Link>
          </div>
        </Card>
      </div>

      <div className={styles.contentGrid}>
        {/* Recent Invoices */}
        <Card className={styles.recentInvoices}>
          <div className={styles.cardHeader}>
            <h2 className={styles.sectionTitle}>Recent Invoices</h2>
            <Link to={ROUTES.INVOICES} className={styles.viewAllLink}>
              View All <FiArrowRight size={14} />
            </Link>
          </div>
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Invoice #</th>
                  <th>Customer</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentInvoices.map((invoice) => (
                  <tr key={invoice.id}>
                    <td>{invoice.invoiceNumber}</td>
                    <td>{invoice.customerName}</td>
                    <td>{formatCurrency(invoice.totalAmount)}</td>
                    <td>
                      <span className={`${styles.statusBadge} ${styles[invoice.status]}`}>
                        {invoice.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Recent Customers */}
        <Card className={styles.recentCustomers}>
          <div className={styles.cardHeader}>
            <h2 className={styles.sectionTitle}>Recent Customers</h2>
            <Link to={ROUTES.CUSTOMERS} className={styles.viewAllLink}>
              View All <FiArrowRight size={14} />
            </Link>
          </div>
          <div className={styles.customerList}>
            {recentCustomers.map((customer) => (
              <div key={customer.id} className={styles.customerItem}>
                <div className={styles.customerAvatar}>
                  {customer.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </div>
                <div className={styles.customerInfo}>
                  <p className={styles.customerName}>{customer.name}</p>
                  <p className={styles.customerEmail}>{customer.email}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
