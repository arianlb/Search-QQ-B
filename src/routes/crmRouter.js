const { Router } = require("express");
const {
  insert,
  getNotesController,
  insertNotesController,
  getPhoneListController,
  addTagSoldController,
  setUsersPermissionController,
} = require("../controllers/crmController");

const router = Router();

router.post("/contact", insert);

router.post("/get/notes", getNotesController);

router.post("/insert/notes", insertNotesController);

router.get("/get/phone-list", getPhoneListController);

router.get("/add/tag/sold", addTagSoldController);

router.post("/set/users-permission", setUsersPermissionController);

module.exports = router;
