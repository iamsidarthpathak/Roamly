const mongoose = require ("mongoose");
const initdata = require ("./data.js");
const listing = require("../models/listing.js");
const { init } = require("../models/review.js");
main().then(()=>{
    console.log("connected to DB");
})
.catch((err)=>{
    console.log(err);
});
async function main(){
    await mongoose.connect('mongodb://127.0.0.1:27017/roamly');
}

const initDB = async()=>{
 await listing.deleteMany({});
  initdata.data=initdata.data.map((obj) =>({...obj,owner :'6b28c322f2e4ff635a27d5e0'}))
 await listing.insertMany(initdata.data);
  console.log("data was initialized");
};
initDB();