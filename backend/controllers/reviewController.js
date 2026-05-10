const Request = require('../models/Request');

const reviewRequest = async (req, res, status) => {
  try {
    const request = await Request.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    if (request.status === 'Closed' || request.status === 'Expired') {
      return res.status(400).json({ message: 'Cannot update a closed or expired request' });
    }

    if ((request.requesterRole === 'manager' || request.requesterRole === 'senior') && req.user.role !== 'senior') {
      return res.status(403).json({ message: 'Only senior can approve/reject requests from managers or seniors' });
    }

    if (request.email === req.user.email) {
      return res.status(403).json({ message: 'You cannot review your own request' });
    }

    const updateFields = {
      status,
      reviewerComment: req.body.reviewerComment || request.reviewerComment,
      owner: req.body.owner || req.user.name || request.owner,
    };

    const updatedRequest = await Request.findByIdAndUpdate(
      req.params.id,
      updateFields,
      { new: true, runValidators: false }
    );

    return res.json(updatedRequest);
  } catch (error) {
    console.error('ReviewController error:', error);
    return res.status(500).json({ message: 'Review action failed', error: error.message });
  }
};

exports.approveRequest = (req, res) => reviewRequest(req, res, 'Approved');
exports.rejectRequest = (req, res) => reviewRequest(req, res, 'Rejected');
