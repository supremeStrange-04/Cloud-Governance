import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import Popup from '../components/Popup';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [popup, setPopup] = useState({
    show: false,
    title: '',
    message: '',
    okText: 'OK',
    cancelText: 'Cancel',
    variant: 'primary',
    onOk: null,
    onCancel: null,
  });

  const closePopup = () => setPopup(prev => ({ ...prev, show: false }));

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const res = await axios.get('http://localhost:5001/api/requests');
        setRequests(res.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchRequests();
  }, []);

  const handleAction = async (id, action) => {
    try {
      const res = await axios.put(`http://localhost:5001/api/review/${action}/${id}`);
      const updatedRequest = res.data;
      setRequests(requests.map(req => req._id === id ? updatedRequest : req));
    } catch (error) {
      const message = error.response?.data?.message || 'Error updating request';
      setPopup({
        show: true,
        title: 'Update Failed',
        message,
        okText: 'OK',
        cancelText: 'Cancel',
        variant: 'danger',
        onOk: closePopup,
        onCancel: closePopup,
      });
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Submitted': return 'secondary';
      case 'Under Review': return 'warning';
      case 'Approved': return 'success';
      case 'Active': return 'primary';
      case 'Expired': return 'info';
      case 'Closed': return 'dark';
      case 'Rejected': return 'danger';
      default: return 'secondary';
    }
  };

  const pendingRequests = requests.filter(req => req.status === 'Submitted' || req.status === 'Under Review');
  const historyRequests = requests.filter(req => req.status === 'Approved' || req.status === 'Rejected');
  const totalHistoryCost = historyRequests.reduce((sum, req) => sum + (Number(req.estimatedCost) || 0), 0);
  const totalBudget = requests.reduce((sum, req) => sum + (Number(req.estimatedCost) || 0), 0);

  if (loading) return <div className="text-center mt-5">Loading dashboard...</div>;

  if (!user || (user.role !== 'manager' && user.role !== 'senior')) {
    return <div className="text-center mt-5">Access denied. Admin or Manager access required.</div>;
  }

  return (
    <div>
      <h1 className="mb-4">Admin Dashboard</h1>
      <div className="row mb-4">
        <div className="col-md-2 mb-3">
          <div className="card text-white bg-info h-100">
            <div className="card-body">
              <h5 className="card-title">Total Requests</h5>
              <p className="card-text fs-5 text-nowrap">{requests.length}</p>
            </div>
          </div>
        </div>
        <div className="col-md-2 mb-3">
          <div className="card text-white bg-success h-100">
            <div className="card-body">
              <h5 className="card-title">Approved</h5>
              <p className="card-text fs-5 text-nowrap">{requests.filter(r => r.status === 'Approved').length}</p>
            </div>
          </div>
        </div>
        <div className="col-md-2 mb-3">
          <div className="card text-white bg-warning h-100">
            <div className="card-body">
              <h5 className="card-title">Under Review</h5>
              <p className="card-text fs-5 text-nowrap">{requests.filter(r => r.status === 'Under Review').length}</p>
            </div>
          </div>
        </div>
        <div className="col-md-2 mb-3">
          <div className="card text-white bg-danger h-100">
            <div className="card-body">
              <h5 className="card-title">Rejected</h5>
              <p className="card-text fs-5 text-nowrap">{requests.filter(r => r.status === 'Rejected').length}</p>
            </div>
          </div>
        </div>
        <div className="col-md-2 mb-3">
          <div className="card text-white bg-primary h-100">
            <div className="card-body">
              <h5 className="card-title">Total Budget</h5>
              <p className="card-text fs-5 text-nowrap">₹{totalBudget}</p>
            </div>
          </div>
        </div>
        <div className="col-md-2 mb-3">
          <div className="card text-white bg-secondary h-100">
            <div className="card-body">
              <h5 className="card-title">Approved/Rejected Total</h5>
              <p className="card-text fs-5 text-nowrap">₹{totalHistoryCost}</p>
            </div>
          </div>
        </div>
      </div>
      <h2 className="mb-3">Requests Awaiting Review</h2>
      <div className="table-responsive">
        <table className="table table-striped table-hover">
          <thead className="table-dark">
            <tr>
              <th>Requester</th>
              <th>Resource Type</th>
              <th>Environment</th>
              <th>Purpose</th>
              <th>Estimated Cost</th>
              <th>Status</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {pendingRequests.map(req => (
              <tr key={req._id}>
                <td>{req.requesterName}</td>
                <td>{req.resourceType}</td>
                <td>{req.environment}</td>
                <td>{req.purpose}</td>
                <td>₹{req.estimatedCost}</td>
                <td><span className={`badge bg-${getStatusColor(req.status)}`}>{req.status}</span></td>
                <td>{new Date(req.createdAt).toLocaleString()}</td>
                <td>
                  <button className="btn btn-success btn-sm me-2" onClick={() => handleAction(req._id, 'approve')}>Approve</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleAction(req._id, 'reject')}>Reject</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <hr className="my-5" />
      <h2 className="mb-3">Approved / Rejected Request History</h2>
      {historyRequests.length === 0 ? (
        <div className="alert alert-info">No approved or rejected requests found.</div>
      ) : (
        <div className="table-responsive">
          <table className="table table-striped table-hover">
            <thead className="table-dark">
              <tr>
                <th>Requester</th>
                <th>Resource Type</th>
                <th>Environment</th>
                <th>Status</th>
                <th>Estimated Cost</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {historyRequests.map(req => (
                <tr key={req._id}>
                  <td>{req.requesterName}</td>
                  <td>{req.resourceType}</td>
                  <td>{req.environment}</td>
                  <td><span className={`badge bg-${getStatusColor(req.status)}`}>{req.status}</span></td>
                  <td>₹{req.estimatedCost}</td>
                  <td>{new Date(req.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Popup {...popup} />
    </div>
  );
};

export default AdminDashboard;