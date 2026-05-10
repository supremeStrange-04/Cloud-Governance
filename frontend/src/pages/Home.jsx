import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Bar, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const Home = () => {
  const { user } = useAuth();
  const [counts, setCounts] = useState({
    totalRequests: 0,
    approved: 0,
    underReview: 0,
    rejected: 0,
  });
  const [data, setData] = useState({
    requestsByStatus: {
      labels: [],
      datasets: [{
        label: 'Requests',
        data: [],
        backgroundColor: 'rgba(75, 192, 192, 0.6)',
      }]
    },
    costByService: {
      labels: [],
      datasets: [{
        data: [],
        backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0'],
      }]
    }
  });
  const [loading, setLoading] = useState(true);

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: '#e7edf5',
        },
      },
      tooltip: {
        bodyColor: '#e7edf5',
        titleColor: '#ffffff',
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        borderColor: 'rgba(255,255,255,0.12)',
        borderWidth: 1,
      },
    },
    scales: {
      x: {
        ticks: { color: '#e7edf5' },
        grid: { color: 'rgba(255,255,255,0.08)' },
      },
      y: {
        ticks: { color: '#e7edf5' },
        grid: { color: 'rgba(255,255,255,0.08)' },
      },
    },
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: '#e7edf5',
        },
      },
      tooltip: {
        bodyColor: '#e7edf5',
        titleColor: '#ffffff',
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        borderColor: 'rgba(255,255,255,0.12)',
        borderWidth: 1,
      },
    },
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get('http://localhost:5001/api/requests');
        const requests = res.data || [];

        const statusCounts = {
          Submitted: 0,
          'Under Review': 0,
          Approved: 0,
          Active: 0,
          Expired: 0,
          Closed: 0,
          Rejected: 0,
        };
        const costByServiceMap = {};

        requests.forEach(req => {
          statusCounts[req.status] = (statusCounts[req.status] || 0) + 1;
          const serviceType = req.resourceType || 'Other';
          costByServiceMap[serviceType] = (costByServiceMap[serviceType] || 0) + (req.estimatedCost || 0);
        });

        setCounts({
          totalRequests: requests.length,
          approved: statusCounts.Approved,
          underReview: statusCounts['Under Review'],
          rejected: statusCounts.Rejected,
        });

        setData({
          requestsByStatus: {
            labels: ['Submitted', 'Under Review', 'Approved', 'Active', 'Expired', 'Closed', 'Rejected'],
            datasets: [{
              label: 'Requests',
              data: [
                statusCounts.Submitted,
                statusCounts['Under Review'],
                statusCounts.Approved,
                statusCounts.Active,
                statusCounts.Expired,
                statusCounts.Closed,
                statusCounts.Rejected,
              ],
              backgroundColor: 'rgba(75, 192, 192, 0.6)',
            }]
          },
          costByService: {
            labels: Object.keys(costByServiceMap),
            datasets: [{
              data: Object.values(costByServiceMap),
              backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#8A2BE2', '#20B2AA'],
            }]
          }
        });
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const hasChartData = data.requestsByStatus.labels.length > 0 && data.costByService.labels.length > 0;

  if (loading) return <div className="text-center mt-5">Loading dashboard...</div>;

  return (
    <div>
      <h1 className="mb-4">Governance Dashboard</h1>
      <div className="row mb-4">
        <div className="col-md-3 mb-3">
          <div className="card text-white bg-primary h-100">
            <div className="card-body">
              <h5 className="card-title">Total Requests</h5>
              <p className="card-text fs-5">{counts.totalRequests}</p>
            </div>
          </div>
        </div>
        <div className="col-md-3 mb-3">
          <div className="card text-white bg-success h-100">
            <div className="card-body">
              <h5 className="card-title">Approved</h5>
              <p className="card-text fs-5">{counts.approved}</p>
            </div>
          </div>
        </div>
        <div className="col-md-3 mb-3">
          <div className="card text-white bg-warning h-100">
            <div className="card-body">
              <h5 className="card-title">Under Review</h5>
              <p className="card-text fs-5">{counts.underReview}</p>
            </div>
          </div>
        </div>
        <div className="col-md-3 mb-3">
          <div className="card text-white bg-danger h-100">
            <div className="card-body">
              <h5 className="card-title">Rejected</h5>
              <p className="card-text fs-5">{counts.rejected}</p>
            </div>
          </div>
        </div>
      </div>
      <div className="row">
        <div className="col-md-6 mb-4">
          <div className="card p-3 h-100 shadow" style={{ minHeight: '260px' }}>
            <h3>Requests by Status</h3>
            <div style={{ position: 'relative', width: '100%', height: '100%' }}>
              {hasChartData ? <Bar data={data.requestsByStatus} options={barOptions} /> : <p>Loading chart...</p>}
            </div>
          </div>
        </div>
        <div className="col-md-6 mb-4">
          <div className="card p-3 h-100 shadow" style={{ minHeight: '260px' }}>
            <h3>Cost by Service</h3>
            <div style={{ position: 'relative', width: '100%', height: '100%' }}>
              {hasChartData ? <Pie data={data.costByService} options={pieOptions} /> : <p>Loading chart...</p>}
            </div>
          </div>
        </div>
      </div>
      <div className="alert alert-info">
        <strong>Welcome {user?.name}!</strong> You are logged in as a {user?.role}.
        {user?.role === 'user' && ' You can submit new requests and view your request history.'}
        {(user?.role === 'manager' || user?.role === 'senior') && ' You can review and approve/reject requests.'}
      </div>
    </div>
  );
};

export default Home;