const router = require("express").Router();

const auth = require("../middleware/auth.middleware");
const owner = require("../middleware/owner.middleware");
const controller = require("../controllers/task.controller");
const validate = require("../validators/task.validator");

router.post("/", auth, validate.createTask, controller.createTask);
router.get("/", auth, controller.getTasks);
router.put("/:id", auth, owner, validate.updateTask, controller.updateTask);
router.delete("/:id", auth, owner, controller.deleteTask);

module.exports = router;
