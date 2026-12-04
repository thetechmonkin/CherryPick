const validator = require("validator")

const validateUserSignupData = (req) => {
    const {firstName, lastName, email, password, age, gender, photoUrl, about, skills} = req.body
    if(!firstName || !email || !password) {
        throw new Error("First Name, Email and Password are required fields")
    }
    if(!validator.isEmail(email)) {
        throw new Error("Email ID is not valid: ",email)
    }
    if(!validator.isStrongPassword(password)) {
        throw new Error("Weak password, Please enter a strong password")
    }
    if(age && age < 18) {
        throw new Error("Age should be greater than or equal to 18")
    }
    if(gender && !["male", "female", "others"].includes(gender.toLowerCase())) {
        throw new Error("Gender data is not valid")
    }
}

module.exports = {validateUserSignupData}