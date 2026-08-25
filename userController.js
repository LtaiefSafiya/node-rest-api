const userModel = require('../models/userModel');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const tokenList = {}

module.exports = {
    create: function (req, res, next) {
        console.log(req.body)
        userModel.create({ name: req.body.name, email: req.body.email, password: req.body.password }, function (err, result) {
            if (err)
                //next(err);
                res.json({ status: "eroor", message: err.message, data: null });

            else
                res.json({ status: "success", message: "User added successfully!!!", data: null });

        });
    },
    authenticate: function (req, res, next) {
        userModel.findOne({ email: req.body.email }, function (err, userInfo) {
            if (err) {
                next(err);
            } else {
                if (bcrypt.compareSync(req.body.password, userInfo.password)) {
                    const token = jwt.sign({ userInfo: userInfo }, req.app.get('secretKey'), { expiresIn: '1h' });
                    const refreshToken = jwt.sign({ userInfo: userInfo }, req.app.get('secretKey'), { expiresIn: '2h' })
                    const response = {
                        "status": "Logged in",
                        "token": token,
                        "refreshToken": refreshToken,
                    }
                    tokenList[refreshToken] = response
                    console.log("tokenList", tokenList)
                    res.json({ status: "success", message: "user found!!!", data: { user: userInfo, token: token, refreshToken: refreshToken } });
                } else {
                    res.json({ status: "error", message: "Invalid email/password!!!", data: null });
                }
            }
        });
    },
    logout: function (req, res, next) {
        const refreshtoken = req.body.refreshtoken;
        if (refreshtoken in tokenList) {
            delete tokenList[refreshtoken];
        }
        res.status(200).json({ "status": 200, msg: "logout", data: null });
    },
    refreshToken: function (req, res, next) {
        // refresh the damn token
        const postData = req.body
        // if refresh token exists
        if ((postData.refreshToken) && (postData.refreshToken in tokenList)) {
            const user = { name: req.body.name, email: req.body.email, password: req.body.password }
            const token = jwt.sign({ userInfo: user }, req.app.get('secretKey'), { expiresIn: '1h' });
            const response = {
                "token": token,
            }
            // update the token in the list
            tokenList[postData.refreshToken].token = token
            res.status(200).json(response);
        } else {
            res.status(404).send('Invalid request')
        }
    }
}