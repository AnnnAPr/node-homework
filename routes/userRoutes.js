const express = require("express");
const {
  register,
  logon,
  logoff,
  show,
} = require("../controllers/userController");
const { userSchema } = require("../validation/userSchema");
const jwtMiddleware = require("../middleware/jwtMiddleware");
const router = express.Router();

router.post("/register", register);
router.post("/logon", logon);
router.post("/logoff", jwtMiddleware, logoff);
router.get("/show/:id", jwtMiddleware, show);

module.exports = router;
