const Request = require('../models/Request');

exports.getSummary = async (req, res) => {
  try {
    const totalRequests = await Request.countDocuments();
    const approvedCount = await Request.countDocuments({ status: 'Approved' });
    const rejectedCount = await Request.countDocuments({ status: 'Rejected' });
    const activeCount = await Request.countDocuments({ status: 'Active' });
    const expiredCount = await Request.countDocuments({ status: 'Expired' });
    const highCostCount = await Request.countDocuments({ costCategory: 'High' });

    const statusDistribution = await Request.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const costCategoryDistribution = await Request.aggregate([
      { $group: { _id: '$costCategory', count: { $sum: 1 } } }
    ]);

    const environmentDistribution = await Request.aggregate([
      { $group: { _id: '$environment', count: { $sum: 1 } } }
    ]);

    return res.json({
      totalRequests,
      approvedCount,
      rejectedCount,
      activeCount,
      expiredCount,
      highCostCount,
      statusDistribution,
      costCategoryDistribution,
      environmentDistribution,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to fetch report summary', error: error.message });
  }
};

exports.getHighCost = async (req, res) => {
  try {
    const requests = await Request.find({ costCategory: 'High' }).sort({ estimatedCost: -1 }).limit(10);
    return res.json(requests);
  } catch (error) {
    return res.status(500).json({ message: 'Unable to fetch high-cost requests', error: error.message });
  }
};
