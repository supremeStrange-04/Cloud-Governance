import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import Popup from '../components/Popup';

const cloudServices = {
  AWS: [
    'Amazon EC2',
    'AWS Lambda',
    'Amazon S3',
    'Amazon EBS',
    'Amazon RDS',
    'Amazon DynamoDB',
    'Amazon VPC',
    'AWS Direct Connect',
    'Amazon CloudFront',
    'Amazon ElastiCache',
    'AWS Batch',
  ],
  Azure: [
    'Azure Virtual Machines',
    'Azure Functions',
    'Azure Blob Storage',
    'Azure Disk Storage',
    'Azure SQL Database',
    'Azure Cosmos DB',
    'Azure Virtual Network',
    'Azure ExpressRoute',
    'Azure CDN',
    'Azure Cache for Redis',
    'Azure Kubernetes Service',
  ],
};

const serviceCategoryMap = {
  'Amazon EC2': 'Compute VM',
  'AWS Lambda': 'Compute VM',
  'Amazon S3': 'Storage',
  'Amazon EBS': 'Storage',
  'Amazon RDS': 'Database',
  'Amazon DynamoDB': 'Database',
  'Amazon VPC': 'Network',
  'AWS Direct Connect': 'Network',
  'Amazon CloudFront': 'Network',
  'Amazon ElastiCache': 'Database',
  'AWS Batch': 'Compute VM',
  'Azure Virtual Machines': 'Compute VM',
  'Azure Functions': 'Compute VM',
  'Azure Blob Storage': 'Storage',
  'Azure Disk Storage': 'Storage',
  'Azure SQL Database': 'Database',
  'Azure Cosmos DB': 'Database',
  'Azure Virtual Network': 'Network',
  'Azure ExpressRoute': 'Network',
  'Azure CDN': 'Network',
  'Azure Cache for Redis': 'Database',
  'Azure Kubernetes Service': 'Compute VM',
};

const RequestForm = () => {
  const { user } = useAuth();
  const [form, setForm] = useState({
    requesterName: user?.name || '',
    email: user?.email || '',
    department: user?.department || '',
    cloudProvider: '',
    serviceName: '',
    resourceType: '',
    purpose: '',
    environment: '',
    duration: 1,
    usageEstimate: 50,
    estimatedCost: '',
    accessJustification: '',
    expiryDate: '',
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

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'cloudProvider') {
      setForm({
        ...form,
        cloudProvider: value,
        serviceName: '',
        resourceType: '',
      });
      return;
    }

    if (name === 'serviceName') {
      setForm({
        ...form,
        serviceName: value,
        resourceType: serviceCategoryMap[value] || '',
      });
      return;
    }

    setForm({ ...form, [name]: value });
  };

  const closePopup = () => setPopup(prev => ({ ...prev, show: false }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5001/api/requests', form);
      setPopup({
        show: true,
        title: 'Request Created',
        message: 'Request submitted successfully.',
        okText: 'OK',
        cancelText: 'Cancel',
        variant: 'primary',
        onOk: () => {
          closePopup();
          setForm({
            requesterName: user?.name || '',
            email: user?.email || '',
            department: user?.department || '',
            cloudProvider: '',
            serviceName: '',
            resourceType: '',
            purpose: '',
            environment: '',
            duration: 1,
            usageEstimate: 50,
            estimatedCost: '',
            accessJustification: '',
            expiryDate: '',
          });
        },
        onCancel: closePopup,
      });
    } catch (err) {
      setPopup({
        show: true,
        title: 'Submission Error',
        message: err.response?.data?.message || 'Error submitting request.',
        okText: 'OK',
        cancelText: 'Cancel',
        variant: 'danger',
        onOk: closePopup,
        onCancel: closePopup,
      });
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-md-8">
        <div className="card shadow">
          <div className="card-body">
            <h2 className="card-title text-center mb-4">New Cloud Resource Request</h2>
            <form onSubmit={handleSubmit}>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label">Requester Name</label>
                  <input type="text" name="requesterName" className="form-control" value={form.requesterName} onChange={handleChange} required />
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label">Email</label>
                  <input type="email" name="email" className="form-control" value={form.email} onChange={handleChange} required />
                </div>
              </div>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label">Department</label>
                  <input type="text" name="department" className="form-control" value={form.department} onChange={handleChange} required />
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label">Cloud Provider</label>
                  <select name="cloudProvider" className="form-select" value={form.cloudProvider} onChange={handleChange} required>
                    <option value="">Select</option>
                    <option value="AWS">AWS</option>
                    <option value="Azure">Azure</option>
                  </select>
                </div>
              </div>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label">Service</label>
                  <select name="serviceName" className="form-select" value={form.serviceName} onChange={handleChange} disabled={!form.cloudProvider} required>
                    <option value="">Select {form.cloudProvider || 'a provider'}</option>
                    {form.cloudProvider && cloudServices[form.cloudProvider].map(service => (
                      <option key={service} value={service}>{service}</option>
                    ))}
                  </select>
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label">Service Category</label>
                  <input type="text" name="resourceType" className="form-control" value={form.resourceType} readOnly placeholder="Select a service to auto-fill" required />
                </div>
              </div>
              <div className="mb-3">
                <label className="form-label">Purpose</label>
                <textarea name="purpose" className="form-control" value={form.purpose} onChange={handleChange} required></textarea>
              </div>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label">Environment</label>
                  <select name="environment" className="form-select" value={form.environment} onChange={handleChange} required>
                    <option value="">Select</option>
                    <option value="Dev">Dev</option>
                    <option value="Test">Test</option>
                    <option value="Production">Production</option>
                  </select>
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label">Duration (months)</label>
                  <input type="number" name="duration" className="form-control" value={form.duration} onChange={handleChange} min="1" required />
                </div>
              </div>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label">Usage Estimate (%)</label>
                  <input type="number" name="usageEstimate" className="form-control" value={form.usageEstimate} onChange={handleChange} min="1" max="100" required />
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label">Estimated Cost (₹)</label>
                  <input type="number" name="estimatedCost" className="form-control" value={form.estimatedCost} onChange={handleChange} min="0" step="0.01" required />
                </div>
              </div>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label">Expiry Date</label>
                  <input type="date" name="expiryDate" className="form-control" value={form.expiryDate} onChange={handleChange} required />
                </div>
              </div>
              <div className="mb-3">
                <label className="form-label">Access Justification</label>
                <textarea name="accessJustification" className="form-control" value={form.accessJustification} onChange={handleChange} required></textarea>
              </div>
              <button type="submit" className="btn btn-primary w-100">Submit Request</button>
            </form>
          </div>
        </div>
      </div>
      <Popup {...popup} />
    </div>
  );
}

export default RequestForm;