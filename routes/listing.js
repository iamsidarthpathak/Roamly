const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");

const listing = require("../models/listing.js");
const expressError = require("../utils/expressError.js");
const {isLoggedIn} = require("../middleware.js")
const {isOwner,validateListing} = require("../middleware.js")
const routeController = require("../controllers/listing.js")

const multer  = require('multer')
const {storage}= require("../cloudConfig.js");
const upload = multer({ storage})



router.route("/")
.get(wrapAsync(routeController.index))
 .post(isLoggedIn,upload.single('listing[image][url]'),validateListing,
     wrapAsync(routeController.createListing));


router.get("/new",isLoggedIn,routeController.renderNewForm);


router.route("/:id")
.get(wrapAsync(routeController.showListing))
.put(isLoggedIn,isOwner,upload.single('listing[image][url]'),validateListing,wrapAsync(routeController.updateListing))
.delete(isLoggedIn,isOwner,wrapAsync(routeController.deleteListing))


router.get("/:id/edit",isLoggedIn,isOwner,wrapAsync(routeController.renderEditForm))




module.exports = router;