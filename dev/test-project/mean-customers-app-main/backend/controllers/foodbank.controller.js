const { fetchFoodbanks } = require("../services/givefood.service");
const paginate = require("../utils/paginate");

exports.getFoodbanks = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = (req.query.search || "").toLowerCase();

    const foodbanks = await fetchFoodbanks();

    // 🔍 Search
    const filtered = foodbanks.filter(item =>
      item.name?.toLowerCase().includes(search) ||
      item.address?.toLowerCase().includes(search) ||
      item.postcode?.toLowerCase().includes(search)
    );

    const paginated = paginate(filtered, page, limit);

    res.json({
      success: true,
      page,
      limit,
      totalRecords: filtered.length,
      totalPages: Math.ceil(filtered.length / limit),
      data: paginated
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch foodbanks",
      error: err.message
    });
  }
};
