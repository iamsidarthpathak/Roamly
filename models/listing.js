

const mongoose = require("mongoose");

const schema = mongoose.Schema;
const Review = require("./review.js");
 const DEFAULT_IMG = "https://images.unsplash.com/photo-1796937213551-d29b525e3b71?q=80&w=717&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D";
const listingSchema = new schema({
    title : {
        type : String,
        required : true,

    },
    description : {
        type : String,
        required : true,
    },
   image: {
  filename: {
    type: String,
    default: "listingimage",
  },
  url: {
    type: String,
    default: DEFAULT_IMG,
    set: (v) => (v === "" ? DEFAULT_IMG : v),
  },
},
    price : {
        type : Number,
    },
    location :{
        type: String,
    },
    country: {
        type : String,
    },
    reviews : [
        {
            type :schema.Types.ObjectId,
            ref : "Review"
        }
    ],
    owner : {
        type :schema.Types.ObjectId,
            ref : "User"
    }
});

// Delete all linked reviews when a listing is deleted
listingSchema.post("findOneAndDelete", async (deletedListing) => {
  if (deletedListing && deletedListing.reviews.length) {
    await Review.deleteMany({ _id: { $in: deletedListing.reviews } });
  }
});
const listing = mongoose.model("listing",listingSchema)
module.exports = listing;