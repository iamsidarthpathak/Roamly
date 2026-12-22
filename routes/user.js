const express = require("express");
const router = express.Router({});
const User = require("../models/user.js");
const passport = require("passport");
const { saveRedirectUrl } = require("../middleware.js");
const wrapAsync = require("../utils/wrapAsync.js");
const routeController = require("../controllers/user.js")


router.route("/signup")
.get(routeController.renderSignupForm)
.post( wrapAsync( routeController.signup));



router.route("/login")
.get(routeController.renderLoginForm)
.post(saveRedirectUrl, passport.authenticate("local",{failureRedirect:"/login", failureFlash:true}), routeController.login)






router.get("/logout",routeController.logout)


module.exports= router;