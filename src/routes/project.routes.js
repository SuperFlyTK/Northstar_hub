const router = require("express").Router();

const auth = require("../middleware/auth.middleware");
const controller = require("../controllers/project.controller");
const validate = require("../validators/project.validator");

router.post("/", auth, validate.createProject, controller.createProject);
router.get("/", auth, controller.getProjects);
router.put("/:id", auth, validate.updateProject, controller.updateProject);
router.delete("/:id", auth, controller.deleteProject);

module.exports = router;
