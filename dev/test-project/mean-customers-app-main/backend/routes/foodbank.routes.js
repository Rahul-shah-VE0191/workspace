const express = require("express");
const router = express.Router();

const { getFoodbanks } = require("../controllers/foodbank.controller");

router.get("/", getFoodbanks);

module.exports = router;
