    //  Hashing documentation - https://nodejs.org/api/crypto.html#cryptocreatehmacalgorithm-key-options

    const {Schema, model} =  require("mongoose");
    const { createHmac, randomBytes } = require('node:crypto');
const { createTokenForUser } = require("../services/authentication");


    const userSchema = new Schema({
        fullName : {
            type: String,
            required: true
        },
        email :{
            type: String,
            unique: true,
            required: true
        },
        salt:{ //Salt is random text added before hashing.
            type: String,
            
        },
        password:{
            type: String,
            required: true
        },
        profileImageUrl :{
            type: String,
            default: '/uploads/1780167277738-3781986.png'
        },
        role :{
            type: String,
            enum : ["USER", "ADMIN"],
            default: "USER"
        }
    },
    {timestamps :true});

    userSchema.pre("save", function () {  //Before saving a user, run this function.
        const user = this;    // This - current user

        if(!user.isModified("password")) return;  // check if password is changed

        const salt = randomBytes(16).toString("hex");

        const hashedPassword = createHmac("sha256", salt). // create a sha256 hashing object
        update(user.password).  // feed password to the hash
        digest("hex"); // convert hash to readable stirng

        user.salt = salt;  // save salt
        user.password = hashedPassword;
    });

    userSchema.static("matchPasswordAndGenerateToken", async function (email,password){
        const user = await this.findOne({email});
        if(!user) throw new Error("User not found");  // If user is not found 
        //if user is found check for password

        const salt = user.salt;
        const hashedPassword = user.password;

        const passUserProvidedHash = createHmac("sha256", salt).update(password).digest("hex");
        if(hashedPassword !== passUserProvidedHash) throw new Error("Incorrect password");
        // return {...user.toObject(), password: undefined, salt: undefined};  //By adding these keys after the ...user, we are overwriting the existing password and salt properties in the new object and setting them to undefined.

        const token = createTokenForUser(user);
        return token;

    });
    const User = model("user" , userSchema);

    module.exports =User;