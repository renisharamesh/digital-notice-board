const router = require("express").Router();
const protect = require("../middleware/authMiddleware");
const controller = require("../controllers/noticeController");

router.get("/", (req, res, next) => {
  // Public requests cannot use the admin-only `all=true` flag.
  if (req.query.all === "true") return protect(req, res, () => controller.getNotices(req, res, next));
  return controller.getNotices(req, res, next);
});
router.get("/:id", controller.getNotice);
router.post("/", protect, controller.createNotice);
router.put("/:id", protect, controller.updateNotice);
router.delete("/:id", protect, controller.deleteNotice);
module.exports = router;
