const axios = require("axios");

const GIVEFOOD_API =
  "https://www.givefood.org.uk/api/2/foodbanks/";

exports.fetchFoodbanks = async () => {
  const response = await axios.get(GIVEFOOD_API);
  return response.data;
};
