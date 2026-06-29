const router = require("express").Router();

const auth = require("../middleware/auth.middleware");
const controller = require("../controllers/profile.controller");
const validate = require("../validators/profile.validator");

router.get("/", auth, controller.getProfile);
router.put("/", auth, validate.updateProfile, controller.updateProfile);

module.exports = router;
