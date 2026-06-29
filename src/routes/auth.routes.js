const router = require("express").Router();

const controller = require("../controllers/auth.controller");
const validate = require("../validators/auth.validator");

router.post("/register", validate.register, controller.register);
router.post("/login", validate.login, controller.login);

module.exports = router;
