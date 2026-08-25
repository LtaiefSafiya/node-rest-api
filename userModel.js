const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
var validate = require('mongoose-validator')
const saltRounds = 10;
//Define a schema
const Schema = mongoose.Schema;
var nameValidator = [
    validate({
        validator: 'isLength',
        arguments: [3, 50],
        message: 'Name should be between {ARGS[0]} and {ARGS[1]} characters',
    }),
    validate({
        validator: 'isAlphanumeric',
        passIfEmpty: true,
        message: 'Name should contain alpha-numeric characters only',
    }),
]

const UserSchema = new Schema({
    name: {
        type: String,
        trim: true,
        required: true,
        validate: nameValidator
    },
    email: {
        type: String,
        trim: true,
        required: [true, 'xxxxxxx no email?']
    },
    password: {
        type: String,
        trim: true,
        required: true
    }
});
// hash user password before saving into database
UserSchema.pre('save', function (next) {
    this.password = bcrypt.hashSync(this.password, saltRounds);
    next();
});
module.exports = mongoose.model('User', UserSchema);