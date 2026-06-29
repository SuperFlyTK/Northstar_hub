const router = require("express").Router();

const auth = require("../middleware/auth.middleware");
const role = require("../middleware/role.middleware");
const controller = require("../controllers/admin.controller");

router.get("/overview", auth, role("admin"), controller.getOverview);

module.exports = router;
