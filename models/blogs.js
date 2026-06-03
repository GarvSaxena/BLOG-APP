const {Schema, model} = require("mongoose");

const blogSchema = new Schema({
    title:{
        type: String,
        required: true,
    },
    body:{
        type: String,
        required: true
    },
    coverImageUrl:{
        type: String,
        required: false,
    },
    createdBY:{
        type: Schema.Types.ObjectId,
        ref: 'user' // user model created in UserSchema
    }

}, {timestamps: true});

const blog = model("blogs", blogSchema);
module.exports = blog;