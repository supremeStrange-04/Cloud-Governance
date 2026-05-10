import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import Popup from '../components/Popup';

const MyRequests = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirmDialog, setConfirmDialog] = useState({
    show: false,
    title: '',
    message: '',
    okText: 'OK',
    cancelText: 'Cancel',
    onOk: null,
    onCancel: null,
  });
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

  const closeConfirm = () => setConfirmDialog(prev => ({ ...prev, show: false }));
  const closePopup = () => setPopup(prev => ({ ...prev, show: false }));

  useEffect(() => {
    const fetchRequests = async () => {
      if (!user?.email) {
        setLoading(false);
        return;
      }
      try {
        const res = await axios.get('http://localhost:5001/api/requests/my');
        setRequests(res.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchRequests();
  }, [user?.email]);

  const handleWithdraw = async (id) => {
    try {
      const res = await axios.put(`http://localhost:5001/api/requests/${id}/withdraw`);
      setRequests(requests.map(req => req._id === id ? res.data : req));
    } catch (error) {
      const message = error.response?.data?.message || 'Error withdrawing request';
      setPopup({
        show: true,
        title: 'Withdrawal Failed',
        message,
        okText: 'OK',
        cancelText: 'Cancel',
        variant: 'danger',
        onOk: closePopup,
        onCancel: closePopup,
      });
    }
  };

  const confirmWithdraw = (id) => {
    setConfirmDialog({
      show: true,
      title: 'Confirm Withdrawal',
      message: 'Are you sure you want to withdraw this request?',
      okText: 'OK',
      cancelText: 'Cancel',
      onOk: async () => {
        closeConfirm();
        await handleWithdraw(id);
      },
      onCancel: closeConfirm,
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Approved':
        return 'success';
      case 'Rejected':
        return 'danger';
      case 'Under Review':
        return 'warning';
      case 'Withdrawn':
        return 'secondary';
      default:
        return 'primary';
    }
  };

  if (loading) return <div className="text-center mt-5">Loading requests...</div>;

  return (
    <div>
      <h1 className="mb-4">My Requests</h1>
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
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {requests.map(req => (
              <tr key={req._id}>
                <td>{req.requesterName}</td>
                <td>{req.resourceType}</td>
                <td>{req.environment}</td>
                <td><span className={`badge bg-${getStatusColor(req.status)}`}>{req.status}</span></td>
                <td>₹{req.estimatedCost}</td>
                <td>{new Date(req.createdAt).toLocaleString()}</td>
                <td>
                  {(req.status === 'Submitted' || req.status === 'Under Review') && (
                    <button
                      className="btn btn-warning btn-sm"
                      onClick={() => confirmWithdraw(req._id)}
                    >
                      Withdraw
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Popup {...confirmDialog} />
      <Popup {...popup} />
    </div>
  );
};

export default MyRequests;