const Request = require('../models/Request');

const pricingTable = {
  'Compute VM': 3000,
  Storage: 500,
  Database: 4000,
  Network: 1000,
};

const calculateEstimatedCost = (resourceType, usageEstimate, duration) => {
  const base = pricingTable[resourceType] || 0;
  return Math.round(base * (usageEstimate / 100) * duration);
};

const calculateCostCategory = (cost) => {
  if (cost > 7000) return 'High';
  if (cost >= 2000) return 'Medium';
  return 'Low';
};

exports.createRequest = async (req, res) => {
  try {
    const {
      requesterName,
      email,
      department,
      cloudProvider,
      serviceName,
      resourceType,
      purpose,
      environment,
      duration,
      usageEstimate,
      estimatedCost: providedCost,
      accessJustification,
      expiryDate,
    } = req.body;

    const requesterEmail = req.user?.email || email;
    const requesterFullName = req.user?.name || requesterName;

    if (!requesterFullName || !requesterEmail || !department || !cloudProvider || !serviceName || !resourceType || !purpose || !environment || !duration || !usageEstimate || !accessJustification || !expiryDate) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    if (duration <= 0) {
      return res.status(400).json({ message: 'Duration must be greater than 0.' });
    }

    if (usageEstimate < 1 || usageEstimate > 100) {
      return res.status(400).json({ message: 'Usage estimate must be between 1 and 100.' });
    }

    const duplicate = await Request.findOne({
      email: requesterEmail,
      cloudProvider,
      serviceName,
      environment,
      purpose,
      status: { $nin: ['Closed', 'Rejected'] },
    });

    if (duplicate) {
      return res.status(409).json({ message: 'A similar active request already exists.' });
    }

    let estimatedCost = Number(providedCost);
    if (!providedCost || Number.isNaN(estimatedCost) || estimatedCost <= 0) {
      estimatedCost = calculateEstimatedCost(resourceType, usageEstimate, duration);
    }
    const costCategory = calculateCostCategory(estimatedCost);

    const request = new Request({
      requesterName: requesterFullName,
      email: requesterEmail,
      department,
      cloudProvider,
      serviceName,
      resourceType,
      purpose,
      environment,
      duration,
      usageEstimate,
      accessJustification,
      expiryDate: new Date(expiryDate),
      estimatedCost,
      costCategory,
      owner: requesterFullName,
      requesterRole: req.user?.role || 'user',
    });
    const savedRequest = await request.save();
    return res.status(201).json(savedRequest);
  } catch (error) {
    return res.status(500).json({ message: 'Request creation failed', error: error.message });
  }
};

exports.getRequests = async (req, res) => {
  try {
    let filter = {};
    if (req.user.role === 'user') {
      // Users only see their own requests
      filter.email = req.user.email;
    }
    // Managers and seniors both receive the full request set for dashboard aggregation.
    const requests = await Request.find(filter).sort({ createdAt: -1 });
    return res.json(requests);
  } catch (error) {
    return res.status(500).json({ message: 'Unable to fetch requests', error: error.message });
  }
};

exports.getMyRequests = async (req, res) => {
  try {
    const requests = await Request.find({ email: req.user.email }).sort({ createdAt: -1 });
    return res.json(requests);
  } catch (error) {
    return res.status(500).json({ message: 'Unable to fetch user requests', error: error.message });
  }
};

exports.getRequestById = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }
    if (req.user.role !== 'senior' && request.email !== req.user.email) {
      return res.status(403).json({ message: 'Access denied' });
    }
    return res.json(request);
  } catch (error) {
    return res.status(500).json({ message: 'Unable to fetch request', error: error.message });
  }
};

exports.updateRequest = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    if (req.user.role !== 'senior' && request.email !== req.user.email) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (request.status === 'Closed' || request.status === 'Expired') {
      return res.status(400).json({ message: 'Cannot modify a closed or expired request' });
    }

    const updates = req.body;
    if ('estimatedCost' in updates) {
      const estimatedCost = Number(updates.estimatedCost);
      if (Number.isNaN(estimatedCost) || estimatedCost <= 0) {
        return res.status(400).json({ message: 'Estimated cost must be a valid positive number.' });
      }
      updates.estimatedCost = estimatedCost;
      updates.costCategory = calculateCostCategory(estimatedCost);
    } else if (updates.duration || updates.usageEstimate || updates.resourceType) {
      const duration = updates.duration || request.duration;
      const usageEstimate = updates.usageEstimate || request.usageEstimate;
      const resourceType = updates.resourceType || request.resourceType;
      const estimatedCost = calculateEstimatedCost(resourceType, usageEstimate, duration);
      updates.estimatedCost = estimatedCost;
      updates.costCategory = calculateCostCategory(estimatedCost);
    }

    Object.assign(request, updates);
    const updatedRequest = await request.save();
    return res.json(updatedRequest);
  } catch (error) {
    return res.status(500).json({ message: 'Unable to update request', error: error.message });
  }
};

exports.deleteRequest = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }
    if (req.user.role !== 'senior' && request.email !== req.user.email) {
      return res.status(403).json({ message: 'Access denied' });
    }
    await request.deleteOne();
    return res.json({ message: 'Request deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to delete request', error: error.message });
  }
};

exports.withdrawRequest = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    if (request.email !== req.user.email) {
      return res.status(403).json({ message: 'You can only withdraw your own requests' });
    }

    if (request.status !== 'Submitted' && request.status !== 'Under Review') {
      return res.status(400).json({ message: 'Cannot withdraw requests that are already approved, rejected, or closed' });
    }

    request.status = 'Withdrawn';
    await request.save();
    return res.json(request);
  } catch (error) {
    return res.status(500).json({ message: 'Unable to withdraw request', error: error.message });
  }
};
